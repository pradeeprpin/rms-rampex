const express = require('express');
const router = express.Router();
const Client = require('../models/Client');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, async (req, res) => {
  const { stage, type, search } = req.query;
  const filter = { active: true };
  if (stage) filter.pipelineStage = stage;
  if (type)  filter.type = type;
  if (search) filter.name = { $regex: search, $options: 'i' };
  const clients = await Client.find(filter).populate('assignedBDM','name').sort('-createdAt');
  res.json(clients);
});

router.get('/pipeline', protect, async (req, res) => {
  const stages = ['inquiry','proposal_sent','negotiation','won','lost'];
  const pipeline = await Promise.all(stages.map(async stage => ({
    stage, clients: await Client.find({ pipelineStage: stage, active: true }).select('name type contacts')
  })));
  res.json(pipeline);
});

router.get('/:id', protect, async (req, res) => {
  const client = await Client.findById(req.params.id).populate('assignedBDM','name email');
  if (!client) return res.status(404).json({ message: 'Not found' });
  res.json(client);
});

router.post('/', protect, authorize('admin','bdm','hr'), async (req, res) => {
  try {
    const client = await Client.create({ ...req.body, assignedBDM: req.user._id });
    res.status(201).json(client);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.put('/:id', protect, authorize('admin','bdm','hr'), async (req, res) => {
  try {
    const client = await Client.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(client);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  await Client.findByIdAndUpdate(req.params.id, { active: false });
  res.json({ message: 'Archived' });
});

// Add interaction
router.post('/:id/interactions', protect, async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);
    if (!client) return res.status(404).json({ message: 'Not found' });
    client.interactions.push({ ...req.body, addedBy: req.user._id });
    await client.save();
    res.status(201).json(client.interactions[client.interactions.length - 1]);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// Update pipeline stage
router.patch('/:id/stage', protect, authorize('admin','bdm'), async (req, res) => {
  const client = await Client.findByIdAndUpdate(req.params.id, { pipelineStage: req.body.stage }, { new: true });
  res.json(client);
});

module.exports = router;
