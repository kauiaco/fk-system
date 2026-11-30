import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Guard } from "@/components/fk/Guard";
import { dataPorExtenso } from "@/lib/fk-data";
import { useFk } from "@/lib/fk-store";
import { Comprovante } from "@/components/fk/Comprovante";

export const Route = createFileRoute("/sucesso")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Agendamento realizado — FK SYSTEM" },
      {
        name: "description",
        content: "Confirmação do treinamento presencial agendado no FK SYSTEM.",
      },
      { property: "og:title", content: "Agendamento realizado — FK SYSTEM" },
      {
        property: "og:description",
        content: "Seu treinamento foi agendado com sucesso.",
      },
    ],
  }),
  component: () => (
    <Guard>
      <Sucesso />
    </Guard>
  ),
});

function Sucesso() {
  const { agendamentos, ultimoId } = useFk();
  const navigate = useNavigate();
  const ultimo = agendamentos.find((a) => a.id === ultimoId);

  useEffect(() => {
    if (!ultimo) navigate({ to: "/painel" });
  }, [ultimo, navigate]);

  if (!ultimo) return null;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md rounded-xl bg-card p-8 text-center shadow-card">
        <CheckCircle2 className="mx-auto size-20 text-success" aria-hidden />
        <h1 className="mt-4 text-2xl font-bold text-navy sm:text-[28px]">Agendamento Realizado!</h1>
        <p className="mt-2 text-base text-muted-foreground">
          {ultimo.status === "pendente"
            ? "Aguardando confirmação do boleto."
            : "Seu treinamento está confirmado."}
        </p>

        <div className="mt-6 space-y-2 rounded-lg bg-background p-4 text-left">
          <p className="text-base">
            <span className="text-muted-foreground">Data: </span>
            <span className="font-bold text-primary">
              {dataPorExtenso(ultimo.data)}, às {ultimo.horario}
            </span>
          </p>
          <p className="text-base">
            <span className="text-muted-foreground">Instrutor: </span>
            <span className="font-bold text-primary">{ultimo.instrutorNome}</span>
          </p>
          <p className="text-base">
            <span className="text-muted-foreground">Local: </span>
            <span className="font-bold text-primary">{ultimo.condominio}</span>
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <Comprovante agendamento={ultimo} />
          <Button
            onClick={() => navigate({ to: "/painel" })}
            className="h-12 bg-primary text-base font-bold text-primary-foreground hover:bg-primary/90"
          >
            Voltar ao Painel
          </Button>
        </div>
      </div>
    </div>
  );
}
