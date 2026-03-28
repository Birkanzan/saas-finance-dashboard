"use server"

import prisma from "@/lib/prisma"
import { auth } from "@/auth"
import { expenseSchema, ExpenseFormValues } from "@/lib/validations/expense"
import { revalidatePath } from "next/cache"

// -----------------------------------------------------
// 1. Yeni Harcama Ekleme (Create Expense)
// -----------------------------------------------------
export async function createExpense(data: ExpenseFormValues) {
  try {
    const session = await auth()
    if (!session || !session.user?.id) {
      return { error: "Yetkisiz erişim. Lütfen giriş yapın." }
    }

    // Zod doğrulama
    const validatedData = expenseSchema.safeParse(data)
    if (!validatedData.success) {
      return { error: "Geçersiz form verisi." }
    }

    const expense = await prisma.expense.create({
      data: {
        amount: validatedData.data.amount,
        description: validatedData.data.description,
        date: validatedData.data.date,
        categoryId: validatedData.data.categoryId,
        userId: session.user.id,
      },
      include: {
        category: true
      }
    })

    // Ana sayfa arayüzünü güncelle
    revalidatePath("/")
    
    return { success: "Harcama başarıyla eklendi.", data: expense }
  } catch (error) {
    console.error("Harcama eklenirken hata:", error)
    return { error: "Bir hata oluştu." }
  }
}

// -----------------------------------------------------
// 2. Harcamaları Listeleme ve Tarihe Göre Filtreleme (Get Expenses)
// -----------------------------------------------------
export async function getExpenses(startDate?: Date, endDate?: Date) {
  try {
    const session = await auth()
    if (!session || !session.user?.id) {
      throw new Error("Yetkisiz erişim.")
    }

    const whereClause: any = {
      userId: session.user.id,
    }

    if (startDate && endDate) {
      whereClause.date = {
        gte: startDate,
        lte: endDate,
      }
    }

    const expenses = await prisma.expense.findMany({
      where: whereClause,
      include: {
        category: true,
      },
      orderBy: {
        date: 'desc'
      }
    })

    return expenses
  } catch (error) {
    console.error("Harcamalar getirilirken hata:", error)
    return []
  }
}

// -----------------------------------------------------
// 3. Aylık Toplam Harcamaları ve Kategori Dağılımını Alma (Get Summary)
// -----------------------------------------------------
export async function getMonthlySummary() {
  try {
    const session = await auth()
    if (!session || !session.user?.id) {
      throw new Error("Yetkisiz erişim.")
    }

    const now = new Date()
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)

    // O aya ait harcamaları getir
    const monthlyExpenses = await prisma.expense.findMany({
      where: {
        userId: session.user.id,
        date: {
          gte: firstDayOfMonth,
          lte: lastDayOfMonth,
        }
      },
      include: {
        category: true
      }
    })

    // Hedef/Bütçe vs varsa getirebilirsin
    const monthlyBudgets = await prisma.budget.findMany({
      where: {
        userId: session.user.id,
        month: now.getMonth() + 1,
        year: now.getFullYear()
      }
    })

    const totalBalance = monthlyBudgets.reduce((acc, curr) => acc + curr.amount, 0)
    const totalExpenses = monthlyExpenses.reduce((acc, curr) => acc + curr.amount, 0)

    // Kategorilere göre harcama tutarları
    const categoryTotals: Record<string, { value: number, color: string }> = {}
    
    monthlyExpenses.forEach(exp => {
      const catName = exp.category?.name || "Diğer"
      const catColor = exp.category?.color || "#94a3b8"
      
      if (!categoryTotals[catName]) {
        categoryTotals[catName] = { value: 0, color: catColor }
      }
      categoryTotals[catName].value += exp.amount
    })

    const categoriesData = Object.entries(categoryTotals).map(([name, { value, color }]) => ({
      name,
      value,
      color
    }))

    return {
      totalBalance,
      monthlyExpenses: totalExpenses,
      monthlyBudgets: totalBalance, // Simplified version
      categoriesData
    }
  } catch (error) {
    console.error("Aylık özet alınırken hata:", error)
    return {
      totalBalance: 0,
      monthlyExpenses: 0,
      monthlyBudgets: 0,
      categoriesData: []
    }
  }
}
