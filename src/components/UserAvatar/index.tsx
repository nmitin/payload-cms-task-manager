'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'

import { User, LogOut, Settings, PlusCircle } from 'lucide-react'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import { Avatar, AvatarFallback } from '../ui/avatar'

interface UserData {
  id: number
  email: string
  name: string
  role: string
}

export const UserAvatar: React.FC = () => {
  const [user, setUser] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch('/api/users/me', {
          credentials: 'include',
        })

        if (response.ok) {
          const userData = await response.json()
          setUser(userData.user)
        }
      } catch (error) {
        console.error('Failed to fetch user data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [])

  if (loading) {
    return <div className="w-9 h-9 rounded-full bg-gray-200 dark:bg-gray-700 animate-pulse"></div>
  }

  if (!user) {
    return (
      <Link
        href="/admin"
        className="flex items-center gap-2 px-4 py-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
      >
        <User size={18} />
        <span>Войти</span>
      </Link>
    )
  }

  // Get initials from name or first letter of email
  const getInitials = () => {
    if (user.name) {
      const nameParts = user.name.split(' ')
      if (nameParts.length > 1 && nameParts[0] && nameParts[1]) {
        return `${nameParts[0][0]}${nameParts[1][0]}`.toUpperCase()
      }
      return user.name.charAt(0).toUpperCase()
    }
    return user.email.charAt(0).toUpperCase()
  }

  // Показывать ссылку на создание задачи только для админов и разработчиков
  const canCreateTasks = user.role === 'admin' || user.role === 'developer'

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="focus:outline-hidden">
        <Avatar className="cursor-pointer hover:opacity-80 transition-opacity" title={user.email}>
          <AvatarFallback className="bg-primary text-primary-foreground">
            {getInitials()}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>
          <div className="flex flex-col">
            <span>{user.name || 'Пользователь'}</span>
            <span className="text-xs text-muted-foreground">{user.email}</span>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {canCreateTasks && (
          <DropdownMenuItem asChild>
            <Link
              href="/admin/collections/tasks/create"
              className="cursor-pointer text-green-600 hover:text-green-700"
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              <span>Создать задачу</span>
            </Link>
          </DropdownMenuItem>
        )}

        <DropdownMenuItem asChild>
          <Link href="/admin" className="cursor-pointer">
            <Settings className="mr-2 h-4 w-4" />
            <span>Управление аккаунтом</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild>
          <Link href="/admin/logout" className="cursor-pointer text-red-500 hover:text-red-600">
            <LogOut className="mr-2 h-4 w-4" />
            <span>Выйти</span>
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
