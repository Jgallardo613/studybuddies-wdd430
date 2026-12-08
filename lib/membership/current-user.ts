import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";
import { parseId } from "./ids";

function getCookieValue(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const [rawKey, ...rest] = part.trim().split("=");
    if (rawKey === name) {
      return decodeURIComponent(rest.join("="));
    }
  }
  return null;
}

/**
 * Who is making this request?
 *
 * Reads the verified session cookie first, falling back to the "x-user-id"
 * header if provided.
 */
export function getCurrentUserId(request: Request): number | null {
  const token = getCookieValue(request.headers.get("cookie"), SESSION_COOKIE);
  if (token) {
    const session = verifySessionToken(token);
    if (session?.userId) {
      return session.userId;
    }
  }
  return parseId(request.headers.get("x-user-id"));
}
