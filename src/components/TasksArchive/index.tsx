'use client'

import { cn } from '@/utilities/ui'
import React, { useState, useEffect } from 'react'
import { Category, Task, User } from '@/payload-types'
import Link from 'next/link'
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
  Calendar,
  User as UserIcon,
  Tag,
} from 'lucide-react'

// Тип для сортировки
type SortField = 'id' | 'title' | 'status' | 'createdAt' | 'dueDate' | 'assignedTo' | 'comments'
type SortDirection = 'asc' | 'desc'

// Тип для фильтров
interface Filters {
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

export const TasksArchive: React.FC<{ tasks: Task[] }> = ({ tasks: initialTasks }) => {
  // Состояние для отфильтрованных задач
  const [filteredTasks, setFilteredTasks] = useState<Task[]>(initialTasks)

  // Состояние для поиска
  const [searchQuery, setSearchQuery] = useState('')

  // Состояние для сортировки
  const [sortField, setSortField] = useState<SortField>('id')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')

  // Состояние для фильтров
  const [filters, setFilters] = useState<Filters>({
    status: [],
    assignedTo: [],
    categories: [],
  })

  // Получаем уникальные значения для фильтров
  const uniqueStatuses = Array.from(new Set(initialTasks.map((task) => task.status)))

  // Исправленное получение уникальных исполнителей (по ID)
  const uniqueAssignees = initialTasks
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
  const uniqueCategories = initialTasks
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
    setFilters((prev) => {
      const newStatuses = prev.status.includes(status)
        ? prev.status.filter((s) => s !== status)
        : [...prev.status, status]

      return { ...prev, status: newStatuses }
    })
  }

  // Обработка фильтрации по исполнителю
  const toggleAssigneeFilter = (id: number) => {
    setFilters((prev) => {
      const newAssignees = prev.assignedTo.includes(id)
        ? prev.assignedTo.filter((a) => a !== id)
        : [...prev.assignedTo, id]

      return { ...prev, assignedTo: newAssignees }
    })
  }

  // Обработка фильтрации по категории
  const toggleCategoryFilter = (id: number) => {
    setFilters((prev) => {
      const newCategories = prev.categories.includes(id)
        ? prev.categories.filter((c) => c !== id)
        : [...prev.categories, id]

      return { ...prev, categories: newCategories }
    })
  }

  // Сброс всех фильтров
  const resetFilters = () => {
    setFilters({
      status: [],
      assignedTo: [],
      categories: [],
    })
    setSearchQuery('')
  }

  // Применение фильтров и сортировки
  useEffect(() => {
    let result = [...initialTasks]

    // Применяем поиск
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter((task) => {
        // Проверяем название задачи (всегда строка)
        const titleMatch = task.title.toLowerCase().includes(query)

        // По умолчанию описание не совпадает
        let descriptionMatch = false

        // Не пытаемся искать в описании, если поиск уже нашел совпадение в названии
        if (!titleMatch && task.description) {
          // Безопасное извлечение текста из Rich Text формата
          try {
            // Преобразуем описание в строку для поиска
            let descriptionText = ''

            if (typeof task.description === 'string') {
              // Если описание уже строка
              descriptionText = task.description
            } else if (task.description && typeof task.description === 'object') {
              // Если описание - объект Rich Text
              const richTextRoot = task.description.root
              if (richTextRoot && richTextRoot.children && Array.isArray(richTextRoot.children)) {
                // Объединяем текст из всех дочерних элементов
                descriptionText = richTextRoot.children
                  .map((child) => {
                    if (
                      child &&
                      typeof child === 'object' &&
                      'text' in child &&
                      typeof child.text === 'string'
                    ) {
                      return child.text
                    }
                    if (
                      child &&
                      typeof child === 'object' &&
                      'children' in child &&
                      Array.isArray(child.children)
                    ) {
                      return child.children
                        .map((grandchild) =>
                          grandchild &&
                            typeof grandchild === 'object' &&
                            'text' in grandchild &&
                            typeof grandchild.text === 'string'
                            ? grandchild.text
                            : '',
                        )
                        .join(' ')
                    }
                    return ''
                  })
                  .join(' ')
              }
            }

            // Проверяем совпадение в тексте описания
            if (descriptionText) {
              descriptionMatch = descriptionText.toLowerCase().includes(query)
            }
          } catch (e) {
            // Игнорируем ошибки извлечения текста
            console.error('Error extracting text from description:', e)
          }
        }

        // Возвращаем true, если есть совпадение в названии или описании
        return titleMatch || descriptionMatch
      })
    }

    // Применяем фильтры по статусу
    if (filters.status.length > 0) {
      result = result.filter((task) => filters.status.includes(task.status))
    }

    // Применяем фильтры по исполнителям
    if (filters.assignedTo.length > 0) {
      result = result.filter((task) =>
        task.assignedTo.some((user) => {
          const userId = typeof user === 'object' ? user.id : user
          return filters.assignedTo.includes(Number(userId))
        }),
      )
    }

    // Применяем фильтры по категориям
    if (filters.categories.length > 0) {
      result = result.filter((task) =>
        task.categories.some((cat) => {
          const catId = typeof cat === 'object' ? cat.id : cat
          return filters.categories.includes(Number(catId))
        }),
      )
    }

    // Применяем сортировку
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
  }, [initialTasks, searchQuery, sortField, sortDirection, filters])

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
              {uniqueAssignees.map((assignee: any) => (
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
              {uniqueCategories.map((category: any) => (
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
