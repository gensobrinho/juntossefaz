import 'dotenv/config';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';
import { createProductSeed } from './products.seed.js';
import TEXTS from '../src/i18n/index.js';

const prisma = new PrismaClient();

async function seedAdmin() {
  const username = process.env.ADMIN_USERNAME?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!username || !password) {
    throw new Error(TEXTS.seed.adminRequired);
  }

  const existing = await prisma.user.findUnique({ where: { username } });

  if (existing) {
    console.log(TEXTS.seed.adminExists(username));
    return;
  }

  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;

  await prisma.user.create({
    data: {
      username,
      name: process.env.ADMIN_NAME?.trim() || TEXTS.seed.adminDefaultName,
      passwordHash: await bcrypt.hash(password, saltRounds),
    },
  });

  console.log(TEXTS.seed.adminCreated(username));
}

async function seedProducts() {
  if ((await prisma.product.count()) > 0) {
    console.log(TEXTS.seed.productsExist);
    return;
  }

  const { count } = await prisma.product.createMany({ data: createProductSeed() });
  console.log(TEXTS.seed.productsCreated(count));
}

async function main() {
  await seedAdmin();
  await seedProducts();
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
