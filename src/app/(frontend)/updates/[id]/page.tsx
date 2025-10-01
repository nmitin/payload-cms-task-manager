import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getMeUser } from '@/utilities/getMeUser';
import { getPayload } from 'payload';
import configPromise from '@payload-config';
import { ConfigUpdate } from '@/payload-types';
import UpdateDetailClient from './UpdateDetailClient';

interface UpdateDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function UpdateDetailPage({ params }: UpdateDetailPageProps) {
  const { id } = await params;
  
  // Авторизация
  const userParam = await getMeUser({
    nullUserRedirect: '/admin/login?redirect=/updates/' + id,
  });
  const user = userParam.user;

  // Получаем конкретное обновление
  const payload = await getPayload({ config: configPromise });
  
  try {
    const update = await payload.findByID({
      collection: 'config-updates',
      id: id,
      depth: 2,
      overrideAccess: true,
    });

    if (!update) {
      notFound();
    }

    return (
      <Suspense>
        <UpdateDetailClient user={user} update={update as ConfigUpdate} />
      </Suspense>
    );
  } catch (error) {
    notFound();
  }
}