import { useEffect, useState } from "react";
import { Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import type { Agendamento } from "@/services/agendamentoService";
import { pdfComprovante, qrComprovante } from "@/services/comprovanteService";
export function Comprovante({ agendamento }: { agendamento: Agendamento }) {
  const [qr, setQr] = useState("");
  const [ocupado, setOcupado] = useState(false);
  useEffect(() => {
    let ativo = true;
    void qrComprovante(agendamento)
      .then((url) => {
        if (ativo) setQr(url);
      })
      .catch(() => toast.error("Não foi possível gerar o QR Code."));
    return () => {
      ativo = false;
    };
  }, [agendamento]);
  async function exportar(visualizar: boolean) {
    setOcupado(true);
    try {
      await pdfComprovante(agendamento, visualizar);
      toast.success(visualizar ? "Comprovante aberto para impressão." : "Comprovante baixado.");
    } catch {
      toast.error("Não foi possível gerar o comprovante.");
    } finally {
      setOcupado(false);
    }
  }
  return (
    <section className="border-t border-border py-5">
      <h2 className="text-lg font-bold text-navy">Comprovante digital</h2>
      <div className="mt-3 flex flex-col items-center gap-4 sm:flex-row">
        <div className="size-40 shrink-0">
          {qr ? (
            <img
              src={qr}
              alt={`QR Code para check-in do agendamento ${agendamento.id}`}
              className="size-40"
            />
          ) : (
            <p role="status">Gerando QR Code…</p>
          )}
        </div>
        <div className="min-w-0 space-y-3">
          <p className="break-all text-sm text-muted-foreground">{agendamento.id}</p>
          <Button
            variant="outline"
            disabled={ocupado}
            onClick={() => void exportar(false)}
            className="w-full"
          >
            <Download aria-hidden />
            Baixar PDF
          </Button>
          <Button
            variant="outline"
            disabled={ocupado}
            onClick={() => void exportar(true)}
            className="w-full"
          >
            <Printer aria-hidden />
            Visualizar / imprimir
          </Button>
        </div>
      </div>
    </section>
  );
}
