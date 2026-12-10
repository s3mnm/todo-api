const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

// Parse incoming JSON request bodies
app.use(express.json());

// In-memory store for tasks
const tasks = [];
let nextId = 1;

/**
 * GET /tasks
 * Retrieve all tasks.
 */
app.get('/tasks', (req, res) => {
  res.status(200).json(tasks);
});

/**
 * POST /tasks
 * Create a new task with a non-empty title.
 */
app.post('/tasks', (req, res) => {
  const { title, completed } = req.body || {};

  if (typeof title !== 'string' || title.trim().length === 0) {
    return res.status(400).json({
      error: 'A non-empty string "title" is required.',
    });
  }

  if (completed !== undefined && typeof completed !== 'boolean') {
    return res.status(400).json({
      error: '"completed" must be a boolean if provided.',
    });
  }

  const newTask = {
    id: nextId++,
    title: title.trim(),
    completed: completed ?? false,
  };

  tasks.push(newTask);
  return res.status(201).json(newTask);
});

/**
 * DELETE /tasks/:id
 * Delete a task by its numeric ID.
 */
app.delete('/tasks/:id', (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      error: 'Task ID must be a positive integer.',
    });
  }

  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) {
    return res.status(404).json({
      error: `Task with ID ${id} not found.`,
    });
  }

  const [deletedTask] = tasks.splice(index, 1);
  return res.status(200).json({
    message: 'Task deleted successfully.',
    task: deletedTask,
  });
});

// Handle malformed JSON payloads
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON payload.' });
  }
  return next(err);
});

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`To-do server listening on http://localhost:${PORT}`);
  });
}

module.exports = app;
