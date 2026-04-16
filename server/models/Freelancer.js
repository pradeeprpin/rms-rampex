const mongoose = require('mongoose');

const freelancerSchema = new mongoose.Schema({
  freelancerId: { type: String, unique: true },
  name:         { type: String, required: true, trim: true },
  email:        { type: String, required: true },
  phone:        String,
  skills:       [String],
  expertise:    String,  // Short bio / specialisation
  address:      String,
  pan:          String,
  gst:          String,  // Some freelancers have GST
  // Default rate per day (can be overridden per engagement)
  defaultDayRate: { type: Number, default: 0 },
  bank: {
    bankName:    String,
    accountNo:   String,
    ifsc:        String,
    accountType: { type: String, enum: ['savings','current'], default: 'savings' }
  },
  // Contracts / agreements
  contracts: [{
    name:       String,
    fileUrl:    String,
    uploadedAt: { type: Date, default: Date.now }
  }],
  status:      { type: String, enum: ['active','inactive'], default: 'active' },
  userAccount: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

// Auto-generate freelancerId
freelancerSchema.pre('save', async function(next) {
  if (!this.freelancerId) {
    const count = await mongoose.model('Freelancer').countDocuments();
    this.freelancerId = `FRL-${String(count + 1).padStart(3, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Freelancer', freelancerSchema);
