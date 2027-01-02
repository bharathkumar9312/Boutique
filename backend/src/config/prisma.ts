import { PrismaClient } from '@prisma/client';
import { env } from './env';

const TRANSIENT_CODES = new Set(['P1001', 'P1017', 'P2024', 'P2028']);

function isTransientConnectionError(err: unknown): boolean {
  const e = err as { code?: string; message?: string };
  if (e?.code && TRANSIENT_CODES.has(e.code)) return true;
  const msg = e?.message || '';
  return (
    msg.includes('Server has closed the connection') ||
    msg.includes('Connection terminated') ||
    msg.includes("Can't reach database server") ||
    msg.includes('ECONNRESET') ||
    msg.includes('ETIMEDOUT')
  );
}

function createPrismaClient() {
  const base = new PrismaClient({
    log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

  return base.$extends({
    query: {
      $allModels: {
        async $allOperations({ args, query }) {
          const delays = [400, 1000];
          for (let attempt = 0; attempt <= delays.length; attempt++) {
            try {
              return await query(args);
            } catch (err) {
              if (attempt < delays.length && isTransientConnectionError(err)) {
                await new Promise((r) => setTimeout(r, delays[attempt]));
                continue;
              }
              throw err;
            }
          }
          return query(args);
        },
      },
    },
  }) as unknown as PrismaClient;
}

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

export const prisma = global.__prisma ?? createPrismaClient();

if (env.NODE_ENV !== 'production') {
  global.__prisma = prisma;
}
