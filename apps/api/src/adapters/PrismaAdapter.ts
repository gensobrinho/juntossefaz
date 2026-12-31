import { PrismaClient } from '@prisma/client';

let prismaClient: PrismaClient | null = null;

export function createPrismaClient(): PrismaClient {
  if (!prismaClient) {
    prismaClient = new PrismaClient({
      transactionOptions: { maxWait: 10_000, timeout: 10_000 },
    });
  }

  return prismaClient;
}

export type { PrismaClient };
