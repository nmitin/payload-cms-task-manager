/**
 * Утилиты для работы с настройками фильтров задач в cookies
 */

export interface TaskPreferences {
  limit: number
  status: string[]
  assignedTo: number[]
  categories: number[]
}

const COOKIE_NAME = 'taskPreferences'
const DEFAULT_PREFERENCES: TaskPreferences = {
  limit: 12,
  status: [],
  assignedTo: [],
  categories: [],
}

/**
 * Получить сохраненные настройки из cookies
 */
export function getTaskPreferences(): TaskPreferences {
  if (typeof document === 'undefined') {
    return DEFAULT_PREFERENCES
  }

  try {
    const cookies = document.cookie.split(';')
    const preferenceCookie = cookies.find((c) => c.trim().startsWith(`${COOKIE_NAME}=`))

    if (!preferenceCookie) {
      return DEFAULT_PREFERENCES
    }

    const value = preferenceCookie.split('=')[1]
    if (!value) {
      return DEFAULT_PREFERENCES
    }

    const decoded = decodeURIComponent(value)
    const preferences = JSON.parse(decoded)

    return {
      ...DEFAULT_PREFERENCES,
      ...preferences,
    }
  } catch (error) {
    console.error('Error reading task preferences from cookie:', error)
    return DEFAULT_PREFERENCES
  }
}

/**
 * Сохранить настройки в cookies (на 30 дней)
 */
export function saveTaskPreferences(preferences: Partial<TaskPreferences>): void {
  if (typeof document === 'undefined') {
    return
  }

  try {
    const current = getTaskPreferences()
    const updated = {
      ...current,
      ...preferences,
    }

    const value = encodeURIComponent(JSON.stringify(updated))
    const expires = new Date()
    expires.setDate(expires.getDate() + 30) // 30 дней

    document.cookie = `${COOKIE_NAME}=${value}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`
  } catch (error) {
    console.error('Error saving task preferences to cookie:', error)
  }
}

/**
 * Очистить сохраненные настройки
 */
export function clearTaskPreferences(): void {
  if (typeof document === 'undefined') {
    return
  }

  document.cookie = `${COOKIE_NAME}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Lax`
}
