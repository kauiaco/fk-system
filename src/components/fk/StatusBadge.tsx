import type { StatusAgendamento } from "@/lib/fk-store";

const MAPA: Record<StatusAgendamento, { texto: string; classe: string }> = {
  confirmado: {
    texto: "Confirmado",
    classe: "bg-success/12 text-success border-success/30",
  },
  pendente: {
    texto: "Pendente",
    classe: "bg-warning/20 text-warning-foreground border-warning/50",
  },
  concluido: {
    texto: "Concluído",
    classe: "bg-muted text-muted-foreground border-border",
  },
  cancelado: {
    texto: "Cancelado",
    classe: "bg-destructive/10 text-destructive border-destructive/30",
  },
};

export function StatusBadge({ status }: { status: StatusAgendamento }) {
  const item = MAPA[status];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold ${item.classe}`}
    >
      {item.texto}
    </span>
  );
}
