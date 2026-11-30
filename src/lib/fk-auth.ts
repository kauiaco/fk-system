// Cadastro e validação de credenciais usando hash SHA-256 no localStorage.

const KEY = "fk-credenciais-v1";

export type Credencial = {
  email: string;
  hash: string;
  nome: string;
  telefone: string;
  condominio: string;
  funcao: "porteiro" | "sindico";
};

export async function sha256(texto: string): Promise<string> {
  const dados = new TextEncoder().encode(texto);
  const buffer = await crypto.subtle.digest("SHA-256", dados);
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function lerCredenciais(): Credencial[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Credencial[]) : [];
  } catch {
    return [];
  }
}

export function buscarCredencial(email: string): Credencial | undefined {
  const alvo = email.trim().toLowerCase();
  return lerCredenciais().find((c) => c.email === alvo);
}

export function salvarCredencial(c: Credencial) {
  const alvo = c.email.trim().toLowerCase();
  const lista = lerCredenciais().filter((x) => x.email !== alvo);
  lista.push({ ...c, email: alvo });
  localStorage.setItem(KEY, JSON.stringify(lista));
}

/** Recuperação exclusivamente demonstrativa: não verifica identidade. */
export async function redefinirSenha(email: string, senha: string) {
  const cred = buscarCredencial(email);
  if (!cred) throw new Error("E-mail não cadastrado neste navegador.");
  if (senha.length < 8) throw new Error("A senha deve ter pelo menos 8 caracteres.");
  salvarCredencial({ ...cred, hash: await sha256(senha) });
}
