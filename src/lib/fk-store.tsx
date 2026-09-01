import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { CONDOMINIOS, ENDERECOS, type Nivel } from "./fk-data";

export type Usuario = {
  nome: string;
  email: string;
  telefone: string;
  condominio: string;
  funcao: "porteiro" | "sindico";
};

export type StatusAgendamento =
  | "confirmado"
  | "pendente"
  | "concluido"
  | "cancelado";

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
  rascunho: Rascunho;
  entrar: (u: Usuario) => void;
  sair: () => void;
  setRascunho: (r: Rascunho) => void;
  limparRascunho: () => void;
  salvarAgendamento: (a: Agendamento) => void;
  cancelarAgendamento: (id: string) => void;
};

const Ctx = createContext<Store | null>(null);

const KEY = "fk-system-state-v1";

const AGENDAMENTOS_DEMO = (condominio: string): Agendamento[] => {
  const hoje = new Date();
  const d = (delta: number) => {
    const x = new Date(hoje);
    x.setDate(x.getDate() + delta);
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  };
  const endereco = ENDERECOS[condominio] ?? "Endereço do condomínio";
  return [
    {
      id: "demo-1",
      nivel: "basico",
      nivelTitulo: "Básico",
      data: d(5),
      horario: "09:00",
      instrutorId: "ana",
      instrutorNome: "Ana Beatriz Moraes",
      condominio,
      endereco,
      observacoes: "",
      preco: 120,
      status: "confirmado",
    },
    {
      id: "demo-2",
      nivel: "intermediario",
      nivelTitulo: "Intermediário",
      data: d(-12),
      horario: "14:00",
      instrutorId: "carlos",
      instrutorNome: "Carlos Henrique Dias",
      condominio,
      endereco,
      observacoes: "Entrada pelo portão de serviço.",
      preco: 180,
      status: "concluido",
    },
  ];
};

export function FkProvider({ children }: { children: ReactNode }) {
  const [hidratado, setHidratado] = useState(false);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([]);
  const [rascunho, setRascunhoState] = useState<Rascunho>({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const p = JSON.parse(raw);
        setUsuario(p.usuario ?? null);
        setAgendamentos(p.agendamentos ?? []);
        setRascunhoState(p.rascunho ?? {});
      }
    } catch {
      /* ignora */
    }
    setHidratado(true);
  }, []);

  useEffect(() => {
    if (!hidratado) return;
    localStorage.setItem(
      KEY,
      JSON.stringify({ usuario, agendamentos, rascunho }),
    );
  }, [hidratado, usuario, agendamentos, rascunho]);

  const entrar = useCallback((u: Usuario) => {
    setUsuario(u);
    setAgendamentos((prev) =>
      prev.length ? prev : AGENDAMENTOS_DEMO(u.condominio || CONDOMINIOS[0]!),
    );
  }, []);

  const sair = useCallback(() => {
    setUsuario(null);
    setRascunhoState({});
  }, []);

  const setRascunho = useCallback(
    (r: Rascunho) => setRascunhoState((prev) => ({ ...prev, ...r })),
    [],
  );

  const limparRascunho = useCallback(() => setRascunhoState({}), []);

  const salvarAgendamento = useCallback((a: Agendamento) => {
    setAgendamentos((prev) => {
      const existe = prev.some((x) => x.id === a.id);
      return existe ? prev.map((x) => (x.id === a.id ? a : x)) : [a, ...prev];
    });
  }, []);

  const cancelarAgendamento = useCallback((id: string) => {
    setAgendamentos((prev) =>
      prev.map((x) => (x.id === id ? { ...x, status: "cancelado" } : x)),
    );
  }, []);

  const value = useMemo(
    () => ({
      hidratado,
      usuario,
      agendamentos,
      rascunho,
      entrar,
      sair,
      setRascunho,
      limparRascunho,
      salvarAgendamento,
      cancelarAgendamento,
    }),
    [
      hidratado,
      usuario,
      agendamentos,
      rascunho,
      entrar,
      sair,
      setRascunho,
      limparRascunho,
      salvarAgendamento,
      cancelarAgendamento,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useFk() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useFk precisa estar dentro de FkProvider");
  return ctx;
}
