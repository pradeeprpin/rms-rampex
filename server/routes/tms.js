const express = require('express');
const router = express.Router();
const Engagement = require('../models/Engagement');
const { protect, authorize } = require('../middleware/auth');

// GET all engagements — role-aware
router.get('/', protect, async (req, res) => {
  try {
    const { status, client } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (client) filter.client = client;
    // Trainers only see their own assigned engagements
    if (req.user.role === 'trainer') {
      if (!req.user.employeeRef) return res.json([]);
      filter.trainers = req.user.employeeRef;
    }
    const engagements = await Engagement.find(filter)
      .populate('client', 'name type')
      .populate('trainers', 'name employeeId')
      .sort('-createdAt');
    res.json(engagements);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET single
router.get('/:id', protect, async (req, res) => {
  try {
    const e = await Engagement.findById(req.params.id)
      .populate('client')
      .populate('trainers');
    if (!e) return res.status(404).json({ message: 'Not found' });
    res.json(e);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST create
router.post('/', protect, authorize('admin','hr'), async (req, res) => {
  try {
    const e = await Engagement.create(req.body);
    res.status(201).json(e);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// PUT update
router.put('/:id', protect, authorize('admin','hr','finance'), async (req, res) => {
  try {
    const e = await Engagement.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('client', 'name').populate('trainers', 'name');
    res.json(e);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// DELETE
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    await Engagement.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET dashboard stats
router.get('/stats/summary', protect, async (req, res) => {
  try {
    const [total, inProgress, completed, revenue] = await Promise.all([
      Engagement.countDocuments(),
      Engagement.countDocuments({ status: 'in_progress' }),
      Engagement.countDocuments({ status: 'completed' }),
      Engagement.aggregate([{ $group: { _id: null, total: { $sum: '$financials.billedAmount' } } }])
    ]);
    res.json({ total, inProgress, completed, totalRevenue: revenue[0]?.total || 0 });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
