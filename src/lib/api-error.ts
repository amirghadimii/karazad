import { NextResponse } from "next/server";

/**
 * Shared fail-closed API error responder.
 * Maps malformed JSON SyntaxError to 400 and all other unexpected errors
 * to a sanitized 500 JSON payload without leaking stack traces or DB details.
 */
export function apiErrorResponse(
  label: string,
  err: unknown,
  message = "خطای سرور در پردازش درخواست."
) {
  if (err instanceof SyntaxError) {
    return NextResponse.json(
      { error: "بدنه درخواست نامعتبر است." },
      { status: 400 }
    );
  }
  console.error(`${label} error:`, err);
  return NextResponse.json({ error: message }, { status: 500 });
}
