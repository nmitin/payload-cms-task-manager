'use client'

import React, { useState, useEffect } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import type { Task } from '@/payload-types'
import { Badge } from '@/components/ui/badge'
import { useRouter } from 'next/navigation'

// Базовые цвета, которые можно применить к различным статусам
const statusColors = {
    new: 'bg-blue-500 hover:bg-blue-600',
    in_progress: 'bg-amber-500 hover:bg-amber-600',
    paused: 'bg-orange-500 hover:bg-orange-600',
    cancelled: 'bg-red-500 hover:bg-red-600',
    completed: 'bg-green-500 hover:bg-green-600',
    default: 'bg-gray-500 hover:bg-gray-600',
}

type StatusOption = {
    label: string;
    value: string;
    className?: string;
}

type TaskStatusChangerProps = {
    taskId: string | number
    currentStatus: Task['status']
    onStatusChange?: (newStatus: Task['status']) => void
    canEdit: boolean
    // Опционально можно передать статусы напрямую из родительского компонента
    statusOptions?: StatusOption[]
}

export const TaskStatusChanger: React.FC<TaskStatusChangerProps> = ({
    taskId,
    currentStatus,
    onStatusChange,
    canEdit,
    statusOptions: passedStatusOptions,
}) => {
    const [status, setStatus] = useState<Task['status']>(currentStatus)
    const [isUpdating, setIsUpdating] = useState(false)
    const [statusOptions, setStatusOptions] = useState<StatusOption[]>([])
    const [isLoading, setIsLoading] = useState(!passedStatusOptions)
    const router = useRouter()

    // Загрузка доступных статусов, если они не переданы через props
    useEffect(() => {
        if (passedStatusOptions) {
            // Если статусы были переданы через props - используем их
            setStatusOptions(passedStatusOptions.map(option => ({
                ...option,
                className: statusColors[option.value as keyof typeof statusColors] || statusColors.default
            })))
            setIsLoading(false)
        } else {
            // Иначе загружаем их из API
            const fetchStatusOptions = async () => {
                try {
                    setIsLoading(true)
                    // Получаем коллекцию для получения метаданных о поле status
                    const response = await fetch('/api/tasks?limit=0&depth=0')

                    if (!response.ok) {
                        throw new Error('Не удалось получить информацию о коллекции')
                    }

                    const data = await response.json()

                    // Получаем метаданные коллекции, включая опции поля status
                    // Это может требовать дополнительного API-запроса в зависимости от настроек Payload
                    const metaResponse = await fetch('/api/_schemas/tasks')

                    if (!metaResponse.ok) {
                        throw new Error('Не удалось получить схему коллекции')
                    }

                    const metaData = await metaResponse.json()

                    // Находим поле status в схеме
                    const statusField = metaData.fields.find((field: any) => field.name === 'status')

                    if (statusField && Array.isArray(statusField.options)) {
                        // Преобразуем опции в нужный формат с добавлением классов для цветов
                        const options = statusField.options.map((opt: any) => ({
                            label: opt.label,
                            value: opt.value,
                            className: statusColors[opt.value as keyof typeof statusColors] || statusColors.default
                        }))

                        setStatusOptions(options)
                    } else {
                        // Резервный вариант, если не удалось получить опции из схемы
                        const defaultOptions = [
                            { label: 'Новая', value: 'new' },
                            { label: 'В работе', value: 'in_progress' },
                            { label: 'Остановлена', value: 'paused' },
                            { label: 'Отменена', value: 'cancelled' },
                            { label: 'Завершена', value: 'completed' },
                        ].map(opt => ({
                            ...opt,
                            className: statusColors[opt.value as keyof typeof statusColors] || statusColors.default
                        }))

                        setStatusOptions(defaultOptions)
                    }
                } catch (error) {
                    console.error('Ошибка при загрузке опций статуса:', error)
                    // Используем дефолтные опции в случае ошибки
                    setStatusOptions([
                        { label: 'Новая', value: 'new', className: statusColors.new },
                        { label: 'В работе', value: 'in_progress', className: statusColors.in_progress },
                        { label: 'Остановлена', value: 'paused', className: statusColors.paused },
                        { label: 'Отменена', value: 'cancelled', className: statusColors.cancelled },
                        { label: 'Завершена', value: 'completed', className: statusColors.completed },
                    ])
                } finally {
                    setIsLoading(false)
                }
            }

            fetchStatusOptions()
        }
    }, [passedStatusOptions])

    // Функция для получения объекта статуса по значению
    const getStatusOption = (value: string) => {
        return statusOptions.find(option => option.value === value) ||
            (statusOptions.length > 0 ? statusOptions[0] : { label: value, value, className: statusColors.default })
    }

    // Функция для получения отображаемого статуса
    const getStatusBadge = (status: Task['status']) => {
        const option = getStatusOption(status)
        // Убедимся, что option всегда существует с необходимыми свойствами
        return <Badge className={option?.className || statusColors.default}>{option?.label || status}</Badge>
    }

    const handleStatusChange = async (newStatus: string) => {
        if (newStatus === status) return

        try {
            setIsUpdating(true)

            const response = await fetch(`/api/tasks/${taskId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ status: newStatus }),
            })

            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.message || 'Ошибка при обновлении статуса')
            }

            // Обновляем локальное состояние
            setStatus(newStatus as Task['status'])

            // Вызываем коллбэк если он предоставлен
            if (onStatusChange) {
                onStatusChange(newStatus as Task['status'])
            }

            // Обновляем UI
            // Находим метку для нового статуса, обеспечивая защиту от undefined
            const newStatusLabel = getStatusOption(newStatus)?.label || newStatus;

            toast.success('Статус обновлен', {
                description: `Статус задачи изменен на "${newStatusLabel}"`,
            })

            // Обновляем страницу для получения свежих данных
            router.refresh()
        } catch (err) {
            console.error('Ошибка при обновлении статуса:', err)
            toast.error('Ошибка', {
                description: err instanceof Error ? err.message : 'Произошла ошибка при обновлении статуса',
            })
        } finally {
            setIsUpdating(false)
        }
    }

    return (
        <div className="inline-flex items-center gap-3">
            {getStatusBadge(status)}

            {canEdit && (
                <div className="flex items-center gap-2">
                    {isLoading ? (
                        <div className="w-[180px] h-10 bg-gray-100 animate-pulse rounded-md"></div>
                    ) : (
                        <Select
                            value={status}
                            onValueChange={handleStatusChange}
                            disabled={isUpdating || statusOptions.length === 0}
                        >
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Изменить статус" />
                            </SelectTrigger>
                            <SelectContent>
                                {statusOptions.map(option => (
                                    <SelectItem key={option.value} value={option.value}>
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}

                    {isUpdating && (
                        <div className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-solid border-current border-r-transparent align-[-0.125em]"></div>
                    )}
                </div>
            )}
        </div>
    )
}