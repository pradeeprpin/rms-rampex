const express = require('express');
const router = express.Router();
const Travel = require('../models/Travel');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, async (req, res) => {
  const { status, month } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (month)  filter.month  = month;
  // BDMs only see their own; admin/hr/finance see all
  if (req.user.role === 'bdm' && req.user.employeeRef) {
    filter.employee = req.user.employeeRef;
  }
  const travels = await Travel.find(filter)
    .populate('employee','name employeeId')
    .populate('client','name')
    .sort('-createdAt');
  res.json(travels);
});

router.get('/:id', protect, async (req, res) => {
  const t = await Travel.findById(req.params.id).populate('employee').populate('client','name');
  if (!t) return res.status(404).json({ message: 'Not found' });
  res.json(t);
});

router.post('/', protect, async (req, res) => {
  try {
    const travel = await Travel.create(req.body);
    res.status(201).json(travel);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const t = await Travel.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(t);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.patch('/:id/status', protect, authorize('admin','hr','finance'), async (req, res) => {
  try {
    const t = await Travel.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status, approvedBy: req.user._id },
      { new: true }
    ).populate('employee','name');
    res.json(t);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  await Travel.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

// Reports
router.get('/reports/summary', protect, authorize('admin','finance','hr'), async (req, res) => {
  try {
    const byEmployee = await Travel.aggregate([
      { $match: { status: { $in: ['approved','reimbursed'] } } },
      { $group: { _id: '$employee', totalKm: { $sum: '$totalKm' }, count: { $sum: 1 } } },
      { $lookup: { from: 'employees', localField: '_id', foreignField: '_id', as: 'emp' } },
      { $unwind: '$emp' },
      { $project: { name: '$emp.name', totalKm: 1, count: 1 } }
    ]);
    res.json(byEmployee);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
