import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { LockKeyhole, UnlockKeyhole, Check, CalendarCheck } from "lucide-react";
import { toast } from "sonner";
import { Guard } from "@/components/fk/Guard";
import { TopBar } from "@/components/fk/TopBar";
import { StatusBadge } from "@/components/fk/StatusBadge";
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useFk } from "@/lib/fk-store";
import { CONDOMINIOS, HORARIOS, INSTRUTORES, dataCurta, toISO } from "@/lib/fk-data";
import { agendamentoService } from "@/services/agendamentoService";
export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Agenda administrativa demonstrativa — FK SYSTEM" },
      {
        name: "description",
        content:
          "Simulador local de gestão de treinamentos, boletos e disponibilidade no FK SYSTEM.",
      },
      { property: "og:title", content: "Agenda administrativa demonstrativa — FK SYSTEM" },
      {
        property: "og:description",
        content: "Agenda consolidada de treinamentos e gestão demonstrativa de horários.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <Guard>
      <Admin />
    </Guard>
  ),
});
function Admin() {
  const { agenda, bloqueios, atualizar } = useFk();
  const [dia, setDia] = useState(() => toISO(new Date()));
  const [modo, setModo] = useState("semana");
  const [condominio, setCondominio] = useState("todos");
  const [instrutor, setInstrutor] = useState(INSTRUTORES[0]?.id ?? "ana");
  const [ocupado, setOcupado] = useState(false);
  const fim = new Date(`${dia}T12:00:00`);
  fim.setDate(fim.getDate() + (modo === "semana" ? 6 : 0));
  const filtrados = agenda
    .filter(
      (a) =>
        a.data >= dia &&
        a.data <= toISO(fim) &&
        (condominio === "todos" || a.condominio === condominio),
    )
    .sort((a, b) => `${a.data}${a.horario}`.localeCompare(`${b.data}${b.horario}`));
  const dias = [...new Set(filtrados.map((a) => a.data))];
  async function executar(acao: () => Promise<void>, mensagem: string) {
    setOcupado(true);
    try {
      await acao();
      await atualizar();
      toast.success(mensagem);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível salvar.");
    } finally {
      setOcupado(false);
    }
  }
  return (
    <div className="min-h-screen bg-background pb-12">
      <TopBar />
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Link to="/perfil" className="text-primary underline">
          Voltar ao perfil
        </Link>
        <h1 className="mt-4 text-2xl font-bold text-navy">Agenda administrativa</h1>
        <p className="mt-2 border-l-4 border-warning bg-warning/10 p-3 text-sm text-foreground">
          Demonstração local: disponível para qualquer conta conectada neste navegador. Não há
          permissões administrativas reais nem compartilhamento entre dispositivos.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="dia-admin">Data inicial</Label>
            <Input
              id="dia-admin"
              type="date"
              value={dia}
              onChange={(e) => {
                if (e.target.value) setDia(e.target.value);
              }}
            />
          </div>
          <div>
            <Label>Período</Label>
            <Tabs value={modo} onValueChange={setModo}>
              <TabsList>
                <TabsTrigger value="dia">Dia</TabsTrigger>
                <TabsTrigger value="semana">Semana</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <div>
            <Label htmlFor="cond-admin">Condomínio</Label>
            <Select value={condominio} onValueChange={setCondominio}>
              <SelectTrigger id="cond-admin" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os condomínios</SelectItem>
                {CONDOMINIOS.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <section className="mt-8">
          <h2 className="text-xl font-bold">Treinamentos ({filtrados.length})</h2>
          {!dias.length && (
            <p className="py-8 text-muted-foreground">Nenhum treinamento neste período.</p>
          )}
          {dias.map((d) => (
            <div key={d} className="mt-5">
              <h3 className="border-b border-border pb-2 font-bold text-primary">{dataCurta(d)}</h3>
              <div className="divide-y divide-border">
                {filtrados
                  .filter((a) => a.data === d)
                  .map((a) => (
                    <article
                      key={`${a.usuarioEmail}-${a.id}`}
                      className="flex flex-col justify-between gap-4 py-4 sm:flex-row"
                    >
                      <div className="min-w-0">
                        <p className="font-bold">
                          {a.horario} · {a.nivelTitulo}
                        </p>
                        <p className="break-words text-sm">
                          {a.alunoNome} · {a.condominio}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {a.instrutorNome} · {a.pagamento ?? "Não informado"}
                        </p>
                        <div className="mt-2">
                          <StatusBadge status={a.status} />
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-col gap-2">
                        {a.status === "pendente" && a.pagamento === "Boleto" && (
                          <Button
                            disabled={ocupado}
                            onClick={() =>
                              void executar(
                                () =>
                                  agendamentoService.statusDemonstracao(
                                    a.usuarioEmail ?? "",
                                    a.id,
                                    "confirmado",
                                  ),
                                "Boleto confirmado.",
                              )
                            }
                          >
                            <Check aria-hidden />
                            Confirmar boleto
                          </Button>
                        )}
                        {a.status === "confirmado" && (
                          <Button
                            variant="outline"
                            disabled={ocupado || new Date(`${a.data}T${a.horario}:00`) > new Date()}
                            onClick={() =>
                              void executar(
                                () =>
                                  agendamentoService.statusDemonstracao(
                                    a.usuarioEmail ?? "",
                                    a.id,
                                    "concluido",
                                  ),
                                "Treinamento concluído.",
                              )
                            }
                          >
                            <CalendarCheck aria-hidden />
                            Marcar concluído
                          </Button>
                        )}
                      </div>
                    </article>
                  ))}
              </div>
            </div>
          ))}
        </section>
        <section className="mt-8 border-t border-border pt-6">
          <h2 className="text-xl font-bold">Disponibilidade do instrutor</h2>
          <div className="mt-4 max-w-md">
            <Label htmlFor="instrutor-admin">Instrutor · {dataCurta(dia)}</Label>
            <Select value={instrutor} onValueChange={setInstrutor}>
              <SelectTrigger id="instrutor-admin" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {INSTRUTORES.map((i) => (
                  <SelectItem key={i.id} value={i.id}>
                    {i.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {HORARIOS.map((h) => {
              const bloqueio = bloqueios.find(
                (b) => b.data === dia && b.horario === h && b.instrutorId === instrutor,
              );
              const livre = agendamentoService.disponivel(
                { contas: { todos: agenda }, bloqueios },
                dia,
                h,
                instrutor,
              );
              const ocupadoAgenda = agenda.some(
                (a) =>
                  a.data === dia &&
                  a.horario === h &&
                  a.instrutorId === instrutor &&
                  ["pendente", "confirmado"].includes(a.status),
              );
              return (
                <Button
                  key={h}
                  variant={livre ? "outline" : "secondary"}
                  disabled={ocupado || ocupadoAgenda || new Date(`${dia}T${h}:00`) <= new Date()}
                  className="h-16 flex-col gap-1"
                  title={
                    ocupadoAgenda
                      ? "Horário já reservado"
                      : livre
                        ? "Bloquear horário"
                        : "Liberar horário"
                  }
                  aria-label={`${livre ? "Bloquear" : "Liberar"} ${h}`}
                  onClick={() =>
                    void executar(
                      () =>
                        agendamentoService.bloquearDemonstracao({
                          data: dia,
                          horario: h,
                          instrutorId: instrutor,
                          bloqueado: livre,
                        }),
                      livre ? "Horário bloqueado." : "Horário liberado.",
                    )
                  }
                >
                  <span className="flex items-center gap-2">
                    {livre ? (
                      <UnlockKeyhole className="size-4" />
                    ) : (
                      <LockKeyhole className="size-4" />
                    )}
                    {h}
                  </span>
                  <span className="text-xs">
                    {ocupadoAgenda
                      ? "Reservado"
                      : bloqueio?.bloqueado
                        ? "Bloqueado"
                        : livre
                          ? "Livre"
                          : "Indisponível"}
                  </span>
                </Button>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
