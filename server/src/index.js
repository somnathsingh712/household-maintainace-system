import "dotenv/config";
import app from "./app.js";
import { connectToDatabase } from "./config/database.js";

const port = Number(process.env.PORT) || 5000;

try {
  await connectToDatabase(process.env.MONGODB_URI);
  app.listen(port, () => {
    console.log(`Server listening on port ${port}.`);
  });
} catch (error) {
  console.error("Server startup failed:", error.message);
  process.exitCode = 1;
}
