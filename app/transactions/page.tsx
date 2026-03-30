import { getExpenses } from "@/actions/expense.actions"
import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { RecentExpenses } from "@/components/tables/recent-expenses"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { ModeToggle } from "@/components/theme-toggle"

export const dynamic = "force-dynamic"

export default async function TransactionsPage() {
  const session = await auth()
  if (!session) {
    redirect("/api/auth/signin")
  }

  const allExpenses = await getExpenses()

  return (
    <div className="flex-1 space-y-4 p-8 pt-6 min-h-screen">
      <div className="flex items-center justify-between space-y-2 mb-8">
        <div className="flex items-center gap-4">
          <Link 
            href="/" 
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h2 className="text-3xl font-bold tracking-tight">Tüm İşlemler</h2>
        </div>
        <ModeToggle />
      </div>

      <Card className="backdrop-blur-sm shadow-sm border-slate-200 dark:border-slate-800">
        <CardHeader>
          <CardTitle>İşlem Geçmişi</CardTitle>
        </CardHeader>
        <CardContent>
          <RecentExpenses data={allExpenses} hideViewAll />
        </CardContent>
      </Card>
    </div>
  )
}
