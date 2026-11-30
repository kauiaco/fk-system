import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { agendamentoService, type Agendamento } from "./agendamentoService";
import { dadosCheckin } from "./comprovanteService";
import { buscarCredencial, redefinirSenha, salvarCredencial, sha256 } from "../lib/fk-auth";

const reserva = (id = "reserva"): Agendamento => ({
  id,
  nivel: "basico",
  nivelTitulo: "Básico",
  data: "2099-12-01",
  horario: "09:00",
  instrutorId: "ana",
  instrutorNome: "Ana",
  condominio: "Vila Nova",
  endereco: "Rua A",
  observacoes: "",
  preco: 120,
  status: "pendente",
  pagamento: "Boleto",
});
beforeEach(() => {
  const dados = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => dados.get(k) ?? null,
    setItem: (k: string, v: string) => dados.set(k, v),
  });
  vi.stubGlobal("window", { dispatchEvent: vi.fn() });
});
afterEach(() => vi.unstubAllGlobals());

describe("Serviço local", () => {
  it("persiste e isola contas por e-mail normalizado", async () => {
    await agendamentoService.bloquearDemonstracao({
      data: "2099-12-01",
      horario: "09:00",
      instrutorId: "ana",
      bloqueado: false,
    });
    await agendamentoService.salvar(" A@EXEMPLO.COM ", "Aluno A", reserva());
    expect((await agendamentoService.listar("a@exemplo.com"))[0]?.usuarioEmail).toBe(
      "a@exemplo.com",
    );
    expect(await agendamentoService.listar("b@exemplo.com")).toEqual([]);
    await agendamentoService.cancelar("A@EXEMPLO.COM", "reserva");
    expect((await agendamentoService.listar("a@exemplo.com"))[0]?.status).toBe("cancelado");
  });
  it("respeita bloqueios, liberação e conflitos entre contas", async () => {
    const item = { data: "2099-12-01", horario: "09:00", instrutorId: "ana", bloqueado: true };
    await agendamentoService.bloquearDemonstracao(item);
    await expect(agendamentoService.salvar("a", "A", reserva())).rejects.toThrow("disponível");
    await agendamentoService.bloquearDemonstracao({ ...item, bloqueado: false });
    await agendamentoService.salvar("a", "A", reserva());
    await expect(agendamentoService.salvar("b", "B", reserva("outro"))).rejects.toThrow(
      "disponível",
    );
  });
  it("confirma boleto pendente, mas não conclui um treinamento futuro", async () => {
    await agendamentoService.bloquearDemonstracao({
      data: "2099-12-01",
      horario: "09:00",
      instrutorId: "ana",
      bloqueado: false,
    });
    await agendamentoService.salvar("a", "A", reserva());
    await agendamentoService.statusDemonstracao("a", "reserva", "confirmado");
    expect((await agendamentoService.listar("a"))[0]?.status).toBe("confirmado");
    await expect(
      agendamentoService.statusDemonstracao("a", "reserva", "concluido"),
    ).rejects.toThrow("horário já passou");
    await expect(
      agendamentoService.statusDemonstracao("a", "reserva", "confirmado"),
    ).rejects.toThrow("pendentes");
  });
  it("reset de uma conta preserva outras contas e bloqueios", async () => {
    await agendamentoService.inicializar("a", "A", "Vila Nova");
    await agendamentoService.inicializar("b", "B", "Vila Nova");
    const outras = await agendamentoService.listar("b");
    await agendamentoService.bloquearDemonstracao({
      data: "2099-12-01",
      horario: "09:00",
      instrutorId: "ana",
      bloqueado: true,
    });
    await agendamentoService.resetar("a", "A", "Vila Nova");
    expect(await agendamentoService.listar("b")).toEqual(outras);
    expect((await agendamentoService.consolidar()).bloqueios).toHaveLength(1);
  });
  it("migra os agendamentos antigos apenas para o titular", async () => {
    localStorage.setItem(
      "fk-system-state-v1",
      JSON.stringify({ usuario: { email: "a" }, agendamentos: [reserva("antigo")] }),
    );
    expect((await agendamentoService.inicializar("a", "A", "Vila Nova"))[0]?.id).toBe("antigo");
    expect(
      (await agendamentoService.inicializar("b", "B", "Vila Nova")).some((a) => a.id === "antigo"),
    ).toBe(false);
  });
  it("QR contém a identificação da reserva e do aluno", () => {
    expect(JSON.parse(dadosCheckin({ ...reserva(), alunoNome: "Aluno A" }))).toEqual({
      sistema: "FK SYSTEM",
      id: "reserva",
      data: "2099-12-01",
      horario: "09:00",
      aluno: "Aluno A",
    });
  });
  it("rejeita cancelamento e reagendamento dentro das 24 horas", async () => {
    const a = { ...reserva(), data: "2026-11-30", horario: "12:00" };
    localStorage.setItem(
      "fk-agendamentos-v2",
      JSON.stringify({ contas: { a: [a] }, bloqueios: [] }),
    );
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-30T09:00:00"));
    try {
      await expect(agendamentoService.cancelar("a", a.id)).rejects.toThrow("24 horas");
      await expect(
        agendamentoService.salvar("a", "A", { ...a, data: "2099-12-01" }),
      ).rejects.toThrow("24 horas");
      expect((await agendamentoService.listar("a"))[0]?.status).toBe("pendente");
    } finally {
      vi.useRealTimers();
    }
  });
  it("persiste a avaliação e atualiza a média do instrutor", async () => {
    await agendamentoService.inicializar("a", "A", "Vila Nova");
    await agendamentoService.avaliar("a", "demo-a-1", 4, "Muito bom");
    const lista = await agendamentoService.listar("a");
    expect(lista.find((a) => a.id === "demo-a-1")?.avaliacao).toEqual({
      nota: 4,
      comentario: "Muito bom",
    });
    expect(agendamentoService.media(lista, "carlos", 4.7)).toBe(4);
    await expect(agendamentoService.avaliar("a", "demo-a-0", 4, "")).rejects.toThrow("concluídos");
  });
  it("recuperação substitui o hash e rejeita conta inexistente e senha curta", async () => {
    salvarCredencial({
      email: "a",
      hash: await sha256("senhaantiga"),
      nome: "A",
      telefone: "",
      condominio: "",
      funcao: "porteiro",
    });
    await redefinirSenha("a", "senhanova");
    expect(buscarCredencial("a")?.hash).toBe(await sha256("senhanova"));
    await expect(redefinirSenha("b", "senhanova")).rejects.toThrow("não cadastrado");
    await expect(redefinirSenha("a", "curta")).rejects.toThrow("8 caracteres");
  });
});
