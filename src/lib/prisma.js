import { PrismaClient } from '@prisma/client';

// Evita que se creen múltiples instancias de PrismaClient en desarrollo
const globalForPrisma = globalThis;

export const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;