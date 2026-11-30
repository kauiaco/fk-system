import { describe, expect, it } from "vitest";
import {
  mediaNotas,
  podeAlterar,
  validadeCartaoFutura,
  validarAvaliacao,
} from "./agendamentoRules";

describe("Regras dos treinamentos", () => {
  const agora = new Date("2026-11-30T09:00:00");
  it("permite alteração exatamente 24 horas antes, mas não um milissegundo depois", () => {
    const a = { data: "2026-12-01", horario: "09:00", status: "confirmado" as const };
    expect(podeAlterar(a, agora)).toBe(true);
    expect(podeAlterar(a, new Date(agora.getTime() + 1))).toBe(false);
  });
  it("não altera treinamentos cancelados ou concluídos", () => {
    for (const status of ["cancelado", "concluido"] as const)
      expect(podeAlterar({ data: "2026-12-02", horario: "09:00", status }, agora)).toBe(false);
  });
  it("considera o cartão válido até o final do mês e rejeita mês inválido ou vencido", () => {
    expect(validadeCartaoFutura("11/26", agora)).toBe(true);
    expect(validadeCartaoFutura("10/26", agora)).toBe(false);
    expect(validadeCartaoFutura("13/26", agora)).toBe(false);
    expect(validadeCartaoFutura("11/26", new Date("2026-12-01T00:00:00"))).toBe(false);
  });
  it("aceita apenas notas inteiras entre 1 e 5", () => {
    expect(() => validarAvaliacao("concluido", 1)).not.toThrow();
    expect(() => validarAvaliacao("concluido", 5)).not.toThrow();
    for (const nota of [0, 6, 2.5, NaN])
      expect(() => validarAvaliacao("concluido", nota)).toThrow();
  });
  it("avalia apenas treinamentos concluídos", () => {
    for (const status of ["pendente", "confirmado", "cancelado"] as const)
      expect(() => validarAvaliacao(status, 5)).toThrow();
  });
  it("calcula a média das avaliações e usa o valor inicial sem notas", () => {
    expect(mediaNotas([1, 5], 4.9)).toBe(3);
    expect(mediaNotas([], 4.9)).toBe(4.9);
  });
});
