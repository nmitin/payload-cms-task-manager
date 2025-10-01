'use client'

import React, { useEffect, useState } from 'react'
import { FaTasks } from 'react-icons/fa'
import Link from 'next/link'
import AuthToggle from './AuthToggle'
import { ThemeToggle } from './theme-toggle'
import { cn } from '@/lib/utils'
import { usePathname } from 'next/navigation'
import { User } from '@/payload-types'

const Navbar: React.FC = () => {
  const [user, setUser] = useState<User | null>(null)
  const pathname = usePathname()
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch('/api/users/me', { credentials: 'include' })
        const data = await res.json()
        setUser(data.user ?? null)
      } catch (e) {
        setUser(null)
      }
    }

    fetchUser()
  }, [])

  const links = [
    { href: '/', label: 'Home' },
    { href: '/tasks', label: 'Tasks' },
    { href: '/updates', label: 'Updates' },
    { href: '/notes', label: 'Notes' },
    { href: '/admin', label: 'Admin' },
  ]

  return (
    <nav
      className={cn('flex items-center justify-between px-6 py-3 bg-card border-b border-border')}
    >
      {/* Логотип */}
      <div>
        <Link href="/" className="flex items-center space-x-2">
          <div className="text-chart-1 text-2xl font-bold">
            <FaTasks />
          </div>
          <span className="font-semibold text-foreground">TaskManager</span>
        </Link>
      </div>

      {/* Навигация */}
      <div className="flex space-x-2">
        {links.map(({ href, label }) => {
          const isActive = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'px-4 py-2 rounded-md text-sm font-medium transition-colors',
                'text-muted-foreground hover:text-foreground hover:bg-muted',
                isActive && 'bg-muted text-foreground font-semibold',
              )}
            >
              {label}
            </Link>
          )
        })}
      </div>

      {/* Кнопки */}
      <div className="flex items-center space-x-4">
        <AuthToggle user={user} />
        <ThemeToggle />
      </div>
    </nav>
  )
}

export default Navbar
