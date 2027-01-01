import { Elysia, t } from "elysia";
import { DuplicateEmailError, registerUser } from "../services/users-service";

function getValidationErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "valueError" in error) {
    const valueError = error.valueError;
    if (
      typeof valueError === "object" &&
      valueError !== null &&
      "message" in valueError &&
      typeof valueError.message === "string"
    ) {
      return valueError.message;
    }
  }

  if (error instanceof Error && error.message) {
    try {
      const parsed = JSON.parse(error.message) as {
        summary?: string;
        errors?: Array<{ summary?: string; message?: string }>;
      };
      if (parsed.summary) return parsed.summary;
      const first = parsed.errors?.[0];
      if (first?.summary) return first.summary;
      if (first?.message) return first.message;
    } catch {
      return error.message;
    }
  }

  return "Input tidak valid";
}

export const usersRoute = new Elysia({ prefix: "/api/users" })
  .onError(({ code, error, set }) => {
    if (code === "VALIDATION") {
      set.status = 400;
      return { error: getValidationErrorMessage(error) };
    }

    if (code === "PARSE") {
      set.status = 400;
      return { error: "Format JSON tidak valid" };
    }

    if (error instanceof DuplicateEmailError) {
      set.status = error.status;
      return { error: error.message };
    }
  })
  .post(
    "/",
    async ({ body, set }) => {
      if (body.name.trim().length === 0) {
        set.status = 400;
        return { error: "Name tidak boleh kosong" };
      }

      if (body.password.length === 0) {
        set.status = 400;
        return { error: "Password tidak boleh kosong" };
      }

      try {
        await registerUser(body);
        set.status = 201;
        return { data: "OK" };
      } catch (error) {
        if (error instanceof DuplicateEmailError) {
          set.status = error.status;
          return { error: error.message };
        }
        throw error;
      }
    },
    {
      body: t.Object({
        name: t.String({ minLength: 1, maxLength: 255 }),
        email: t.String({ format: "email", maxLength: 255 }),
        password: t.String({ minLength: 1 }),
      }),
    },
  );
