import type { Metadata } from 'next/types'
import { PageRange } from '@/components/PageRange'
import { Pagination } from '@/components/Pagination'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import PageClient from './page.client'
import { TasksArchive } from '@/components/TasksArchive'
import { getMeUser } from '@/utilities/getMeUser'
import { Button } from '@/components/ui/button'
import { LimitSelector } from '@/components/LimitSelector'

export const dynamic = 'force-dynamic'

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; limit?: string }>
}) {
  try {
    // Получаем текущего пользователя, если нет - редирект на страницу входа
    // await getMeUser({
    //   nullUserRedirect: '/admin/login?redirect=/tasks',
    // })
    // console.log('Параметры: ' + userParam.user.name);
    // Если мы здесь, значит пользователь аутентифицирован
    const { page: pageParam, limit: limitParam } = await searchParams
    const page = Math.max(1, Math.min(parseInt(pageParam || '1', 10), Number.MAX_SAFE_INTEGER))
    const limit = Math.max(1, Math.min(parseInt(limitParam || '12', 10), 100))
    const payload = await getPayload({ config: configPromise })

    // Получаем задачи с увеличенной глубиной и всеми необходимыми полями
    const tasks = await payload.find({
      collection: 'tasks',
      depth: 2,
      limit,
      page,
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

        <TasksArchive tasks={tasks.docs} />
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
