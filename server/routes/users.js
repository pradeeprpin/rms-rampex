const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, authorize('admin','hr'), async (req, res) => {
  const users = await User.find().select('-password');
  res.json(users);
});

module.exports = router;
