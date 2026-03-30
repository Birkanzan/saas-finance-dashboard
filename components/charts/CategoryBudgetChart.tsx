"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell } from "recharts"

interface CategoryBudgetProps {
  data: { name: string; harcanan: number; butce: number; color: string }[]
}

export function CategoryBudgetChart({ data }: CategoryBudgetProps) {
  if (!data || data.length === 0) {
    return <div className="h-[300px] flex items-center justify-center border-dashed border rounded-lg text-slate-500">Veri yok</div>
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border bg-white/80 backdrop-blur dark:bg-black/80 p-3 shadow-md text-sm">
          <p className="font-bold border-b border-slate-200 dark:border-slate-800 mb-2 pb-1 text-lg">{label}</p>
          <div className="space-y-1">
            <div className="flex justify-between gap-4">
              <span className="text-slate-500 flex items-center gap-1.5 font-medium">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Harcanan:
              </span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(payload[0].value)}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500 flex items-center gap-1.5 font-medium">
                <div className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Bütçe:
              </span>
              <span className="font-bold text-blue-600 dark:text-blue-400">
                {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(payload[1].value)}
              </span>
            </div>
          </div>
        </div>
      )
    }
    return null
  }

  return (
    <div className="h-[400px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e2e8f0" />
          <XAxis 
            type="number" 
            axisLine={false} 
            tickLine={false}
            tick={{ fill: '#64748b', fontSize: 12 }}
            tickFormatter={(value) => `₺${value}`}
          />
          <YAxis 
            type="category" 
            dataKey="name" 
            axisLine={false} 
            tickLine={false}
            width={80}
            tick={{ fill: '#64748b', fontSize: 12, fontWeight: 500 }}
          />
          <Tooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} content={<CustomTooltip />} />
          <Legend />
          <Bar dataKey="harcanan" name="Gerçekleşen" radius={[0, 4, 4, 0]} barSize={20}>
            {data.map((entry, index) => (
              <Cell key={`cell-spent-${index}`} fill={entry.color} />
            ))}
          </Bar>
          <Bar dataKey="butce" name="Planlanan" fill="#e2e8f0" radius={[0, 4, 4, 0]} barSize={20} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
