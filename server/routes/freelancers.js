const express  = require('express');
const router   = express.Router();
const Freelancer  = require('../models/Freelancer');
const Engagement  = require('../models/Engagement');
const { protect, authorize } = require('../middleware/auth');

// GET all freelancers
router.get('/', protect, authorize('admin','hr','finance'), async (req, res) => {
  try {
    const { status, skill } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (skill)  filter.skills = { $in: [new RegExp(skill, 'i')] };
    const freelancers = await Freelancer.find(filter).sort('name');
    res.json(freelancers);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET single freelancer
router.get('/:id', protect, authorize('admin','hr','finance','trainer'), async (req, res) => {
  try {
    const fl = await Freelancer.findById(req.params.id);
    if (!fl) return res.status(404).json({ message: 'Not found' });
    res.json(fl);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST create freelancer
router.post('/', protect, authorize('admin','hr'), async (req, res) => {
  try {
    const fl = await Freelancer.create(req.body);
    res.status(201).json(fl);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// PUT update freelancer
router.put('/:id', protect, authorize('admin','hr'), async (req, res) => {
  try {
    const fl = await Freelancer.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(fl);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// DELETE (deactivate)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  await Freelancer.findByIdAndUpdate(req.params.id, { status: 'inactive' });
  res.json({ message: 'Deactivated' });
});

// GET freelancer's engagement history + payment summary
router.get('/:id/engagements', protect, authorize('admin','hr','finance'), async (req, res) => {
  try {
    const engagements = await Engagement.find({ trainerFreelancers: req.params.id })
      .populate('client', 'name')
      .sort('-startDate');
    const totalEarned  = engagements.filter(e => e.financials?.trainerPayStatus === 'paid').reduce((s,e) => s + (e.financials?.trainerFee||0), 0);
    const totalPending = engagements.filter(e => e.financials?.trainerPayStatus === 'pending' && e.status === 'completed').reduce((s,e) => s + (e.financials?.trainerFee||0), 0);
    res.json({ engagements, totalEarned, totalPending });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET all skills across freelancers
router.get('/meta/skills', protect, async (req, res) => {
  const skills = await Freelancer.distinct('skills');
  res.json(skills);
});

module.exports = router;
