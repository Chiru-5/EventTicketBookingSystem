
import { PrismaClient } from "@prisma/client";

// Reuse an existing Prisma instance during development.
// This prevents creating multiple database connections
// when the development server restarts or reloads files.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Use the existing instance if available.
// Otherwise, create a new Prisma Client instance.
export const prisma =
  globalForPrisma.prisma ?? new PrismaClient();

// Save the instance globally during development.
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
