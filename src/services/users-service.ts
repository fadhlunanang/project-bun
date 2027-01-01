import { eq } from "drizzle-orm";
import { db } from "../db";
import { users } from "../db/schema";

export interface RegisterUserInput {
  name: string;
  email: string;
  password: string;
}

export class DuplicateEmailError extends Error {
  readonly status = 409;

  constructor(message = "Email sudah terdaftar") {
    super(message);
    this.name = "DuplicateEmailError";
  }
}

function isDuplicateEntryError(error: unknown): boolean {
  const candidates = [error];
  if (typeof error === "object" && error !== null && "cause" in error) {
    candidates.push(error.cause);
  }

  return candidates.some((item) => {
    if (typeof item !== "object" || item === null) {
      return false;
    }

    const record = item as { code?: unknown; errno?: unknown };
    return record.code === "ER_DUP_ENTRY" || record.errno === 1062;
  });
}

export async function registerUser(input: RegisterUserInput): Promise<void> {
  const name = input.name.trim();
  const email = input.email.trim();

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing.length > 0) {
    throw new DuplicateEmailError("Email sudah terdaftar");
  }

  const hashedPassword = await Bun.password.hash(input.password, {
    algorithm: "bcrypt",
  });

  try {
    await db.insert(users).values({
      name,
      email,
      password: hashedPassword,
    });
  } catch (error) {
    if (isDuplicateEntryError(error)) {
      throw new DuplicateEmailError("Email sudah terdaftar");
    }
    throw error;
  }
}
