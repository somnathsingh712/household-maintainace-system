import mongoose from "mongoose";
import CompletionLog from "../models/completionLog.js";
import Task from "../models/task.js";
import { HttpError } from "../errors/HttpError.js";

export async function listTasks(_request, response) {
  const tasks = await Task.find().sort({ nextDueDate: 1, title: 1 });
  response.json(tasks);
}

export async function createTask(request, response) {
  const task = await Task.create(request.body);
  response.status(201).json(task);
}

export async function getTask(request, response) {
  const task = await Task.findById(request.params.id);
  if (!task) {
    throw new HttpError(404, "Task not found.");
  }

  response.json(task);
}

export async function updateTask(request, response) {
  const task = await Task.findById(request.params.id);
  if (!task) {
    throw new HttpError(404, "Task not found.");
  }

  task.set(request.body);
  await task.save();
  response.json(task);
}

export async function deleteTask(request, response) {
  const session = await mongoose.startSession();
  try {
    const task = await session.withTransaction(async () => {
      const existingTask = await Task.findById(request.params.id).session(session);
      if (!existingTask) {
        throw new HttpError(404, "Task not found.");
      }

      await CompletionLog.deleteMany({ taskId: existingTask._id }).session(session);
      await existingTask.deleteOne({ session });
      return existingTask;
    });

    response.json(task);
  } finally {
    await session.endSession();
  }
}

export async function completeTask(request, response) {
  if (
    request.body.cost !== undefined &&
    (typeof request.body.cost !== "number" ||
      !Number.isFinite(request.body.cost) ||
      request.body.cost < 0)
  ) {
    throw new HttpError(400, "Validation failed.", {
      cost: "Cost must be a number greater than or equal to 0.",
    });
  }

  const log = new CompletionLog({
    taskId: request.params.id,
    dueDate: request.body.dueDate,
    cost: request.body.cost,
  });
  await log.validate();

  const session = await mongoose.startSession();
  try {
    const result = await session.withTransaction(async () => {
      const task = await Task.findById(request.params.id).session(session);
      if (!task) {
        throw new HttpError(404, "Task not found.");
      }

      if (task.nextDueDate.getTime() !== log.dueDate.getTime()) {
        throw new HttpError(409, "Due date does not match the task's next due date.", {
          dueDate: "Must match the task's next due date.",
        });
      }

      log.taskId = task._id;
      await log.save({ session });

      task.nextDueDate = new Date(
        log.completedAt.getTime() + task.intervalDays * 24 * 60 * 60 * 1000,
      );
      await task.save({ session });
      return { task, completionLog: log };
    });

    response.json(result);
  } finally {
    await session.endSession();
  }
}

export async function getTaskHistory(request, response) {
  const task = await Task.exists({ _id: request.params.id });
  if (!task) {
    throw new HttpError(404, "Task not found.");
  }

  const history = await CompletionLog.find({ taskId: request.params.id })
    .sort({ completedAt: -1, dueDate: -1 });
  response.json(history);
}
