import { NextResponse } from "next/server";
import { z } from "zod";

export function badRequest(
  message: string,
  details?: ReadonlyArray<{ path: string; message: string }>,
): NextResponse {
  return NextResponse.json(
    details && details.length > 0 ? { error: message, details } : { error: message },
    { status: 400 },
  );
}

export function notFound(message: string): NextResponse {
  return NextResponse.json({ error: message }, { status: 404 });
}

type ParseResult<T> =
  | { ok: true; data: T }
  | { ok: false; response: NextResponse };

export async function parseBody<S extends z.ZodType>(
  request: Request,
  schema: S,
): Promise<ParseResult<z.infer<S>>> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return { ok: false, response: badRequest("Тело запроса должно быть валидным JSON") };
  }

  const result = schema.safeParse(raw);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      path: issue.path.join(".") || "(root)",
      message: issue.message,
    }));
    return { ok: false, response: badRequest("Некорректное тело запроса", details) };
  }

  return { ok: true, data: result.data };
}
