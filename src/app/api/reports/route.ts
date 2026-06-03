import { getReportData, getDashboardStats } from "@/app/actions/transactions";
import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";

export async function GET(request: NextRequest) {
  const report = await getReportData();
  const stats = await getDashboardStats();

  const transactionsSheet = report.transactions.map((tx: any) => ({
    Data: new Date(tx.date!).toLocaleDateString("pt-BR"),
    Descrição: tx.description,
    Categoria: tx.categoryName || "Sem categoria",
    Tipo: tx.type === "income" ? "Receita" : "Despesa",
    Valor: tx.type === "income" ? tx.amount : -tx.amount,
    "Método de Pagamento": tx.paymentMethod === "pix" ? "PIX" : tx.paymentMethod === "credit" ? "Crédito" : "Débito",
    Status: tx.status === "completed" ? "Pago" : tx.status === "pending" ? "Pendente" : "Atrasado",
    Observações: tx.notes || "",
  }));

  const summarySheet = [
    { "Métrica": "Saldo Total", "Valor": stats.totalBalance },
    { "Métrica": "Receitas (Mês)", "Valor": stats.monthlyIncome },
    { "Métrica": "Despesas (Mês)", "Valor": stats.monthlyExpense },
    { "Métrica": "Boletos Pendentes", "Valor": stats.pendingBills },
  ];

  const paymentMethodSheet = [
    { Método: "PIX", "Total Receitas": report.paymentMethodSummary.pix.income, "Total Despesas": report.paymentMethodSummary.pix.expense },
    { Método: "Crédito", "Total Receitas": report.paymentMethodSummary.credit.income, "Total Despesas": report.paymentMethodSummary.credit.expense },
    { Método: "Débito", "Total Receitas": report.paymentMethodSummary.debit.income, "Total Despesas": report.paymentMethodSummary.debit.expense },
  ];

  const categorySheet = Object.entries(report.categorySummary).map(([name, amount]) => ({
    Categoria: name,
    "Total Despesas": amount,
  }));

  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(transactionsSheet), "Transações");
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(summarySheet), "Resumo");
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(paymentMethodSheet), "Por Pagamento");
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(categorySheet), "Por Categoria");

  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

  const filename = `relatorio-financeiro-${new Date().toISOString().split("T")[0]}.xlsx`;

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}