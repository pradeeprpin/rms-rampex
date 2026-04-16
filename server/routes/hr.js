const express = require('express');
const router  = express.Router();
const Employee = require('../models/Employee');
const Leave    = require('../models/Leave');
const { protect, authorize } = require('../middleware/auth');

/* ─────────────── EMPLOYEES ─────────────── */

// GET all employees
router.get('/', protect, authorize('admin','hr','finance'), async (req, res) => {
  try {
    const { type, status, skill } = req.query;
    const filter = {};
    if (type)   filter.employeeType = type;
    if (status) filter.status = status;
    if (skill)  filter.skills = { $in: [new RegExp(skill, 'i')] };
    const employees = await Employee.find(filter).sort('name');
    res.json(employees);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET single employee
router.get('/:id', protect, authorize('admin','hr','finance'), async (req, res) => {
  try {
    const emp = await Employee.findById(req.params.id);
    if (!emp) return res.status(404).json({ message: 'Employee not found' });
    res.json(emp);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST create employee
router.post('/', protect, authorize('admin','hr'), async (req, res) => {
  try {
    const emp = await Employee.create(req.body);
    res.status(201).json(emp);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// PUT update employee
router.put('/:id', protect, authorize('admin','hr'), async (req, res) => {
  try {
    const emp = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json(emp);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// DELETE (deactivate)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  await Employee.findByIdAndUpdate(req.params.id, { status: 'inactive' });
  res.json({ message: 'Deactivated' });
});

// POST add performance review
router.post('/:id/performance', protect, authorize('admin','hr'), async (req, res) => {
  try {
    const emp = await Employee.findById(req.params.id);
    if (!emp) return res.status(404).json({ message: 'Not found' });
    emp.performance.push({ ...req.body, reviewer: req.user._id });
    await emp.save();
    res.status(201).json(emp.performance[emp.performance.length - 1]);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

/* ─────────────── LEAVES ─────────────── */

// GET all leaves (admin/hr see all; employee sees own via employeeRef)
router.get('/leaves/all', protect, async (req, res) => {
  try {
    const { status } = req.query;
    let filter = status ? { status } : {};
    if (!['admin','hr'].includes(req.user.role)) {
      if (!req.user.employeeRef) return res.json([]);
      filter.employee = req.user.employeeRef;
    }
    const leaves = await Leave.find(filter)
      .populate('employee', 'name employeeId')
      .populate('approvedBy', 'name')
      .sort('-createdAt');
    res.json(leaves);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST apply leave
router.post('/leaves', protect, async (req, res) => {
  try {
    const body = { ...req.body };
    if (!body.employee && req.user.employeeRef) body.employee = req.user.employeeRef;
    if (!body.employee) return res.status(400).json({ message: 'Employee reference required' });
    const leave = await Leave.create(body);
    res.status(201).json(await leave.populate('employee','name'));
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// PATCH approve/reject leave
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

/* ─────────────── PAYROLL ─────────────── */

// GET payroll records for a given month (computed from salary structure)
router.get('/payroll/records', protect, authorize('admin','hr','finance'), async (req, res) => {
  try {
    const employees = await Employee.find({ status: 'active' }).select('name employeeId designation department employeeType salary');
    const records = employees.map(e => {
      const gross = (e.salary?.basic || 0) + (e.salary?.hra || 0) + (e.salary?.allowances || 0);
      const deductions = (e.salary?.pfEmployee || 0) + (e.salary?.tds || 0);
      return {
        _id: e._id, name: e.name, employeeId: e.employeeId,
        designation: e.designation, department: e.department,
        employeeType: e.employeeType,
        basic: e.salary?.basic || 0, hra: e.salary?.hra || 0,
        allowances: e.salary?.allowances || 0,
        pfEmployee: e.salary?.pfEmployee || 0, tds: e.salary?.tds || 0,
        gross, deductions, net: gross - deductions
      };
    });
    res.json(records);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

/* ─────────────── SKILLS (for TMS trainer assignment) ─────────────── */
router.get('/meta/skills', protect, async (req, res) => {
  const skills = await Employee.distinct('skills');
  res.json(skills);
});

module.exports = router;
