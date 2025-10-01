'use client'

import type { PayloadMeUser } from 'payload-admin-bar'

import { cn } from '@/utilities/ui'
import React, { useState, useEffect } from 'react'
import { UserAvatar } from '../UserAvatar'

import './index.scss'

const baseClass = 'admin-bar'

export const AdminBar: React.FC = () => {
  const [_user, setUser] = useState<PayloadMeUser | null>(null)
  const [show, setShow] = useState(false)

  useEffect(() => {
    // Проверяем, есть ли пользователь
    const checkUser = async () => {
      try {
        const response = await fetch('/api/users/me', {
          credentials: 'include',
        })

        if (response.ok) {
          const data = await response.json()
          if (data.user) {
            setUser(data.user)
            setShow(true)
          } else {
            setShow(false)
          }
        } else {
          setShow(false)
        }
      } catch (error) {
        console.error('Error checking user:', error)
        setShow(false)
      }
    }

    checkUser()
  }, [])

  if (!show) return null

  return (
    <div className={cn(baseClass, 'py-2 bg-opacity-0 text-white', { block: show, hidden: !show })}>
      <div className="container flex justify-end">
        <UserAvatar />
      </div>
    </div>
  )
}
