"use server";

import { db } from "@/db";
import { transactions, categories, paymentMethods, budgets } from "@/db/schema";
import { eq, desc, sum, gte, lte, and, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export type TransactionType = "income" | "expense";
export type PaymentMethodType = "pix" | "credit" | "debit";
export type TransactionStatus = "completed" | "pending" | "overdue";

export async function getTransactions() {
  const all = await db.select().from(transactions).orderBy(desc(transactions.date));
  return all;
}

export async function getTransaction(id: number) {
  const [tx] = await db.select().from(transactions).where(eq(transactions.id, id));
  return tx;
}

export async function createTransaction(data: {
  description: string;
  amount: number;
  type: TransactionType;
  paymentMethod: PaymentMethodType;
  categoryId?: number;
  date?: Date;
  dueDate?: Date | null;
  status?: TransactionStatus;
  notes?: string;
}) {
  await db.insert(transactions).values({
    description: data.description,
    amount: data.amount,
    type: data.type,
    paymentMethod: data.paymentMethod,
    categoryId: data.categoryId,
    date: data.date,
    dueDate: data.dueDate,
    status: data.status || "completed",
    notes: data.notes,
  });
  revalidatePath("/");
}

export async function updateTransaction(id: number, data: {
  description?: string;
  amount?: number;
  type?: TransactionType;
  paymentMethod?: PaymentMethodType;
  categoryId?: number;
  status?: TransactionStatus;
  notes?: string;
}) {
  await db.update(transactions).set(data).where(eq(transactions.id, id));
  revalidatePath("/");
}

export async function deleteTransaction(id: number) {
  await db.delete(transactions).where(eq(transactions.id, id));
  revalidatePath("/");
}

export async function getCategories() {
  return await db.select().from(categories);
}

export async function createCategory(data: {
  name: string;
  color: string;
  type: TransactionType;
}) {
  await db.insert(categories).values({
    name: data.name,
    color: data.color,
    type: data.type,
  });
  revalidatePath("/");
}

export async function getPaymentMethods() {
  return await db.select().from(paymentMethods);
}

export async function createPaymentMethod(data: {
  name: string;
  type: PaymentMethodType;
  balance?: number;
  limit?: number;
  dueDate?: Date;
}) {
  await db.insert(paymentMethods).values({
    name: data.name,
    type: data.type,
    balance: data.balance || 0,
    limit: data.limit,
    dueDate: data.dueDate,
  });
  revalidatePath("/");
}

export async function updatePaymentMethod(id: number, data: {
  name?: string;
  balance?: number;
  limit?: number;
}) {
  await db.update(paymentMethods).set(data).where(eq(paymentMethods.id, id));
  revalidatePath("/");
}

export async function createBudget(data: {
  categoryId: number;
  amount: number;
  month: number;
  year: number;
}) {
  await db.insert(budgets).values({
    categoryId: data.categoryId,
    amount: data.amount,
    month: data.month,
    year: data.year,
  });
  revalidatePath("/");
}

export async function getMonthlySummary(month: number, year: number) {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 1);

  const result = await db
    .select({
      totalIncome: sum(sql`CASE WHEN ${transactions.type} = 'income' THEN ${transactions.amount} ELSE 0 END`).as("totalIncome"),
      totalExpense: sum(sql`CASE WHEN ${transactions.type} = 'expense' THEN ${transactions.amount} ELSE 0 END`).as("totalExpense"),
    })
    .from(transactions)
    .where(and(gte(transactions.date, start), lte(transactions.date, end)));

  return result[0] || { totalIncome: 0, totalExpense: 0 };
}

export async function getDashboardStats() {
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const monthly = await getMonthlySummary(currentMonth, currentYear);
  
  const [balanceResult] = await db
    .select({
      balance: sum(sql`CASE WHEN ${transactions.type} = 'income' THEN ${transactions.amount} ELSE -${transactions.amount} END`).as("balance"),
    })
    .from(transactions);

  const creditCards = await db.select().from(paymentMethods).where(eq(paymentMethods.type, "credit"));
  const pendingBills = await db.select().from(transactions).where(eq(transactions.status, "pending"));

  return {
    totalBalance: Number(balanceResult?.balance) || 0,
    monthlyIncome: Number(monthly.totalIncome) || 0,
    monthlyExpense: Number(monthly.totalExpense) || 0,
    creditCards,
    pendingBills: pendingBills.length,
  };
}

export async function getReportData(months: number = 6) {
  const allTransactions = await db
    .select({
      id: transactions.id,
      description: transactions.description,
      amount: transactions.amount,
      type: transactions.type,
      paymentMethod: transactions.paymentMethod,
      date: transactions.date,
      status: transactions.status,
      notes: transactions.notes,
      categoryName: categories.name,
    })
    .from(transactions)
    .leftJoin(categories, eq(transactions.categoryId, categories.id))
    .orderBy(desc(transactions.date));

  const dailySummary: Record<string, { income: number; expense: number }> = {};
  const paymentMethodSummary: Record<string, { income: number; expense: number }> = {
    pix: { income: 0, expense: 0 },
    credit: { income: 0, expense: 0 },
    debit: { income: 0, expense: 0 },
  };
  const categorySummary: Record<string, number> = {};

  for (const tx of allTransactions) {
    const dateKey = new Date(tx.date!).toISOString().split("T")[0];
    if (!dailySummary[dateKey]) {
      dailySummary[dateKey] = { income: 0, expense: 0 };
    }

    const method = tx.paymentMethod as "pix" | "credit" | "debit";
    if (tx.type === "income") {
      dailySummary[dateKey].income += tx.amount;
      paymentMethodSummary[method].income += tx.amount;
    } else {
      dailySummary[dateKey].expense += tx.amount;
      paymentMethodSummary[method].expense += tx.amount;
    }

    const catName = tx.categoryName || "Sem categoria";
    categorySummary[catName] = (categorySummary[catName] || 0) + (tx.type === "expense" ? tx.amount : 0);
  }

  return {
    transactions: allTransactions,
    dailySummary,
    paymentMethodSummary,
    categorySummary,
  };
}