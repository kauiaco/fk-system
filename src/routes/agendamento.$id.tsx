import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, CalendarClock, Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Guard } from "@/components/fk/Guard";
import { TopBar } from "@/components/fk/TopBar";
import { StatusBadge } from "@/components/fk/StatusBadge";
import { brl, dataPorExtenso } from "@/lib/fk-data";
import { useFk } from "@/lib/fk-store";
import { Comprovante } from "@/components/fk/Comprovante";
import { Avaliacao } from "@/components/fk/Avaliacao";
import { podeAlterar } from "@/services/agendamentoRules";
import { toast } from "sonner";

export const Route = createFileRoute("/agendamento/$id")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Detalhes do agendamento — FK SYSTEM" },
      {
        name: "description",
        content: "Veja os detalhes do treinamento agendado e cancele ou reagende quando precisar.",
      },
      { property: "og:title", content: "Detalhes do agendamento — FK SYSTEM" },
      {
        property: "og:description",
        content: "Detalhes, cancelamento e reagendamento do treinamento presencial.",
      },
    ],
  }),
  component: () => (
    <Guard>
      <Detalhes />
    </Guard>
  ),
});

function Detalhes() {
  const { id } = Route.useParams();
  const { agendamentos, cancelarAgendamento, setRascunho } = useFk();
  const navigate = useNavigate();
  const [cancelando, setCancelando] = useState(false);
  const ag = agendamentos.find((a) => a.id === id);

  if (!ag) {
    return (
      <div className="min-h-screen bg-background">
        <TopBar />
        <main className="mx-auto max-w-2xl px-4 py-10 text-center">
          <p className="text-lg font-semibold text-navy">Este agendamento não foi encontrado.</p>
          <Button
            onClick={() => navigate({ to: "/painel" })}
            className="mt-4 h-12 bg-primary px-8 text-base font-bold text-primary-foreground"
          >
            Voltar ao painel
          </Button>
        </main>
      </div>
    );
  }

  const linhas: [string, string][] = [
    ["Nível", ag.nivelTitulo],
    ["Data e horário", `${dataPorExtenso(ag.data)}, às ${ag.horario}`],
    ["Instrutor responsável", ag.instrutorNome],
    ["Local", `${ag.condominio} — ${ag.endereco}`],
    ["Valor", brl(ag.preco)],
    ["Forma de pagamento", ag.pagamento ?? "—"],
    ["Observações", ag.observacoes || "Nenhuma"],
  ];

  const permitido = podeAlterar(ag);
  const ativo = ag.status === "confirmado" || ag.status === "pendente";

  function reagendar() {
    if (!ag || !podeAlterar(ag)) {
      toast.error("Reagendamento exige pelo menos 24 horas de antecedência.");
      return;
    }
    setRascunho({
      nivel: ag.nivel,
      data: ag.data,
      instrutorId: ag.instrutorId,
      horario: undefined,
      observacoes: ag.observacoes,
      editandoId: ag.id,
    });
    navigate({ to: "/agendar" });
  }

  return (
    <div className="min-h-screen bg-background pb-10">
      <TopBar />
      <main className="mx-auto max-w-2xl px-4 py-6">
        <button
          onClick={() => navigate({ to: "/painel" })}
          className="inline-flex items-center gap-2 text-base font-medium text-navy hover:text-primary"
        >
          <ArrowLeft className="size-5" aria-hidden /> Voltar ao painel
        </button>

        <div className="mt-4 overflow-hidden rounded-xl bg-card shadow-card">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 bg-navy p-5 text-navy-foreground">
            <h1 className="min-w-0 truncate text-xl font-bold sm:text-2xl">
              Treinamento {ag.nivelTitulo}
            </h1>
            <StatusBadge status={ag.status} />
          </div>

          <dl className="px-5">
            {linhas.map(([rotulo, valor]) => (
              <div
                key={rotulo}
                className="flex flex-col gap-1 border-b border-border py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
              >
                <dt className="text-sm text-muted-foreground">{rotulo}</dt>
                <dd className="text-base font-bold text-primary sm:text-right">{valor}</dd>
              </div>
            ))}
          </dl>

          {ativo && (
            <div className="border-t border-border p-5">
              <p
                className={`mb-4 text-sm ${permitido ? "text-muted-foreground" : "text-destructive"}`}
                role={permitido ? undefined : "alert"}
              >
                {permitido
                  ? "Cancelamento e reagendamento exigem pelo menos 24 horas de antecedência."
                  : "Faltam menos de 24 horas: cancelamento e reagendamento indisponíveis."}
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      disabled={!permitido || cancelando}
                      className="h-12 border-destructive text-base font-semibold text-destructive hover:bg-destructive/10 sm:flex-1"
                    >
                      {cancelando && <Loader2 className="size-5 animate-spin" aria-hidden />}
                      Cancelar treinamento
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle className="text-xl">
                        Deseja mesmo cancelar?
                      </AlertDialogTitle>
                      <AlertDialogDescription className="text-base">
                        O treinamento de {dataPorExtenso(ag.data)} às {ag.horario} será cancelado.
                        Você poderá agendar outro depois.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="h-12 text-base">Não, manter</AlertDialogCancel>
                      <AlertDialogAction
                        className="h-12 bg-destructive text-base text-destructive-foreground hover:bg-destructive/90"
                        onClick={async () => {
                          setCancelando(true);
                          try {
                            await cancelarAgendamento(ag.id);
                            toast.success("Treinamento cancelado.");
                          } catch (e) {
                            toast.error(
                              e instanceof Error ? e.message : "Não foi possível cancelar.",
                            );
                          } finally {
                            setCancelando(false);
                          }
                        }}
                      >
                        Sim, cancelar
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <Button
                  disabled={!permitido || cancelando}
                  onClick={reagendar}
                  className="h-12 bg-primary text-base font-bold text-primary-foreground hover:bg-primary/90 sm:flex-1"
                >
                  <CalendarClock className="size-5" aria-hidden /> Reagendar
                </Button>
              </div>
            </div>
          )}
          <div className="px-5 pb-5">
            {ag.status === "concluido" && <Avaliacao agendamento={ag} />}
            <Comprovante agendamento={ag} />
          </div>
        </div>
      </main>
    </div>
  );
}
