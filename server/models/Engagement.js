const mongoose = require('mongoose');

const engagementSchema = new mongoose.Schema({
  engagementId: { type: String, unique: true },
  client:       { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  courseName:   { type: String, required: true },
  trainingType: { type: String, enum: ['online','onsite','hybrid'], required: true },
  status: {
    type: String,
    enum: ['planned','confirmed','in_progress','completed','invoiced','closed'],
    default: 'planned'
  },
  startDate:     { type: Date, required: true },
  endDate:       { type: Date, required: true },
  trainingDays:  Number,
  participants:  Number,
  participantList:[{ name: String, email: String, pushed: { type: Boolean, default: false } }],
  attendancePct: Number,
  // Full-time trainers (Employee) and freelancers (Freelancer)
  trainerEmployees:  [{ type: mongoose.Schema.Types.ObjectId, ref: 'Employee' }],
  trainerFreelancers:[{ type: mongoose.Schema.Types.ObjectId, ref: 'Freelancer' }],
  venue:         String,
  financials: {
    billedAmount:      { type: Number, default: 0 },
    clientPayStatus:   { type: String, enum: ['unpaid','partial','paid'], default: 'unpaid' },
    trainerFee:        { type: Number, default: 0 },
    travelExpenses:    { type: Number, default: 0 },
    otherExpenses:     { type: Number, default: 0 },
    trainerPayStatus:  { type: String, enum: ['pending','paid'], default: 'pending' }
  },
  remarks: String
}, { timestamps: true });

// Computed virtuals
engagementSchema.virtual('totalExpenses').get(function() {
  const f = this.financials;
  return (f.trainerFee || 0) + (f.travelExpenses || 0) + (f.otherExpenses || 0);
});
engagementSchema.virtual('netProfit').get(function() {
  return (this.financials.billedAmount || 0) - this.totalExpenses;
});
engagementSchema.set('toJSON', { virtuals: true });

engagementSchema.pre('save', async function(next) {
  if (!this.engagementId) {
    const count = await mongoose.model('Engagement').countDocuments();
    this.engagementId = `ENG-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Engagement', engagementSchema);
