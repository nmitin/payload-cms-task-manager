// src/access/isAdmin.ts
import type { AccessArgs } from 'payload'
import type { User } from '@/payload-types'

export const isAdmin = ({ req: { user } }: AccessArgs<User>) => {
  return ['admin', 'developer'].includes(user?.role || '')
}
