"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Category } from "@prisma/client"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { expenseSchema, ExpenseFormValues } from "@/lib/validations/expense"
import { createExpense } from "@/actions/expense.actions"

interface AddExpenseDialogProps {
  categories: Category[]
}

export function AddExpenseDialog({ categories }: AddExpenseDialogProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      amount: 0,
      description: "",
      date: new Date(),
      categoryId: "",
    },
  })

  const selectedCategoryId = watch("categoryId")

  const onSubmit = async (data: ExpenseFormValues) => {
    setLoading(true)
    try {
      const result = await createExpense(data)
      if (result.error) {
        alert(result.error)
      } else {
        reset()
        setOpen(false)
      }
    } catch (error) {
      console.error(error)
      alert("Bir hata oluştu.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2 cursor-pointer">
            <Plus className="h-4 w-4" />
            Yeni Harcama
          </Button>
        }
      />
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Yeni Harcama Ekle</DialogTitle>
          <DialogDescription>
            Harcama detaylarını girin. Kaydet butonuna bastığınızda veritabanına eklenecektir.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="description">Açıklama</Label>
            <Input
              id="description"
              placeholder="Örn: Market harcaması"
              {...register("description")}
              className={errors.description ? "border-red-500" : ""}
            />
            {errors.description && (
              <p className="text-xs text-red-500">{errors.description.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="amount">Tutar (TL)</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                {...register("amount")}
                className={errors.amount ? "border-red-500" : ""}
              />
              {errors.amount && (
                <p className="text-xs text-red-500">{errors.amount.message}</p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="date">Tarih</Label>
              <Input
                id="date"
                type="date"
                defaultValue={new Date().toISOString().split("T")[0]}
                onChange={(e) => setValue("date", new Date(e.target.value))}
                className={errors.date ? "border-red-500" : ""}
              />
              {errors.date && (
                <p className="text-xs text-red-500">{errors.date.message}</p>
              )}
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="categoryId">Kategori</Label>
            {categories.length === 0 ? (
              <p className="text-sm text-muted-foreground border rounded-lg px-3 py-2">
                Henüz kategori yok.{" "}
                <a href="/settings/categories" className="underline text-emerald-600">
                  Kategori oluşturun
                </a>
              </p>
            ) : (
              <select
                id="categoryId"
                value={selectedCategoryId}
                onChange={(e) => setValue("categoryId", e.target.value, { shouldValidate: true })}
                className={[
                  "flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none",
                  "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                  "disabled:cursor-not-allowed disabled:opacity-50",
                  "dark:bg-input/30",
                  errors.categoryId ? "border-red-500" : "",
                ].join(" ")}
              >
                <option value="" disabled>
                  Kategori seçin
                </option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            )}
            {errors.categoryId && (
              <p className="text-xs text-red-500">{errors.categoryId.message as string}</p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {loading ? "Kaydediliyor..." : "Harcamayı Kaydet"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
