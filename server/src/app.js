import express from "express";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFoundHandler } from "./middleware/notFoundHandler.js";
import statsRouter from "./routes/stats.js";
import tasksRouter from "./routes/tasks.js";

const app = express();

app.use(express.json());

app.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.use("/api/tasks", tasksRouter);
app.use("/api/stats", statsRouter);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
