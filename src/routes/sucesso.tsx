import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { CheckCircle2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Guard } from "@/components/fk/Guard";
import { dataPorExtenso } from "@/lib/fk-data";
import { useFk } from "@/lib/fk-store";
import { toast } from "sonner";

export const Route = createFileRoute("/sucesso")({
  head: () => ({
    meta: [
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
  const { agendamentos } = useFk();
  const navigate = useNavigate();
  const ultimo = agendamentos[0];

  useEffect(() => {
    console.log("DBG sucesso mount", !!ultimo);
    if (!ultimo) navigate({ to: "/painel" });
  }, [ultimo, navigate]);

  if (!ultimo) return null;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md rounded-xl bg-card p-8 text-center shadow-card">
        <CheckCircle2 className="mx-auto size-20 text-success" aria-hidden />
        <h1 className="mt-4 text-2xl font-bold text-navy sm:text-[28px]">
          Agendamento Realizado!
        </h1>
        <p className="mt-2 text-base text-muted-foreground">
          Enviamos a confirmação para o seu e-mail e WhatsApp.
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
          <Button
            variant="outline"
            onClick={() => toast.success("Comprovante baixado (simulação).")}
            className="h-12 border-navy text-base font-semibold text-navy"
          >
            <Download className="size-5" aria-hidden /> Baixar Comprovante
          </Button>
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
