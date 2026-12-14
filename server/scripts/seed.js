const mongoose = require("mongoose");
const Task = require("../src/models/Task");

const mongoUri = process.env.MONGO_URI || "mongodb://mongo:27017/mern_demo";
const sampleTasks = [
  { title: "Explore the task tracker", completed: false, prTag: "sample" },
  { title: "Add your first task", completed: false, prTag: "sample" },
  { title: "Ship something great", completed: true, prTag: "sample" },
];

async function seed() {
  try {
    await mongoose.connect(mongoUri);
    const count = await Task.countDocuments();
    if (count === 0) {
      await Task.insertMany(sampleTasks);
      console.log("Inserted 3 sample tasks");
    } else {
      console.log(`Seed skipped; tasks collection already contains ${count} task(s)`);
    }
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((error) => {
  console.error("Could not seed tasks:", error);
  process.exitCode = 1;
});
