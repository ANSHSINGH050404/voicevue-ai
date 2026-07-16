import { MongoClient } from "mongodb";

const options = {
  // Fail fast on serverless cold starts instead of hanging ~30s
  serverSelectionTimeoutMS: 8000,
  connectTimeoutMS: 8000,
  maxPoolSize: 10,
};

function getUri() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "Missing MONGODB_URI. Set it in .env (local) and Vercel Project Settings → Environment Variables (production).",
    );
  }
  return uri;
}

/**
 * Lazy, cached MongoClient connection suitable for Next.js (dev + Vercel).
 */
export async function getMongoClient() {
  if (!global._mongoClientPromise) {
    try {
      const uri = getUri();
      const client = new MongoClient(uri, options);
      global._mongoClientPromise = client.connect();
    } catch (error) {
      // Don't cache config errors so a fixed env can recover without restart
      global._mongoClientPromise = undefined;
      throw error;
    }
  }

  try {
    return await global._mongoClientPromise;
  } catch (error) {
    // Drop failed promise so the next request can retry
    global._mongoClientPromise = undefined;

    const message = error?.message || String(error);
    const err = new Error(
      `MongoDB connection failed: ${message}. Check that MONGODB_URI is correct, the Atlas cluster exists, and Network Access allows 0.0.0.0/0 (or Vercel IPs).`,
    );
    err.name = "MongoConnectionError";
    err.cause = error;
    throw err;
  }
}

/**
 * App database (name can be overridden with MONGODB_DB).
 */
export async function getDb() {
  const client = await getMongoClient();
  const dbName = process.env.MONGODB_DB || "voicevue";
  return client.db(dbName);
}

/**
 * Backward-compatible default export (Promise that resolves to MongoClient).
 * Prefer importing { getDb } in new code.
 */
const clientPromise = {
  then(onFulfilled, onRejected) {
    return getMongoClient().then(onFulfilled, onRejected);
  },
  catch(onRejected) {
    return getMongoClient().catch(onRejected);
  },
};

export default clientPromise;
