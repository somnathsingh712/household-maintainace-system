import mongoose from "mongoose";

export async function connectToDatabase(uri) {
  if (!uri) {
    throw new Error("MONGODB_URI is not set. Configure it in server/.env.");
  }

  try {
    await mongoose.connect(uri, {
      dbName: process.env.MONGODB_DB_NAME || "household-maintenance",
    });
  } catch (error) {
    if (error?.code === "ECONNREFUSED" || error?.code === "ENOTFOUND") {
      throw new Error(
        "MongoDB SRV DNS lookup failed. Verify MONGODB_URI and network/DNS access in server/.env.",
        { cause: error },
      );
    }
    throw error;
  }

  console.log("Connected to MongoDB.");
}
