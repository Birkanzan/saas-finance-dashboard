import { Expense, Category } from "@prisma/client"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

interface RecentExpensesProps {
  data: (Expense & { category: Category | null })[]
  hideViewAll?: boolean
}

export function RecentExpenses({ data, hideViewAll = false }: RecentExpensesProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-[300px] w-full items-center justify-center rounded-md border border-dashed border-slate-300 dark:border-slate-800 text-sm text-slate-500">
        Hiç harcama bulunamadı.
      </div>
    )
  }

  return (
    <div className="w-full space-y-4">
      <div className="rounded-md border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="max-h-[400px] overflow-y-auto overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 sticky top-0 z-10 backdrop-blur-sm">
              <tr>
                <th className="h-10 px-4 font-medium text-slate-500">Tarih</th>
                <th className="h-10 px-4 font-medium text-slate-500">Açıklama</th>
                <th className="h-10 px-4 font-medium text-slate-500">Kategori</th>
                <th className="h-10 px-4 font-medium text-right text-slate-500">Tutar</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="p-4 align-middle whitespace-nowrap text-slate-500">
                    {new Date(item.date).toLocaleDateString("tr-TR")}
                  </td>
                  <td className="p-4 align-middle font-medium">
                    {item.description}
                  </td>
                  <td className="p-4 align-middle">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full inline-block"
                        style={{ backgroundColor: item.category?.color || "#cbd5e1" }}
                      />
                      <span className="text-slate-600 dark:text-slate-400">
                        {item.category?.name || "Diğer"}
                      </span>
                    </div>
                  </td>
                  <td className="p-4 align-middle text-right font-medium text-slate-900 dark:text-white">
                    {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(item.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {!hideViewAll && (
        <div className="flex justify-end">
          <Link
            href="/transactions"
            className="text-sm font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 flex items-center gap-1 transition-colors"
          >
            Tüm İşlemleri Gör
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  )
}
