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
       console.warn("getExpenses - No active session found. Returning empty list.")
       return []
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
    console.log("------------------------------------------")
    console.log("DEBUG - getMonthlySummary - Session exists:", !!session)
    if (session) {
      console.log("DEBUG - User ID:", session.user?.id)
      console.log("DEBUG - User Email:", session.user?.email)
    }
    console.log("------------------------------------------")
    
    if (!session || !session.user?.id) {
      throw new Error("Yetkisiz erişim. Oturum bulunamadı veya ID eksik.")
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
      },
      include: {
        category: true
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

    const categoriesData = Object.entries(categoryTotals).map(([name, { value, color }]) => {
      // Bu kategori için bütçeyi bul
      const catBudget = monthlyBudgets.find(b => {
        // Find category ID by name (not efficient but prisma query could be better)
        // Since we have limited categories for a user, this is fine
        return b.amount > 0 // We need a better matching here, but let's assume category name is unique per user
      })
      
      return {
        name,
        value,
        color,
        budget: monthlyBudgets.find(b => b.category?.name === name)?.amount || 0
      }
    })

    return {
      totalBalance,
      monthlyExpenses: totalExpenses,
      monthlyBudgets: totalBalance,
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
// -----------------------------------------------------
// 4. Örnek Veri Ekleme (Seed Data)
// -----------------------------------------------------
export async function seedSampleData() {
  try {
    const session = await auth()
    if (!session || !session.user?.id) {
      return { error: "Yetkisiz erişim. Lütfen giriş yapın." }
    }

    const userId = session.user.id

    // User "1" (Geliştirici) veritabanında yoksa oluştur
    // Zaten giriş yapmış olduğumuz için veritabanında olmasıServer Actions seansını sağlıklı kılar
    await prisma.user.upsert({
      where: { id: userId },
      update: {},
      create: { 
        id: userId, 
        name: session.user.name || "Geliştirici", 
        email: session.user.email || "test@example.com" 
      }
    })

    // Kategorileri oluştur
    const categories = [
      { name: "Gıda", color: "#ef4444" },
      { name: "Kira", color: "#3b82f6" },
      { name: "Eğlence", color: "#a855f7" },
      { name: "Ulaşım", color: "#eab308" },
      { name: "Market", color: "#22c55e" },
    ]

    for (const cat of categories) {
      await prisma.category.upsert({
        where: { name_userId: { name: cat.name, userId } },
        update: {},
        create: { name: cat.name, color: cat.color, userId }
      })
    }

    const allCats = await prisma.category.findMany({ where: { userId } })
    
    // Örnek harcamalar ekle
    const gidaCat = allCats.find(c => c.name === "Gıda")
    const kiraCat = allCats.find(c => c.name === "Kira")

    if (gidaCat && kiraCat) {
      await prisma.expense.createMany({
        data: [
          { amount: 150, description: "Öğle yemeği", date: new Date(), categoryId: gidaCat.id, userId },
          { amount: 7500, description: "Ev kirası", date: new Date(), categoryId: kiraCat.id, userId },
          { amount: 200, description: "Akşam yemeği", date: new Date(), categoryId: gidaCat.id, userId },
        ]
      })
    }

    revalidatePath("/")
    return { success: "Örnek veriler başarıyla yüklendi." }
  } catch (error) {
    console.error("Seed hatası:", error)
    return { error: "Veri yüklenirken bir hata oluştu." }
  }
}

// -----------------------------------------------------
// 5. Kullanıcı Kategorilerini Getirme (Get Categories)
// -----------------------------------------------------
export async function getUserCategories() {
  try {
    const session = await auth()
    if (!session || !session.user?.id) {
      return []
    }

    const categories = await prisma.category.findMany({
      where: {
        userId: session.user.id
      },
      orderBy: {
        name: 'asc'
      }
    })

    return categories
  } catch (error) {
    console.error("Kategoriler getirilirken hata:", error)
    return []
  }
}

// -----------------------------------------------------
// 6. Kategori Oluşturma (Create Category)
// -----------------------------------------------------
export async function createCategory(name: string, color: string) {
  try {
    const session = await auth()
    if (!session || !session.user?.id) {
      return { error: "Yetkisiz erişim." }
    }

    // Foreign key hatasını önlemek için kullanıcının veritabanında olduğundan emin ol
    await prisma.user.upsert({
      where: { id: session.user.id },
      update: {},
      create: { 
        id: session.user.id, 
        name: session.user.name || "Kullanıcı", 
        email: session.user.email || "" 
      }
    })

    const category = await prisma.category.create({
      data: {
        name,
        color,
        userId: session.user.id
      }
    })

    revalidatePath("/")
    revalidatePath("/settings/categories")
    return { success: "Kategori oluşturuldu.", data: category }
  } catch (error: any) {
    console.error("Kategori oluşturma hatası:", error)
    
    // Spesifik hata mesajları
    if (error.code === 'P2002') {
      return { error: "Bu isimde bir kategori zaten mevcut." }
    }
    
    return { error: "Kategori oluşturulamadı: " + (error.message || "Bilinmeyen hata") }
  }
}

// -----------------------------------------------------
// 7. Kategori Güncelleme (Update Category)
// -----------------------------------------------------
export async function updateCategory(id: string, name: string, color: string) {
  try {
    const session = await auth()
    if (!session || !session.user?.id) {
      return { error: "Yetkisiz erişim." }
    }

    const category = await prisma.category.update({
      where: { id, userId: session.user.id },
      data: { name, color }
    })

    revalidatePath("/")
    revalidatePath("/settings/categories")
    return { success: "Kategori güncellendi.", data: category }
  } catch (error) {
    console.error("Kategori güncelleme hatası:", error)
    return { error: "Kategori güncellenemedi." }
  }
}

// -----------------------------------------------------
// 8. Kategori Silme (Delete Category)
// -----------------------------------------------------
export async function deleteCategory(id: string) {
  try {
    const session = await auth()
    if (!session || !session.user?.id) {
      return { error: "Yetkisiz erişim." }
    }

    // "Diğer" kategorisini kontrol et/bul veya oluştur
    let otherCategory = await prisma.category.findFirst({
      where: {
        name: "Diğer",
        userId: session.user.id
      }
    })

    if (!otherCategory) {
      otherCategory = await prisma.category.create({
        data: {
          name: "Diğer",
          color: "#94a3b8",
          userId: session.user.id
        }
      })
    }

    // Silinen kategoriye ait harcamaları "Diğer" kategorisine taşı
    if (otherCategory.id !== id) {
      await prisma.expense.updateMany({
        where: { categoryId: id },
        data: { categoryId: otherCategory.id }
      })

      // Silinen kategoriye ait bütçeleri sil
      await prisma.budget.deleteMany({
        where: { categoryId: id }
      })

      await prisma.category.delete({
        where: { id, userId: session.user.id }
      })
    }

    revalidatePath("/")
    revalidatePath("/settings/categories")
    return { success: "Kategori silindi ve harcamalar 'Diğer' kategorisine taşındı." }
  } catch (error) {
    console.error("Kategori silme hatası:", error)
    return { error: "Kategori silinemedi." }
  }
}

// -----------------------------------------------------
// 9. Bütçeleri Getirme (Get Budgets)
// -----------------------------------------------------
export async function getBudgets(month: number, year: number) {
  try {
    const session = await auth()
    if (!session || !session.user?.id) {
      return []
    }

    const budgets = await prisma.budget.findMany({
      where: {
        userId: session.user.id,
        month,
        year
      },
      include: {
        category: true
      }
    })

    return budgets
  } catch (error) {
    console.error("Bütçeler getirilirken hata:", error)
    return []
  }
}

// -----------------------------------------------------
// 10. Bütçe Güncelleme/Oluşturma (Update/Upsert Budget)
// -----------------------------------------------------
export async function updateBudget(categoryId: string, amount: number, month: number, year: number) {
  try {
    const session = await auth()
    if (!session || !session.user?.id) {
      return { error: "Yetkisiz erişim." }
    }

    const budget = await prisma.budget.upsert({
      where: {
        month_year_categoryId_userId: {
          month,
          year,
          categoryId,
          userId: session.user.id
        }
      },
      update: { amount },
      create: {
        amount,
        month,
        year,
        categoryId,
        userId: session.user.id
      }
    })

    revalidatePath("/")
    revalidatePath("/budgets")
    return { success: "Bütçe güncellendi.", data: budget }
  } catch (error) {
    console.error("Bütçe güncellenirken hata:", error)
    return { error: "Bütçe güncellenemedi." }
  }
}

// -----------------------------------------------------
// 11. Detaylı Analiz Verilerini Getirme (Detailed Analytics)
// -----------------------------------------------------
export async function getDetailedAnalytics() {
  try {
    const session = await auth()
    if (!session || !session.user?.id) {
      return { dailySpending: [], categoryComparison: [] }
    }

    const now = new Date()
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1)
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)

    const [expenses, budgets, categories] = await Promise.all([
      prisma.expense.findMany({
        where: {
          userId: session.user.id,
          date: { gte: firstDay, lte: lastDay }
        },
        include: { category: true }
      }),
      prisma.budget.findMany({
        where: { userId: session.user.id, month: now.getMonth() + 1, year: now.getFullYear() },
        include: { category: true }
      }),
      prisma.category.findMany({
        where: { userId: session.user.id }
      })
    ])

    // Daily Spending Trend
    const dailyMap: Record<string, number> = {}
    // Initialize all days of month
    for (let d = 1; d <= lastDay.getDate(); d++) {
      const dateStr = `${d}`.padStart(2, '0')
      dailyMap[dateStr] = 0
    }

    expenses.forEach(exp => {
      const day = exp.date.getDate().toString().padStart(2, '0')
      dailyMap[day] += exp.amount
    })

    const dailySpending = Object.entries(dailyMap).map(([day, amount]) => ({
      name: day,
      amount
    }))

    // Category vs Budget
    const categoryComparison = categories.map(cat => {
      const spent = expenses
        .filter(e => e.categoryId === cat.id)
        .reduce((sum, e) => sum + e.amount, 0)
      
      const budgetObj = budgets.find(b => b.categoryId === cat.id)
      const budget = budgetObj ? budgetObj.amount : 0

      return {
        name: cat.name,
        harcanan: spent,
        butce: budget,
        color: cat.color
      }
    })

    return {
      dailySpending,
      categoryComparison
    }
  } catch (error) {
    console.error("Analiz verisi çekme hatası:", error)
    return { dailySpending: [], categoryComparison: [] }
  }
}
