const { MongoClient } = require("mongodb");

let client;
let db;

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is missing. Add it to your .env file.");

  client = new MongoClient(uri);
  await client.connect();
  db = client.db(process.env.DB_NAME || "secure_connect");

  await db.collection("users").createIndex({ email: 1 }, { unique: true });
  await db.collection("users").createIndex({ username: 1 }, { unique: true });
  await db.collection("notes").createIndex({ ownerId: 1, createdAt: -1 });

  console.log(`Connected to MongoDB database: ${db.databaseName}`);
}

function getDB() {
  if (!db) throw new Error("Database is not connected.");
  return db;
}

module.exports = { connectDB, getDB };
