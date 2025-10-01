import type { AccessArgs } from 'payload'
import type { User } from '@/payload-types'

type isAuthenticated = (args: AccessArgs<User>) => boolean

export const authenticated: isAuthenticated = ({ req: { user } }) => {
  console.log(
    'Auth check - User:',
    user
      ? {
          id: user.id,
          email: user.email,
          role: user.role,
        }
      : 'No user',
  )

  // Возвращаем true для всех ролей
  if (user) {
    console.log('Auth check - Access granted')
    return true
  }

  console.log('Auth check - Access denied')
  return false
}
