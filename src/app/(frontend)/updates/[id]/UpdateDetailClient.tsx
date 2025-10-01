"use client";
import Link from 'next/link';
import { ArrowLeft, Calendar, User2, FileText, Target, Clock } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ConfigUpdate, User } from '@/payload-types';

interface UpdateDetailClientProps {
  user: User;
  update: ConfigUpdate;
}

export default function UpdateDetailClient({ user, update }: UpdateDetailClientProps) {
  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      {/* Навигация */}
      <div className="mb-6">
        <Link href="/updates">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Назад к списку
          </Button>
        </Link>
      </div>

      {/* Основная информация */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-start justify-between">
            <CardTitle className="text-2xl">{update.title}</CardTitle>
            <Badge variant={getStatusVariant(update.status)}>
              {statusLabel(update.status)}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <User2 className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">Автор:</span>
              <span>{typeof update.author === 'object' && update.author ? update.author.name : 'Не указан'}</span>
            </div>
            
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">Создано:</span>
              <span>{formatDate(update.createdAt)}</span>
            </div>

            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">Желаемый срок:</span>
              <span>{formatDate(update.desiredDate)}</span>
            </div>

            {update.plannedDate && (
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium">Планируемая дата:</span>
                <span>{formatDate(update.plannedDate)}</span>
              </div>
            )}
          </div>

          {update.note && (
            <div className="mt-4">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium">Описание:</span>
              </div>
              <div className="bg-muted p-4 rounded-lg">
                <p className="whitespace-pre-wrap">{update.note}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Целевые конфигурации */}
      {update.targetConfigs && update.targetConfigs.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Затрагиваемые конфигурации</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {update.targetConfigs.map((config, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline">
                      {config.configType === 'main' ? 'Основная' : 'Расширение'}
                    </Badge>
                    <span className="font-medium">{config.configName}</span>
                  </div>
                  
                  {config.objects && config.objects.length > 0 && (
                    <div className="mt-3">
                      <p className="text-sm font-medium mb-2">Объекты:</p>
                      <div className="space-y-2">
                        {config.objects.map((obj, objIndex) => (
                          <div key={objIndex} className="bg-muted p-3 rounded">
                            <p className="font-medium">{obj.objectName}</p>
                            {obj.objectNote && (
                              <p className="text-sm text-muted-foreground mt-1">
                                {obj.objectNote}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function statusLabel(status?: string | null) {
  switch (status) {
    case 'new': return 'Новая';
    case 'in_progress': return 'В работе';
    case 'done': return 'Выполнено';
    case 'rejected': return 'Отклонено';
    default: return status || '';
  }
}

function getStatusVariant(status?: string | null): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case 'new': return 'default';
    case 'in_progress': return 'secondary';
    case 'done': return 'outline';
    case 'rejected': return 'destructive';
    default: return 'default';
  }
}

function formatDate(date?: string | null) {
  if (!date) return 'Не указано';
  return new Date(date).toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}