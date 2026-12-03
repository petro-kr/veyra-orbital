import { type ApiError } from '@veyra/shared';
import postgres from 'postgres';
import { type z } from 'zod';

type ErrorBody = ApiError['error'];

/** An expected failure with a status code and a client-facing body. */
export class AppError extends Error {
  readonly statusCode: number;
  readonly code: ErrorBody['code'];
  readonly fields: Record<string, string> | undefined;

  constructor(
    statusCode: number,
    code: ErrorBody['code'],
    message: string,
    fields?: Record<string, string>,
  ) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.fields = fields;
  }

  toBody(): ApiError {
    return {
      error: {
        code: this.code,
        message: this.message,
        ...(this.fields ? { fields: this.fields } : {}),
      },
    };
  }
}

/**
 * Validate a request body with a shared Zod schema. On failure, throw a 400
 * whose `fields` map each field path (`contact.email`) to its first message.
 */
export function parseBody<T extends z.ZodType>(schema: T, body: unknown): z.output<T> {
  const result = schema.safeParse(body);
  if (result.success) return result.data;

  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const path = issue.path.map(String).join('.') || '_root';
    fields[path] ??= issue.message;
  }
  throw new AppError(400, 'validation_failed', 'Some fields need attention.', fields);
}

/** Find the PostgreSQL error under Drizzle's DrizzleQueryError wrapper, if any. */
export function findPostgresError(error: unknown): postgres.PostgresError | undefined {
  let current: unknown = error;
  for (let depth = 0; depth < 5 && current instanceof Error; depth += 1) {
    if (current instanceof postgres.PostgresError) return current;
    current = current.cause;
  }
  return undefined;
}

export const UNIQUE_VIOLATION = '23505';
