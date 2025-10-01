'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDateTime } from '@/utilities/formatDateTime'
import { User } from '@/payload-types'
import { Send, MessageSquare } from 'lucide-react'
import { toast } from 'sonner'

interface Comment {
  id?: string | null
  comment: string
  author: User | number
  createdAt?: string | null
}

interface CommentSectionProps {
  taskId: number
  taskSlug: string
  initialComments: Comment[]
  currentUser: User
}

export const CommentSection: React.FC<CommentSectionProps> = ({
  taskId,
  taskSlug,
  initialComments,
  currentUser,
}) => {
  const [comments, setComments] = useState<Comment[]>(initialComments)
  const [newComment, setNewComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  //   const { toast } = useToast()
  console.log('initialComments:', initialComments)


  const handleSubmitComment = async () => {
    if (!newComment.trim()) return

    setIsSubmitting(true)
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      })

      if (!response.ok) {
        throw new Error('Не удалось получить задачу')
      }

      const task = await response.json()
      const newCommentObj = {
        comment: newComment,
        author: currentUser.id,
        createdAt: new Date().toISOString(),
      }
      const updatedComments = [...(task.comments || []), newCommentObj]

      // Обновляем состояние сразу
      setComments(updatedComments)
      setNewComment('')

      const updateResponse = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ comments: updatedComments }),
      })

      if (!updateResponse.ok) {
        throw new Error('Не удалось добавить комментарий')
      }

      toast('Комментарий добавлен', {
        description: 'Ваш комментарий успешно добавлен к задаче',
      })
    } catch (error) {
      console.error('Ошибка при добавлении комментария:', error)
      toast('Ошибка', {
        description: 'Не удалось добавить комментарий. Попробуйте еще раз.',
      })
      // Откат состояния в случае ошибки
      setComments(initialComments || [])
    } finally {
      setIsSubmitting(false)
    }
  }
  // Функция для отображения имени автора комментария
  const getAuthorName = (author: User | number) => {
    if (typeof author === 'object' && author !== null) {
      return author.name || author.email || 'Пользователь'
    }
    return `Пользователь ${author}`
  }

  return (
    <div className="mt-8">
      <h3 className="text-xl text-primary font-semibold mb-4">Комментарии</h3>

      {/* Список существующих комментариев */}
      {comments.length > 0 ? (
        <div className="space-y-4 mb-6">
          {comments.map((comment, idx) => (
            <Card key={comment.id || idx} className="border bg-primary-foreground">
              <CardHeader className="py-3">
                <div className="flex justify-between items-center">
                  <div className="font-medium text-orange-600">{getAuthorName(comment.author)}</div>
                  {comment.createdAt && (
                    <div className="text-sm text-muted-foreground">
                      {formatDateTime(comment.createdAt)}
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="py-3">
                <div className="whitespace-pre-wrap italic">{comment.comment}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-6 mb-4 bg-muted/40 rounded-lg border border-dashed">
          <MessageSquare className="h-10 w-10 text-muted-foreground mb-2" />
          <p className="text-muted-foreground">Нет комментариев</p>
          <p className="text-sm text-muted-foreground">
            Будьте первым, кто оставит комментарий к этой задаче
          </p>
        </div>
      )}

      {/* Форма добавления нового комментария */}
      <Card className=" bg-primary-foreground">
        <CardHeader className="pb-2">
          <CardTitle className="text-md">Добавить комментарий</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Введите ваш комментарий..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows={3}
            className="resize-none"
          />
        </CardContent>
        <CardFooter className="flex justify-end">
          <Button onClick={handleSubmitComment} disabled={!newComment.trim() || isSubmitting}>
            {isSubmitting ? 'Отправка...' : 'Отправить'}
            <Send className="ml-2 h-4 w-4" />
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
