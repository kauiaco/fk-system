import { useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useFk, type Agendamento } from "@/lib/fk-store";
export function Avaliacao({ agendamento }: { agendamento: Agendamento }) {
  const { avaliar } = useFk();
  const [aberto, setAberto] = useState(false);
  const [nota, setNota] = useState(agendamento.avaliacao?.nota ?? 0);
  const [comentario, setComentario] = useState(agendamento.avaliacao?.comentario ?? "");
  const [salvando, setSalvando] = useState(false);
  async function salvar() {
    setSalvando(true);
    try {
      await avaliar(agendamento.id, nota, comentario);
      toast.success("Avaliação salva. Obrigado!");
      setAberto(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível avaliar.");
    } finally {
      setSalvando(false);
    }
  }
  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Star aria-hidden />
          {agendamento.avaliacao
            ? `Editar avaliação (${agendamento.avaliacao.nota}/5)`
            : "Avaliar Treinamento"}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Avaliar treinamento</DialogTitle>
          <DialogDescription>
            {agendamento.nivelTitulo} · {agendamento.instrutorNome}
          </DialogDescription>
        </DialogHeader>
        <div className="flex gap-2" role="group" aria-label="Nota de 1 a 5 estrelas">
          {[1, 2, 3, 4, 5].map((n) => (
            <Button
              key={n}
              size="icon"
              variant="ghost"
              aria-label={`${n} estrelas`}
              aria-pressed={nota === n}
              title={`${n} estrelas`}
              onClick={() => setNota(n)}
            >
              <Star className={n <= nota ? "fill-warning text-warning" : "text-muted-foreground"} />
            </Button>
          ))}
        </div>
        <Label htmlFor="comentario">Comentário (opcional)</Label>
        <Textarea
          id="comentario"
          value={comentario}
          maxLength={1000}
          onChange={(e) => setComentario(e.target.value)}
        />
        <Button disabled={!nota || salvando} onClick={() => void salvar()}>
          {salvando ? "Salvando…" : "Salvar avaliação"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
