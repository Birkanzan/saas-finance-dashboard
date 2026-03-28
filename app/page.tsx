import { getMonthlySummary, getExpenses } from "@/actions/expense.actions"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ExpenseChart } from "@/components/charts/ExpenseChart"
import { RecentExpenses } from "@/components/tables/recent-expenses"
import { Wallet, ArrowUpRight, ArrowDownRight, Activity } from "lucide-react"
import { ModeToggle } from "@/components/theme-toggle"

export default async function DashboardPage() {
  const summary = await getMonthlySummary()
  const recentExpenses = await getExpenses()

  // Format helper
  const formatCur = (amount: number) => 
    new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(amount)

  return (
    <div className="flex-1 space-y-4 p-8 pt-6 min-h-screen">
      <div className="flex items-center justify-between space-y-2 mb-8">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <div className="flex items-center space-x-2">
          {/* Gelecekte Tarih Seçici eklenecek */}
          <ModeToggle />
          <button className="bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-md font-medium text-sm transition-colors">
            İndir (PDF)
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-md transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam Bakiye</CardTitle>
            <Wallet className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCur(summary.totalBalance)}</div>
            <p className="text-xs text-muted-foreground mt-1 text-slate-500">
              Aylık bütçeye göre kalan tutar
            </p>
          </CardContent>
        </Card>
        
        <Card className="hover:shadow-md transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aylık Gider</CardTitle>
            <ArrowDownRight className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {formatCur(summary.monthlyExpenses)}
            </div>
            <p className="text-xs text-muted-foreground mt-1 text-slate-500">
              Bu ayki harcama toplamı
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aylık Bütçe</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCur(summary.monthlyBudgets)}</div>
            <p className="text-xs text-muted-foreground mt-1 text-slate-500">
              Hedeflenen harcama sınırı
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-all">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aktivite</CardTitle>
            <Activity className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{summary.categoriesData.length}</div>
            <p className="text-xs text-muted-foreground mt-1 text-slate-500">
              Aktif harcama kategorisi
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7 mt-6">
        <Card className="col-span-4 backdrop-blur-sm shadow-sm border-slate-200 dark:border-slate-800">
          <CardHeader>
            <CardTitle>Gider Dağılımı</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <ExpenseChart data={summary.categoriesData} />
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

