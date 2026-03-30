"use client"

import { useState, useEffect } from "react"
import { getUserCategories, getBudgets, updateBudget } from "@/actions/expense.actions"
import { Category } from "@prisma/client"
import { ArrowLeft, Save, ChevronLeft, ChevronRight } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

export default function BudgetsPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [budgets, setBudgets] = useState<Record<string, number>>({})
  // Controlled input values — kept in sync with budgets after fetch
  const [inputValues, setInputValues] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)

  const [currentDate, setCurrentDate] = useState(new Date())
  const month = currentDate.getMonth() + 1
  const year = currentDate.getFullYear()

  const monthNames = [
    "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
    "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
  ]

  const fetchData = async () => {
    setLoading(true)
    const [cats, budgs] = await Promise.all([
      getUserCategories(),
      getBudgets(month, year)
    ])
    
    setCategories(cats)
    
    // Map budgets to a record for easy access
    const budgetMap: Record<string, number> = {}
    budgs.forEach(b => {
      budgetMap[b.categoryId] = b.amount
    })
    setBudgets(budgetMap)

    // Sync controlled input values with fetched budgets
    const inputMap: Record<string, string> = {}
    cats.forEach(cat => {
      inputMap[cat.id] = String(budgetMap[cat.id] ?? 0)
    })
    setInputValues(inputMap)
    
    setLoading(false)
  }

  useEffect(() => {
    fetchData()
  }, [month, year])

  const handleUpdate = async (categoryId: string, amount: number) => {
    setSaving(categoryId)
    const result = await updateBudget(categoryId, amount, month, year)
    if (result.success) {
      setBudgets(prev => ({ ...prev, [categoryId]: amount }))
    } else {
      alert(result.error)
    }
    setSaving(null)
  }

  const changeMonth = (by: number) => {
    const newDate = new Date(currentDate)
    newDate.setMonth(newDate.getMonth() + by)
    setCurrentDate(newDate)
  }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6 min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link 
            href="/" 
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h2 className="text-3xl font-bold tracking-tight">Aylık Bütçeler</h2>
        </div>
        
        <div className="flex items-center gap-4 bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
          <Button variant="ghost" size="icon" onClick={() => changeMonth(-1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="font-bold min-w-[120px] text-center">
            {monthNames[month - 1]} {year}
          </span>
          <Button variant="ghost" size="icon" onClick={() => changeMonth(1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
        <CardHeader>
          <CardTitle>Kategori Bazlı Bütçe Planlama</CardTitle>
          <CardDescription>Her kategori için bu ay harcamak istediğiniz maksimum tutarı belirleyin.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-12 text-slate-500">Yükleniyor...</div>
          ) : categories.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              Henüz kategori oluşturmamışsınız. Önce kategorilerinizi ayarlayın.
            </div>
          ) : (
            <div className="overflow-hidden rounded-md border border-slate-200 dark:border-slate-800">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="p-4 text-left font-medium text-slate-500">Kategori</th>
                    <th className="p-4 text-left font-medium text-slate-500">Aylık Bütçe (TL)</th>
                    <th className="p-4 text-right font-medium text-slate-500">Aksiyon</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {categories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: cat.color }} 
                          />
                          <span className="font-medium">{cat.name}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <Input 
                          type="number"
                          placeholder="0.00"
                          value={inputValues[cat.id] ?? "0"}
                          className="max-w-[150px]"
                          onChange={(e) => {
                            setInputValues(prev => ({ ...prev, [cat.id]: e.target.value }))
                          }}
                          onBlur={(e) => {
                            const val = parseFloat(e.target.value) || 0
                            if (val !== (budgets[cat.id] || 0)) {
                              handleUpdate(cat.id, val)
                            }
                          }}
                        />
                      </td>
                      <td className="p-4 text-right">
                        {saving === cat.id ? (
                          <span className="text-xs text-slate-500 italic">Kaydediliyor...</span>
                        ) : (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
                          >
                            <Save className="h-4 w-4 mr-1" />
                            Kaydet
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
      
      <div className="flex justify-center mt-8">
        <Link href="/">
          <Button variant="outline" className="border-slate-300 dark:border-slate-700">
            Dashboard'a Dön
          </Button>
        </Link>
      </div>
    </div>
  )
}
