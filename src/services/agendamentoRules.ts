import type { Agendamento } from "./agendamentoService";
export function podeAlterar(
  a: Pick<Agendamento, "data" | "horario" | "status">,
  agora = new Date(),
) {
  return (
    ["confirmado", "pendente"].includes(a.status) &&
    new Date(`${a.data}T${a.horario}:00`).getTime() - agora.getTime() >= 24 * 60 * 60 * 1000
  );
}
export function validadeCartaoFutura(valor: string, agora = new Date()) {
  if (!/^\d{2}\/\d{2}$/.test(valor)) return false;
  const [mes = 0, ano = 0] = valor.split("/").map(Number);
  return mes >= 1 && mes <= 12 && new Date(2000 + ano, mes, 1).getTime() > agora.getTime();
}
export function mediaNotas(notas: number[], fallback: number) {
  return notas.length ? notas.reduce((s, n) => s + n, 0) / notas.length : fallback;
}
export function validarAvaliacao(status: Agendamento["status"], nota: number) {
  if (status !== "concluido") throw new Error("Só é possível avaliar treinamentos concluídos.");
  if (!Number.isInteger(nota) || nota < 1 || nota > 5)
    throw new Error("Escolha de 1 a 5 estrelas.");
}
