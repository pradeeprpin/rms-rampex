const mongoose = require('mongoose');

// Invoice
const invoiceSchema = new mongoose.Schema({
  invoiceNumber: { type: String, unique: true },
  client:        { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  engagement:    { type: mongoose.Schema.Types.ObjectId, ref: 'Engagement' },
  items: [{
    description: String,
    quantity:    Number,
    rate:        Number,
    amount:      Number
  }],
  subtotal:   Number,
  gst:        { type: Number, default: 18 },
  gstAmount:  Number,
  total:      Number,
  status:     { type: String, enum: ['draft','sent','partial','paid','overdue'], default: 'draft' },
  issueDate:  { type: Date, default: Date.now },
  dueDate:    Date,
  paidAmount: { type: Number, default: 0 },
  notes:      String
}, { timestamps: true });

invoiceSchema.pre('save', async function(next) {
  if (!this.invoiceNumber) {
    const count = await mongoose.model('Invoice').countDocuments();
    const yr = new Date().getFullYear();
    this.invoiceNumber = `INV-${yr}-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

// Expense
const expenseSchema = new mongoose.Schema({
  description: { type: String, required: true },
  category:    { type: String, enum: ['office','travel','software','marketing','training','other'], required: true },
  amount:      { type: Number, required: true },
  date:        { type: Date, default: Date.now },
  paidBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  engagement:  { type: mongoose.Schema.Types.ObjectId, ref: 'Engagement' },
  receipt:     String,
  notes:       String
}, { timestamps: true });

// Bank Account + Transactions
const transactionSchema = new mongoose.Schema({
  date:        { type: Date, default: Date.now },
  description: { type: String, required: true },
  credit:      { type: Number, default: 0 },
  debit:       { type: Number, default: 0 },
  balance:     Number,
  linkedInvoice: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice' },
  linkedExpense: { type: mongoose.Schema.Types.ObjectId, ref: 'Expense' },
  addedBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
});

const accountSchema = new mongoose.Schema({
  name:         { type: String, required: true },
  type:         { type: String, enum: ['bank','cash'], required: true },
  bankName:     String,
  accountNo:    String,
  openingBalance: { type: Number, default: 0 },
  currentBalance: { type: Number, default: 0 },
  transactions: [transactionSchema],
  active:       { type: Boolean, default: true }
}, { timestamps: true });

module.exports = {
  Invoice:  mongoose.model('Invoice',  invoiceSchema),
  Expense:  mongoose.model('Expense',  expenseSchema),
  Account:  mongoose.model('Account',  accountSchema)
};
