import * as z from 'zod'

export const expenseSchema = z.object({
  amount: z.coerce.number().positive("Harcama tutarı 0'dan büyük olmalıdır."),
  description: z.string().min(3, "Açıklama en az 3 karakter olmalıdır.").max(100),
  categoryId: z.string().min(1, "Lütfen bir kategori seçiniz."),
  date: z.date({
    required_error: "Lütfen bir tarih seçiniz.",
  }),
})

export type ExpenseFormValues = z.infer<typeof expenseSchema>
