import { Expense, Category, Budget, User } from '@prisma/client'

// Frontend'de Server Action'dan db'den gelecek olan veri, tarih vb alanlardan ötürü stringified olabilir.
// Typescript ile geliştirme yaparken Prisma modeline referans veren genişletilmiş tipler kullanmak iyidir.

export type SafeExpense = Omit<Expense, 'createdAt' | 'updatedAt' | 'date'> & {
  createdAt: string
  updatedAt: string
  date: string
  category?: SafeCategory
}

export type SafeCategory = Omit<Category, 'createdAt' | 'updatedAt'> & {
  createdAt: string
  updatedAt: string
}

export type SafeBudget = Omit<Budget, 'createdAt' | 'updatedAt'> & {
  createdAt: string
  updatedAt: string
  category?: SafeCategory
}

// Komponentlerde sıklıkla kullanılacak özet tipleri
export interface DashboardSummary {
  totalBalance: number
  monthlyExpenses: number
  monthlyBudgets: number
  categoriesData: { name: string; value: number; color: string }[]
}

export interface ExpenseChartData {
  date: string;
  amount: number;
}
