// src/middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // Проверяем, есть ли токен аутентификации
  const payload_token = request.cookies.get('payload-token')?.value

  // Пути, требующие аутентификации
  const authRequiredPaths = ['/tasks', '/requests']

  // Проверяем, требует ли текущий путь аутентификации
  const requiresAuth = authRequiredPaths.some((path) => request.nextUrl.pathname.startsWith(path))

  // Если путь требует аутентификации и токена нет, перенаправляем на страницу входа
  if (requiresAuth && !payload_token) {
    return NextResponse.redirect(
      new URL(`/admin/login?redirect=${request.nextUrl.pathname}`, request.url),
    )
  }

  return NextResponse.next()
}

// Определяем, для каких путей применять middleware
export const config = {
  matcher: ['/tasks/:path*', '/requests/:path*'],
}
