import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CONDOMINIOS } from "@/lib/fk-data";
import { useFk } from "@/lib/fk-store";
import { buscarCredencial, salvarCredencial, sha256 } from "@/lib/fk-auth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FK SYSTEM — Treinamentos para porteiros e síndicos" },
      {
        name: "description",
        content:
          "Entre ou crie sua conta no FK SYSTEM e agende treinamentos presenciais para porteiros e síndicos de condomínio.",
      },
      { property: "og:title", content: "FK SYSTEM — Agende seu treinamento" },
      {
        property: "og:description",
        content:
          "Plataforma simples para agendar treinamentos presenciais de portaria e gestão condominial.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

type Erros = Record<string, string>;

function LoginPage() {
  const { entrar, usuario, hidratado } = useFk();
  const navigate = useNavigate();
  const [modo, setModo] = useState<"entrar" | "criar">("entrar");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erroGeral, setErroGeral] = useState("");
  const [sucessoGeral, setSucessoGeral] = useState("");
  const [senhaConfere, setSenhaConfere] = useState(false);
  const [erros, setErros] = useState<Erros>({});
  const [form, setForm] = useState({
    nome: "",
    email: "",
    senha: "",
    confirmar: "",
    telefone: "",
    condominio: "",
    funcao: "porteiro",
  });

  useEffect(() => {
    if (hidratado && usuario) navigate({ to: "/painel" });
  }, [hidratado, usuario, navigate]);

  // Libera o botão ENTRAR somente quando o hash SHA-256 da senha digitada
  // for igual ao hash guardado no cadastro.
  useEffect(() => {
    let ativo = true;
    if (modo !== "entrar" || !form.email || !form.senha) {
      setSenhaConfere(false);
      return;
    }
    const cred = buscarCredencial(form.email);
    if (!cred) {
      setSenhaConfere(false);
      return;
    }
    void sha256(form.senha).then((hash) => {
      if (ativo) setSenhaConfere(hash === cred.hash);
    });
    return () => {
      ativo = false;
    };
  }, [modo, form.email, form.senha]);

  const set = (campo: string, valor: string) => {
    setForm((f) => ({ ...f, [campo]: valor }));
    setErros((e) => ({ ...e, [campo]: "" }));
    setErroGeral("");
  };

  function validar() {
    const e: Erros = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e["email"] = "Digite um e-mail válido, como nome@email.com";
    if (form.senha.length < 6)
      e["senha"] = "A senha precisa ter ao menos 6 letras ou números";
    if (modo === "criar") {
      if (form.confirmar !== form.senha)
        e["confirmar"] = "As senhas não conferem. Digite a mesma senha nos dois campos.";
      if (form.nome.trim().split(" ").length < 2)
        e["nome"] = "Escreva seu nome e sobrenome";
      if (form.telefone.replace(/\D/g, "").length < 10)
        e["telefone"] = "Digite o telefone com DDD";
      if (!form.condominio) e["condominio"] = "Escolha onde você trabalha";
    }
    setErros(e);
    return Object.keys(e).length === 0;
  }

  async function enviar(ev: React.FormEvent) {
    ev.preventDefault();
    setErroGeral("");
    setSucessoGeral("");
    if (!validar()) return;
    setCarregando(true);
    const hash = await sha256(form.senha);

    if (modo === "criar") {
      salvarCredencial({
        email: form.email,
        hash,
        nome: form.nome,
        telefone: form.telefone,
        condominio: form.condominio,
        funcao: form.funcao as "porteiro" | "sindico",
      });
      setCarregando(false);
      setModo("entrar");
      setForm((f) => ({ ...f, senha: "", confirmar: "" }));
      setSucessoGeral("Cadastro realizado com sucesso! Agora entre com sua senha.");
      return;
    }

    const cred = buscarCredencial(form.email);
    setCarregando(false);
    if (!cred) {
      setErroGeral("E-mail não cadastrado. Clique em CADASTRO para criar sua conta.");
      return;
    }
    if (cred.hash !== hash) {
      setErroGeral("Senha incorreta. Tente novamente.");
      return;
    }
    entrar({
      nome: cred.nome,
      email: cred.email,
      telefone: cred.telefone || "(11) 90000-0000",
      condominio: cred.condominio || CONDOMINIOS[0]!,
      funcao: cred.funcao,
    });
    navigate({ to: "/painel" });
  }

  const erroTexto = (campo: string) =>
    erros[campo] ? (
      <p className="mt-1.5 text-sm font-medium text-destructive">{erros[campo]}</p>
    ) : null;

  const inputCls = (campo: string) =>
    `h-12 text-base ${erros[campo] ? "border-destructive" : ""}`;

  const botaoBloqueado = modo === "entrar" && !senhaConfere;

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-primary py-5 text-center text-primary-foreground">
        <h1 className="flex items-center justify-center gap-2 text-2xl font-bold tracking-wide">
          <ShieldCheck className="size-7" aria-hidden /> FK SYSTEM
        </h1>
        <p className="mt-1 text-sm opacity-90">
          Treinamentos para porteiros e síndicos
        </p>
      </div>

      <main className="flex items-start justify-center px-4 py-8 sm:items-center sm:py-16">
        <div className="w-full max-w-[400px] rounded-xl bg-card p-6 shadow-card">
          {erroGeral && (
            <div className="mb-4 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm font-medium text-destructive">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
              {erroGeral}
            </div>
          )}
          {sucessoGeral && (
            <div className="mb-4 flex items-start gap-2 rounded-lg border border-success/30 bg-success/10 p-3 text-sm font-medium text-success">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
              {sucessoGeral}
            </div>
          )}

          <div className="mb-6 grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
            {(["entrar", "criar"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setModo(m);
                  setErros({});
                  setErroGeral("");
                  setSucessoGeral("");
                }}
                className={`rounded-md py-2.5 text-base font-semibold transition-colors ${
                  modo === m
                    ? "bg-primary text-primary-foreground"
                    : "text-navy hover:bg-accent"
                }`}
              >
                {m === "entrar" ? "ENTRAR" : "CADASTRO"}
              </button>
            ))}
          </div>

          <form onSubmit={enviar} noValidate className="space-y-4">
            {modo === "criar" && (
              <div>
                <Label htmlFor="nome" className="text-base">
                  Nome completo
                </Label>
                <Input
                  id="nome"
                  value={form.nome}
                  onChange={(e) => set("nome", e.target.value)}
                  placeholder="Ex.: João da Silva"
                  className={inputCls("nome")}
                />
                {erroTexto("nome")}
              </div>
            )}

            <div>
              <Label htmlFor="email" className="text-base">
                E-mail
              </Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                placeholder="nome@email.com"
                className={inputCls("email")}
              />
              {erroTexto("email")}
            </div>

            <div>
              <Label htmlFor="senha" className="text-base">
                Senha
              </Label>
              <div className="relative">
                <Input
                  id="senha"
                  type={mostrarSenha ? "text" : "password"}
                  value={form.senha}
                  onChange={(e) => set("senha", e.target.value)}
                  placeholder="Mínimo de 6 caracteres"
                  className={`${inputCls("senha")} pr-12 ${
                    modo === "entrar" && form.senha && senhaConfere
                      ? "border-success"
                      : ""
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setMostrarSenha((v) => !v)}
                  aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-2 text-muted-foreground hover:text-primary"
                >
                  {mostrarSenha ? (
                    <EyeOff className="size-5" aria-hidden />
                  ) : (
                    <Eye className="size-5" aria-hidden />
                  )}
                </button>
              </div>
              {erroTexto("senha")}
              {modo === "entrar" && form.senha && senhaConfere && (
                <p className="mt-1.5 flex items-center gap-1 text-sm font-medium text-success">
                  <CheckCircle2 className="size-4" aria-hidden /> Senha confere
                </p>
              )}
            </div>

            {modo === "criar" && (
              <>
                <div>
                  <Label htmlFor="confirmar" className="text-base">
                    Confirmar senha
                  </Label>
                  <Input
                    id="confirmar"
                    type={mostrarSenha ? "text" : "password"}
                    value={form.confirmar}
                    onChange={(e) => set("confirmar", e.target.value)}
                    placeholder="Digite a senha novamente"
                    className={inputCls("confirmar")}
                  />
                  {erroTexto("confirmar")}
                </div>

                <div>
                  <Label htmlFor="telefone" className="text-base">
                    Telefone / WhatsApp
                  </Label>
                  <Input
                    id="telefone"
                    inputMode="tel"
                    value={form.telefone}
                    onChange={(e) => set("telefone", mascaraTel(e.target.value))}
                    placeholder="(11) 91234-5678"
                    className={inputCls("telefone")}
                  />
                  {erroTexto("telefone")}
                </div>

                <div>
                  <Label htmlFor="condominio" className="text-base">
                    Condomínio / Local de trabalho
                  </Label>
                  <Select
                    value={form.condominio}
                    onValueChange={(v) => set("condominio", v)}
                  >
                    <SelectTrigger
                      id="condominio"
                      className={`!h-12 w-full text-base ${erros["condominio"] ? "border-destructive" : ""}`}
                    >
                      <SelectValue placeholder="Escolha o condomínio" />
                    </SelectTrigger>
                    <SelectContent>
                      {CONDOMINIOS.map((c) => (
                        <SelectItem key={c} value={c} className="text-base">
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {erroTexto("condominio")}
                </div>

                <fieldset>
                  <legend className="mb-2 text-base font-medium">
                    Você é porteiro ou síndico?
                  </legend>
                  <div className="grid grid-cols-2 gap-3">
                    {(
                      [
                        ["porteiro", "Porteiro"],
                        ["sindico", "Síndico"],
                      ] as const
                    ).map(([valor, rotulo]) => (
                      <button
                        key={valor}
                        type="button"
                        onClick={() => set("funcao", valor)}
                        aria-pressed={form.funcao === valor}
                        className={`rounded-lg border-2 py-3 text-base font-semibold transition-colors ${
                          form.funcao === valor
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card text-navy hover:border-primary"
                        }`}
                      >
                        {rotulo}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </>
            )}

            <Button
              type="submit"
              disabled={carregando || botaoBloqueado}
              className={`h-12 w-full text-base font-bold ${
                botaoBloqueado
                  ? "bg-muted text-muted-foreground"
                  : "bg-primary text-primary-foreground hover:bg-primary/90"
              }`}
            >
              {carregando && <Loader2 className="size-5 animate-spin" aria-hidden />}
              {carregando
                ? modo === "entrar"
                  ? "Entrando..."
                  : "Cadastrando..."
                : modo === "entrar"
                  ? "ENTRAR"
                  : "CADASTRAR"}
            </Button>

            {botaoBloqueado && (
              <p className="text-center text-sm text-muted-foreground">
                Digite seu e-mail e a senha cadastrada para liberar o botão.
              </p>
            )}
          </form>

          <div className="mt-5 flex flex-col items-center gap-2 text-sm">
            <button
              type="button"
              onClick={() =>
                setSucessoGeral(
                  "Enviamos as instruções de recuperação para o seu e-mail (simulação).",
                )
              }
              className="font-medium text-navy underline underline-offset-4 hover:text-primary"
            >
              Esqueci a senha
            </button>
            <button
              type="button"
              onClick={() => {
                setModo(modo === "entrar" ? "criar" : "entrar");
                setErros({});
                setErroGeral("");
                setSucessoGeral("");
              }}
              className="font-medium text-navy underline underline-offset-4 hover:text-primary"
            >
              {modo === "entrar"
                ? "Ainda não tem conta? CADASTRO"
                : "Já tenho conta. ENTRAR"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

function mascaraTel(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
