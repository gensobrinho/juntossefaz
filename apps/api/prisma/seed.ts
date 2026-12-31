import 'dotenv/config';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const username = process.env.ADMIN_USERNAME?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!username || !password) {
    throw new Error('ADMIN_USERNAME e ADMIN_PASSWORD são obrigatórios para criar o administrador');
  }

  const existing = await prisma.user.findUnique({ where: { username } });

  if (existing) {
    console.log(`Administrador "${username}" já existe; nada foi alterado.`);
    return;
  }

  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;

  await prisma.user.create({
    data: {
      username,
      name: process.env.ADMIN_NAME?.trim() || 'Administrador',
      passwordHash: await bcrypt.hash(password, saltRounds),
    },
  });

  console.log(`Administrador "${username}" criado.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
