'use client'
import { useHeaderTheme } from '@/providers/HeaderTheme'
import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

const PageClient: React.FC = () => {
  const { setHeaderTheme } = useHeaderTheme()
  const router = useRouter()
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)

  useEffect(() => {
    setHeaderTheme('light')

    // Проверяем аутентификацию
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/users/me', {
          credentials: 'include',
        })

        if (!response.ok) {
          // Если не авторизован, редиректим на страницу входа
          router.push('/admin/login?redirect=' + window.location.pathname)
        }
      } catch (error) {
        console.error('Authentication check failed:', error)
        router.push('/admin/login?redirect=' + window.location.pathname)
      } finally {
        setIsCheckingAuth(false)
      }
    }

    checkAuth()
  }, [setHeaderTheme, router])

  // Во время проверки аутентификации показываем индикатор загрузки
  if (isCheckingAuth) {
    return (
      <div className="container">
        <div className="flex justify-center items-center py-12">
          <div className="text-center">
            <div className="mb-4">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em]"></div>
            </div>
            <p>Проверка доступа...</p>
          </div>
        </div>
      </div>
    )
  }

  // После проверки не отображаем ничего - контент будет отображен серверным компонентом
  return null
}

export default PageClient
