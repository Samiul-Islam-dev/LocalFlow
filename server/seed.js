import 'dotenv/config';
import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Task from './models/Task.js';
import Expense from './models/Expense.js';

const day = (offset) => {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + offset);
  return date;
};

const tasks = [
  { title: 'Send invoice to Rahim', status: 'todo', priority: 'high', dueDate: day(-1), createdAt: day(-6) },
  { title: 'Prepare client proposal draft', status: 'todo', priority: 'high', dueDate: day(3), createdAt: day(-5) },
  { title: 'Renew domain and hosting', status: 'todo', priority: 'medium', dueDate: day(5), createdAt: day(-4) },
  { title: 'Book dentist appointment', status: 'todo', priority: 'low', dueDate: day(7), createdAt: day(-3) },
  { title: 'Build landing page layout', status: 'in-progress', priority: 'high', dueDate: day(2), createdAt: day(-8) },
  { title: 'Review pull requests', status: 'in-progress', priority: 'medium', dueDate: day(1), createdAt: day(-7) },
  { title: 'Set up project repository', status: 'done', priority: 'low', dueDate: day(-9), createdAt: day(-12) },
  { title: 'Design database schema', status: 'done', priority: 'medium', dueDate: day(-6), createdAt: day(-11) },
  { title: 'Pay electricity bill', status: 'done', priority: 'high', dueDate: day(-2), createdAt: day(-10) }
];

const expenses = [
  { title: 'Monthly salary', amount: 4500, type: 'income', category: 'Salary', date: day(-25) },
  { title: 'Freelance website project', amount: 1200, type: 'income', category: 'Freelance', date: day(-18) },
  { title: 'Logo design gig', amount: 350, type: 'income', category: 'Freelance', date: day(-6) },
  { title: 'House rent', amount: 1200, type: 'expense', category: 'Rent', date: day(-24) },
  { title: 'Weekly groceries', amount: 86.4, type: 'expense', category: 'Food', date: day(-20) },
  { title: 'Internet bill', amount: 35, type: 'expense', category: 'Utilities', date: day(-17) },
  { title: 'Fuel', amount: 40, type: 'expense', category: 'Transport', date: day(-14) },
  { title: 'Team lunch', amount: 28.5, type: 'expense', category: 'Food', date: day(-10) },
  { title: 'Design software subscription', amount: 19, type: 'expense', category: 'Software', date: day(-9) },
  { title: 'Pharmacy', amount: 22.75, type: 'expense', category: 'Health', date: day(-7) },
  { title: 'Electricity bill', amount: 64.2, type: 'expense', category: 'Utilities', date: day(-4) },
  { title: 'Coffee and snacks', amount: 12.8, type: 'expense', category: 'Food', date: day(-2) },
  { title: 'Bus pass', amount: 25, type: 'expense', category: 'Transport', date: day(-1) }
];

const run = async () => {
  try {
    await connectDB();
    await Promise.all([Task.deleteMany({}), Expense.deleteMany({})]);
    await Task.insertMany(tasks);
    await Expense.insertMany(expenses);
    console.log(`Seeded ${tasks.length} tasks and ${expenses.length} entries`);
  } catch (error) {
    console.error(`Seed failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();
