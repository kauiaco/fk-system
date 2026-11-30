import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { CalendarPlus, CalendarX2, ChevronRight, Clock, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Guard } from "@/components/fk/Guard";
import { TopBar } from "@/components/fk/TopBar";
import { StatusBadge } from "@/components/fk/StatusBadge";
import { dataPorExtenso } from "@/lib/fk-data";
import { useFk } from "@/lib/fk-store";

export const Route = createFileRoute("/painel")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Painel — FK SYSTEM" },
      {
        name: "description",
        content:
          "Veja seus treinamentos agendados e agende um novo treinamento presencial no FK SYSTEM.",
      },
      { property: "og:title", content: "Painel — FK SYSTEM" },
      {
        property: "og:description",
        content: "Acompanhe seus treinamentos agendados de portaria e gestão condominial.",
      },
    ],
  }),
  component: () => (
    <Guard>
      <Painel />
    </Guard>
  ),
});

function Painel() {
  const { usuario, agendamentos, limparRascunho } = useFk();
  const navigate = useNavigate();
  const [status, setStatus] = useState("todos");
  const [busca, setBusca] = useState("");
  const normalizar = (v: string) =>
    v
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const filtrados = agendamentos.filter(
    (a) =>
      (status === "todos" || a.status === status) &&
      normalizar(`${a.instrutorNome} ${a.nivelTitulo}`).includes(normalizar(busca)),
  );

  const novoAgendamento = () => {
    limparRascunho();
    navigate({ to: "/agendar" });
  };

  return (
    <div className="min-h-screen bg-background pb-16">
      <TopBar />
      <main className="mx-auto max-w-5xl px-4 py-6">
        <section className="rounded-xl bg-primary p-6 text-primary-foreground shadow-card">
          <CalendarPlus className="size-9" aria-hidden />
          <h1 className="mt-3 text-2xl font-bold sm:text-[28px]">Agende um novo treinamento</h1>
          <p className="mt-2 max-w-xl text-base opacity-90">
            Escolha o nível, o dia, o instrutor e o horário em 4 passos simples.
            {usuario?.condominio ? ` Local: ${usuario.condominio}.` : ""}
          </p>
          <Button
            onClick={novoAgendamento}
            className="mt-5 h-12 w-full bg-card text-base font-bold text-primary hover:bg-card/90 sm:w-auto sm:px-8"
          >
            Agendar Novo Treinamento
          </Button>
        </section>

        <section className="mt-8">
          <h2 className="text-xl font-bold text-navy sm:text-2xl">Meus agendamentos</h2>

          <div className="mt-4 space-y-3">
            <Input
              aria-label="Buscar por instrutor ou nível"
              placeholder="Buscar instrutor ou nível"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="h-12"
            />
            <Tabs value={status} onValueChange={setStatus}>
              <TabsList className="flex h-auto flex-wrap justify-start">
                {[
                  ["todos", "Todos"],
                  ["confirmado", "Confirmados"],
                  ["pendente", "Pendentes"],
                  ["concluido", "Concluídos"],
                  ["cancelado", "Cancelados"],
                ].map(([valor, nome]) => (
                  <TabsTrigger key={valor} value={valor ?? "todos"}>
                    {nome}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
          {filtrados.length === 0 ? (
            <div className="mt-4 rounded-xl bg-card p-8 text-center shadow-soft">
              <CalendarX2 className="mx-auto size-14 text-muted-foreground" aria-hidden />
              <p className="mt-4 text-lg font-semibold text-navy">
                {agendamentos.length
                  ? "Nenhum agendamento encontrado"
                  : "Você ainda não tem treinamentos agendados"}
              </p>
              <p className="mt-1 text-base text-muted-foreground">
                {agendamentos.length
                  ? "Tente outro filtro ou busca."
                  : "Agende seu primeiro treinamento."}
              </p>
              <Button
                onClick={novoAgendamento}
                className="mt-5 h-12 bg-primary px-8 text-base font-bold text-primary-foreground hover:bg-primary/90"
              >
                Agendar treinamento
              </Button>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {filtrados.map((a) => (
                <Link
                  key={a.id}
                  to="/agendamento/$id"
                  params={{ id: a.id }}
                  className="group flex overflow-hidden rounded-xl bg-card shadow-soft transition-shadow hover:shadow-lifted"
                >
                  <span className="w-1.5 shrink-0 bg-primary" aria-hidden />
                  <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4">
                    <div className="min-w-0">
                      <p className="truncate text-lg font-bold text-primary">
                        Treinamento {a.nivelTitulo}
                      </p>
                      <p className="mt-1 text-base text-navy">{dataPorExtenso(a.data)}</p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="size-4" aria-hidden /> {a.horario}
                        </span>
                        <span className="inline-flex min-w-0 items-center gap-1">
                          <User className="size-4 shrink-0" aria-hidden />
                          <span className="truncate">{a.instrutorNome}</span>
                        </span>
                      </p>
                      <div className="mt-3">
                        <StatusBadge status={a.status} />
                      </div>
                    </div>
                    <ChevronRight
                      className="size-6 shrink-0 text-muted-foreground group-hover:text-primary"
                      aria-hidden
                    />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
