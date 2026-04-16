const express = require('express');
const router = express.Router();
const Employee = require('../models/Employee');
const Leave    = require('../models/Leave');
const { protect, authorize } = require('../middleware/auth');

/* ---- EMPLOYEES ---- */
router.get('/', protect, async (req, res) => {
  const { type, status, skill } = req.query;
  const filter = {};
  if (type)   filter.type = type;
  if (status) filter.status = status;
  if (skill)  filter.skills = { $in: [new RegExp(skill, 'i')] };
  // Trainer sees only self
  if (req.user.role === 'trainer' && req.user.employeeRef) {
    return res.json([await Employee.findById(req.user.employeeRef)]);
  }
  const employees = await Employee.find(filter).sort('name');
  res.json(employees);
});

router.get('/skills', protect, async (req, res) => {
  const skills = await Employee.distinct('skills');
  res.json(skills);
});

router.get('/:id', protect, async (req, res) => {
  const emp = await Employee.findById(req.params.id);
  if (!emp) return res.status(404).json({ message: 'Not found' });
  res.json(emp);
});

router.post('/', protect, authorize('admin','hr'), async (req, res) => {
  try {
    const emp = await Employee.create(req.body);
    res.status(201).json(emp);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.put('/:id', protect, authorize('admin','hr'), async (req, res) => {
  try {
    // Trainers can update their own contact/bank
    if (req.user.role === 'trainer') {
      const allowed = ['phone','address','bank'];
      const update = Object.fromEntries(Object.entries(req.body).filter(([k]) => allowed.includes(k)));
      const emp = await Employee.findByIdAndUpdate(req.params.id, update, { new: true });
      return res.json(emp);
    }
    const emp = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(emp);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  await Employee.findByIdAndUpdate(req.params.id, { status: 'inactive' });
  res.json({ message: 'Deactivated' });
});

/* ---- LEAVES ---- */
// Admin/HR: get all leaves; Trainer/BDM: get own leaves only
router.get('/leaves/all', protect, async (req, res) => {
  try {
    const { status } = req.query;
    let filter = status ? { status } : {};
    // Non-admin/hr roles only see their own
    if (!['admin','hr'].includes(req.user.role)) {
      if (!req.user.employeeRef) return res.json([]);
      filter.employee = req.user.employeeRef;
    }
    const leaves = await Leave.find(filter)
      .populate('employee','name employeeId')
      .populate('approvedBy','name')
      .sort('-createdAt');
    res.json(leaves);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/:id/leaves', protect, async (req, res) => {
  const leaves = await Leave.find({ employee: req.params.id }).sort('-createdAt');
  res.json(leaves);
});

// Any logged-in user can apply leave (employee field required in body)
router.post('/leaves', protect, async (req, res) => {
  try {
    // If trainer/bdm and no employee field, use their own employeeRef
    const body = { ...req.body };
    if (!body.employee && req.user.employeeRef) {
      body.employee = req.user.employeeRef;
    }
    if (!body.employee) return res.status(400).json({ message: 'Employee reference required' });
    const leave = await Leave.create(body);
    res.status(201).json(leave);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.patch('/leaves/:id/status', protect, authorize('admin','hr'), async (req, res) => {
  try {
    const leave = await Leave.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status, approvedBy: req.user._id, remarks: req.body.remarks },
      { new: true }
    ).populate('employee','name');
    res.json(leave);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

/* ---- PAYROLL RECORDS ---- */
router.get('/payroll/records', protect, authorize('admin','hr','finance'), async (req, res) => {
  const { month } = req.query; // "2025-04"
  const filter = { type: 'permanent', status: 'active' };
  const employees = await Employee.find(filter).select('name employeeId role salary');
  res.json(employees.map(e => ({
    ...e.toJSON(),
    gross: (e.salary?.basic || 0) + (e.salary?.allowances || 0),
    deductions: Math.round(((e.salary?.basic || 0) + (e.salary?.allowances || 0)) * 0.146),
    net: Math.round(((e.salary?.basic || 0) + (e.salary?.allowances || 0)) * 0.854),
    month: month || new Date().toISOString().slice(0,7)
  })));
});

module.exports = router;
