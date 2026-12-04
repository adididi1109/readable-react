
require("dotenv").config();

const express = require("express");
const cors = require("cors");

// DATABASE
const db = require("./database.js");

// AUTHENTICATION
const authRoutes = require("./auth.js");

// MIDDLEWARE
const {
  authenticateToken,
  requireAdmin
} = require("./middleware.js");

// TASKS
const {
  getItems,
  addItem,
  updateItem,
  deleteItem
} = require("./data.js");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());


// ========================================
// PART 1 - AUTHENTICATION
// ========================================

app.use("/api/auth", authRoutes);


// ========================================
// PART 2 - PROTECTED ROUTES
// ========================================

// USER PROFILE

app.get("/api/profile", authenticateToken, (req, res) => {

  const user = db.prepare(`
    SELECT id, name, email, role, created_at
    FROM users
    WHERE id = ?
  `).get(req.user.id);

  if (!user) {
    return res.status(404).json({
      error: "User not found"
    });
  }

  res.status(200).json(user);
});


// ADMIN DASHBOARD

app.get(
  "/api/admin",
  authenticateToken,
  requireAdmin,
  (req, res) => {

    const result = db.prepare(`
      SELECT COUNT(*) AS total FROM users
    `).get();

    res.status(200).json({
      message: "Welcome to admin dashboard",
      totalUsers: result.total
    });
  }
);


// ========================================
// PART 3 - BACKEND INFORMATION
// ========================================

app.get("/api/status", (req, res) => {
  res.status(200).json({
    status: "ok"
  });
});


app.get(["/api/info", "/app/info"], (req, res) => {
  res.json({
    project: "ReadAble",
    lab: 6
  });
});


// ========================================
// PART 4 - TASK VALIDATION
// ========================================

function validateTask(task) {

  if (!task || typeof task.title !== "string") {
    return "Task title is required";
  }

  if (task.title.trim().length < 5) {
    return "Task title must have at least 5 characters";
  }

  for (const field of [
    "description",
    "category",
    "date"
  ]) {

    if (
      task[field] !== undefined &&
      typeof task[field] !== "string"
    ) {
      return `Invalid ${field}`;
    }
  }

  if (
    task.status !== undefined &&
    !["Pending", "Completed"].includes(task.status)
  ) {
    return "Invalid task status";
  }

  return null;
}


// ========================================
// PART 5 - PROTECTED CRUD
// ========================================

// GET USER TASKS

app.get("/api/items", authenticateToken, (req, res) => {

  const tasks = getItems(req.user.id);

  res.status(200).json(tasks);
});


// CREATE TASK

app.post("/api/items", authenticateToken, (req, res) => {

  const error = validateTask(req.body);

  if (error) {
    return res.status(400).json({
      error
    });
  }

  const newItem = addItem(
    req.user.id,
    req.body
  );

  res.status(201).json(newItem);
});


// UPDATE TASK

app.put("/api/items/:id", authenticateToken, (req, res) => {

  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      error: "Invalid task ID"
    });
  }

  const error = validateTask(req.body);

  if (error) {
    return res.status(400).json({
      error
    });
  }

  const updatedItem = updateItem(
    req.user.id,
    id,
    req.body
  );

  if (!updatedItem) {
    return res.status(404).json({
      error: "Task not found"
    });
  }

  res.status(200).json(updatedItem);
});


// DELETE TASK

app.delete("/api/items/:id", authenticateToken, (req, res) => {

  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      error: "Invalid task ID"
    });
  }

  const deleted = deleteItem(
    req.user.id,
    id
  );

  if (!deleted) {
    return res.status(404).json({
      error: "Task not found"
    });
  }

  res.status(200).json({
    message: "Task deleted successfully"
  });
});


// COUNT USER TASKS

app.get("/api/count", authenticateToken, (req, res) => {

  const tasks = getItems(req.user.id);

  res.status(200).json({
    total: tasks.length
  });
});


// ========================================
// PART 6 - EXTERNAL API
// DAILY MOTIVATION
// ========================================

app.get("/api/quote", async (req, res) => {

  try {

    const response = await fetch(
      "https://dummyjson.com/quotes/random"
    );

    if (!response.ok) {
      throw new Error("External API failed");
    }

    const data = await response.json();

    res.status(200).json({
      quote: data.quote,
      author: data.author
    });

  } catch (error) {

    console.error("Quote API error:", error);

    res.status(502).json({
      error: "Could not get a quote"
    });
  }
});


// ========================================
// PART 7 - AI TEXT SUMMARIZATION
// ========================================

let generatorPromise;

function getGenerator() {

  if (!generatorPromise) {

    console.log("Loading AI model...");

    generatorPromise = import("@huggingface/transformers")

      .then(({ pipeline }) =>
        pipeline(
          "summarization",
          "Xenova/distilbart-cnn-6-6",
          {
            dtype: "q8",
            device: "cpu"
          }
        )
      )

      .then((generator) => {

        console.log("AI MODEL LOADED SUCCESSFULLY");

        return generator;
      })

      .catch((error) => {

        generatorPromise = null;

        throw error;
      });
  }

  return generatorPromise;
}


// AI ENDPOINT

app.post("/api/simplify", async (req, res) => {

  const { text } = req.body || {};

  if (typeof text !== "string" || !text.trim()) {

    return res.status(400).json({
      error: "Text is required"
    });
  }

  if (text.length > 1500) {

    return res.status(400).json({
      error: "Text must not exceed 1500 characters"
    });
  }

  try {

    const generator = await getGenerator();

    console.log("Generating AI summary...");

    const result = await generator(text.trim(), {

      max_new_tokens: 50,
      min_length: 5,
      num_beams: 4,
      no_repeat_ngram_size: 3,
      repetition_penalty: 1.2,
      length_penalty: 0.8,
      do_sample: false

    });

    const simplifiedText = result[0]?.summary_text;

    if (!simplifiedText?.trim()) {

      throw new Error("Empty AI response");
    }

    const cleanText = simplifiedText
      .trim()
      .replace(/\s+/g, " ");

    if (cleanText.length >= text.trim().length) {

      return res.status(422).json({
        error: "AI could not shorten the text. Try a longer paragraph."
      });
    }

    res.status(200).json({
      simplifiedText: cleanText
    });

  } catch (error) {

    console.error("AI error:", error);

    res.status(502).json({
      error: "Could not process text"
    });
  }
});


// ========================================
// PART 8 - ERROR HANDLING
// ========================================


// SERVE FRONTEND
const path = require("path");

app.use(express.static(
  path.join(__dirname, "../dist")
));

app.use((req, res) => {

  res.status(404).json({
    error: "Route not found"
  });
});


app.use((error, req, res, next) => {

  console.error("Server error:", error);

  if (res.headersSent) {
    return next(error);
  }

  const status = error.status === 400 ? 400 : 500;

  res.status(status).json({
    error: status === 400
      ? "Invalid request"
      : "Internal server error"
  });
});


// ========================================
// PART 9 - START SERVER
// ========================================

if (!process.env.JWT_SECRET) {

  console.error(
    "ERROR: JWT_SECRET is missing in .env"
  );

  process.exit(1);
}


app.listen(PORT, () => {

  console.log("================================");
  console.log("READABLE BACKEND STARTED");
  console.log("AUTH ROUTES CONNECTED");
  console.log("PROTECTED ROUTES CONNECTED");
  console.log("SQL TASKS CONNECTED");
  console.log("AI SUMMARIZATION READY");
  console.log(
    `Server is running on http://localhost:${PORT}`
  );
  console.log("================================");

});
