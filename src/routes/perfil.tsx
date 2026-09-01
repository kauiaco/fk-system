import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Guard } from "@/components/fk/Guard";
import { TopBar } from "@/components/fk/TopBar";
import { ENDERECOS } from "@/lib/fk-data";
import { useFk } from "@/lib/fk-store";

export const Route = createFileRoute("/perfil")({
  head: () => ({
    meta: [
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
  const { usuario } = useFk();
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
      </main>
    </div>
  );
}
