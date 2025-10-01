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

export const dynamic = 'force-dynamic'

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  try {
    // Получаем текущего пользователя, если нет - редирект на страницу входа
    // await getMeUser({
    //   nullUserRedirect: '/admin/login?redirect=/tasks',
    // })
    // console.log('Параметры: ' + userParam.user.name);
    // Если мы здесь, значит пользователь аутентифицирован
    const { page: pageParam } = await searchParams
    const page = Math.max(1, Math.min(parseInt(pageParam || '1', 10), Number.MAX_SAFE_INTEGER))
    const limit = 12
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
          <div className="prose dark:prose-invert max-w-none">
            <h1 className="text-primary">Список задач</h1>
          </div>
        </div>

        <TasksArchive tasks={tasks.docs} />
        <div className="container mt-8 flex justify-center gap-2">
          <Button variant="outline" disabled={currentPage <= 1} asChild>
            <a href={`/tasks?page=${currentPage - 1}`}>Предыдущая</a>
          </Button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Button key={p} variant={p === currentPage ? 'default' : 'outline'} asChild>
              <a href={`/tasks?page=${p}`}>{p}</a>
            </Button>
          ))}
          <Button variant="outline" disabled={currentPage >= totalPages} asChild>
            <a href={`/tasks?page=${currentPage + 1}`}>Следующая</a>
          </Button>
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
