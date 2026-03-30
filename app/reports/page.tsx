import { getDetailedAnalytics, getMonthlySummary } from "@/actions/expense.actions"
import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { SpendingTrendChart } from "@/components/charts/SpendingTrendChart"
import { CategoryBudgetChart } from "@/components/charts/CategoryBudgetChart"
import { ExpenseChart } from "@/components/charts/ExpenseChart"
import { ArrowLeft, Calendar, TrendingDown, Target, Wallet } from "lucide-react"
import Link from "next/link"
import { ModeToggle } from "@/components/theme-toggle"

export const dynamic = "force-dynamic"

export default async function ReportsPage() {
  const session = await auth()
  if (!session) {
    redirect("/api/auth/signin")
  }

  const [analytics, summary] = await Promise.all([
    getDetailedAnalytics(),
    getMonthlySummary()
  ])

  const formatCur = (amount: number) => 
    new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(amount)

  const now = new Date()
  const monthName = new Intl.DateTimeFormat('tr-TR', { month: 'long' }).format(now)

  return (
    <div className="flex-1 space-y-6 p-8 pt-6 min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link 
            href="/" 
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h2 className="text-3xl font-bold tracking-tight">Detaylı Analizler</h2>
        </div>
        <div className="flex gap-2 items-center">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium shadow-sm">
            <Calendar className="h-4 w-4 text-emerald-500" />
            {monthName} {now.getFullYear()}
          </div>
          <ModeToggle />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3 mb-6">
        <Card className="border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="h-1 bg-emerald-500 w-full" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Toplam Harcama</CardTitle>
            <TrendingDown className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCur(summary.monthlyExpenses)}</div>
            <CardDescription className="text-xs text-slate-500 mt-1">Bu ay yapılan tüm ödemeler.</CardDescription>
          </CardContent>
        </Card>
        
        <Card className="border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="h-1 bg-blue-500 w-full" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Kalan Limit</CardTitle>
            <Wallet className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCur(Math.max(0, summary.monthlyBudgets - summary.monthlyExpenses))}
            </div>
            <CardDescription className="text-xs text-slate-500 mt-1">Belirlediğiniz bütçe limitine kalan tutar.</CardDescription>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="h-1 bg-indigo-500 w-full" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Kategori Sayısı</CardTitle>
            <Target className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.categoriesData.length} Bölge</div>
            <CardDescription className="text-xs text-slate-500 mt-1">Aktif olarak para harcanan alanlar.</CardDescription>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Harcama Trendi */}
        <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
          <CardHeader>
            <CardTitle>Harcama Zaman Çizelgesi</CardTitle>
            <CardDescription>Gün bazında yapılan toplam harcama miktarı.</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <SpendingTrendChart data={analytics.dailySpending} />
          </CardContent>
        </Card>

        {/* Bütçe Performansı */}
        <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
          <CardHeader>
            <CardTitle>Bütçe Karşılaştırma</CardTitle>
            <CardDescription>Kategorilere göre planlanan vs gerçekleşen harcama.</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <CategoryBudgetChart data={analytics.categoryComparison} />
          </CardContent>
        </Card>

        {/* Pasta Grafik */}
        <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
          <CardHeader>
            <CardTitle>Yüzdesel Dağılım</CardTitle>
            <CardDescription>Harcanan miktarın kategorilere göre yüzdesi.</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <ExpenseChart data={summary.categoriesData} />
          </CardContent>
        </Card>

        {/* Bilgi Kartı */}
        <Card className="border-slate-200 dark:border-slate-800 shadow-sm bg-gradient-to-br from-emerald-500/5 to-transparent">
          <CardHeader>
            <CardTitle>Ay Sonu Özeti</CardTitle>
            <CardDescription>Genel finansal durumunuza dair notlar.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
             <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
               <p className="text-sm text-slate-500 leading-relaxed italic">
                 "Paranızı nereye harcadığınızı değil, nereye gitmesi gerektiğini önceden bütçeleyerek belirlediğinizde finansal özgürlüğe çok daha yakın olursunuz. Bu ayki harcama trendiniz, ay ortasında daha fazla yoğunlaştığını gösteriyor."
               </p>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/10">
                  <span className="text-xs text-slate-500 block mb-1">En Çok Harcanan</span>
                  <span className="font-bold text-emerald-600 block truncate">
                    {summary.categoriesData.sort((a,b) => b.value - a.value)[0]?.name || "-"}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/10">
                  <span className="text-xs text-slate-500 block mb-1">En Az Harcanan</span>
                  <span className="font-bold text-blue-600 block truncate">
                    {summary.categoriesData.sort((a,b) => a.value - b.value)[0]?.name || "-"}
                  </span>
                </div>
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
