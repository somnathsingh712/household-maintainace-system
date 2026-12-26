import dns from "node:dns";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import app from "./app.js";
import { connectToDatabase } from "./config/database.js";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

dotenv.config({
  path: fileURLToPath(new URL("../.env", import.meta.url)),
});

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