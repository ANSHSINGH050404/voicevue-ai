/**
 * Local diagnostic: verifies MONGODB_URI can connect.
 * Usage: node scripts/test-mongo.js
 */
const fs = require("fs");
const path = require("path");
const { MongoClient } = require("mongodb");

function loadEnv(file) {
  const full = path.resolve(file);
  if (!fs.existsSync(full)) return {};
  const map = {};
  fs.readFileSync(full, "utf8")
    .split(/\r?\n/)
    .forEach((line) => {
      const m = line.match(/^([^#=]+)=(.*)$/);
      if (m) {
        map[m[1].trim()] = m[2].trim().replace(/^["']|["']$/g, "");
      }
    });
  return map;
}

const env = { ...loadEnv(".env"), ...loadEnv(".env.local") };
const uri = env.MONGODB_URI || process.env.MONGODB_URI;

if (!uri) {
  console.error("FAIL: MONGODB_URI is not set in .env");
  process.exit(1);
}

const host = uri.includes("@")
  ? uri.split("@")[1].split("/")[0]
  : "(could not parse host)";

console.log("Scheme:", uri.split("://")[0]);
console.log("Host:", host);

const client = new MongoClient(uri, {
  serverSelectionTimeoutMS: 12000,
  connectTimeoutMS: 12000,
});

client
  .connect()
  .then(async () => {
    const dbName = env.MONGODB_DB || "voicevue";
    const db = client.db(dbName);
    await db.command({ ping: 1 });
    const users = await db.collection("users").countDocuments();
    console.log(`OK: connected to db "${dbName}", users collection count = ${users}`);
    await client.close();
    process.exit(0);
  })
  .catch((e) => {
    console.error("FAIL:", e.name, e.message);
    console.error(
      "\nFix checklist:\n" +
        "1. Atlas cluster still exists (hostname resolves in DNS)\n" +
        "2. Database user password is correct (URL-encode special chars)\n" +
        "3. Network Access allows 0.0.0.0/0 for Vercel\n" +
        "4. Same MONGODB_URI is set in Vercel Production env + redeploy\n",
    );
    process.exit(1);
  });
