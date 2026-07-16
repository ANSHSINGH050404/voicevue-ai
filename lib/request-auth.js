import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";

/**
 * Read JWT from cookie or Authorization header. Returns payload or null.
 */
export async function getAuthUser(request) {
  try {
    const cookieStore = await cookies();
    let token = cookieStore.get("token")?.value;

    if (!token && request?.headers) {
      const authHeader = request.headers.get("authorization");
      if (authHeader?.startsWith("Bearer ")) {
        token = authHeader.substring(7);
      }
    }

    if (!token) return null;
    return verifyToken(token);
  } catch {
    return null;
  }
}
