import { getPaymentMethods, getCategories } from "@/app/actions/transactions";
import Link from "next/link";

export default async function SettingsPage() {
  const methods = await getPaymentMethods();
  const categories = await getCategories();

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

  return (
    <main className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Configurações</h1>
          <Link href="/" className="text-blue-600 hover:underline">← Voltar</Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Cartões de Crédito</h2>
            {methods.filter((m: any) => m.type === "credit").length > 0 ? (
              <ul className="space-y-2">
                {methods.filter((m: any) => m.type === "credit").map((card: any) => (
                  <li key={card.id} className="p-3 border rounded">
                    <p className="font-medium">{card.name}</p>
                    <p className="text-sm text-gray-600">
                      Limite: {formatCurrency(card.limit || 0)}
                    </p>
                    {card.dueDate && (
                      <p className="text-sm text-gray-600">
                        Vencimento: {new Date(card.dueDate).toLocaleDateString("pt-BR")}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">Nenhum cartão cadastrado</p>
            )}
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Categorias</h2>
            {categories.length > 0 ? (
              <ul className="space-y-2">
                {categories.map((cat: any) => (
                  <li key={cat.id} className="p-3 border rounded flex items-center gap-2">
                    <span className="w-4 h-4 rounded" style={{ backgroundColor: cat.color }}></span>
                    <span>{cat.name}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500">Nenhuma categoria cadastrada</p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}