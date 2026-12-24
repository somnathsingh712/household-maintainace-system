import mongoose from "mongoose";

export async function connectToDatabase(uri) {
  if (!uri) {
    throw new Error("MONGODB_URI is not set. Configure it in server/.env.");
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB.");
}
