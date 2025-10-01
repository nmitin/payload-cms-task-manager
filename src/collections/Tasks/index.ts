import { CollectionConfig } from 'payload'
import {
  lexicalEditor,
  BlocksFeature,
  FixedToolbarFeature,
  InlineToolbarFeature,
  HorizontalRuleFeature,
  HeadingFeature,
  OrderedListFeature,
  UnorderedListFeature,
} from '@payloadcms/richtext-lexical'
// import { authenticated } from '@/access/authenticated'
import { slugField } from '@/fields/slug'
import { Banner } from '@/blocks/Banner/config'
import { Code } from '@/blocks/Code/config'
import { MediaBlock } from '@/blocks/MediaBlock/config'
import { isAdmin } from '@/access/isAdmin'
import { authenticated } from '@/access/authenticated'

export const Tasks: CollectionConfig = {
  slug: 'tasks',
  labels: {
    singular: 'Task',
    plural: 'Tasks',
  },
  admin: {
    group: 'Task Management',
    useAsTitle: 'title',
    defaultColumns: ['title', 'status', 'assignedTo'],
  },
  access: {
    create: isAdmin, // Только админы могут создавать
    read: authenticated, // Любой аутентифицированный пользователь может читать
    update: ({ req, id }) => {
      if (!req.user) return false
      // Админы могут обновлять любые задачи
      if (['admin', 'developer'].includes(req.user?.role || '')) return true

      // Обычные пользователи могут обновлять только назначенные им задачи
      return {
        assignedTo: {
          contains: req.user.id,
        },
      }
    },
    delete: isAdmin, // Только админы могут удалять
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'status',
      type: 'select',
      admin: {
        position: 'sidebar',
      },
      options: [
        { label: 'Новая', value: 'new' },
        { label: 'В работе', value: 'in_progress' },
        { label: 'Остановлена', value: 'paused' },
        { label: 'Отменена', value: 'cancelled' },
        { label: 'Завершена', value: 'completed' },
      ],
      defaultValue: 'new',
      required: true,
    },
    {
      name: 'description',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [
            ...rootFeatures,
            HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
            BlocksFeature({ blocks: [Banner, Code, MediaBlock] }),
            FixedToolbarFeature(),
            InlineToolbarFeature(),
            HorizontalRuleFeature(),
            OrderedListFeature(),
            UnorderedListFeature(),
          ]
        },
      }),
      label: false,
      required: true,
    },
    {
      name: 'categories',
      type: 'relationship',
      admin: {
        position: 'sidebar',
      },
      relationTo: 'categories',
      hasMany: true,
      required: true,
    },
    {
      name: 'relatedRequest',
      type: 'relationship',
      admin: {
        position: 'sidebar',
      },
      relationTo: 'requests', // позже создадим эту коллекцию
    },
    {
      name: 'dueDate',
      type: 'date',
      label: 'Дедлайн',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'assignedTo',
      type: 'relationship',
      admin: {
        position: 'sidebar',
      },
      relationTo: 'users',
      hasMany: true,
      required: true,
    },
    {
      name: 'attachments',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
    },
    {
      name: 'comments',
      type: 'array',
      fields: [
        {
          name: 'comment',
          type: 'textarea',
          required: true,
        },
        {
          name: 'author',
          type: 'relationship',
          relationTo: 'users',
          required: true,
        },
        {
          name: 'createdAt',
          type: 'date',
          admin: {
            readOnly: true,
          },
          defaultValue: () => new Date(),
        },
      ],
      defaultValue: [], // Пустой массив по умолчанию
    },
    ...slugField(),
  ],
}
