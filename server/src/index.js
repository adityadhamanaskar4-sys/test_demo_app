const express = require("express");
const mongoose = require("mongoose");
const Task = require("./models/Task");

const app = express();
const port = process.env.PORT || 5000;
const mongoUri = process.env.MONGO_URI || "mongodb://mongo:27017/mern_demo";

app.use(express.json());

app.get("/healthz", (req, res) => {
  if (mongoose.connection.readyState === 1) {
    return res.status(200).json({ ok: true, db: "connected" });
  }

  return res.status(503).json({ ok: false, db: "disconnected" });
});

app.get("/api/tasks", async (req, res, next) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    next(error);
  }
});

app.post("/api/tasks", async (req, res, next) => {
  try {
    const task = await Task.create({
      title: req.body.title,
      prTag: req.body.prTag,
    });
    res.status(201).json(task);
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ error: error.message });
    }
    next(error);
  }
});

app.patch("/api/tasks/:id", async (req, res, next) => {
  const updates = {};
  for (const field of ["title", "completed", "prTag"]) {
    if (Object.hasOwn(req.body, field)) {
      updates[field] = req.body[field];
    }
  }

  try {
    const task = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }
    res.json(task);
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ error: error.message });
    }
    next(error);
  }
});

app.delete("/api/tasks/:id", async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }
    res.json(task);
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ error: error.message });
    }
    next(error);
  }
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: "Internal server error" });
});

async function start() {
  try {
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB");
  } catch (error) {
    console.error("Could not connect to MongoDB:", error.message);
  }

  app.listen(port, () => {
    console.log(`API listening on port ${port}`);
  });
}

start();
