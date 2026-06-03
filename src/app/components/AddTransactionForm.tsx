"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TransactionStatus } from "@/app/actions/transactions";

const DEFAULT_CATEGORIES = [
  { id: 1, name: "Alimentação", type: "expense" },
  { id: 2, name: "Moradia", type: "expense" },
  { id: 3, name: "Transporte", type: "expense" },
  { id: 4, name: "Saúde", type: "expense" },
  { id: 5, name: "Lazer", type: "expense" },
  { id: 6, name: "Salário", type: "income" },
  { id: 7, name: "Investimentos", type: "income" },
  { id: 8, name: "Outros", type: "expense" },
];

export default function AddTransactionForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [selectedType, setSelectedType] = useState<"income" | "expense">("expense");

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    try {
      const data = {
        description: formData.get("description") as string,
        amount: parseFloat(formData.get("amount") as string),
        type: formData.get("type") as "income" | "expense",
        paymentMethod: formData.get("paymentMethod") as "pix" | "credit" | "debit",
        status: formData.get("status") as TransactionStatus,
        notes: formData.get("notes") as string || undefined,
        categoryId: formData.get("categoryId") ? parseInt(formData.get("categoryId") as string) : undefined,
        dueDate: formData.get("dueDate") ? new Date(formData.get("dueDate") as string) : undefined,
      };

      const res = await fetch("/api/transactions", {
        method: "POST",
        body: JSON.stringify(data),
      });

      if (res.ok) {
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Descrição</label>
          <input
            name="description"
            required
            className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
            placeholder="Ex: Compra no supermercado"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Valor (R$)</label>
          <input
            name="amount"
            type="number"
            step="0.01"
            required
            className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
            placeholder="0,00"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Tipo</label>
          <select
            name="type"
            required
            onChange={(e) => setSelectedType(e.target.value as "income" | "expense")}
            className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
          >
            <option value="expense">Despesa</option>
            <option value="income">Receita</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Categoria</label>
          <select
            name="categoryId"
            className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Selecione...</option>
            {DEFAULT_CATEGORIES.filter((c) => c.type === selectedType).map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Método de Pagamento</label>
          <select
            name="paymentMethod"
            required
            className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
          >
            <option value="pix">PIX</option>
            <option value="debit">Débito</option>
            <option value="credit">Crédito</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Status</label>
        <select
          name="status"
          required
          className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
        >
          <option value="completed">Concluído</option>
          <option value="pending">Pendente</option>
          <option value="overdue">Atrasado</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Data de Vencimento (opcional)</label>
        <input
          name="dueDate"
          type="date"
          className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Observações</label>
        <textarea
          name="notes"
          className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
          rows={2}
          placeholder="Detalhes adicionais..."
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "Salvando..." : "Cadastrar Transação"}
      </button>
    </form>
  );
}