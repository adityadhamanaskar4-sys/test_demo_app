const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    prTag: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { timestamps: true, collection: "tasks" },
);

module.exports = mongoose.model("Task", taskSchema);
