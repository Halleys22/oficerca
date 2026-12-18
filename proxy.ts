import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";

function pilotAccess(request: NextRequest) {
  if (process.env.OFICERCA_HOSTED_PILOT !== "true") return;
  const password = process.env.OFICERCA_PILOT_PASSWORD;
  const expected = Buffer.from(`Basic ${Buffer.from(`oficerca:${password}`).toString("base64")}`);
  const provided = Buffer.from(request.headers.get("authorization") || "");
  if (password && provided.length === expected.length && timingSafeEqual(provided, expected))
    return;
  return new NextResponse("Piloto privado de OFICERCA.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="OFICERCA", charset="UTF-8"',
      "Cache-Control": "private, no-store",
    },
  });
}

/** Next.js reads the request CSP and applies this nonce to its bootstrap scripts. */
export function proxy(request: NextRequest) {
  const challenge = pilotAccess(request);
  if (challenge) return challenge;
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64"),
    dev = process.env.NODE_ENV === "development";
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    `connect-src 'self'${dev ? " ws://localhost:* ws://127.0.0.1:*" : ""}`,
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
  const headers = new Headers(request.headers);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", csp);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
