import { Suspense } from 'react';
import { getMeUser } from '@/utilities/getMeUser';
import { getPayload } from 'payload';
import configPromise from '@payload-config';
import { ConfigUpdate } from '@/payload-types';
import UpdatesClient from './UpdatesClient';

export default async function UpdatesPage() {
  // Авторизация
  const userParam = await getMeUser({
    nullUserRedirect: '/admin/login?redirect=/updates',
  })
  const user = userParam.user
  // Получаем заявки (все)
  const payload = await getPayload({ config: configPromise });
  const updatesRes = await payload.find({
    collection: 'config-updates',
    depth: 2,
    limit: 100,
    sort: '-createdAt',
    overrideAccess: true,
    select: {
      id: true,
      title: true,
      status: true,
      author: true,
      desiredDate: true,
      createdAt: true,
    },
  });
  const updates: ConfigUpdate[] = updatesRes.docs;

  return (
    <Suspense>
      <UpdatesClient user={user} updates={updates} />
    </Suspense>
  );
} 