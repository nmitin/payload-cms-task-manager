import type { Metadata } from 'next/types'

import { PageRange } from '@/components/PageRange'
import { Pagination } from '@/components/Pagination'
import { TasksArchive } from '@/components/TasksArchive'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React, { Suspense } from 'react'
import PageClient from './page.client'
import { notFound } from 'next/navigation'

export const dynamic = 'force-dynamic'

type Args = {
  params: Promise<{
    pageNumber: string
  }>
}

export default async function Page({ params: paramsPromise }: Args) {
  const { pageNumber } = await paramsPromise
  const payload = await getPayload({ config: configPromise })

  const sanitizedPageNumber = Number(pageNumber)

  if (!Number.isInteger(sanitizedPageNumber)) notFound()

  const tasks = await payload.find({
    collection: 'tasks',
    depth: 2,
    limit: 12,
    page: sanitizedPageNumber,
    overrideAccess: true,
  })

  // Получаем все задачи для фильтров (без лимита)
  const allTasks = await payload.find({
    collection: 'tasks',
    depth: 2,
    limit: 1000,
    overrideAccess: true,
  })

  // Пустые фильтры для старого роута
  const currentFilters = {
    search: '',
    status: [],
    assignedTo: [],
    categories: [],
  }

  return (
    <div className="pt-24 pb-24">
      <PageClient />
      <div className="container mb-16">
        <div className="prose dark:prose-invert max-w-none">
          <h1 className="text-primary">Список задач</h1>
        </div>
      </div>

      <div className="container mb-8">
        <PageRange
          collection="tasks"
          currentPage={tasks.page}
          limit={12}
          totalDocs={tasks.totalDocs}
        />
      </div>

      <Suspense fallback={<div className="container">Загрузка...</div>}>
        <TasksArchive
          tasks={tasks.docs}
          allTasks={allTasks.docs}
          currentFilters={currentFilters}
          currentLimit={12}
        />
      </Suspense>

      <div className="container">
        {tasks?.page && tasks?.totalPages > 1 && (
          <Pagination page={tasks.page} totalPages={tasks.totalPages} />
        )}
      </div>
    </div>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { pageNumber } = await paramsPromise
  return {
    title: `Задачи - Страница ${pageNumber || ''}`,
    description: 'Список задач с пагинацией',
  }
}

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const { totalDocs } = await payload.count({
    collection: 'tasks',
    overrideAccess: true,
  })

  const totalPages = Math.ceil(totalDocs / 12)

  const pages: { pageNumber: string }[] = []

  for (let i = 1; i <= totalPages; i++) {
    pages.push({ pageNumber: String(i) })
  }

  return pages
}
