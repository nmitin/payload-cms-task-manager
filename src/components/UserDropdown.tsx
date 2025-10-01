'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu'
import { Avatar, AvatarFallback } from './ui/avatar'
import { PlusCircle, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import Link from 'next/link'

type UserDropdownProps = {
  name: string
  role: string
}

const UserDropdown: React.FC<UserDropdownProps> = ({ name, role }: UserDropdownProps) => {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleLogout = async () => {
    setLoading(true)
    try {
      const res = await fetch('/admin/logout', {
        method: 'POST',
        credentials: 'include',
      })

      if (res.ok) {
        router.push('/')
        router.refresh()
      } else {
        console.error('Ошибка выхода')
      }
    } catch (err) {
      console.error('Ошибка выхода:', err)
    } finally {
      setLoading(false)
    }
  }

  const initials = name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {/* <Button variant="outline" size="icon" className="relative"> */}
        <Avatar className="h-8 w-8">
          <AvatarFallback className={cn('text-card-foreground bg-input cursor-pointer')}>
            {initials}
          </AvatarFallback>
        </Avatar>
        {/* </Button> */}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{name}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {/* Пока Профиль не реализован — можно скрыть */}
        {/* <DropdownMenuItem onClick={() => router.push('/profile')}>
          <User className="mr-2 h-4 w-4" />
          Профиль
        </DropdownMenuItem> */}
        <DropdownMenuItem onClick={() => router.push('/admin/collections/tasks/create')}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Создать задачу
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleLogout}>
          <Link href={'/admin/logout'}>
            <LogOut className="mr-2 h-4 w-4 text-destructive" />
            Выйти
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default UserDropdown
