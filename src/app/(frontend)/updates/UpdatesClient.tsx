"use client";
import { useState } from 'react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ConfigUpdate, User } from '@/payload-types';
import AddUpdateForm from './AddUpdateForm';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';

interface UpdatesClientProps {
  user: User;
  updates: ConfigUpdate[];
}

export default function UpdatesClient({ user, updates }: UpdatesClientProps) {
  const [showAll, setShowAll] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [updateList, setUpdateList] = useState<ConfigUpdate[]>(updates);

  const filtered = showAll ? updateList : updateList.filter(u => u.status !== 'done');

  const handleFormSuccess = (newUpdate: ConfigUpdate) => {
    setShowForm(false);
    setUpdateList(prev => [newUpdate, ...prev]);
  };

  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <div className="flex gap-4 mb-6">
        <Button variant="outline" onClick={() => setShowAll(v => !v)}>
          {showAll ? 'Показать только не выполненные' : 'Показать все заявки'}
        </Button>
        <Button onClick={() => setShowForm(v => !v)}>
          {showForm ? 'Скрыть форму' : 'Добавить заявку'}
        </Button>
      </div>
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Список заявок</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Описание</TableHead>
                <TableHead>Статус</TableHead>
                <TableHead>Автор</TableHead>
                <TableHead>Желаемый срок</TableHead>
                <TableHead>Создана</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-4">Нет заявок</TableCell>
                </TableRow>
              )}
              {filtered.map(u => (
                <TableRow key={u.id}>
                  <TableCell>
                    <Link 
                      href={`/updates/${u.id}`}
                      className="text-blue-600 hover:text-blue-800 hover:underline"
                    >
                      {u.title}
                    </Link>
                  </TableCell>
                  <TableCell>{statusLabel(u.status)}</TableCell>
                  <TableCell>{typeof u.author === 'object' && u.author ? u.author.name : ''}</TableCell>
                  <TableCell>{formatDate(u.desiredDate)}</TableCell>
                  <TableCell>{formatDate(u.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      {showForm && (
        <AddUpdateForm user={user} onSuccess={handleFormSuccess} />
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
function formatDate(date?: string | null) {
  if (!date) return '';
  return new Date(date).toLocaleDateString('ru-RU');
} 