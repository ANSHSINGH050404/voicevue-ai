import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

/**
 * Lightweight health check for production debugging.
 * Does not expose connection strings or secrets.
 */
export async function GET() {
  const hasMongoUri = Boolean(process.env.MONGODB_URI);
  const hasJwtSecret = Boolean(process.env.JWT_SECRET);

  let dbStatus = "skipped";
  let dbError = null;

  if (hasMongoUri) {
    try {
      const db = await getDb();
      await db.command({ ping: 1 });
      dbStatus = "ok";
    } catch (error) {
      dbStatus = "error";
      dbError = error?.name || "connection_failed";
    }
  } else {
    dbStatus = "missing_uri";
  }

  const healthy = hasMongoUri && hasJwtSecret && dbStatus === "ok";

  return NextResponse.json(
    {
      ok: healthy,
      env: {
        MONGODB_URI: hasMongoUri ? "set" : "missing",
        JWT_SECRET: hasJwtSecret ? "set" : "missing",
        MONGODB_DB: process.env.MONGODB_DB || "voicevue",
      },
      database: {
        status: dbStatus,
        error: dbError,
      },
    },
    { status: healthy ? 200 : 503 },
  );
}
