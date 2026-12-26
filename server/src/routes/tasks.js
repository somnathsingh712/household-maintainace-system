import { Router } from "express";
import {
  completeTask,
  createTask,
  deleteTask,
  getTask,
  getTaskHistory,
  listTasks,
  updateTask,
} from "../controllers/tasks.js";
import { validateBody } from "../middleware/validateBody.js";
import { validateObjectId } from "../middleware/validateObjectId.js";

const router = Router();
const taskFields = ["title", "category", "intervalDays", "nextDueDate", "notes"];

router
  .route("/")
  .get(listTasks)
  .post(validateBody(taskFields), createTask);

router.post(
  "/:id/complete",
  validateObjectId,
  validateBody(["dueDate", "cost"]),
  completeTask,
);
router.get("/:id/history", validateObjectId, getTaskHistory);
router
  .route("/:id")
  .all(validateObjectId)
  .get(getTask)
  .patch(validateBody(taskFields), updateTask)
  .delete(deleteTask);

export default router;
