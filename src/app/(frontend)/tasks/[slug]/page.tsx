import type { Metadata } from 'next'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import React, { cache } from 'react'
import RichText from '@/components/RichText'
import type { Task, User } from '@/payload-types'
import { generateMeta } from '@/utilities/generateMeta'
import PageClient from './page.client'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { formatDateTime } from '@/utilities/formatDateTime'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { CommentSection } from '@/components/CommentSection'
import { getMeUser } from '@/utilities/getMeUser'
import { TaskStatusChanger } from '@/components/TaskStatusChanger'

export const dynamic = 'force-dynamic'

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const tasks = await payload.find({
    collection: 'tasks',
    limit: 1000,
    overrideAccess: true,
    pagination: false,
    select: {
      slug: true,
    },
  })

  const params = tasks.docs.map(({ slug }) => {
    return { slug }
  })

  return params
}

type Args = {
  params: Promise<{
    slug?: string
  }>
}

// Функция для отображения статуса задачи
const getStatusBadge = (status: Task['status']) => {
  switch (status) {
    case 'new':
      return <Badge className="bg-blue-500 hover:bg-blue-600">Новая</Badge>
    case 'in_progress':
      return <Badge className="bg-amber-500 hover:bg-amber-600">В работе</Badge>
    case 'paused':
      return <Badge className="bg-orange-500 hover:bg-orange-600">Остановлена</Badge>
    case 'cancelled':
      return <Badge className="bg-red-500 hover:bg-red-600">Отменена</Badge>
    case 'completed':
      return <Badge className="bg-green-500 hover:bg-green-600">Завершена</Badge>
    default:
      return <Badge>{status}</Badge>
  }
}

// Функция для форматирования имени исполнителя
const formatAssignees = (assignedTo: (number | User)[]) => {
  if (!assignedTo || assignedTo.length === 0) return 'Не назначен'

  return assignedTo
    .map((user) => {
      // Если это объект с полем name
      if (user && typeof user === 'object' && 'name' in user) {
        return user.name
      }

      // Запасной вариант для нестандартных случаев
      if (typeof user === 'number') {
        return `Исполнитель ${user}`
      }

      return 'Неизвестный исполнитель'
    })
    .join(', ')
}

export default async function TaskDetail({ params: paramsPromise }: Args) {
  // Проверяем, что пользователь авторизован
  const { user } = await getMeUser({
    nullUserRedirect: '/admin/login?redirect=/tasks',
  })

  const { isEnabled: draft } = await draftMode()
  const { slug = '' } = await paramsPromise
  const url = '/tasks/' + slug
  const task = await queryTaskBySlug({ slug })

  if (!task) return <PayloadRedirects url={url} />

  // Проверка, может ли пользователь редактировать задачу
  const canEditTask = user && (
    ['admin', 'developer'].includes(user.role) || // Админ или разработчик
    (Array.isArray(task.assignedTo) && task.assignedTo.some(
      assignee => typeof assignee === 'object' && assignee.id === user.id
    )) // Или назначенный исполнитель
  )

  // Получаем опции статусов из конфигурации
  const config = await configPromise
  const taskCollection = config.collections?.find(collection => collection.slug === 'tasks')

  // Определим типы для полей и опций более точно
  interface SelectField {
    name: string;
    type: 'select';
    options: Array<{ label: string; value: string }>;
  }

  // Безопасно ищем поле status с правильным типом
  const statusField = taskCollection?.fields.find(
    field => 'name' in field && field.name === 'status' && field.type === 'select'
  ) as SelectField | undefined

  const statusOptions = statusField?.options?.map(option => ({
    label: option.label,
    value: option.value
  })) || []

  return (
    <article className="pt-24 pb-16">
      <PageClient />

      {/* Allows redirects for valid pages too */}
      <PayloadRedirects disableNotFound url={url} />

      {draft && <LivePreviewListener />}

      <div className="container">
        <div className="mb-8">
          <Link href="/tasks" className="text-chart-1 hover:text-chart-3 transition-colors">
            ← Вернуться к списку задач
          </Link>
        </div>

        <Card className="mb-8 shadow-lg bg-primary-foreground">
          <CardHeader className="pb-2 flex flex-col md:flex-row justify-between gap-4">
            <div>
              <div className="flex items-center gap-4 mb-2">
                <h1 className="text-2xl md:text-3xl font-bold">{task.title}</h1>

                {/* Заменяем стандартный бейдж на компонент с возможностью изменения */}
                <TaskStatusChanger
                  taskId={task.id}
                  currentStatus={task.status}
                  canEdit={canEditTask || false}
                  statusOptions={statusOptions}
                />
              </div>
              <div className="text-muted-foreground">ID задачи: #{task.id}</div>
            </div>

            {task.relatedRequest && typeof task.relatedRequest === 'object' && (
              <div className="shrink-0">
                <Link
                  href={`/requests/${task.relatedRequest.slug}`}
                  className="text-blue-500 hover:text-blue-700 transition-colors"
                >
                  Связанная заявка: {task.relatedRequest.title}
                </Link>
              </div>
            )}
          </CardHeader>

          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <h3 className="text-lg font-medium mb-2">Сведения о задаче</h3>
                <div className="space-y-2">
                  <div className="flex flex-col">
                    <span className="text-muted-foreground text-sm">Исполнители:</span>
                    <span className="font-medium text-orange-600">
                      {formatAssignees(task.assignedTo)}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-muted-foreground text-sm">Дата создания:</span>
                    <span>{formatDateTime(task.createdAt.toString())}</span>
                  </div>
                  {task.dueDate && (
                    <div className="flex flex-col">
                      <span className="text-muted-foreground text-sm">Срок выполнения:</span>
                      <span
                        className={`${new Date(task.dueDate) < new Date() ? 'text-red-500 font-medium' : ''}`}
                      >
                        {formatDateTime(task.dueDate.toString())}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium mb-2">Категории</h3>
                <div className="flex flex-wrap gap-2">
                  {task.categories?.map((category, idx) => (
                    <Badge key={idx} variant="outline" className="px-3 py-1">
                      {typeof category === 'object' ? category.title : `Категория ${category}`}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="text-lg font-medium mb-4">Описание задачи</h3>
              <RichText className="prose dark:prose-invert max-w-none" data={task.description} />
            </div>
          </CardContent>

          {task.attachments && task.attachments.length > 0 && (
            <CardFooter className="flex flex-col border-t">
              <h3 className="text-lg font-medium mt-2 mb-4">Вложения</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full">
                {task.attachments.map((attachment, idx) => {
                  if (typeof attachment === 'object') {
                    return (
                      <div key={idx} className="border rounded-md p-4 flex items-center gap-3">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="text-muted-foreground"
                        >
                          <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path>
                          <polyline points="14 2 14 8 20 8"></polyline>
                        </svg>
                        <a
                          href={attachment.url || '#'}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-500 hover:text-blue-700 transition-colors overflow-hidden text-ellipsis whitespace-nowrap"
                        >
                          {attachment.filename || 'Файл'}
                        </a>
                      </div>
                    )
                  }
                  return null
                })}
              </div>
            </CardFooter>
          )}
        </Card>

        {/* Добавляем секцию комментариев */}
        <CommentSection
          taskId={task.id}
          taskSlug={task.slug || ''}
          initialComments={task.comments || []}
          currentUser={user}
        />
      </div>
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug = '' } = await paramsPromise
  const task = await queryTaskBySlug({ slug })

  return {
    title: task ? `Задача: ${task.title}` : 'Задача не найдена',
    description: 'Просмотр детальной информации о задаче',
  }
}

const queryTaskBySlug = cache(async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'tasks',
    draft,
    limit: 1,
    depth: 2,
    overrideAccess: true,
    pagination: false,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
})
