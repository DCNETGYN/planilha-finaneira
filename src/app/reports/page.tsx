export default async function ReportsPage() {
  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

  return (
    <main className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Relatórios Financeiros</h1>
          <a href="/api/reports" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Exportar CSV
          </a>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Resumo por Método de Pagamento</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-green-50 rounded">
              <p className="font-medium text-green-800">PIX</p>
              <p className="text-sm text-gray-600">Transações via PIX</p>
            </div>
            <div className="p-4 bg-blue-50 rounded">
              <p className="font-medium text-blue-800">Crédito</p>
              <p className="text-sm text-gray-600">Cartões de crédito</p>
            </div>
            <div className="p-4 bg-purple-50 rounded">
              <p className="font-medium text-purple-800">Débito</p>
              <p className="text-sm text-gray-600">Conta corrente/débito</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Exportar Dados</h2>
          <p className="text-gray-600 mb-4">
            Baixe todos os dados financeiros em formato CSV para abrir no Excel ou Google Planilhas.
          </p>
          <a 
            href="/api/reports" 
            download 
            className="inline-block bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 font-medium"
          >
            Baixar Relatório Completo
          </a>
        </div>
      </div>
    </main>
  );
}