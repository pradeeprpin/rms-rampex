const express = require('express');
const router = express.Router();
const { Invoice, Expense, Account } = require('../models/Finance');
const { protect, authorize } = require('../middleware/auth');

/* ---- INVOICES ---- */
router.get('/invoices', protect, async (req, res) => {
  const { status } = req.query;
  const filter = status ? { status } : {};
  const invoices = await Invoice.find(filter).populate('client','name').populate('engagement','engagementId courseName').sort('-createdAt');
  res.json(invoices);
});

router.get('/invoices/:id', protect, async (req, res) => {
  const inv = await Invoice.findById(req.params.id).populate('client').populate('engagement');
  if (!inv) return res.status(404).json({ message: 'Not found' });
  res.json(inv);
});

router.post('/invoices', protect, authorize('admin','finance'), async (req, res) => {
  try {
    // Auto calc totals
    const { items = [], gst = 18 } = req.body;
    const subtotal = items.reduce((s, i) => s + (i.amount || i.quantity * i.rate), 0);
    const gstAmount = subtotal * gst / 100;
    const inv = await Invoice.create({ ...req.body, subtotal, gstAmount, total: subtotal + gstAmount });
    res.status(201).json(inv);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.put('/invoices/:id', protect, authorize('admin','finance'), async (req, res) => {
  try {
    const inv = await Invoice.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('client','name');
    res.json(inv);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.delete('/invoices/:id', protect, authorize('admin'), async (req, res) => {
  await Invoice.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

/* ---- EXPENSES ---- */
router.get('/expenses', protect, async (req, res) => {
  const expenses = await Expense.find().populate('paidBy','name').sort('-date');
  res.json(expenses);
});

router.post('/expenses', protect, authorize('admin','finance','hr'), async (req, res) => {
  try {
    const exp = await Expense.create({ ...req.body, paidBy: req.user._id });
    res.status(201).json(exp);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.put('/expenses/:id', protect, authorize('admin','finance'), async (req, res) => {
  const exp = await Expense.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(exp);
});

router.delete('/expenses/:id', protect, authorize('admin'), async (req, res) => {
  await Expense.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

/* ---- ACCOUNTS / CASHBOOK ---- */
router.get('/accounts', protect, async (req, res) => {
  const accounts = await Account.find({ active: true }).select('-transactions');
  res.json(accounts);
});

router.post('/accounts', protect, authorize('admin','finance'), async (req, res) => {
  try {
    const acc = await Account.create({ ...req.body, currentBalance: req.body.openingBalance || 0 });
    res.status(201).json(acc);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.get('/accounts/:id/transactions', protect, async (req, res) => {
  const { from, to } = req.query;
  const acc = await Account.findById(req.params.id);
  if (!acc) return res.status(404).json({ message: 'Account not found' });
  let txns = acc.transactions;
  if (from) txns = txns.filter(t => new Date(t.date) >= new Date(from));
  if (to)   txns = txns.filter(t => new Date(t.date) <= new Date(to));
  res.json({ account: { name: acc.name, currentBalance: acc.currentBalance }, transactions: txns.reverse() });
});

router.post('/accounts/:id/transactions', protect, authorize('admin','finance'), async (req, res) => {
  try {
    const acc = await Account.findById(req.params.id);
    if (!acc) return res.status(404).json({ message: 'Account not found' });
    const { credit = 0, debit = 0 } = req.body;
    acc.currentBalance = acc.currentBalance + credit - debit;
    const txn = { ...req.body, balance: acc.currentBalance, addedBy: req.user._id };
    acc.transactions.push(txn);
    await acc.save();
    res.status(201).json({ transaction: txn, currentBalance: acc.currentBalance });
  } catch (err) { res.status(400).json({ message: err.message }); }
});

/* ---- FINANCE SUMMARY ---- */
router.get('/summary', protect, authorize('admin','finance'), async (req, res) => {
  try {
    const [invoiceStats, expenseStats, accounts] = await Promise.all([
      Invoice.aggregate([{ $group: { _id: '$status', total: { $sum: '$total' }, count: { $sum: 1 } } }]),
      Expense.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
      Account.find({ active: true }).select('name currentBalance')
    ]);
    res.json({ invoiceStats, totalExpenses: expenseStats[0]?.total || 0, accounts });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
