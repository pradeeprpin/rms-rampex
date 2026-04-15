const mongoose = require('mongoose');

const interactionSchema = new mongoose.Schema({
  type:    { type: String, enum: ['call','meeting','email','other'], required: true },
  notes:   String,
  date:    { type: Date, default: Date.now },
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
});

const clientSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  type:        { type: String, enum: ['college','corporate','government','other'], required: true },
  gstNumber:   String,
  address:     { street: String, city: String, state: String, pincode: String },
  contacts: [{
    name:  { type: String, required: true },
    email: String,
    phone: String,
    designation: String,
    isPrimary: { type: Boolean, default: false }
  }],
  pipelineStage: {
    type: String,
    enum: ['inquiry','proposal_sent','negotiation','won','lost'],
    default: 'inquiry'
  },
  interactions: [interactionSchema],
  contracts:   [{ fileName: String, filePath: String, uploadedAt: { type: Date, default: Date.now } }],
  notes:       String,
  active:      { type: Boolean, default: true },
  assignedBDM: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Client', clientSchema);
