import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  ShieldAlert,
  Siren,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Guard } from "@/components/fk/Guard";
import { TopBar } from "@/components/fk/TopBar";
import {
  HORARIOS,
  INSTRUTORES,
  NIVEIS,
  diaAbreviado,
  diaDisponivel,
  dataPorExtenso,
  horarioDisponivel,
  toISO,
  type Nivel,
} from "@/lib/fk-data";
import { useFk } from "@/lib/fk-store";

export const Route = createFileRoute("/agendar")({
  head: () => ({
    meta: [
      { title: "Agendar treinamento — FK SYSTEM" },
      {
        name: "description",
        content:
          "Escolha nível, dia, instrutor e horário do seu treinamento presencial em 4 passos simples.",
      },
      { property: "og:title", content: "Agendar treinamento — FK SYSTEM" },
      {
        property: "og:description",
        content: "Fluxo guiado de agendamento em quatro passos no FK SYSTEM.",
      },
    ],
  }),
  component: () => (
    <Guard>
      <Agendar />
    </Guard>
  ),
});

const ICONES = {
  basico: GraduationCap,
  intermediario: ShieldAlert,
  avancado: Siren,
} as const;

const PASSOS = ["Nível", "Dia", "Profissional", "Horário"];

function Agendar() {
  const { rascunho, setRascunho } = useFk();
  const navigate = useNavigate();
  const [passo, setPasso] = useState(0);
  const [semana, setSemana] = useState(0);

  const nivel = rascunho.nivel;
  const data = rascunho.data;
  const instrutorId = rascunho.instrutorId;
  const horario = rascunho.horario;

  const dias = useMemo(() => {
    const base = new Date();
    base.setHours(0, 0, 0, 0);
    base.setDate(base.getDate() - ((base.getDay() + 6) % 7) + semana * 7);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      return d;
    });
  }, [semana]);

  const podeAvancar = [!!nivel, !!data, !!instrutorId, !!horario][passo];

  function avancar() {
    if (passo < 3) setPasso(passo + 1);
    else navigate({ to: "/revisao" });
  }

  return (
    <div className="min-h-screen bg-background pb-28">
      <TopBar />

      <div className="sticky top-[64px] z-30 bg-navy px-4 py-3 text-navy-foreground">
        <ol className="mx-auto flex max-w-3xl items-center gap-2">
          {PASSOS.map((nome, i) => (
            <li key={nome} className="flex min-w-0 flex-1 items-center gap-2">
              <span
                className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                  i < passo
                    ? "bg-success text-success-foreground"
                    : i === passo
                      ? "bg-primary-foreground text-primary"
                      : "bg-primary/60 text-primary-foreground/80"
                }`}
              >
                {i < passo ? <Check className="size-4" aria-hidden /> : i + 1}
              </span>
              <span
                className={`hidden truncate text-sm sm:inline ${i === passo ? "font-bold" : "opacity-80"}`}
              >
                {nome}
              </span>
            </li>
          ))}
        </ol>
        <p className="mx-auto mt-2 max-w-3xl text-sm sm:hidden">
          Passo {passo + 1} de 4 — {PASSOS[passo]}
        </p>
      </div>

      <main className="mx-auto max-w-3xl px-4 py-6">
        {passo > 0 ? (
          <button
            onClick={() => setPasso(passo - 1)}
            className="mb-4 inline-flex items-center gap-2 text-base font-medium text-navy hover:text-primary"
          >
            <ArrowLeft className="size-5" aria-hidden /> Voltar
          </button>
        ) : (
          <button
            onClick={() => navigate({ to: "/painel" })}
            className="mb-4 inline-flex items-center gap-2 text-base font-medium text-navy hover:text-primary"
          >
            <ArrowLeft className="size-5" aria-hidden /> Voltar ao painel
          </button>
        )}

        <div key={passo} className="fk-step-in">
          {passo === 0 && (
            <section>
              <h1 className="text-2xl font-bold text-navy">
                Qual nível de treinamento você quer?
              </h1>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                {NIVEIS.map((n) => {
                  const Icone = ICONES[n.id as Nivel];
                  const ativo = nivel === n.id;
                  return (
                    <button
                      key={n.id}
                      onClick={() => setRascunho({ nivel: n.id })}
                      aria-pressed={ativo}
                      className={`rounded-xl border-2 p-5 text-left shadow-soft transition-colors ${
                        ativo
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-transparent bg-card hover:border-primary"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <Icone className="size-7" aria-hidden />
                        {ativo && <Check className="size-6" aria-hidden />}
                      </div>
                      <h2
                        className={`mt-3 text-xl font-bold ${ativo ? "" : "text-primary"}`}
                      >
                        {n.titulo}
                      </h2>
                      <p
                        className={`mt-1 text-base ${ativo ? "opacity-90" : "text-muted-foreground"}`}
                      >
                        {n.descricao}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {passo === 1 && (
            <section>
              <h1 className="text-2xl font-bold text-navy">Escolha o dia</h1>
              <div className="mt-4 flex items-center justify-between gap-3">
                <Button
                  variant="outline"
                  onClick={() => setSemana((s) => s - 1)}
                  disabled={semana <= 0}
                  className="h-12 border-navy text-base text-navy"
                >
                  <ChevronLeft className="size-5" aria-hidden /> Semana anterior
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setSemana((s) => s + 1)}
                  className="h-12 border-navy text-base text-navy"
                >
                  Próxima <ChevronRight className="size-5" aria-hidden />
                </Button>
              </div>

              <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                {dias.map((d) => {
                  const iso = toISO(d);
                  const livre = diaDisponivel(d);
                  const ativo = data === iso;
                  return (
                    <button
                      key={iso}
                      disabled={!livre}
                      onClick={() => setRascunho({ data: iso })}
                      className={`min-w-[84px] shrink-0 rounded-xl border-2 p-3 text-center transition-colors ${
                        ativo
                          ? "border-primary bg-primary text-primary-foreground"
                          : livre
                            ? "border-border bg-card text-navy hover:border-primary"
                            : "cursor-not-allowed border-border bg-muted text-muted-foreground opacity-60"
                      }`}
                    >
                      <span className="block text-sm font-medium">
                        {diaAbreviado(d)}
                      </span>
                      <span className="mt-1 block text-2xl font-bold">
                        {d.getDate()}
                      </span>
                      <span className="mt-1 block text-xs">
                        {livre ? "vagas" : "sem vagas"}
                      </span>
                    </button>
                  );
                })}
              </div>

              <p className="mt-4 text-lg font-semibold text-primary">
                {data
                  ? dataPorExtenso(data)
                  : "Toque em um dia disponível para continuar"}
              </p>
            </section>
          )}

          {passo === 2 && (
            <section>
              <h1 className="text-2xl font-bold text-navy">
                Escolha o profissional
              </h1>
              <div className="mt-4 space-y-4">
                {INSTRUTORES.map((p) => {
                  const ativo = instrutorId === p.id;
                  return (
                    <div
                      key={p.id}
                      className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-xl border-2 bg-card p-4 shadow-soft ${
                        ativo ? "border-primary" : "border-transparent"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground">
                          {p.iniciais}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-lg font-bold text-primary">
                            {p.nome}
                          </p>
                          <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                            <Star
                              className="size-4 fill-warning text-warning"
                              aria-hidden
                            />
                            {p.nota.toFixed(1)} de avaliação
                          </p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {p.especialidades.map((e) => (
                              <span
                                key={e}
                                className="rounded-full bg-accent px-3 py-1 text-sm text-accent-foreground"
                              >
                                {e}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <Button
                        variant={ativo ? "default" : "outline"}
                        onClick={() => setRascunho({ instrutorId: p.id })}
                        className={`h-11 shrink-0 text-base ${
                          ativo
                            ? "bg-primary text-primary-foreground"
                            : "border-navy text-navy"
                        }`}
                      >
                        {ativo ? "Selecionado" : "Selecionar"}
                      </Button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {passo === 3 && (
            <section>
              <h1 className="text-2xl font-bold text-navy">Escolha o horário</h1>
              <p className="mt-1 text-base text-muted-foreground">
                {data ? dataPorExtenso(data) : ""}
              </p>
              <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
                {HORARIOS.map((h) => {
                  const livre = data ? horarioDisponivel(data, h) : false;
                  const ativo = horario === h;
                  return (
                    <button
                      key={h}
                      disabled={!livre}
                      onClick={() => setRascunho({ horario: h })}
                      className={`h-12 rounded-lg border-2 text-base font-semibold transition-colors ${
                        ativo
                          ? "border-primary bg-primary text-primary-foreground"
                          : livre
                            ? "border-primary bg-card text-primary hover:bg-accent"
                            : "cursor-not-allowed border-border bg-muted text-muted-foreground opacity-60"
                      }`}
                    >
                      {h}
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </main>

      <div className="fixed inset-x-0 bottom-0 border-t border-border bg-card p-4 shadow-lifted">
        <div className="mx-auto max-w-3xl">
          <Button
            onClick={avancar}
            disabled={!podeAvancar}
            className="h-12 w-full bg-primary text-base font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {passo < 3 ? "Continuar" : "Revisar Agendamento"}
          </Button>
        </div>
      </div>
    </div>
  );
}
