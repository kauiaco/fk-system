import { ENDERECOS, horarioDisponivel, toISO, type Nivel } from "@/lib/fk-data";
import { mediaNotas, podeAlterar } from "./agendamentoRules";
export type StatusAgendamento = "confirmado" | "pendente" | "concluido" | "cancelado";
export type Agendamento = {
  id: string;
  nivel: Nivel;
  nivelTitulo: string;
  data: string;
  horario: string;
  instrutorId: string;
  instrutorNome: string;
  condominio: string;
  endereco: string;
  observacoes: string;
  preco: number;
  status: StatusAgendamento;
  pagamento?: string | undefined;
  alunoNome?: string;
  usuarioEmail?: string;
  avaliacao?: { nota: number; comentario: string };
};
export type Bloqueio = { data: string; horario: string; instrutorId: string; bloqueado: boolean };
type Banco = { contas: Record<string, Agendamento[]>; bloqueios: Bloqueio[] };
const KEY = "fk-agendamentos-v2";
const delay = () => new Promise<void>((resolve) => setTimeout(resolve, 180));
const emailKey = (email: string) => email.trim().toLowerCase();
function ler(): Banco {
  const raw = localStorage.getItem(KEY);
  return raw ? (JSON.parse(raw) as Banco) : { contas: {}, bloqueios: [] };
}
function gravar(b: Banco) {
  localStorage.setItem(KEY, JSON.stringify(b));
  window.dispatchEvent(new Event("fk-agendamentos"));
}
function demonstracao(email: string, nome: string, condominio: string): Agendamento[] {
  return [5, -12].map((delta, i) => {
    const d = new Date();
    d.setDate(d.getDate() + delta);
    return {
      id: `demo-${emailKey(email)}-${i}`,
      usuarioEmail: emailKey(email),
      alunoNome: nome,
      nivel: i ? "intermediario" : "basico",
      nivelTitulo: i ? "Intermediário" : "Básico",
      data: toISO(d),
      horario: i ? "14:00" : "09:00",
      instrutorId: i ? "carlos" : "ana",
      instrutorNome: i ? "Carlos Henrique Dias" : "Ana Beatriz Moraes",
      condominio,
      endereco: ENDERECOS[condominio] ?? "",
      observacoes: "",
      preco: i ? 180 : 120,
      status: i ? "concluido" : "confirmado",
    };
  });
}
export const agendamentoService = {
  async inicializar(email: string, nome: string, condominio: string) {
    await delay();
    const b = ler();
    const key = emailKey(email);
    if (!b.contas[key]) {
      const antigo = JSON.parse(localStorage.getItem("fk-system-state-v1") ?? "{}") as {
        usuario?: { email?: string };
        agendamentos?: Agendamento[];
      };
      b.contas[key] =
        antigo.usuario?.email &&
        emailKey(antigo.usuario.email) === key &&
        antigo.agendamentos?.length
          ? antigo.agendamentos.map((a) => ({ ...a, usuarioEmail: key, alunoNome: nome }))
          : demonstracao(email, nome, condominio);
      gravar(b);
    }
    return b.contas[key] ?? [];
  },
  async listar(email: string) {
    await delay();
    return ler().contas[emailKey(email)] ?? [];
  },
  async consolidar() {
    await delay();
    const b = ler();
    return { agendamentos: Object.values(b.contas).flat(), bloqueios: b.bloqueios };
  },
  async salvar(email: string, nome: string, a: Agendamento) {
    await delay();
    const b = ler();
    const key = emailKey(email);
    const lista = b.contas[key] ?? [];
    const antigo = lista.find((x) => x.id === a.id);
    if (antigo && !podeAlterar(antigo))
      throw new Error("Alterações exigem pelo menos 24 horas de antecedência.");
    if (!this.disponivel(b, a.data, a.horario, a.instrutorId, a.id))
      throw new Error("Este horário não está mais disponível. Escolha outro horário.");
    const novo = { ...a, usuarioEmail: key, alunoNome: nome };
    b.contas[key] = [novo, ...lista.filter((x) => x.id !== a.id)];
    gravar(b);
    return novo;
  },
  async cancelar(email: string, id: string) {
    await delay();
    const b = ler();
    const a = b.contas[emailKey(email)]?.find((x) => x.id === id);
    if (!a || !podeAlterar(a))
      throw new Error("Cancelamento exige pelo menos 24 horas de antecedência.");
    a.status = "cancelado";
    gravar(b);
  },
  async avaliar(email: string, id: string, nota: number, comentario: string) {
    await delay();
    const b = ler();
    const a = b.contas[emailKey(email)]?.find((x) => x.id === id);
    if (!a || a.status !== "concluido")
      throw new Error("Só é possível avaliar treinamentos concluídos.");
    if (!Number.isInteger(nota) || nota < 1 || nota > 5)
      throw new Error("Escolha de 1 a 5 estrelas.");
    a.avaliacao = { nota, comentario: comentario.slice(0, 1000) };
    gravar(b);
  },
  async resetar(email: string, nome: string, condominio: string) {
    await delay();
    const b = ler();
    b.contas[emailKey(email)] = demonstracao(email, nome, condominio);
    gravar(b);
  },
  // These operations are only a local presentation simulator, not an authorization boundary.
  async statusDemonstracao(email: string, id: string, status: "confirmado" | "concluido") {
    await delay();
    const b = ler();
    const a = b.contas[emailKey(email)]?.find((x) => x.id === id);
    if (!a) throw new Error("Agendamento não encontrado.");
    if (status === "confirmado" && (a.status !== "pendente" || a.pagamento !== "Boleto"))
      throw new Error("Somente boletos pendentes podem ser confirmados.");
    if (
      status === "concluido" &&
      (a.status !== "confirmado" || new Date(`${a.data}T${a.horario}:00`) > new Date())
    )
      throw new Error("Só conclua treinamentos confirmados cujo horário já passou.");
    a.status = status;
    gravar(b);
  },
  async bloquearDemonstracao(item: Bloqueio) {
    await delay();
    const b = ler();
    b.bloqueios = [
      ...b.bloqueios.filter(
        (x) =>
          !(
            x.data === item.data &&
            x.horario === item.horario &&
            x.instrutorId === item.instrutorId
          ),
      ),
      item,
    ];
    gravar(b);
  },
  disponivel(b: Banco, data: string, horario: string, instrutorId: string, ignorarId?: string) {
    if (new Date(`${data}T${horario}:00`) <= new Date()) return false;
    if (
      Object.values(b.contas)
        .flat()
        .some(
          (a) =>
            a.id !== ignorarId &&
            a.instrutorId === instrutorId &&
            a.data === data &&
            a.horario === horario &&
            ["confirmado", "pendente"].includes(a.status),
        )
    )
      return false;
    const override = b.bloqueios.find(
      (x) => x.data === data && x.horario === horario && x.instrutorId === instrutorId,
    );
    return override ? !override.bloqueado : horarioDisponivel(data, horario);
  },
  media(agendamentos: Agendamento[], instrutorId: string, fallback: number) {
    return mediaNotas(
      agendamentos
        .filter((a) => a.instrutorId === instrutorId && a.avaliacao)
        .map((a) => a.avaliacao?.nota ?? fallback),
      fallback,
    );
  },
};
