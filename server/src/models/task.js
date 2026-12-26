import mongoose from "mongoose";

export const TASK_CATEGORIES = Object.freeze([
  "Appliance",
  "Plumbing",
  "Electrical",
  "Cleaning",
  "Other",
]);

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Title is required."],
    trim: true,
  },
  category: {
    type: String,
    required: [true, "Category is required."],
    enum: {
      values: TASK_CATEGORIES,
      message: "Category must be Appliance, Plumbing, Electrical, Cleaning, or Other.",
    },
  },
  intervalDays: {
    type: Number,
    required: [true, "Interval days is required."],
    min: [1, "Interval days must be at least 1."],
    validate: {
      validator: Number.isInteger,
      message: "Interval days must be an integer.",
    },
  },
  nextDueDate: {
    type: Date,
    required: [true, "Next due date is required."],
  },
  notes: {
    type: String,
    trim: true,
  },
});

export default mongoose.model("Task", taskSchema);
