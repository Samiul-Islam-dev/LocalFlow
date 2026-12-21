import { Router } from 'express';
import mongoose from 'mongoose';
import Expense from '../models/Expense.js';

const TYPES = ['income', 'expense'];

const router = Router();

const parseExpense = (body = {}) => {
  const errors = [];
  const data = {};

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  if (!title) errors.push('title is required');
  else if (title.length > 120) errors.push('title must be 120 characters or fewer');
  else data.title = title;

  const empty = body.amount === undefined || body.amount === null || body.amount === '';
  const amount = Number(body.amount);
  if (empty || !Number.isFinite(amount) || amount <= 0 || amount > 1e9) {
    errors.push('amount must be a number greater than 0');
  } else {
    data.amount = Math.round(amount * 100) / 100;
  }

  if (!TYPES.includes(body.type)) errors.push('type must be income or expense');
  else data.type = body.type;

  const category = typeof body.category === 'string' ? body.category.trim() : '';
  if (category.length > 40) errors.push('category must be 40 characters or fewer');
  else data.category = category || 'General';

  if (body.date !== undefined && body.date !== null && body.date !== '') {
    const date = new Date(body.date);
    if (Number.isNaN(date.getTime())) errors.push('date is invalid');
    else data.date = date;
  }

  return { data, errors };
};

const fail = (res, error, action) => {
  console.error(error);
  res.status(500).json({ message: `Failed to ${action}` });
};

router.get('/', async (req, res) => {
  try {
    const expenses = await Expense.find().sort({ date: -1, _id: -1 });
    res.json(expenses);
  } catch (error) {
    fail(res, error, 'load expenses');
  }
});

router.post('/', async (req, res) => {
  const { data, errors } = parseExpense(req.body);
  if (errors.length) return res.status(400).json({ message: errors.join('; ') });

  try {
    const expense = await Expense.create(data);
    res.status(201).json(expense);
  } catch (error) {
    fail(res, error, 'create entry');
  }
});

router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid entry id' });
  }

  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);
    if (!expense) return res.status(404).json({ message: 'Entry not found' });
    res.json({ id: expense._id });
  } catch (error) {
    fail(res, error, 'delete entry');
  }
});

export default router;
