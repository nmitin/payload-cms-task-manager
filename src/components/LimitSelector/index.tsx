'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { saveTaskPreferences } from '@/utilities/taskPreferences'

interface LimitSelectorProps {
  currentLimit: number
}

export function LimitSelector({ currentLimit }: LimitSelectorProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const handleLimitChange = (newLimit: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('limit', newLimit)
    params.set('page', '1') // Reset to first page when changing limit

    // Сохраняем в cookies
    saveTaskPreferences({ limit: parseInt(newLimit, 10) })

    router.push(`/tasks?${params.toString()}`)
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground">Показывать:</span>
      <select
        className="border rounded-md px-3 py-2 text-sm bg-background"
        value={currentLimit}
        onChange={(e) => handleLimitChange(e.target.value)}
      >
        <option value="6">6</option>
        <option value="12">12</option>
        <option value="24">24</option>
        <option value="48">48</option>
        <option value="100">100</option>
      </select>
      <span className="text-sm text-muted-foreground">на странице</span>
    </div>
  )
}
