import { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: {
    useAsTitle: 'name',
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'role',
      type: 'select',
      required: true,
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Developer', value: 'developer' },
        { label: 'User', value: 'user' },
      ],
      defaultValue: 'user',
      admin: {
        position: 'sidebar',
      },
      access: { update: ({ req: { user } }) => user?.role === 'admin' },
    },
  ],
  access: {
    read: ({ req: { user } }) => !!user, // Разрешаем всем авторизованным читать
    create: ({ req: { user } }) => user?.role === 'admin',
    update: ({ req: { user } }) => user?.role === 'admin',
    admin: ({ req: { user } }) => user?.role === 'admin', // Только admin в админку
  },
}
