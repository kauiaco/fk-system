export type Nivel = "basico" | "intermediario" | "avancado";

export const NIVEIS: {
  id: Nivel;
  titulo: string;
  descricao: string;
  preco: number;
}[] = [
  {
    id: "basico",
    titulo: "Básico",
    descricao: "Rotina de portaria, controle de acesso e atendimento ao morador.",
    preco: 120,
  },
  {
    id: "intermediario",
    titulo: "Intermediário",
    descricao: "Prevenção de riscos, uso de câmeras e registro de ocorrências.",
    preco: 180,
  },
  {
    id: "avancado",
    titulo: "Avançado",
    descricao: "Gestão de crises, evacuação e liderança de equipe de portaria.",
    preco: 250,
  },
];

export type Instrutor = {
  id: string;
  nome: string;
  iniciais: string;
  especialidades: string[];
  nota: number;
};

export const INSTRUTORES: Instrutor[] = [
  {
    id: "ana",
    nome: "Ana Beatriz Moraes",
    iniciais: "AM",
    especialidades: ["Controle de acesso", "Atendimento"],
    nota: 4.9,
  },
  {
    id: "carlos",
    nome: "Carlos Henrique Dias",
    iniciais: "CD",
    especialidades: ["Segurança patrimonial", "Câmeras"],
    nota: 4.7,
  },
  {
    id: "juliana",
    nome: "Juliana Ferreira",
    iniciais: "JF",
    especialidades: ["Prevenção de incêndio", "Evacuação"],
    nota: 5.0,
  },
  {
    id: "roberto",
    nome: "Roberto Alves",
    iniciais: "RA",
    especialidades: ["Gestão de equipes", "Ocorrências"],
    nota: 4.6,
  },
];

export const HORARIOS = [
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
];

export const CONDOMINIOS = [
  "Residencial Jardim das Palmeiras",
  "Condomínio Vila Nova",
  "Edifício Solar do Parque",
  "Residencial Bosque Azul",
  "Condomínio Alto da Serra",
];

export const ENDERECOS: Record<string, string> = {
  "Residencial Jardim das Palmeiras": "Rua das Palmeiras, 320 — Centro",
  "Condomínio Vila Nova": "Av. Brasil, 1450 — Vila Nova",
  "Edifício Solar do Parque": "Rua do Parque, 88 — Jardim América",
  "Residencial Bosque Azul": "Rua Bosque Azul, 210 — Bela Vista",
  "Condomínio Alto da Serra": "Estrada da Serra, 900 — Alto da Serra",
};

/** Dias sem vagas são determinados de forma estável a partir da data. */
export function diaDisponivel(d: Date) {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  if (d < hoje) return false;
  if (d.getDay() === 0) return false;
  return (d.getDate() + d.getMonth()) % 4 !== 0;
}

export function horarioDisponivel(dataISO: string, hora: string) {
  const texto = dataISO + hora;
  let soma = 0;
  for (let i = 0; i < texto.length; i++) soma += texto.charCodeAt(i) * (i + 1);
  return soma % 5 !== 0;
}

const DIAS = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];
const MESES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

export function parseISO(iso: string) {
  const p = iso.split("-").map(Number);
  return new Date(p[0] ?? 1970, (p[1] ?? 1) - 1, p[2] ?? 1);
}

export function toISO(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

export function dataPorExtenso(iso: string) {
  const d = parseISO(iso);
  return `${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}`;
}

export function dataCurta(iso: string) {
  const d = parseISO(iso);
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

export function diaAbreviado(d: Date) {
  return ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"][d.getDay()];
}

export function brl(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
