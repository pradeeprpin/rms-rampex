const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
  const user = await User.findOne({ email });
  if (!user || !(await user.matchPassword(password)))
    return res.status(401).json({ message: 'Invalid credentials' });
  if (!user.active) return res.status(403).json({ message: 'Account deactivated' });
  res.json({ token: signToken(user._id), user: { _id: user._id, name: user.name, email: user.email, role: user.role } });
});

// GET /api/auth/me
router.get('/me', protect, (req, res) => res.json(req.user));

// POST /api/auth/register (admin only)
router.post('/register', protect, authorize('admin'), async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.status(201).json({ _id: user._id, name: user.name, email: user.email, role: user.role });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET /api/auth/users
router.get('/users', protect, authorize('admin', 'hr'), async (req, res) => {
  const users = await User.find().select('-password');
  res.json(users);
});

// PUT /api/auth/users/:id
router.put('/users/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const u = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-password');
    res.json(u);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

module.exports = router;
