const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema({
  employee:  { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  type:      { type: String, enum: ['casual','sick','earned'], required: true },
  fromDate:  { type: Date, required: true },
  toDate:    { type: Date, required: true },
  days:      { type: Number, required: true },
  reason:    String,
  status:    { type: String, enum: ['pending','approved','rejected'], default: 'pending' },
  approvedBy:{ type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  remarks:   String
}, { timestamps: true });

module.exports = mongoose.model('Leave', leaveSchema);
