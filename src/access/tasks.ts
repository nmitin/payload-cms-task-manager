import { Access } from 'payload'

export const canReadTasks: Access = ({ req: { user } }) => {
  // Базовая проверка: пользователь должен быть аутентифицирован
  if (!user) return false

  // Можно добавить дополнительные проверки
  // Например, пользователь должен иметь определенную роль
  if (user.role === 'admin' || user.role === 'developer') return true

  // Или вернуть условие, чтобы ограничить доступ к определенным задачам
  // Например, пользователь видит только задачи, назначенные ему
  return {
    assignedTo: {
      contains: user.id,
    },
  }
}
