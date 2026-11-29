import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

function getDatabasePath(): string {
  const dbUrl = process.env.DATABASE_URL ?? "file:./prisma/dev.db";
  const cleanPath = dbUrl.replace(/^file:/, "");

  // If already an absolute path
  if (path.isAbsolute(cleanPath)) {
    return cleanPath;
  }

  // In production (Vercel serverless), the root filesystem is read-only.
  // SQLite needs to write wal/shm and update orders.
  // We copy the bundled prod.db or dev.db into /tmp/app.db which is writable.
  if (process.env.NODE_ENV === "production" || process.env.VERCEL) {
    const tmpDbPath = path.join("/tmp", "app.db");
    
    // If /tmp/app.db doesn't exist yet in this serverless container, copy from bundled db
    if (!fs.existsSync(tmpDbPath)) {
      const candidates = [
        path.join(process.cwd(), "prisma", "data", "prod.db"),
        path.join(process.cwd(), "prisma", "dev.db"),
        path.join(process.cwd(), cleanPath),
      ];

      let copied = false;
      for (const candidate of candidates) {
        if (fs.existsSync(candidate)) {
          try {
            fs.copyFileSync(candidate, tmpDbPath);
            copied = true;
            break;
          } catch (err) {
            console.error("Failed to copy candidate DB:", candidate, err);
          }
        }
      }

      if (copied) {
        return tmpDbPath;
      }
    } else {
      return tmpDbPath;
    }
  }

  // Local development fallback
  const bundledProdDb = path.join(process.cwd(), "prisma", "data", "prod.db");
  if (fs.existsSync(bundledProdDb)) {
    return bundledProdDb;
  }

  return path.join(process.cwd(), cleanPath);
}

function createPrismaClient() {
  const resolvedPath = getDatabasePath();

  const sqlite = new Database(resolvedPath);
  try {
    sqlite.pragma("journal_mode = WAL");
  } catch (err) {
    console.warn("WAL mode warning:", err);
  }
  const adapter = new PrismaBetterSqlite3({ url: resolvedPath });

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
