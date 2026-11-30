import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Copy, Loader2, QrCode } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Guard } from "@/components/fk/Guard";
import { TopBar } from "@/components/fk/TopBar";
import { ENDERECOS, INSTRUTORES, NIVEIS, brl } from "@/lib/fk-data";
import { validadeCartaoFutura } from "@/services/agendamentoRules";
import { useFk, type Agendamento } from "@/lib/fk-store";

export const Route = createFileRoute("/pagamento")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Pagamento — FK SYSTEM" },
      {
        name: "description",
        content:
          "Pague seu treinamento por PIX, cartão de crédito ou boleto e conclua o agendamento.",
      },
      { property: "og:title", content: "Pagamento — FK SYSTEM" },
      {
        property: "og:description",
        content: "Escolha a forma de pagamento e conclua o agendamento do treinamento.",
      },
    ],
  }),
  component: () => (
    <Guard>
      <Pagamento />
    </Guard>
  ),
});

const ABAS = [
  { id: "pix", nome: "PIX" },
  { id: "cartao", nome: "Cartão de Crédito" },
  { id: "boleto", nome: "Boleto" },
] as const;

const CODIGO_PIX =
  "00020126580014BR.GOV.BCB.PIX0136fk-system-treinamentos-condominio5204000053039865802BR";

function Pagamento() {
  const { rascunho, usuario, salvarAgendamento, disponivel } = useFk();
  const navigate = useNavigate();
  const [aba, setAba] = useState<(typeof ABAS)[number]["id"]>("pix");
  const [carregando, setCarregando] = useState(false);
  const [finalizado, setFinalizado] = useState(false);
  const [boletoGerado, setBoletoGerado] = useState(false);
  const [segundos, setSegundos] = useState(15 * 60);
  const [cartao, setCartao] = useState({ numero: "", nome: "", validade: "", cvv: "" });
  const [erros, setErros] = useState<Record<string, string>>({});

  const completo =
    !!rascunho.nivel && !!rascunho.data && !!rascunho.instrutorId && !!rascunho.horario;

  useEffect(() => {
    if (!completo && !finalizado) navigate({ to: "/agendar" });
  }, [completo, finalizado, navigate]);

  useEffect(() => {
    const t = setInterval(() => setSegundos((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, []);

  if (!completo && !finalizado) return null;

  const nivel = NIVEIS.find((n) => n.id === rascunho.nivel);
  const instrutor = INSTRUTORES.find((i) => i.id === rascunho.instrutorId);
  if (!nivel || !instrutor) return null;
  const condominio = usuario?.condominio ?? "";

  function validarCartao() {
    const e: Record<string, string> = {};
    if (cartao.numero.replace(/\D/g, "").length !== 16)
      e["numero"] = "Digite os 16 números do cartão";
    if (cartao.nome.trim().length < 3) e["nome"] = "Digite o nome impresso no cartão";
    if (!validadeCartaoFutura(cartao.validade))
      e["validade"] = "Digite uma validade futura no formato MM/AA";
    if (cartao.cvv.length < 3) e["cvv"] = "O código de segurança tem 3 números";
    setErros(e);
    return Object.keys(e).length === 0;
  }

  async function concluir() {
    if (!nivel || !instrutor || !rascunho.nivel || !rascunho.data || !rascunho.horario) return;
    if (!disponivel(rascunho.data, rascunho.horario, instrutor.id)) {
      toast.error("Horário indisponível. Escolha outro.");
      return;
    }
    if (aba === "cartao" && !validarCartao()) return;
    if (aba === "boleto" && !boletoGerado) {
      toast.error("Gere o boleto antes de concluir.");
      return;
    }
    setCarregando(true);
    try {
      const novo: Agendamento = {
        id: rascunho.editandoId ?? crypto.randomUUID(),
        nivel: rascunho.nivel,
        nivelTitulo: nivel.titulo,
        data: rascunho.data,
        horario: rascunho.horario,
        instrutorId: instrutor.id,
        instrutorNome: instrutor.nome,
        condominio,
        endereco: ENDERECOS[condominio] ?? "",
        observacoes: rascunho.observacoes ?? "",
        preco: nivel.preco,
        status: aba === "boleto" ? "pendente" : "confirmado",
        pagamento: ABAS.find((a) => a.id === aba)?.nome,
      };
      await salvarAgendamento(novo);
      setFinalizado(true);
      toast.success(
        rascunho.editandoId
          ? "Treinamento reagendado."
          : aba === "boleto"
            ? "Agendamento salvo. Aguardando confirmação do boleto."
            : "Pagamento simulado concluído e agendamento confirmado.",
      );
      await navigate({ to: "/sucesso" });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível concluir.");
    } finally {
      setCarregando(false);
    }
  }

  const mm = String(Math.floor(segundos / 60)).padStart(2, "0");
  const ss = String(segundos % 60).padStart(2, "0");

  const erroTexto = (c: string) =>
    erros[c] ? <p className="mt-1.5 text-sm font-medium text-destructive">{erros[c]}</p> : null;

  return (
    <div className="min-h-screen bg-background pb-10">
      <TopBar />
      <main className="mx-auto max-w-2xl px-4 py-6">
        <div className="rounded-xl bg-navy p-6 text-navy-foreground shadow-card">
          <p className="text-base opacity-90">Valor total</p>
          <p className="mt-1 text-4xl font-bold">{brl(nivel.preco)}</p>
          <p className="mt-2 text-sm opacity-90">
            Treinamento {nivel.titulo} • {instrutor.nome}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2">
          {ABAS.map((a) => (
            <button
              key={a.id}
              onClick={() => setAba(a.id)}
              aria-pressed={aba === a.id}
              className={`rounded-lg border px-2 py-3 text-sm font-semibold transition-colors sm:text-base ${
                aba === a.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-navy hover:border-primary"
              }`}
            >
              {a.nome}
            </button>
          ))}
        </div>

        <div key={aba} className="fk-step-in mt-5 rounded-xl bg-card p-6 shadow-soft">
          {aba === "pix" && (
            <div className="text-center">
              <div className="mx-auto flex size-48 items-center justify-center rounded-lg border-2 border-border bg-background">
                <QrCode className="size-32 text-navy" aria-hidden />
              </div>
              <p className="mt-4 text-base text-muted-foreground">
                Abra o aplicativo do seu banco e leia o QR Code.
              </p>
              <div className="mt-4 rounded-lg bg-background p-3 text-left">
                <p className="text-sm break-all text-muted-foreground">{CODIGO_PIX}</p>
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  navigator.clipboard?.writeText(CODIGO_PIX);
                  toast.success("Código PIX copiado!");
                }}
                className="mt-3 h-12 w-full border-navy text-base font-semibold text-navy"
              >
                <Copy className="size-5" aria-hidden /> Copiar código
              </Button>
              <p className="mt-3 text-sm font-medium text-destructive">
                Este código vale por {mm}:{ss}
              </p>
            </div>
          )}

          {aba === "cartao" && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="numero" className="text-base">
                  Número do cartão
                </Label>
                <Input
                  id="numero"
                  inputMode="numeric"
                  value={cartao.numero}
                  onChange={(e) => setCartao({ ...cartao, numero: mascaraCartao(e.target.value) })}
                  placeholder="0000 0000 0000 0000"
                  className="h-12 text-base"
                />
                {erroTexto("numero")}
              </div>
              <div>
                <Label htmlFor="nomecartao" className="text-base">
                  Nome impresso no cartão
                </Label>
                <Input
                  id="nomecartao"
                  value={cartao.nome}
                  onChange={(e) => setCartao({ ...cartao, nome: e.target.value.toUpperCase() })}
                  placeholder="JOAO DA SILVA"
                  className="h-12 text-base"
                />
                {erroTexto("nome")}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="validade" className="text-base">
                    Validade
                  </Label>
                  <Input
                    id="validade"
                    inputMode="numeric"
                    value={cartao.validade}
                    onChange={(e) =>
                      setCartao({ ...cartao, validade: mascaraValidade(e.target.value) })
                    }
                    placeholder="MM/AA"
                    className="h-12 text-base"
                  />
                  {erroTexto("validade")}
                </div>
                <div>
                  <Label htmlFor="cvv" className="text-base">
                    Código de segurança
                  </Label>
                  <Input
                    id="cvv"
                    inputMode="numeric"
                    value={cartao.cvv}
                    onChange={(e) =>
                      setCartao({
                        ...cartao,
                        cvv: e.target.value.replace(/\D/g, "").slice(0, 4),
                      })
                    }
                    placeholder="123"
                    className="h-12 text-base"
                  />
                  {erroTexto("cvv")}
                </div>
              </div>
            </div>
          )}

          {aba === "boleto" && (
            <div>
              <p className="text-base text-muted-foreground">
                O boleto vence em 3 dias úteis. O agendamento fica como “Pendente” até a confirmação
                do pagamento.
              </p>
              {!boletoGerado ? (
                <Button
                  onClick={() => {
                    setBoletoGerado(true);
                    toast.success("Boleto gerado com sucesso.");
                  }}
                  className="mt-4 h-12 w-full bg-primary text-base font-bold text-primary-foreground hover:bg-primary/90"
                >
                  Gerar Boleto
                </Button>
              ) : (
                <div className="mt-4">
                  <div className="rounded-lg bg-background p-3">
                    <p className="text-sm break-all text-muted-foreground">
                      34191.79001 01043.510047 91020.150008 5 98770000{nivel.preco}00
                    </p>
                  </div>
                  <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                    <Button
                      variant="outline"
                      onClick={() => toast.success("Código de barras copiado!")}
                      className="h-12 border-navy text-base text-navy sm:flex-1"
                    >
                      <Copy className="size-5" aria-hidden /> Copiar código
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => toast.success("Boleto baixado (simulação).")}
                      className="h-12 border-navy text-base text-navy sm:flex-1"
                    >
                      Baixar boleto
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <Button
          onClick={() => void concluir()}
          disabled={carregando}
          className="mt-6 h-14 w-full bg-primary text-lg font-bold text-primary-foreground hover:bg-primary/90"
        >
          {carregando && <Loader2 className="size-5 animate-spin" aria-hidden />}
          {carregando ? "Processando..." : "Concluir Agendamento"}
        </Button>
      </main>
    </div>
  );
}

function mascaraCartao(v: string) {
  return (
    v
      .replace(/\D/g, "")
      .slice(0, 16)
      .match(/.{1,4}/g)
      ?.join(" ") ?? ""
  );
}

function mascaraValidade(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 4);
  return d.length <= 2 ? d : `${d.slice(0, 2)}/${d.slice(2)}`;
}
