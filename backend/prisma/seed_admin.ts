import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const adminProfile = await prisma.profile.findUnique({
    where: { name: 'Admin' },
  });

  if (!adminProfile) {
    console.log('Perfil Admin não encontrado. Rode o seed principal primeiro.');
    return;
  }

  const saltRounds = 10;
  const passwordHash = await bcrypt.hash('admin', saltRounds);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@bridgedoc.com.br' },
    update: {
      passwordHash: passwordHash,
      profileId: adminProfile.id,
    },
    create: {
      name: 'Administrador',
      email: 'admin@bridgedoc.com.br',
      passwordHash: passwordHash,
      profileId: adminProfile.id,
      active: true,
    },
  });

  console.log('Usuário Admin criado/atualizado:', admin.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
