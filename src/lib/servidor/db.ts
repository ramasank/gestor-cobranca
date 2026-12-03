import "server-only";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@/generated/prisma/client";

const global = globalThis as unknown as { prisma?: PrismaClient };

function criar() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL não definida (veja .env.example).");
  return new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });
}

/** Uma conexão só por processo (no modo dev, sobrevive ao recarregamento). */
export const db = global.prisma ?? criar();
if (process.env.NODE_ENV !== "production") global.prisma = db;
