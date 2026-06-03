import { getDashboardStats, getTransactions } from "@/app/actions/transactions";
import AddTransactionForm from "@/app/components/AddTransactionForm";
import Link from "next/link";

export default async function Home() {
  const stats = await getDashboardStats();
  const transactions = await getTransactions();

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Painel Financeiro</h1>
          <p className="text-gray-600">Controle completo de suas finanças</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Cadastrar Transação</h2>
            <AddTransactionForm />
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Cartões de Crédito</h2>
            {stats.creditCards.length > 0 ? (
              <ul className="space-y-2">
                {stats.creditCards.map((card: any) => (
                  <li key={card.id} className="p-3 bg-gray-50 rounded">
                    <p className="font-medium">{card.name}</p>
                    <p className="text-sm text-gray-600">
                      Limite: {formatCurrency(card.limit || 0)} | Fatura: {formatCurrency(card.balance || 0)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 text-center py-4">Nenhum cartão cadastrado</p>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Últimas Transações</h2>
            <Link href="/transactions" className="text-blue-600 hover:underline">
              Ver todas
            </Link>
          </div>
          
          {transactions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Descrição</th>
                    <th className="text-left py-2">Valor</th>
                    <th className="text-left py-2">Tipo</th>
                    <th className="text-left py-2">Pagamento</th>
                    <th className="text-left py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.slice(0, 5).map((tx: any) => (
                    <tr key={tx.id} className="border-b">
                      <td className="py-2">{tx.description}</td>
                      <td className={`py-2 ${tx.type === "income" ? "text-green-600" : "text-red-600"}`}>
                        {tx.type === "income" ? "+" : "-"}{formatCurrency(tx.amount)}
                      </td>
                      <td className="py-2 capitalize">{tx.type === "income" ? "Receita" : "Despesa"}</td>
                      <td className="py-2 capitalize">
                        {tx.paymentMethod === "pix" ? "PIX" : tx.paymentMethod === "credit" ? "Crédito" : "Débito"}
                      </td>
                      <td className="py-2">
                        <span className={`px-2 py-1 rounded text-xs ${
                          tx.status === "completed" ? "bg-green-100 text-green-800" :
                          tx.status === "pending" ? "bg-yellow-100 text-yellow-800" :
                          "bg-red-100 text-red-800"
                        }`}>
                          {tx.status === "completed" ? "Pago" : tx.status === "pending" ? "Pendente" : "Atrasado"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">Nenhuma transação registrada</p>
          )}
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Boletos Pendentes</h2>
          <p className="text-3xl font-bold text-yellow-600">{stats.pendingBills}</p>
          <p className="text-gray-600">boleto(s) aguardando pagamento</p>
        </div>
      </div>
    </main>
  );
}