import { getTransactions, getCategories } from "@/app/actions/transactions";
import Link from "next/link";

export default async function TransactionsPage() {
  const transactions = await getTransactions();
  const categories = await getCategories();

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

  const getMethodName = (method: string) => {
    const map: Record<string, string> = {
      pix: "PIX",
      credit: "Crédito",
      debit: "Débito",
    };
    return map[method] || method;
  };

  return (
    <main className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Transações</h1>
          <Link href="/" className="text-blue-600 hover:underline">← Voltar</Link>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left">Descrição</th>
                <th className="px-4 py-3 text-left">Categoria</th>
                <th className="px-4 py-3 text-left">Valor</th>
                <th className="px-4 py-3 text-left">Pagamento</th>
                <th className="px-4 py-3 text-left">Data</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Ações</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length > 0 ? transactions.map((tx: any) => (
                <tr key={tx.id} className="border-t">
                  <td className="px-4 py-3">{tx.description}</td>
                  <td className="px-4 py-3">{tx.categoryId ? categories.find((c: any) => c.id === tx.categoryId)?.name || "-" : "-"}</td>
                  <td className={`px-4 py-3 font-medium ${tx.type === "income" ? "text-green-600" : "text-red-600"}`}>
                    {tx.type === "income" ? "+" : "-"}{formatCurrency(tx.amount)}
                  </td>
                  <td className="px-4 py-3">{getMethodName(tx.paymentMethod)}</td>
                  <td className="px-4 py-3">{new Date(tx.date).toLocaleDateString("pt-BR")}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs ${
                      tx.status === "completed" ? "bg-green-100 text-green-800" :
                      tx.status === "pending" ? "bg-yellow-100 text-yellow-800" :
                      "bg-red-100 text-red-800"
                    }`}>
                      {tx.status === "completed" ? "Pago" : tx.status === "pending" ? "Pendente" : "Atrasado"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button className="text-blue-600 hover:underline text-sm">Editar</button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                    Nenhuma transação registrada
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}