/**
 * Map thrown errors to safe API responses (no secrets / stack traces to clients).
 */
export function toApiError(error, fallbackMessage = "Internal server error") {
  const message = error?.message || String(error || "");
  const name = error?.name || "";

  const isConfig =
    message.includes("Missing MONGODB_URI") ||
    message.includes("Please add your MongoDB URI");

  const isDb =
    isConfig ||
    name === "MongoConnectionError" ||
    name === "MongoServerSelectionError" ||
    name === "MongoNetworkError" ||
    name === "MongoError" ||
    message.includes("MongoDB connection failed") ||
    message.includes("querySrv") ||
    message.includes("ECONNREFUSED") ||
    message.includes("ENOTFOUND") ||
    message.includes("getaddrinfo");

  if (isConfig) {
    return {
      status: 503,
      body: {
        error: "Database is not configured",
        code: "DB_NOT_CONFIGURED",
      },
    };
  }

  if (isDb) {
    return {
      status: 503,
      body: {
        error:
          "Database unavailable. The MongoDB cluster could not be reached. Verify MONGODB_URI and Atlas Network Access.",
        code: "DB_UNAVAILABLE",
      },
    };
  }

  return {
    status: 500,
    body: { error: fallbackMessage, code: "INTERNAL_ERROR" },
  };
}
