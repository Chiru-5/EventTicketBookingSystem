
import { prisma } from "../../config/database";

// Find an existing user using their email address.
export const findUserByEmail = async (email: string) => {
  return prisma.user.findUnique({
    where: { email }
  });
};

// Save a new user in PostgreSQL.
// Select only public fields so the password hash is never returned.
export const createUser = async (
  name: string,
  email: string,
  passwordHash: string
) => {
  return prisma.user.create({
    data: {
      name,
      email,
      passwordHash
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true
    }
  });
};
