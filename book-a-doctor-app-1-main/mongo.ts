import "dotenv/config";
import { MongoClient, Db } from "mongodb";

const MONGO_URI = process.env.MONGO_URI!;

if (!MONGO_URI) {
  throw new Error("MONGO_URI is missing in .env file");
}

const DB_NAME = "bookdoctor";

let db: Db;

export async function connectMongo() {
  console.log("Connecting to MongoDB...");

  const client = new MongoClient(MONGO_URI);

  await client.connect();

  db = client.db(DB_NAME);

  console.log("✅ MongoDB Connected");

  return db;
}

export function getDB() {
  if (!db) {
    throw new Error("MongoDB not connected");
  }
  return db;
}