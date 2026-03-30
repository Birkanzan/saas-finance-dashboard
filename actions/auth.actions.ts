"use server"

import bcrypt from "bcryptjs"
import prisma from "@/lib/prisma"
import { z } from "zod"

const RegisterSchema = z.object({
  email: z.string().email({ message: "Geçerli bir e-posta adresi giriniz." }),
  password: z.string().min(6, { message: "Şifre en az 6 karakter olmalıdır." }),
  name: z.string().min(1, { message: "İsim gerekli." }),
})

export async function register(values: z.infer<typeof RegisterSchema>) {
  const validatedFields = RegisterSchema.safeParse(values)

  if (!validatedFields.success) {
    return { error: "Geçersiz veriler." }
  }

  const { email, password, name } = validatedFields.data
  const hashedPassword = await bcrypt.hash(password, 10)

  const existingUser = await prisma.user.findUnique({
    where: { email }
  })

  if (existingUser) {
    return { error: "Bu e-posta adresi zaten kullanımda." }
  }

  try {
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      }
    })

    // Her yeni kullanıcı için varsayılan kategoriler oluştur
    const defaultCategories = [
      { name: "Market", color: "#f87171" },
      { name: "Kira", color: "#60a5fa" },
      { name: "Ulaşım", color: "#fbbf24" },
      { name: "Eğlence", color: "#c084fc" },
      { name: "Sağlık", color: "#4ade80" },
      { name: "Diğer", color: "#94a3b8" },
    ]

    await prisma.category.createMany({
      data: defaultCategories.map(cat => ({
        ...cat,
        userId: user.id
      }))
    })

    return { success: "Kullanıcı başarıyla oluşturuldu!" }
  } catch (error) {
    console.error("REGISTER ERROR:", error)
    return { error: "Kayıt sırasında bir hata oluştu." }
  }
}
