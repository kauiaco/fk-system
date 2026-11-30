import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { agendamentoService, type Agendamento, type Bloqueio } from "@/services/agendamentoService";
import type { Nivel } from "./fk-data";
export type { Agendamento, StatusAgendamento } from "@/services/agendamentoService";
export type Usuario = {
  nome: string;
  email: string;
  telefone: string;
  condominio: string;
  funcao: "porteiro" | "sindico";
};
export type Rascunho = {
  nivel?: Nivel | undefined;
  data?: string | undefined;
  instrutorId?: string | undefined;
  horario?: string | undefined;
  observacoes?: string | undefined;
  editandoId?: string | undefined;
};
type Store = {
  hidratado: boolean;
  usuario: Usuario | null;
  agendamentos: Agendamento[];
  agenda: Agendamento[];
  bloqueios: Bloqueio[];
  rascunho: Rascunho;
  ultimoId: string;
  entrar: (u: Usuario) => Promise<void>;
  sair: () => void;
  setRascunho: (r: Rascunho) => void;
  limparRascunho: () => void;
  salvarAgendamento: (a: Agendamento) => Promise<void>;
  cancelarAgendamento: (id: string) => Promise<void>;
  avaliar: (id: string, nota: number, comentario: string) => Promise<void>;
  resetar: () => Promise<void>;
  atualizar: () => Promise<void>;
  disponivel: (data: string, hora: string, instrutor: string) => boolean;
  mediaInstrutor: (id: string, fallback: number) => number;
};
const Ctx = createContext<Store | null>(null);
export function FkProvider({ children }: { children: ReactNode }) {
  const [hidratado, setHidratado] = useState(false);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([]);
  const [agenda, setAgenda] = useState<Agendamento[]>([]);
  const [bloqueios, setBloqueios] = useState<Bloqueio[]>([]);
  const [rascunho, setRascunhoState] = useState<Rascunho>({});
  const [ultimoId, setUltimoId] = useState("");
  const contaAtual = useRef("");
  const atualizar = useCallback(async () => {
    const email = usuario?.email ?? "";
    const dados = await agendamentoService.consolidar();
    if (contaAtual.current !== email) return;
    setAgenda(dados.agendamentos);
    setBloqueios(dados.bloqueios);
    setAgendamentos(
      dados.agendamentos.filter((a) => a.usuarioEmail === email.trim().toLowerCase()),
    );
  }, [usuario]);
  useEffect(() => {
    let ativa = true;
    void (async () => {
      try {
        const sessao = JSON.parse(
          localStorage.getItem("fk-sessao-v2") ??
            localStorage.getItem("fk-system-state-v1") ??
            "{}",
        ) as { usuario?: Usuario };
        const u = sessao.usuario
          ? { ...sessao.usuario, email: sessao.usuario.email.trim().toLowerCase() }
          : undefined;
        if (u) {
          await agendamentoService.inicializar(u.email, u.nome, u.condominio);
          const dados = await agendamentoService.consolidar();
          if (!ativa) return;
          contaAtual.current = u.email;
          setAgenda(dados.agendamentos);
          setBloqueios(dados.bloqueios);
          setAgendamentos(dados.agendamentos.filter((a) => a.usuarioEmail === u.email));
          setUsuario(u);
          const draft = JSON.parse(localStorage.getItem(`fk-rascunho-${u.email}`) ?? "{}") as {
            rascunho?: Rascunho;
            ultimoId?: string;
          };
          setRascunhoState(draft.rascunho ?? {});
          setUltimoId(draft.ultimoId ?? "");
        }
      } catch {
        /* A damaged session is safely ignored. */
      }
      if (ativa) setHidratado(true);
    })();
    return () => {
      ativa = false;
    };
  }, []);
  useEffect(() => {
    if (!hidratado) return;
    localStorage.setItem("fk-sessao-v2", JSON.stringify({ usuario }));
    if (usuario)
      localStorage.setItem(`fk-rascunho-${usuario.email}`, JSON.stringify({ rascunho, ultimoId }));
  }, [hidratado, usuario, rascunho, ultimoId]);
  useEffect(() => {
    if (!usuario) return;
    const refresh = () => {
      void atualizar().catch(() => {});
    };
    refresh();
    window.addEventListener("fk-agendamentos", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("fk-agendamentos", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [usuario, atualizar]);
  const entrar = useCallback(async (entrada: Usuario) => {
    const u = { ...entrada, email: entrada.email.trim().toLowerCase() };
    contaAtual.current = u.email;
    await agendamentoService.inicializar(u.email, u.nome, u.condominio);
    const dados = await agendamentoService.consolidar();
    if (contaAtual.current !== u.email) return;
    setAgenda(dados.agendamentos);
    setBloqueios(dados.bloqueios);
    setAgendamentos(dados.agendamentos.filter((a) => a.usuarioEmail === u.email));
    setUsuario(u);
    let draft: { rascunho?: Rascunho; ultimoId?: string } = {};
    try {
      draft = JSON.parse(localStorage.getItem(`fk-rascunho-${u.email}`) ?? "{}") as typeof draft;
    } catch {
      /* Ignore a damaged draft without losing account data. */
    }
    setRascunhoState(draft.rascunho ?? {});
    setUltimoId(draft.ultimoId ?? "");
  }, []);
  const sair = useCallback(() => {
    contaAtual.current = "";
    setUsuario(null);
    setAgendamentos([]);
    setAgenda([]);
    setBloqueios([]);
    setRascunhoState({});
    setUltimoId("");
  }, []);
  const setRascunho = useCallback((r: Rascunho) => setRascunhoState((p) => ({ ...p, ...r })), []);
  const limparRascunho = useCallback(() => setRascunhoState({}), []);
  const salvarAgendamento = async (a: Agendamento) => {
    if (!usuario) throw new Error("Entre novamente.");
    await agendamentoService.salvar(usuario.email, usuario.nome, a);
    await atualizar();
    setUltimoId(a.id);
  };
  const cancelarAgendamento = async (id: string) => {
    if (!usuario) return;
    await agendamentoService.cancelar(usuario.email, id);
    await atualizar();
  };
  const avaliar = async (id: string, nota: number, comentario: string) => {
    if (!usuario) return;
    await agendamentoService.avaliar(usuario.email, id, nota, comentario);
    await atualizar();
  };
  const resetar = async () => {
    if (!usuario) return;
    await agendamentoService.resetar(usuario.email, usuario.nome, usuario.condominio);
    limparRascunho();
    setUltimoId("");
    await atualizar();
  };
  const value = useMemo(
    () => ({
      hidratado,
      usuario,
      agendamentos,
      agenda,
      bloqueios,
      rascunho,
      ultimoId,
      entrar,
      sair,
      setRascunho,
      limparRascunho,
      salvarAgendamento,
      cancelarAgendamento,
      avaliar,
      resetar,
      atualizar,
      disponivel: (data: string, hora: string, instrutor: string) =>
        agendamentoService.disponivel(
          { contas: { todos: agenda }, bloqueios },
          data,
          hora,
          instrutor,
          rascunho.editandoId,
        ),
      mediaInstrutor: (id: string, fallback: number) =>
        agendamentoService.media(agenda, id, fallback),
    }),
    [
      hidratado,
      usuario,
      agendamentos,
      agenda,
      bloqueios,
      rascunho,
      ultimoId,
      entrar,
      sair,
      setRascunho,
      limparRascunho,
      atualizar,
    ],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function useFk() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useFk precisa estar dentro de FkProvider");
  return ctx;
}
