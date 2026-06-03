import { getReportData } from "@/app/actions/transactions";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const format = searchParams.get("format") || "csv";

  const report = await getReportData();

  const headers = ["Data", "Descrição", "Categoria", "Tipo", "Valor", "Pagamento", "Status", "Observações"];
  
  const rows = report.transactions.map((tx: any) => [
    new Date(tx.date).toLocaleDateString("pt-BR"),
    tx.description,
    tx.categoryName || "Sem categoria",
    tx.type === "income" ? "Receita" : "Despesa",
    tx.type === "income" ? tx.amount : -tx.amount,
    tx.paymentMethod === "pix" ? "PIX" : tx.paymentMethod === "credit" ? "Crédito" : "Débito",
    tx.status === "completed" ? "Pago" : tx.status === "pending" ? "Pendente" : "Atrasado",
    tx.notes || "",
  ]);

  const csvContent = [
    headers.join(","),
    ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
  ].join("\n");

  const filename = `relatorio-financeiro-${new Date().toISOString().split("T")[0]}.${format}`;

  return new NextResponse(csvContent, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}