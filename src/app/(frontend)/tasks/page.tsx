import type { Metadata } from 'next/types'
import { PageRange } from '@/components/PageRange'
import { Pagination } from '@/components/Pagination'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React, { Suspense } from 'react'
import PageClient from './page.client'
import { TasksArchive } from '@/components/TasksArchive'
import { getMeUser } from '@/utilities/getMeUser'
import { Button } from '@/components/ui/button'
import { LimitSelector } from '@/components/LimitSelector'
import { cookies } from 'next/headers'

export const dynamic = 'force-dynamic'

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string
    limit?: string
    search?: string
    status?: string
    assignedTo?: string
    categories?: string
  }>
}) {
  try {
    // Получаем текущего пользователя, если нет - редирект на страницу входа
    // await getMeUser({
    //   nullUserRedirect: '/admin/login?redirect=/tasks',
    // })
    // console.log('Параметры: ' + userParam.user.name);
    // Если мы здесь, значит пользователь аутентифицирован

    // Читаем сохраненные настройки из cookies
    const cookieStore = await cookies()
    const preferencesCookie = cookieStore.get('taskPreferences')
    let savedPreferences = { limit: 12, status: [], assignedTo: [], categories: [] }

    if (preferencesCookie) {
      try {
        savedPreferences = JSON.parse(decodeURIComponent(preferencesCookie.value))
      } catch (e) {
        console.error('Error parsing preferences cookie:', e)
      }
    }

    const {
      page: pageParam,
      limit: limitParam,
      search,
      status,
      assignedTo,
      categories,
    } = await searchParams

    const page = Math.max(1, Math.min(parseInt(pageParam || '1', 10), Number.MAX_SAFE_INTEGER))

    // Используем limit из URL, если есть, иначе из cookies, иначе по умолчанию
    const limit = Math.max(
      1,
      Math.min(parseInt(limitParam || savedPreferences.limit.toString() || '12', 10), 100),
    )

    const payload = await getPayload({ config: configPromise })

    // Строим where условие для фильтрации
    const where: any = {}

    // Фильтр по поиску (title)
    if (search && search.trim()) {
      where.title = {
        contains: search.trim(),
      }
    }

    // Фильтр по статусу (из URL или из cookies)
    const statusFilter = status || (savedPreferences.status.length > 0 ? savedPreferences.status.join(',') : '')
    if (statusFilter) {
      const statuses = statusFilter.split(',').filter(Boolean)
      if (statuses.length > 0) {
        where.status = {
          in: statuses,
        }
      }
    }

    // Фильтр по исполнителям (из URL или из cookies)
    const assignedToFilter = assignedTo || (savedPreferences.assignedTo.length > 0 ? savedPreferences.assignedTo.join(',') : '')
    if (assignedToFilter) {
      const assigneeIds = assignedToFilter.split(',').filter(Boolean).map(Number)
      if (assigneeIds.length > 0) {
        where.assignedTo = {
          in: assigneeIds,
        }
      }
    }

    // Фильтр по категориям (из URL или из cookies)
    const categoriesFilter = categories || (savedPreferences.categories.length > 0 ? savedPreferences.categories.join(',') : '')
    if (categoriesFilter) {
      const categoryIds = categoriesFilter.split(',').filter(Boolean).map(Number)
      if (categoryIds.length > 0) {
        where.categories = {
          in: categoryIds,
        }
      }
    }

    // Получаем задачи с увеличенной глубиной и всеми необходимыми полями
    const tasks = await payload.find({
      collection: 'tasks',
      depth: 2,
      limit,
      page,
      where,
      overrideAccess: true,
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        description: true,
        assignedTo: true,
        category: true,
        dueDate: true,
        comments: true,
        updatedAt: true,
        createdAt: true,
      },
    })

    const totalPages = Math.ceil(tasks.totalDocs / limit)
    const currentPage = Math.min(page, totalPages || 1)

    // Получаем все задачи для фильтров (без лимита, только нужные поля)
    const allTasks = await payload.find({
      collection: 'tasks',
      depth: 2,
      limit: 1000,
      overrideAccess: true,
      select: {
        id: true,
        status: true,
        assignedTo: true,
        categories: true,
        title: true,
        slug: true,
        description: true,
        updatedAt: true,
        createdAt: true,
        dueDate: true,
        comments: true,
      },
    })

    // Формируем текущие фильтры для передачи в компонент (из URL или из cookies)
    const currentFilters = {
      search: search || '',
      status: status ? status.split(',').filter(Boolean) : savedPreferences.status,
      assignedTo: assignedTo ? assignedTo.split(',').filter(Boolean).map(Number) : savedPreferences.assignedTo,
      categories: categories ? categories.split(',').filter(Boolean).map(Number) : savedPreferences.categories,
    }

    return (
      <div className="pt-24 pb-24">
        <PageClient />
        <div className="container mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="prose dark:prose-invert">
              <h1 className="text-primary mb-0">Список задач</h1>
            </div>
            <LimitSelector currentLimit={limit} />
          </div>
        </div>

        <Suspense fallback={<div className="container">Загрузка...</div>}>
          <TasksArchive
            tasks={tasks.docs}
            allTasks={allTasks.docs}
            currentFilters={currentFilters}
            currentLimit={limit}
          />
        </Suspense>
        <div className="container mt-8">
          <div className="flex flex-col items-center gap-4">
            <div className="text-sm text-muted-foreground">
              Показано {(currentPage - 1) * limit + 1}-
              {Math.min(currentPage * limit, tasks.totalDocs)} из {tasks.totalDocs} задач
            </div>
            <div className="flex justify-center gap-2 flex-wrap">
              <Button variant="outline" disabled={currentPage <= 1} asChild>
                <a href={`/tasks?page=${currentPage - 1}&limit=${limit}`}>Предыдущая</a>
              </Button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Button key={p} variant={p === currentPage ? 'default' : 'outline'} asChild>
                  <a href={`/tasks?page=${p}&limit=${limit}`}>{p}</a>
                </Button>
              ))}
              <Button variant="outline" disabled={currentPage >= totalPages} asChild>
                <a href={`/tasks?page=${currentPage + 1}&limit=${limit}`}>Следующая</a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  } catch (error: unknown) {
    console.error('Error rendering tasks page:', error)

    // Проверяем, содержит ли ошибка информацию о редиректе
    if (
      error &&
      typeof error === 'object' &&
      'digest' in error &&
      typeof error.digest === 'string' &&
      error.digest.includes('NEXT_REDIRECT')
    ) {
      // Next.js обработает редирект автоматически
      return null
    }

    // Для других ошибок показываем сообщение
    return (
      <div className="pt-24 pb-24">
        <PageClient />
        <div className="container mb-16">
          <div className="prose dark:prose-invert max-w-none">
            <h1 className="text-primary">Список задач</h1>
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 rounded-md">
              <h2 className="text-red-700 dark:text-red-300 mt-0">Ошибка доступа</h2>
              <p>
                Произошла ошибка при загрузке задач. Для просмотра этой страницы необходима
                авторизация.
              </p>
              {error instanceof Error && (
                <pre className="text-sm bg-red-100 dark:bg-red-900/40 p-2 rounded overflow-auto">
                  {error.message}
                </pre>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }
}
export function generateMetadata(): Metadata {
  return {
    title: `Список задач`,
    description: 'Просмотр и управление задачами',
  }
}
