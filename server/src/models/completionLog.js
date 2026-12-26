import mongoose from "mongoose";

const completionLogSchema = new mongoose.Schema({
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Task",
    required: [true, "Task ID is required."],
  },
  dueDate: {
    type: Date,
    required: [true, "Due date is required."],
  },
  completedAt: {
    type: Date,
    default: Date.now,
  },
  cost: {
    type: Number,
    default: 0,
    min: [0, "Cost cannot be negative."],
  },
});

completionLogSchema.index({ taskId: 1, dueDate: 1 }, { unique: true });

export default mongoose.model("CompletionLog", completionLogSchema);
