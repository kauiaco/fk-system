import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Guard } from "@/components/fk/Guard";
import { TopBar } from "@/components/fk/TopBar";
import { ENDERECOS, INSTRUTORES, NIVEIS, brl, dataPorExtenso } from "@/lib/fk-data";
import { useFk } from "@/lib/fk-store";

export const Route = createFileRoute("/revisao")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Revisar agendamento — FK SYSTEM" },
      {
        name: "description",
        content:
          "Confira nível, data, horário, instrutor e local antes de confirmar o treinamento.",
      },
      { property: "og:title", content: "Revisar agendamento — FK SYSTEM" },
      {
        property: "og:description",
        content: "Recibo digital com todos os dados do treinamento antes do pagamento.",
      },
    ],
  }),
  component: () => (
    <Guard>
      <Revisao />
    </Guard>
  ),
});

function Revisao() {
  const { rascunho, setRascunho, usuario } = useFk();
  const navigate = useNavigate();

  const completo =
    !!rascunho.nivel && !!rascunho.data && !!rascunho.instrutorId && !!rascunho.horario;

  useEffect(() => {
    if (!completo) navigate({ to: "/agendar" });
  }, [completo, navigate]);

  if (!completo || !rascunho.data) return null;

  const nivel = NIVEIS.find((n) => n.id === rascunho.nivel);
  const instrutor = INSTRUTORES.find((i) => i.id === rascunho.instrutorId);
  if (!nivel || !instrutor) return null;
  const condominio = usuario?.condominio ?? "";

  const linhas: [string, string][] = [
    ["Treinamento selecionado", "Treinamento presencial de portaria"],
    ["Nível", `${nivel.titulo} — ${brl(nivel.preco)}`],
    ["Data e horário", `${dataPorExtenso(rascunho.data)}, às ${rascunho.horario}`],
    ["Instrutor responsável", instrutor.nome],
    ["Local do condomínio", `${condominio} — ${ENDERECOS[condominio] ?? ""}`],
  ];

  return (
    <div className="min-h-screen bg-background pb-10">
      <TopBar />
      <main className="mx-auto max-w-2xl px-4 py-6">
        <div className="overflow-hidden rounded-xl bg-card shadow-card">
          <div className="bg-navy p-5 text-navy-foreground">
            <h1 className="text-xl font-bold sm:text-2xl">
              Confirme as informações do agendamento
            </h1>
          </div>

          <dl className="px-5">
            {linhas.map(([rotulo, valor]) => (
              <div
                key={rotulo}
                className="flex flex-col gap-1 border-b border-border py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
              >
                <dt className="text-sm text-muted-foreground">{rotulo}</dt>
                <dd className="text-base font-bold text-primary sm:text-right">{valor}</dd>
              </div>
            ))}
          </dl>

          <div className="p-5">
            <Label htmlFor="obs" className="text-base">
              Observações (opcional)
            </Label>
            <Textarea
              id="obs"
              value={rascunho.observacoes ?? ""}
              onChange={(e) => setRascunho({ observacoes: e.target.value })}
              placeholder="Ex.: entrar pelo portão de serviço, falar com a portaria."
              className="mt-2 min-h-28 text-base"
            />
          </div>

          <div className="flex flex-col gap-3 border-t border-border p-5 sm:flex-row">
            <Button
              variant="outline"
              onClick={() => navigate({ to: "/agendar" })}
              className="h-12 border-navy text-base font-semibold text-navy sm:flex-1"
            >
              Alterar dados
            </Button>
            <Button
              onClick={() => navigate({ to: "/pagamento" })}
              className="h-12 bg-primary text-base font-bold text-primary-foreground hover:bg-primary/90 sm:flex-[2]"
            >
              Ir para o Pagamento
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
