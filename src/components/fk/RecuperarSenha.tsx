import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { redefinirSenha } from "@/lib/fk-auth";
export function RecuperarSenha({ onReset }: { onReset: () => void }) {
  const [aberto, setAberto] = useState(false);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);
  async function enviar(ev: React.FormEvent) {
    ev.preventDefault();
    setErro("");
    if (senha !== confirmar) {
      setErro("As senhas não conferem.");
      return;
    }
    setSalvando(true);
    try {
      await redefinirSenha(email, senha);
      toast.success("Senha redefinida. Entre com a nova senha.");
      setAberto(false);
      setSenha("");
      setConfirmar("");
      onReset();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível redefinir.");
    } finally {
      setSalvando(false);
    }
  }
  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild>
        <Button variant="link">Esqueci a senha</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Redefinir senha</DialogTitle>
          <DialogDescription>
            Recuperação simulada, apenas para contas cadastradas neste navegador. Não envia e-mail
            nem verifica identidade.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={enviar} className="space-y-4">
          <Label htmlFor="rec-email">E-mail cadastrado</Label>
          <Input
            id="rec-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Label htmlFor="rec-senha">Nova senha</Label>
          <Input
            id="rec-senha"
            type="password"
            minLength={8}
            required
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
          />
          <Label htmlFor="rec-confirmar">Confirmar nova senha</Label>
          <Input
            id="rec-confirmar"
            type="password"
            required
            value={confirmar}
            onChange={(e) => setConfirmar(e.target.value)}
          />
          {erro && (
            <p role="alert" className="text-destructive">
              {erro}
            </p>
          )}
          <Button type="submit" disabled={salvando}>
            {salvando ? "Salvando…" : "Redefinir senha"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
