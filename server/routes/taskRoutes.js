import { Router } from 'express';
import mongoose from 'mongoose';
import Task from '../models/Task.js';

const STATUSES = ['todo', 'in-progress', 'done'];
const PRIORITIES = ['low', 'medium', 'high'];

const router = Router();

const parseTask = (body = {}, partial = false) => {
  const errors = [];
  const data = {};

  if (!partial || body.title !== undefined) {
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (!title) errors.push('title is required');
    else if (title.length > 120) errors.push('title must be 120 characters or fewer');
    else data.title = title;
  }

  if (body.status !== undefined) {
    if (!STATUSES.includes(body.status)) errors.push('status must be todo, in-progress or done');
    else data.status = body.status;
  }

  if (body.priority !== undefined) {
    if (!PRIORITIES.includes(body.priority)) errors.push('priority must be low, medium or high');
    else data.priority = body.priority;
  }

  if (body.dueDate !== undefined) {
    if (body.dueDate === null || body.dueDate === '') {
      data.dueDate = null;
    } else {
      const due = new Date(body.dueDate);
      if (Number.isNaN(due.getTime())) errors.push('dueDate is invalid');
      else data.dueDate = due;
    }
  }

  return { data, errors };
};

const fail = (res, error, action) => {
  console.error(error);
  res.status(500).json({ message: `Failed to ${action}` });
};

router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    fail(res, error, 'load tasks');
  }
});

router.post('/', async (req, res) => {
  const { data, errors } = parseTask(req.body);
  if (errors.length) return res.status(400).json({ message: errors.join('; ') });

  try {
    const task = await Task.create(data);
    res.status(201).json(task);
  } catch (error) {
    fail(res, error, 'create task');
  }
});

router.put('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid task id' });
  }

  const { data, errors } = parseTask(req.body, true);
  if (errors.length) return res.status(400).json({ message: errors.join('; ') });
  if (!Object.keys(data).length) return res.status(400).json({ message: 'No valid fields to update' });

  try {
    const task = await Task.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (error) {
    fail(res, error, 'update task');
  }
});

router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid task id' });
  }

  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ id: task._id });
  } catch (error) {
    fail(res, error, 'delete task');
  }
});

export default router;
