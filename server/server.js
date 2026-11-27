require("dotenv").config({
  path: require("path").join(__dirname, ".env")
});
const express = require("express");
const cors = require("cors");

const {
  getItems,
  addItem,
  updateItem,
  deleteItem
} = require("./data.js");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Backend status
app.get("/api/status", (req, res) => {
  res.json({ status: "ok" });
});

// Get all tasks
app.get("/api/items", (req, res) => {
  res.json(getItems());
});

// Add a new task
app.post("/api/items", (req, res) => {
  const { title } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({
      error: "Task title is required"
    });
  }

  const newItem = addItem(req.body);

  res.status(201).json(newItem);
});


app.put("/api/items/:id", (req, res) => {
  const { title } = req.body;

  // Validate the task title
  if (typeof title !== "string" || !title.trim()) {
    return res.status(400).json({
      error: "Task title is required"
    });
  }

  const updatedItem = updateItem(
    req.params.id,
    req.body
  );

  // Check whether the task exists
  if (!updatedItem) {
    return res.status(404).json({
      error: "Task not found"
    });
  }

  res.status(200).json(updatedItem);
});


// Delete a task
app.delete("/api/items/:id", (req, res) => {
  const deleted = deleteItem(req.params.id);

  if (!deleted) {
    return res.status(404).json({
      error: "Task not found"
    });
  }

  res.json({ message: "Task deleted successfully" });
});

// EXTERNAL API 
app.get("/api/quote", async (req, res) => {
  try {
    const response = await fetch(
      "https://dummyjson.com/quotes/random"
    );

    if (!response.ok) {
      throw new Error("External API failed");
    }

    const data = await response.json();

    // Return only useful information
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


 // AI API - Local Text Simplification

let generatorPromise;

function getGenerator() {
  if (!generatorPromise) {
    generatorPromise = import("@huggingface/transformers")
      .then(({ pipeline }) =>
        pipeline(
          "text2text-generation",
          "Xenova/flan-t5-small",
          { dtype: "q8" }
        )
      )
      .catch((error) => {
        generatorPromise = null;
        throw error;
      });
  }

  return generatorPromise;
}

app.post("/api/simplify", async (req, res) => {
  const { text } = req.body || {};

  if (typeof text !== "string" || !text.trim()) {
    return res.status(400).json({
      error: "Text is required"
    });
  }

  if (text.length > 1500) {
    return res.status(400).json({
      error: "Text is too long"
    });
  }

  try {
    console.log("Loading AI model...");

    const generator = await getGenerator();

    const result = await generator(
      "Rewrite this text using simple English and short sentences: "
      + text,
      {
        max_new_tokens: 200,
        do_sample: false
      }
    );

    const simplifiedText = result[0]?.generated_text;

    if (!simplifiedText?.trim()) {
      throw new Error("Empty AI response");
    }

    res.json({ simplifiedText });

  } catch (error) {
    console.error("AI error:", error.message);

    res.status(502).json({
      error: "Could not simplify text"
    });
  }
});



// Start server
console.log("ZAPUSHCHEN PRAVILNYI FAYL SERVERA!");
app.listen(PORT, () => {
  console.log(
    `Server is running on http://localhost:${PORT}`
  );
});