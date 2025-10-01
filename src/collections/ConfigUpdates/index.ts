import type { CollectionConfig, Access, PayloadRequest } from 'payload';
import type { ConfigUpdate } from '@/payload-types';

export const ConfigUpdates: CollectionConfig = {
  slug: 'config-updates',
  labels: {
    singular: 'Заявка на обновление конфигурации',
    plural: 'Заявки на обновление конфигурации',
  },
  admin: {
    group: 'Task Management',
    useAsTitle: 'title',
    defaultColumns: ['title', 'author', 'status', 'desiredDate', 'createdAt'],
  },
  access: {
    create: ({ req }: Parameters<Access>[0]) => !!req.user,
    read: ({ req }: Parameters<Access>[0]) => Boolean(req.user),
    update: ({ req }: Parameters<Access>[0]) => ['admin', 'developer'].includes(req.user?.role || ''),
    delete: ({ req }: Parameters<Access>[0]) => req.user?.role === 'admin',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Краткое описание изменений',
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
      defaultValue: ({ user }: { user: PayloadRequest['user'] }) => user?.id,
      admin: { readOnly: true },
      label: 'Автор изменений',
    },
    {
      name: 'desiredDate',
      type: 'date',
      required: true,
      label: 'Желаемый срок внесения',
    },
    {
      name: 'targetConfigs',
      type: 'array',
      label: 'Целевые конфигурации',
      fields: [
        {
          name: 'configType',
          type: 'select',
          options: [
            { label: 'Основная конфигурация', value: 'main' },
            { label: 'Расширение', value: 'extension' },
          ],
          required: true,
          label: 'Тип конфигурации',
        },
        {
          name: 'configName',
          type: 'text',
          required: true,
          label: 'Имя конфигурации/расширения',
        },
        {
          name: 'objects',
          type: 'array',
          label: 'Объекты',
          fields: [
            {
              name: 'objectName',
              type: 'text',
              required: true,
              label: 'Имя объекта',
            },
            {
              name: 'objectNote',
              type: 'text',
              label: 'Примечание к объекту',
            },
          ],
        },
      ],
    },
    {
      name: 'note',
      type: 'textarea',
      label: 'Примечание',
    },
    {
      name: 'plannedDate',
      type: 'date',
      label: 'Запланированная дата внесения',
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Новая', value: 'new' },
        { label: 'В работе', value: 'in_progress' },
        { label: 'Выполнено', value: 'done' },
        { label: 'Отклонено', value: 'rejected' },
      ],
      defaultValue: 'new',
      admin: { position: 'sidebar' },
      label: 'Статус заявки',
    },
    {
      name: 'resultNote',
      type: 'textarea',
      label: 'Примечания по результатам внесения',
      admin: { condition: (data: ConfigUpdate) => data?.status && data.status !== 'new' },
    },
    {
      name: 'actualDate',
      type: 'date',
      label: 'Дата фактического внесения',
      admin: { condition: (data: ConfigUpdate) => data?.status === 'done' },
    },
    {
      name: 'attachments',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      label: 'Вложения',
    },
  ],
  timestamps: true,
};

export default ConfigUpdates; 