'use client'

import { cn } from '@/utilities/ui'
import React, { useState, useEffect } from 'react'
import { Category, Task, User } from '@/payload-types'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { saveTaskPreferences } from '@/utilities/taskPreferences'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table'
import { formatDateTime } from '@/utilities/formatDateTime'
import { Badge } from '../ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import {
  ChevronDown,
  ChevronUp,
  MessageCircle,
  Filter,
  X,
  ArrowUpDown,
  User as UserIcon,
  Tag,
} from 'lucide-react'

// Тип для сортировки
type SortField = 'id' | 'title' | 'status' | 'createdAt' | 'dueDate' | 'assignedTo' | 'comments'
type SortDirection = 'asc' | 'desc'

// Тип для фильтров
interface Filters {
  search: string
  status: string[]
  assignedTo: number[]
  categories: number[]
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

// Функция для подсчета количества комментариев
const getCommentCount = (task: Task) => {
  if (!task.comments || !Array.isArray(task.comments)) return 0
  return task.comments.length
}

export const TasksArchive: React.FC<{
  tasks: Task[]
  allTasks: Task[]
  currentFilters: Filters
  currentLimit: number
}> = ({ tasks: initialTasks, allTasks, currentFilters, currentLimit }) => {
  const router = useRouter()
  const searchParams = useSearchParams()

  // Состояние для отфильтрованных задач (только для клиентской сортировки)
  const [filteredTasks, setFilteredTasks] = useState<Task[]>(initialTasks)

  // Состояние для поиска (синхронизировано с URL)
  const [searchQuery, setSearchQuery] = useState(currentFilters.search)

  // Состояние для сортировки
  const [sortField, setSortField] = useState<SortField>('id')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')

  // Состояние для фильтров (синхронизировано с URL)
  const [filters, setFilters] = useState<Filters>(currentFilters)

  // Получаем уникальные значения для фильтров из ВСЕХ задач
  const uniqueStatuses = Array.from(new Set(allTasks.map((task) => task.status)))

  // Исправленное получение уникальных исполнителей (по ID)
  const uniqueAssignees = allTasks
    .flatMap((task) => task.assignedTo)
    .filter((user): user is User => typeof user === 'object' && user !== null && 'id' in user)
    .reduce<Array<{ id: number; name: string }>>((unique, user) => {
      // Проверяем, есть ли уже этот пользователь в массиве
      const isExist = unique.some((item) => item.id === user.id)
      if (!isExist) {
        unique.push({
          id: user.id,
          name: user.name,
        })
      }
      return unique
    }, [])

  // Исправленное получение уникальных категорий (по ID)
  const uniqueCategories = allTasks
    .flatMap((task) => task.categories)
    .filter((cat): cat is Category => typeof cat === 'object' && cat !== null && 'id' in cat)
    .reduce<Array<{ id: number; title: string }>>((unique, cat) => {
      // Проверяем, есть ли уже эта категория в массиве
      const isExist = unique.some((item) => item.id === cat.id)
      if (!isExist) {
        unique.push({
          id: cat.id,
          title: cat.title,
        })
      }
      return unique
    }, [])

  // Функция для обновления URL параметров
  const updateURLParams = (newFilters: Filters) => {
    const params = new URLSearchParams(searchParams.toString())

    // Обновляем параметры
    if (newFilters.search) {
      params.set('search', newFilters.search)
    } else {
      params.delete('search')
    }

    if (newFilters.status.length > 0) {
      params.set('status', newFilters.status.join(','))
    } else {
      params.delete('status')
    }

    if (newFilters.assignedTo.length > 0) {
      params.set('assignedTo', newFilters.assignedTo.join(','))
    } else {
      params.delete('assignedTo')
    }

    if (newFilters.categories.length > 0) {
      params.set('categories', newFilters.categories.join(','))
    } else {
      params.delete('categories')
    }

    // Сбрасываем на первую страницу при изменении фильтров
    params.set('page', '1')

    // Сохраняем текущий лимит
    params.set('limit', currentLimit.toString())

    // Сохраняем настройки в cookies (без поиска)
    saveTaskPreferences({
      status: newFilters.status,
      assignedTo: newFilters.assignedTo,
      categories: newFilters.categories,
    })

    // Обновляем URL
    router.push(`/tasks?${params.toString()}`)
  }

  // Обработка сортировки
  const handleSort = (field: SortField) => {
    if (field === sortField) {
      // Если поле уже выбрано для сортировки, меняем направление
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      // Иначе устанавливаем новое поле и направление по умолчанию
      setSortField(field)
      setSortDirection('asc')
    }
  }

  // Обработка фильтрации по статусу
  const toggleStatusFilter = (status: string) => {
    const newStatuses = filters.status.includes(status)
      ? filters.status.filter((s) => s !== status)
      : [...filters.status, status]

    const newFilters = { ...filters, status: newStatuses }
    setFilters(newFilters)
    updateURLParams(newFilters)
  }

  // Обработка фильтрации по исполнителю
  const toggleAssigneeFilter = (id: number) => {
    const newAssignees = filters.assignedTo.includes(id)
      ? filters.assignedTo.filter((a) => a !== id)
      : [...filters.assignedTo, id]

    const newFilters = { ...filters, assignedTo: newAssignees }
    setFilters(newFilters)
    updateURLParams(newFilters)
  }

  // Обработка фильтрации по категории
  const toggleCategoryFilter = (id: number) => {
    const newCategories = filters.categories.includes(id)
      ? filters.categories.filter((c) => c !== id)
      : [...filters.categories, id]

    const newFilters = { ...filters, categories: newCategories }
    setFilters(newFilters)
    updateURLParams(newFilters)
  }

  // Debounce для поиска
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchQuery !== filters.search) {
        const newFilters = { ...filters, search: searchQuery }
        setFilters(newFilters)
        updateURLParams(newFilters)
      }
    }, 500)

    return () => clearTimeout(timeoutId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery])

  // Сброс всех фильтров
  const resetFilters = () => {
    const emptyFilters: Filters = {
      search: '',
      status: [],
      assignedTo: [],
      categories: [],
    }
    setFilters(emptyFilters)
    setSearchQuery('')
    updateURLParams(emptyFilters)
  }

  // Применение сортировки (фильтрация происходит на сервере)
  useEffect(() => {
    const result = [...initialTasks]

    // Применяем только сортировку, т.к. фильтрация уже на сервере
    result.sort((a, b) => {
      let valueA, valueB

      switch (sortField) {
        case 'id':
          valueA = a.id
          valueB = b.id
          break
        case 'title':
          valueA = a.title
          valueB = b.title
          break
        case 'status':
          valueA = a.status
          valueB = b.status
          break
        case 'createdAt':
          valueA = new Date(a.createdAt).getTime()
          valueB = new Date(b.createdAt).getTime()
          break
        case 'dueDate':
          valueA = a.dueDate ? new Date(a.dueDate).getTime() : 0
          valueB = b.dueDate ? new Date(b.dueDate).getTime() : 0
          break
        case 'assignedTo':
          valueA =
            a.assignedTo.length > 0
              ? typeof a.assignedTo[0] === 'object'
                ? a.assignedTo[0].name
                : ''
              : ''
          valueB =
            b.assignedTo.length > 0
              ? typeof b.assignedTo[0] === 'object'
                ? b.assignedTo[0].name
                : ''
              : ''
          break
        case 'comments':
          valueA = getCommentCount(a)
          valueB = getCommentCount(b)
          break
        default:
          valueA = a.id
          valueB = b.id
      }

      // Сортировка по возрастанию или убыванию
      if (sortDirection === 'asc') {
        return valueA > valueB ? 1 : -1
      } else {
        return valueA < valueB ? 1 : -1
      }
    })

    setFilteredTasks(result)
  }, [initialTasks, sortField, sortDirection])

  // Отображение иконки сортировки
  const renderSortIcon = (field: SortField) => {
    if (field !== sortField) return <ArrowUpDown className="ml-1 h-4 w-4" />
    return sortDirection === 'asc' ? (
      <ChevronUp className="ml-1 h-4 w-4" />
    ) : (
      <ChevronDown className="ml-1 h-4 w-4" />
    )
  }

  // Количество активных фильтров
  const activeFilterCount =
    filters.status.length + filters.assignedTo.length + filters.categories.length

  return (
    <div className={cn('container')}>
      <div className="mb-6 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        {/* Поиск */}
        <div className="relative w-full md:w-64">
          <Input
            placeholder="Поиск по названию..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </div>
        </div>

        {/* Фильтры */}
        <div className="flex gap-2 flex-wrap">
          {/* Фильтр по статусу */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-10">
                <Filter className="h-4 w-4 mr-2" />
                Статус
                {filters.status.length > 0 && (
                  <Badge className="ml-2 bg-primary" variant="secondary">
                    {filters.status.length}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Фильтр по статусу</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {uniqueStatuses.map((status) => (
                <DropdownMenuItem
                  key={status}
                  onClick={() => toggleStatusFilter(status)}
                  className="flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center">
                    {getStatusBadge(status as Task['status'])}
                  </span>
                  {filters.status.includes(status) && (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Фильтр по исполнителям */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-10">
                <UserIcon className="h-4 w-4 mr-2" />
                Исполнители
                {filters.assignedTo.length > 0 && (
                  <Badge className="ml-2 bg-primary" variant="secondary">
                    {filters.assignedTo.length}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Фильтр по исполнителям</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {uniqueAssignees.map((assignee) => (
                <DropdownMenuItem
                  key={assignee.id}
                  onClick={() => toggleAssigneeFilter(assignee.id)}
                  className="flex items-center justify-between cursor-pointer"
                >
                  <span>{assignee.name}</span>
                  {filters.assignedTo.includes(assignee.id) && (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Фильтр по категориям */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-10">
                <Tag className="h-4 w-4 mr-2" />
                Категории
                {filters.categories.length > 0 && (
                  <Badge className="ml-2 bg-primary" variant="secondary">
                    {filters.categories.length}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Фильтр по категориям</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {uniqueCategories.map((category) => (
                <DropdownMenuItem
                  key={category.id}
                  onClick={() => toggleCategoryFilter(category.id)}
                  className="flex items-center justify-between cursor-pointer"
                >
                  <span>{category.title}</span>
                  {filters.categories.includes(category.id) && (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Сброс фильтров */}
          {(activeFilterCount > 0 || searchQuery) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="h-10 text-destructive hover:bg-sidebar-ring"
            >
              <X className="h-4 w-4 mr-2" />
              Сбросить фильтры
            </Button>
          )}
        </div>
      </div>

      <Table>
        <TableCaption>
          {filteredTasks.length > 0
            ? `Всего задач: ${filteredTasks.length}`
            : 'Нет задач, соответствующих выбранным фильтрам'}
        </TableCaption>
        <TableHeader className='bg-input'>
          <TableRow>
            <TableHead className="w-[80px] cursor-pointer" onClick={() => handleSort('id')}>
              <div className="flex items-center text-chart-4 font-bold">ID {renderSortIcon('id')}</div>
            </TableHead>
            <TableHead className="w-[35%] cursor-pointer" onClick={() => handleSort('title')}>
              <div className="flex items-center text-chart-4 font-bold">Название {renderSortIcon('title')}</div>
            </TableHead>
            <TableHead className="w-[15%] cursor-pointer" onClick={() => handleSort('status')}>
              <div className="flex items-center text-chart-4 font-bold">Статус {renderSortIcon('status')}</div>
            </TableHead>
            <TableHead className="w-[20%] cursor-pointer" onClick={() => handleSort('assignedTo')}>
              <div className="flex items-center text-chart-4 font-bold">Исполнители {renderSortIcon('assignedTo')}</div>
            </TableHead>
            <TableHead className="w-[15%] cursor-pointer" onClick={() => handleSort('createdAt')}>
              <div className="flex items-center text-chart-4 font-bold">Дата создания {renderSortIcon('createdAt')}</div>
            </TableHead>
            <TableHead
              className="w-[15%] cursor-pointer text-right"
              onClick={() => handleSort('dueDate')}
            >
              <div className="flex items-center justify-end text-chart-4 font-bold">Срок {renderSortIcon('dueDate')}</div>
            </TableHead>
            <TableHead
              className="w-[10%] cursor-pointer text-right"
              onClick={() => handleSort('comments')}
            >
              <div className="flex items-center justify-end text-chart-4 font-bold">
                <MessageCircle className="mr-1 h-4 w-4" /> {renderSortIcon('comments')}
              </div>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="text-muted-foreground">
          {filteredTasks.map((task) => (
            <TableRow
              key={task.id}
              className="cursor-pointer transition-colors"
            >
              <TableCell className="font-medium">
                <Link href={`/tasks/${task.slug}`} className="block w-full h-full">
                  #{task.id}
                </Link>
              </TableCell>
              <TableCell>
                <Link
                  href={`/tasks/${task.slug}`}
                  className="block w-full h-full font-medium hover:text-chart-1 transition-colors"
                >
                  {task.title}
                </Link>
              </TableCell>
              <TableCell>
                <Link href={`/tasks/${task.slug}`} className="block w-full h-full">
                  {getStatusBadge(task.status)}
                </Link>
              </TableCell>
              <TableCell>
                <Link href={`/tasks/${task.slug}`} className="block w-full h-full">
                  {formatAssignees(task.assignedTo)}
                </Link>
              </TableCell>
              <TableCell>
                <Link href={`/tasks/${task.slug}`} className="block w-full h-full">
                  {formatDateTime(task.createdAt.toString())}
                </Link>
              </TableCell>
              <TableCell className="text-right">
                <Link href={`/tasks/${task.slug}`} className="block w-full h-full">
                  {task.dueDate ? formatDateTime(task.dueDate) : 'Не указан'}
                </Link>
              </TableCell>
              <TableCell className="text-right">
                <Link href={`/tasks/${task.slug}`} className="block w-full h-full">
                  <Badge variant="outline" className="ml-auto">
                    <MessageCircle className="mr-1 h-3 w-3" />
                    {getCommentCount(task)}
                  </Badge>
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={6}>Всего задач</TableCell>
            <TableCell className="text-right">{filteredTasks.length}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  )
}
