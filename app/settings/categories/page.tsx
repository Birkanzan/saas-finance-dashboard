"use client"

import { useState, useEffect } from "react"
import { getUserCategories, createCategory, deleteCategory, updateCategory } from "@/actions/expense.actions"
import { Category } from "@prisma/client"
import { Plus, Trash2, Pencil, Check, X, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [newCategoryName, setNewCategoryName] = useState("")
  const [newCategoryColor, setNewCategoryColor] = useState("#3b82f6")
  
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState("")
  const [editColor, setEditColor] = useState("")

  const fetchCategories = async () => {
    setLoading(true)
    const data = await getUserCategories()
    setCategories(data)
    setLoading(false)
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  const handleCreate = async () => {
    if (!newCategoryName) return
    const result = await createCategory(newCategoryName, newCategoryColor)
    if (result.success) {
      setNewCategoryName("")
      fetchCategories()
    } else {
      alert(result.error)
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm("Bu kategoriyi silmek istediğinize emin misiniz? Harcamalar 'Diğer' kategorisine taşınacaktır.")) {
      const result = await deleteCategory(id)
      if (result.success) {
        fetchCategories()
      } else {
        alert(result.error)
      }
    }
  }

  const handleUpdate = async (id: string) => {
    const result = await updateCategory(id, editName, editColor)
    if (result.success) {
      setEditingId(null)
      fetchCategories()
    } else {
      alert(result.error)
    }
  }

  const startEdit = (cat: Category) => {
    setEditingId(cat.id)
    setEditName(cat.name)
    setEditColor(cat.color)
  }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6 min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="flex items-center gap-4 mb-8">
        <Link 
          href="/" 
          className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h2 className="text-3xl font-bold tracking-tight">Kategori Yönetimi</h2>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Yeni Kategori Ekle */}
        <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
          <CardHeader>
            <CardTitle>Yeni Kategori</CardTitle>
            <CardDescription>Harcamalarınız için yeni bir kategori oluşturun.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Kategori Adı</label>
              <Input 
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Örn: Sağlık, Eğitim..."
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Renk</label>
              <div className="flex items-center gap-2">
                <Input 
                  type="color" 
                  value={newCategoryColor}
                  onChange={(e) => setNewCategoryColor(e.target.value)}
                  className="w-12 h-10 p-1 cursor-pointer"
                />
                <span className="text-xs text-slate-500">{newCategoryColor}</span>
              </div>
            </div>
            <Button 
              onClick={handleCreate}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Kategori Ekle
            </Button>
          </CardContent>
        </Card>

        {/* Mevcut Kategoriler */}
        <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
          <CardHeader>
            <CardTitle>Kategorileriniz</CardTitle>
            <CardDescription>Düzenlemek veya silmek için yanındaki butonları kullanın.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-slate-500">Yükleniyor...</div>
            ) : categories.length === 0 ? (
              <div className="text-center py-8 text-slate-500">Henüz kategori yok.</div>
            ) : (
              <ul className="space-y-3">
                {categories.map((cat) => (
                  <li 
                    key={cat.id} 
                    className="flex items-center justify-between p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm"
                  >
                    {editingId === cat.id ? (
                      <div className="flex items-center gap-2 flex-1">
                        <Input 
                          type="color" 
                          value={editColor}
                          onChange={(e) => setEditColor(e.target.value)}
                          className="w-8 h-8 p-1 cursor-pointer flex-shrink-0"
                        />
                        <Input 
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="h-8"
                        />
                        <Button size="icon-sm" variant="ghost" onClick={() => handleUpdate(cat.id)}>
                          <Check className="h-4 w-4 text-emerald-600" />
                        </Button>
                        <Button size="icon-sm" variant="ghost" onClick={() => setEditingId(null)}>
                          <X className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-4 h-4 rounded-full border border-black/10" 
                            style={{ backgroundColor: cat.color }} 
                          />
                          <span className="font-medium">{cat.name}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button size="icon-sm" variant="ghost" onClick={() => startEdit(cat)}>
                            <Pencil className="h-4 w-4 text-slate-500" />
                          </Button>
                          {cat.name !== "Diğer" && (
                            <Button size="icon-sm" variant="ghost" onClick={() => handleDelete(cat.id)}>
                              <Trash2 className="h-4 w-4 text-red-400" />
                            </Button>
                          )}
                        </div>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
