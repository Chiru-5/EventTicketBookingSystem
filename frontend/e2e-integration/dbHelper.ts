import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendDir = path.resolve(__dirname, "../../backend");
const backendRequire = createRequire(path.join(backendDir, "package.json"));

const dotenv = backendRequire("dotenv") as {
  config: (opts: { path: string; quiet?: boolean }) => void;
};
const bcrypt = backendRequire("bcryptjs") as {
  hash: (value: string, rounds: number) => Promise<string>;
};
const { PrismaClient } = backendRequire("@prisma/client") as {
  PrismaClient: new (opts?: { datasources?: { db?: { url: string } } }) => {
    user: {
      create: (args: unknown) => Promise<unknown>;
      deleteMany: (args: unknown) => Promise<unknown>;
    };
    event: {
      deleteMany: (args: unknown) => Promise<unknown>;
    };
    booking: {
      deleteMany: (args: unknown) => Promise<unknown>;
    };
    $disconnect: () => Promise<void>;
  };
};

dotenv.config({ path: path.join(backendDir, ".env.test"), quiet: true });

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  throw new Error("DATABASE_URL is not configured in backend/.env.test");
}

const parsedDbName = new URL(dbUrl).pathname.replace(/^\//, "");
if (parsedDbName !== "evently_e2e_test") {
  throw new Error(
    `Refusing to run integration DB helper against "${parsedDbName}". Expected "evently_e2e_test".`
  );
}

const prisma = new PrismaClient({
  datasources: { db: { url: dbUrl } },
});

export async function createTestAdmin(admin: {
  name: string;
  email: string;
  password: string;
}): Promise<void> {
  const passwordHash = await bcrypt.hash(admin.password, 12);
  await prisma.user.create({
    data: {
      name: admin.name,
      email: admin.email,
      passwordHash,
      role: "ADMIN",
    },
  });
}

export async function cleanupTestData(targets: {
  emails: string[];
  eventCodes: string[];
}): Promise<void> {
  // Respect foreign-key constraints: delete bookings first, then events and users.
  await prisma.booking.deleteMany({
    where: {
      OR: [
        { user: { email: { in: targets.emails } } },
        { event: { eventCode: { in: targets.eventCodes } } },
      ],
    },
  });

  await prisma.event.deleteMany({
    where: { eventCode: { in: targets.eventCodes } },
  });

  await prisma.user.deleteMany({
    where: { email: { in: targets.emails } },
  });
}

export async function disconnectTestDb(): Promise<void> {
  await prisma.$disconnect();
}
