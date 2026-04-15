const mongoose = require('mongoose');

const travelSchema = new mongoose.Schema({
  employee:      { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  month:         { type: String, required: true }, // "2025-07"
  purpose:       { type: String, required: true },
  client:        { type: mongoose.Schema.Types.ObjectId, ref: 'Client' },
  location:      String,
  totalKm:       { type: Number, default: 0 },
  ratePerKm:     { type: Number, default: 5 },
  otherExpenses: { type: Number, default: 0 },
  receipts:      [String],
  status:        { type: String, enum: ['pending','approved','rejected','reimbursed'], default: 'pending' },
  approvedBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  remarks:       String
}, { timestamps: true });

travelSchema.virtual('travelCost').get(function() {
  return this.totalKm * this.ratePerKm;
});
travelSchema.virtual('totalCost').get(function() {
  return this.travelCost + this.otherExpenses;
});
travelSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Travel', travelSchema);
