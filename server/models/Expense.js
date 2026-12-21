import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  amount: { type: Number, required: true, min: 0.01 },
  type: { type: String, enum: ['income', 'expense'], required: true },
  category: { type: String, trim: true, maxlength: 40, default: 'General' },
  date: { type: Date, default: Date.now }
});

export default mongoose.model('Expense', expenseSchema);
