"use client"

import { useState } from "react"
import { ExpenseChart } from "@/components/charts/ExpenseChart"
import { CategoryBudgetChart } from "@/components/charts/CategoryBudgetChart"
import { cn } from "@/lib/utils"
import { PieChart, BarChart2 } from "lucide-react"

interface CategoryData {
  name: string
  value: number
  color: string
  budget: number
}

interface BudgetFlipCardProps {
  categoriesData: CategoryData[]
}

export function BudgetFlipCard({ categoriesData }: BudgetFlipCardProps) {
  const formatCur = (amount: number) =>
    new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(amount)
  const [side, setSide] = useState<"expense" | "budget">("expense")

  const budgetChartData = categoriesData.map((c) => ({
    name: c.name,
    harcanan: c.value,
    butce: c.budget,
    color: c.color,
  }))

  const withBudget = categoriesData.filter((c) => c.budget > 0)

  return (
    <div className="w-full space-y-4">
      {/* Toggle butonlar */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg w-fit">
        <button
          onClick={() => setSide("expense")}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200",
            side === "expense"
              ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
              : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          )}
        >
          <PieChart className="h-4 w-4" />
          Harcama
        </button>
        <button
          onClick={() => setSide("budget")}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200",
            side === "budget"
              ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
              : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          )}
        >
          <BarChart2 className="h-4 w-4" />
          Bütçe
        </button>
      </div>

      {/* İçerik - flip animasyonu */}
      <div className="relative w-full" style={{ perspective: "1200px" }}>
        <div
          className="w-full transition-all duration-500"
          style={{
            transformStyle: "preserve-3d",
            transform: side === "budget" ? "rotateY(180deg)" : "rotateY(0deg)",
            minHeight: "480px",
            position: "relative",
          }}
        >
          {/* ÖNDE: Harcama */}
          <div
            style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
            className="absolute inset-0 w-full"
          >
            <div className="space-y-6">
              <div className="h-[300px]">
                <ExpenseChart data={categoriesData} />
              </div>
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Kategori Bazlı İlerleme
                </h4>
                {withBudget.map((cat) => (
                  <div key={cat.name} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full inline-block"
                          style={{ backgroundColor: cat.color }}
                        />
                        {cat.name}
                      </span>
                      <span className="text-slate-500">
                        {formatCur(cat.value)} / {formatCur(cat.budget)}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={cn(
                          "h-full transition-all duration-700 rounded-full",
                          cat.value / cat.budget > 1 ? "bg-red-500" : "bg-emerald-500"
                        )}
                        style={{ width: `${Math.min((cat.value / cat.budget) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
                {withBudget.length === 0 && (
                  <p className="text-xs text-slate-500 italic">
                    Bütçe hedefleri belirlediğinizde burada takip edebilirsiniz.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* ARKADA: Bütçe Karşılaştırması */}
          <div
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
            className="absolute inset-0 w-full"
          >
            <div className="space-y-4">
              <p className="text-sm text-slate-500">
                Kategori bazında gerçekleşen harcama ile planlanan bütçe karşılaştırması.
              </p>
              {budgetChartData.filter((d) => d.butce > 0).length > 0 ? (
                <CategoryBudgetChart data={budgetChartData.filter((d) => d.butce > 0)} />
              ) : (
                <div className="h-[400px] flex items-center justify-center border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
                  <p className="text-sm text-slate-500 italic">
                    Bütçe hedefleri belirlenmemiş.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
