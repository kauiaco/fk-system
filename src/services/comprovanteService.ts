import type { Agendamento } from "./agendamentoService";
import { brl, dataCurta } from "@/lib/fk-data";
export function dadosCheckin(a: Agendamento) {
  return JSON.stringify({
    sistema: "FK SYSTEM",
    id: a.id,
    data: a.data,
    horario: a.horario,
    aluno: a.alunoNome ?? "",
  });
}
export async function qrComprovante(a: Agendamento) {
  const qr = await import("qrcode");
  return qr.toDataURL(dadosCheckin(a), { width: 240, margin: 2, errorCorrectionLevel: "M" });
}
export async function pdfComprovante(a: Agendamento, visualizar = false) {
  const [{ jsPDF }, qr] = await Promise.all([import("jspdf"), qrComprovante(a)]);
  const doc = new jsPDF();
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("FK SYSTEM", 20, 25);
  doc.setFontSize(15);
  doc.text("Comprovante de agendamento", 20, 37);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  let y = 52;
  for (const texto of [
    `ID: ${a.id}`,
    `Aluno: ${a.alunoNome ?? ""}`,
    `Treinamento: ${a.nivelTitulo}`,
    `Data: ${dataCurta(a.data)} - ${a.horario}`,
    `Instrutor: ${a.instrutorNome}`,
    `Condomínio: ${a.condominio}`,
    `Endereço: ${a.endereco}`,
    `Valor: ${brl(a.preco)}`,
    `Pagamento: ${a.pagamento ?? "Não informado"}`,
    `Status: ${a.status}`,
    `Observações: ${a.observacoes || "Nenhuma"}`,
  ]) {
    const linhas = doc.splitTextToSize(texto, 170) as string[];
    if (y + linhas.length * 6 > 255) {
      doc.addPage();
      y = 20;
    }
    doc.text(linhas, 20, y);
    y += linhas.length * 6 + 4;
  }
  if (y > 200) {
    doc.addPage();
    y = 20;
  }
  doc.addImage(qr, "PNG", 20, y, 55, 55);
  doc.text("Identificação para check-in presencial.", 80, y + 20);
  doc.text("Não substitui a confirmação de pagamento.", 80, y + 28);
  if (visualizar) {
    const url = URL.createObjectURL(doc.output("blob"));
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } else doc.save(`comprovante-${a.id.replace(/[^a-zA-Z0-9-]/g, "_")}.pdf`);
}
