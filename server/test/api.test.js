import mongoose from "mongoose";
import { afterAll, afterEach, beforeAll, describe, expect, test } from "@jest/globals";
import request from "supertest";
import { MongoMemoryReplSet } from "mongodb-memory-server";
import app from "../src/app.js";
import CompletionLog from "../src/models/completionLog.js";
import Task from "../src/models/task.js";

let replicaSet;

async function createTask(overrides = {}) {
  const result = await request(app)
    .post("/api/tasks")
    .send({
      title: "Clean air filter",
      category: "Appliance",
      intervalDays: 3,
      nextDueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      ...overrides,
    });
  expect(result.status).toBe(201);
  return result.body;
}

beforeAll(async () => {
  replicaSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await mongoose.connect(replicaSet.getUri(), { dbName: "household-maintenance-test" });
  await Promise.all([Task.init(), CompletionLog.init()]);
}, 120000);

afterEach(async () => {
  await Promise.all([Task.deleteMany({}), CompletionLog.deleteMany({})]);
});

afterAll(async () => {
  await mongoose.disconnect();
  await replicaSet?.stop();
});

describe("task API", () => {
  test("creates tasks, validates updates, and distinguishes invalid IDs from missing tasks", async () => {
    const task = await createTask();

    const invalidUpdate = await request(app)
      .patch(`/api/tasks/${task._id}`)
      .send({ intervalDays: 1.5 });
    expect(invalidUpdate.status).toBe(400);
    expect(invalidUpdate.body.error.fields.intervalDays).toMatch(/integer/i);

    const unchanged = await request(app).get(`/api/tasks/${task._id}`);
    expect(unchanged.status).toBe(200);
    expect(unchanged.body.intervalDays).toBe(3);

    const updated = await request(app)
      .patch(`/api/tasks/${task._id}`)
      .send({ notes: "Replace every three months" });
    expect(updated.status).toBe(200);
    expect(updated.body.notes).toBe("Replace every three months");

    const invalidId = await request(app).get("/api/tasks/not-an-id");
    expect(invalidId.status).toBe(400);
    expect(invalidId.body.error.fields.id).toBeDefined();

    const missingTask = await request(app)
      .get(`/api/tasks/${new mongoose.Types.ObjectId()}`);
    expect(missingTask.status).toBe(404);
    expect(missingTask.body.error.fields).toEqual({});
  });

  test("completes on the matching due date, records history, and updates stats", async () => {
    const dueDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    const task = await createTask({ nextDueDate: dueDate.toISOString() });
    const startOfToday = new Date();
    startOfToday.setUTCHours(0, 0, 0, 0);
    const overdueDate = new Date(startOfToday.getTime() - 86400000);
    await createTask({
      title: "Check smoke alarm",
      nextDueDate: overdueDate.toISOString(),
    });

    const conflict = await request(app)
      .post(`/api/tasks/${task._id}/complete`)
      .send({ dueDate: new Date(dueDate.getTime() + 86400000).toISOString(), cost: 8.5 });
    expect(conflict.status).toBe(409);
    expect(await CompletionLog.countDocuments({ taskId: task._id })).toBe(0);

    const completion = await request(app)
      .post(`/api/tasks/${task._id}/complete`)
      .send({ dueDate: dueDate.toISOString(), cost: 8.5 });
    expect(completion.status).toBe(200);
    expect(completion.body.completionLog.cost).toBe(8.5);
    expect(new Date(completion.body.task.nextDueDate).getTime()).toBe(
      new Date(completion.body.completionLog.completedAt).getTime() + 3 * 86400000,
    );

    const history = await request(app).get(`/api/tasks/${task._id}/history`);
    expect(history.status).toBe(200);
    expect(history.body).toHaveLength(1);

    const stats = await request(app).get("/api/stats");
    expect(stats.status).toBe(200);
    expect(stats.body).toMatchObject({ total: 2, overdue: 1, upcoming: 1, totalSpent: 8.5 });
  });

  test("deletes completion logs with their task in a transaction", async () => {
    const task = await createTask();
    await CompletionLog.create({
      taskId: task._id,
      dueDate: task.nextDueDate,
      cost: 4,
    });

    const result = await request(app).delete(`/api/tasks/${task._id}`);
    expect(result.status).toBe(200);
    expect(await Task.findById(task._id)).toBeNull();
    expect(await CompletionLog.countDocuments({ taskId: task._id })).toBe(0);
  });
});
