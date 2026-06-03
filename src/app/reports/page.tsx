import { getReportData, getDashboardStats } from "@/app/actions/transactions";
import Link from "next/link";

export default async function ReportsPage() {
  const report = await getReportData();
  const stats = await getDashboardStats();

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

  return (
    <main className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Relatórios Financeiros</h1>
          <Link href="/" className="text-blue-600 hover:underline">← Voltar</Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm text-gray-500 mb-2">Saldo Total</h3>
            <p className={`text-2xl font-bold ${stats.totalBalance >= 0 ? "text-green-600" : "text-red-600"}`}>
              {formatCurrency(stats.totalBalance)}
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm text-gray-500 mb-2">Receitas (Mês)</h3>
            <p className="text-2xl font-bold text-green-600">{formatCurrency(stats.monthlyIncome)}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm text-gray-500 mb-2">Despesas (Mês)</h3>
            <p className="text-2xl font-bold text-red-600">{formatCurrency(stats.monthlyExpense)}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm text-gray-500 mb-2">Boletos Pendentes</h3>
            <p className="text-2xl font-bold text-yellow-600">{stats.pendingBills}</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Resumo por Método de Pagamento</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left">Método</th>
                  <th className="px-4 py-2 text-left">Total Receitas</th>
                  <th className="px-4 py-2 text-left">Total Despesas</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t">
                  <td className="px-4 py-2">PIX</td>
                  <td className="px-4 py-2 text-green-600">{formatCurrency(report.paymentMethodSummary.pix.income)}</td>
                  <td className="px-4 py-2 text-red-600">{formatCurrency(report.paymentMethodSummary.pix.expense)}</td>
                </tr>
                <tr className="border-t">
                  <td className="px-4 py-2">Crédito</td>
                  <td className="px-4 py-2 text-green-600">{formatCurrency(report.paymentMethodSummary.credit.income)}</td>
                  <td className="px-4 py-2 text-red-600">{formatCurrency(report.paymentMethodSummary.credit.expense)}</td>
                </tr>
                <tr className="border-t">
                  <td className="px-4 py-2">Débito</td>
                  <td className="px-4 py-2 text-green-600">{formatCurrency(report.paymentMethodSummary.debit.income)}</td>
                  <td className="px-4 py-2 text-red-600">{formatCurrency(report.paymentMethodSummary.debit.expense)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Despesas por Categoria</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left">Categoria</th>
                  <th className="px-4 py-2 text-left">Total</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(report.categorySummary).map(([name, amount]) => (
                  <tr key={name} className="border-t">
                    <td className="px-4 py-2">{name}</td>
                    <td className="px-4 py-2 text-red-600">{formatCurrency(amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Exportar para Excel</h2>
          <p className="text-gray-600 mb-4">
            Baixe todos os dados financeiros em formato Excel (.xlsx) com múltiplas abas:
          </p>
          <ul className="list-disc pl-6 mb-4 text-gray-600">
            <li>Transações - lista completa de todas as transações</li>
            <li>Resumo - saldo, receitas e despesas do mês</li>
            <li>Por Pagamento - análise por PIX, crédito e débito</li>
            <li>Por Categoria - despesas agrupadas por categoria</li>
          </ul>
          <a 
            href="/api/reports" 
            download 
            className="inline-block bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 font-medium"
          >
            Baixar Planilha Excel
          </a>
        </div>
      </div>
    </main>
  );
}