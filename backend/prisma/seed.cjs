const { PrismaClient } = require('@prisma/client');
const { randomBytes, scryptSync } = require('node:crypto');
const db = new PrismaClient();
async function seed() {
  const raw = process.env.DEMO_PASSWORD;
  if (!raw || raw.length < 8)
    throw new Error('DEMO_PASSWORD must contain at least 8 characters');
  await db.$transaction(async (tx) => {
    const ids = {};
    for (const [role, name] of [
      ['buyer', 'Ирина Лаврова'],
      ['owner', 'Анна Миронова'],
      ['manager', 'Менеджер поддержки'],
    ]) {
      const email = role + '@loza.test',
        salt = randomBytes(16).toString('hex');
      const password = salt + ':' + scryptSync(raw, salt, 64).toString('hex');
      const account = await tx.user.upsert({
        where: { id: 'demo-' + role },
        update: {},
        create: {
          id: 'demo-' + role,
          email,
          name,
          password,
          manager: role === 'manager',
        },
      });
      ids[role] = account.id;
    }
    const base = {
      buyerId: ids.buyer,
      ownerId: null,
      orderStatus: 'оформлен',
      payment: 'оплачен',
      photo: 'Снимка ещё нет.',
      cabinet: 'не опубликовано',
      telegram: 'отправки не было',
    };
    for (const data of [
      { ...base, code: 'LZ-101', name: 'Ана Миронова' },
      {
        ...base,
        code: 'LZ-102',
        name: 'Анна Миронова',
        ownerId: ids.owner,
        photo: 'Снимок получен и прошёл проверку.',
        cabinet: 'опубликовано',
        telegram: 'отправка пропущена, бот не подключён',
      },
      { ...base, code: 'LZ-103', name: null },
      {
        ...base,
        code: 'LZ-106',
        name: 'Анна Миронова',
        ownerId: ids.owner,
        photo: 'Снимок ещё проходит проверку. Публикация не запланирована.',
      },
      {
        ...base,
        code: 'LZ-107',
        name: 'Анна Миронова',
        ownerId: ids.owner,
        photo: 'Снимок проверен.',
        cabinet: 'опубликовано',
        telegram: 'ошибка доставки, сервис временно недоступен',
        retryAt: new Date('2027-01-15T07:00:00Z'),
      },
      {
        ...base,
        code: 'LZ-104',
        name: 'Анна Миронова',
        ownerId: ids.owner,
        photo: 'Данные расходятся',
      },
      {
        ...base,
        code: 'LZ-105',
        name: 'Ирина Лаврова',
        ownerId: ids.buyer,
        plateMade: true,
        photo: 'Снимок прошёл проверку.',
        cabinet: 'снято с публикации',
        telegram: 'доставлено',
      },
    ])
      await tx.certificate.upsert({
        where: { code: data.code },
        create: data,
        update: {},
      });
  });
}
seed()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
