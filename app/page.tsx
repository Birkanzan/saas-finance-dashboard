import { getMonthlySummary, getExpenses, getUserCategories } from "@/actions/expense.actions"
import { signOut, auth } from "@/auth"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { RecentExpenses } from "@/components/tables/recent-expenses"
import { BudgetFlipCard } from "@/components/charts/BudgetFlipCard"
import { Wallet, ArrowUpRight, ArrowDownRight, Activity, Settings, ListChecks, TrendingUp } from "lucide-react"
import { ModeToggle } from "@/components/theme-toggle"
import { AddExpenseDialog } from "@/components/forms/add-expense-dialog"
import { Button } from "@/components/ui/button"

import Link from "next/link"

export const dynamic = "force-dynamic"

export default async function DashboardPage() {
  const session = await auth()
  if (!session) {
    console.log("DASHBOARD: No session, redirecting to signin")
    redirect("/api/auth/signin")
  }

  const summary = await getMonthlySummary()
  const recentExpenses = await getExpenses()
  const categories = await getUserCategories()

  // Format helper
  const formatCur = (amount: number) => 
    new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(amount)

  return (
    <div className="flex-1 space-y-4 p-8 pt-6 min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="flex items-center justify-between space-y-2 mb-8">
        <h2 className="text-3xl font-bold tracking-tight">Finans Paneli</h2>
        <div className="flex items-center space-x-2">
          <Link href="/reports">
            <Button variant="outline" size="sm" className="hidden md:flex gap-2">
              <TrendingUp className="h-4 w-4" />
              Analizler
            </Button>
          </Link>
          <Link href="/budgets">
            <Button variant="outline" size="sm" className="hidden md:flex gap-2">
              <Activity className="h-4 w-4" />
              Bütçeler
            </Button>
          </Link>
          <Link href="/settings/categories">
            <Button variant="outline" size="sm" className="hidden md:flex gap-2">
              <Settings className="h-4 w-4" />
              Kategoriler
            </Button>
          </Link>
          <ModeToggle />
          <AddExpenseDialog categories={categories} />
          <form action={async () => { "use server"; await signOut() }}>
            <button type="submit" className="bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 px-4 py-2 rounded-md font-medium text-sm transition-colors cursor-pointer">
              Çıkış
            </button>
          </form>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-md transition-all border-slate-200 dark:border-slate-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bu Ayki Bütçe</CardTitle>
            <Wallet className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCur(summary.monthlyBudgets)}</div>
            <p className="text-xs text-muted-foreground mt-1 text-slate-500">
              Toplam planlanan harcama
            </p>
          </CardContent>
        </Card>
        
        <Card className="hover:shadow-md transition-all border-slate-200 dark:border-slate-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bu Ayki Gider</CardTitle>
            <ArrowDownRight className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {formatCur(summary.monthlyExpenses)}
            </div>
            <p className="text-xs text-muted-foreground mt-1 text-slate-500">
              {summary.monthlyBudgets > 0 
                ? `%${Math.round((summary.monthlyExpenses / summary.monthlyBudgets) * 100)} bütçe kullanımı`
                : "Harcama toplamı"}
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-all border-slate-200 dark:border-slate-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Analiz</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {summary.monthlyBudgets - summary.monthlyExpenses > 0 ? "+" : ""}
              {formatCur(summary.monthlyBudgets - summary.monthlyExpenses)}
            </div>
            <p className="text-xs text-muted-foreground mt-1 text-slate-500">
              Kalan bakiye
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-all border-slate-200 dark:border-slate-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Kategoriler</CardTitle>
            <ListChecks className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.categoriesData.length}</div>
            <p className="text-xs text-muted-foreground mt-1 text-slate-500">
              Aktif harcama alanı
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7 mt-6">
        <Card className="col-span-4 backdrop-blur-sm shadow-sm border-slate-200 dark:border-slate-800">
          <CardHeader>
            <CardTitle>Gider Dağılımı ve Bütçe Durumu</CardTitle>
          </CardHeader>
          <CardContent>
            <BudgetFlipCard categoriesData={summary.categoriesData} />
          </CardContent>
        </Card>
        
        <Card className="col-span-3 backdrop-blur-sm shadow-sm border-slate-200 dark:border-slate-800">
          <CardHeader>
            <CardTitle>Son İşlemler</CardTitle>
          </CardHeader>
          <CardContent>
            <RecentExpenses data={recentExpenses} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

