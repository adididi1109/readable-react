
const db = require("./database.js");


// GET USER TASKS

function getItems(userId) {
  return db.prepare(`
    SELECT id, title, description, category, status, date
    FROM tasks
    WHERE user_id = ?
    ORDER BY id ASC
  `).all(userId);
}


// CREATE TASK

function addItem(userId, taskData) {
  const result = db.prepare(`
    INSERT INTO tasks (
      user_id,
      title,
      description,
      category,
      status,
      date
    )
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    userId,
    taskData.title.trim(),
    taskData.description || "",
    taskData.category || "",
    taskData.status || "Pending",
    taskData.date || ""
  );

  return db.prepare(`
    SELECT id, title, description, category, status, date
    FROM tasks
    WHERE id = ? AND user_id = ?
  `).get(
    Number(result.lastInsertRowid),
    userId
  );
}


// UPDATE TASK

function updateItem(userId, id, taskData) {
  const result = db.prepare(`
    UPDATE tasks
    SET title = ?,
        description = ?,
        category = ?,
        status = ?,
        date = ?
    WHERE id = ? AND user_id = ?
  `).run(
    taskData.title.trim(),
    taskData.description || "",
    taskData.category || "",
    taskData.status || "Pending",
    taskData.date || "",
    Number(id),
    userId
  );

  if (result.changes === 0) {
    return null;
  }

  return db.prepare(`
    SELECT id, title, description, category, status, date
    FROM tasks
    WHERE id = ? AND user_id = ?
  `).get(Number(id), userId);
}


// DELETE TASK

function deleteItem(userId, id) {
  const result = db.prepare(`
    DELETE FROM tasks
    WHERE id = ? AND user_id = ?
  `).run(Number(id), userId);

  return result.changes > 0;
}


module.exports = {
  getItems,
  addItem,
  updateItem,
  deleteItem
};
