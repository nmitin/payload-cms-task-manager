import type { CollectionConfig } from 'payload'
import {
  lexicalEditor,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  BlocksFeature,
  OrderedListFeature,
  UnorderedListFeature,
} from '@payloadcms/richtext-lexical'
import { slugField } from '@/fields/slug'
import { Banner } from '@/blocks/Banner/config'
import { Code } from '@/blocks/Code/config'
import { MediaBlock } from '@/blocks/MediaBlock/config'

export const Requests: CollectionConfig = {
  slug: 'requests',
  labels: {
    singular: 'Request',
    plural: 'Requests',
  },
  admin: {
    group: 'Task Management',
    useAsTitle: 'title',
    defaultColumns: ['title', 'createdAt', 'createdBy'],
  },
  access: {
    create: ({ req }) => !!req.user, // Заявки может создавать любой авторизованный пользователь
    read: ({ req }) => Boolean(req.user), // только авторизованные могут видеть заявки
    update: ({ req }) => ['admin', 'developer'].includes(req.user?.role || ''),
    delete: ({ req }) => req.user?.role === 'admin',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'description',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => [
          ...rootFeatures,
          HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3'] }),
          BlocksFeature({ blocks: [Banner, Code, MediaBlock] }),
          HorizontalRuleFeature(),
          InlineToolbarFeature(),
          OrderedListFeature(),
          UnorderedListFeature(),
        ],
      }),
      required: true,
    },
    {
      name: 'categories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
    },
    {
      name: 'tasks',
      type: 'relationship',
      relationTo: 'tasks',
      hasMany: true,
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Новая', value: 'new' },
        { label: 'Принята в работу', value: 'accepted' },
        { label: 'Отклонена', value: 'rejected' },
        { label: 'Завершена', value: 'completed' },
      ],
      defaultValue: 'new',
      admin: { position: 'sidebar' },
    },
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'users',
      defaultValue: ({ user }) => user?.id,
      admin: { readOnly: true, position: 'sidebar' },
    },
    ...slugField(),
  ],
  timestamps: true,
}
