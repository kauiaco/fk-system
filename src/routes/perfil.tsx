import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Guard } from "@/components/fk/Guard";
import { TopBar } from "@/components/fk/TopBar";
import { ENDERECOS } from "@/lib/fk-data";
import { useFk } from "@/lib/fk-store";

export const Route = createFileRoute("/perfil")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Meu perfil — FK SYSTEM" },
      {
        name: "description",
        content: "Consulte seus dados de cadastro e local de trabalho no FK SYSTEM.",
      },
      { property: "og:title", content: "Meu perfil — FK SYSTEM" },
      {
        property: "og:description",
        content: "Dados de cadastro do usuário no FK SYSTEM.",
      },
    ],
  }),
  component: () => (
    <Guard>
      <Perfil />
    </Guard>
  ),
});

function Perfil() {
  const { usuario, resetar } = useFk();
  const [resetando, setResetando] = useState(false);
  const linhas = [
    ["Nome completo", usuario?.nome],
    ["E-mail", usuario?.email],
    ["Telefone / WhatsApp", usuario?.telefone],
    ["Função", usuario?.funcao === "sindico" ? "Síndico" : "Porteiro"],
    ["Condomínio", usuario?.condominio],
    ["Endereço", ENDERECOS[usuario?.condominio ?? ""] ?? "—"],
  ] as const;

  return (
    <div className="min-h-screen bg-background">
      <TopBar />
      <main className="mx-auto max-w-3xl px-4 py-6">
        <Link
          to="/painel"
          className="inline-flex items-center gap-2 text-base font-medium text-navy hover:text-primary"
        >
          <ArrowLeft className="size-5" aria-hidden /> Voltar ao painel
        </Link>
        <h1 className="mt-4 text-2xl font-bold text-navy">Meu perfil</h1>
        <div className="mt-4 overflow-hidden rounded-xl bg-card shadow-soft">
          {linhas.map(([rotulo, valor]) => (
            <div
              key={rotulo}
              className="flex flex-col gap-1 border-b border-border p-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="text-sm text-muted-foreground">{rotulo}</span>
              <span className="text-base font-bold text-primary">{valor}</span>
            </div>
          ))}
        </div>
        <section className="mt-8 border-t border-border pt-6">
          <h2 className="text-lg font-bold">Configurações de demonstração</h2>
          <div className="mt-4 flex flex-col items-start gap-4">
            <Button variant="outline" asChild>
              <Link to="/admin">Abrir administração demonstrativa</Link>
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" disabled={resetando}>
                  Resetar dados de demonstração
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Resetar seus agendamentos?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Os agendamentos e avaliações desta conta serão substituídos pelos exemplos. As
                    outras contas e os bloqueios da agenda não serão alterados.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Manter dados</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={async () => {
                      setResetando(true);
                      try {
                        await resetar();
                        toast.success("Dados de demonstração restaurados.");
                      } catch {
                        toast.error("Não foi possível resetar os dados.");
                      } finally {
                        setResetando(false);
                      }
                    }}
                  >
                    Confirmar reset
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </section>
      </main>
    </div>
  );
}
