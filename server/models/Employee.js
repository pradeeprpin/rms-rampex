const mongoose = require('mongoose');

const performanceSchema = new mongoose.Schema({
  period:    { type: String, required: true }, // "Q1-2025"
  rating:    { type: Number, min: 1, max: 5 },
  reviewer:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes:     String,
  goals:     String,
  createdAt: { type: Date, default: Date.now }
});

const documentSchema = new mongoose.Schema({
  name:       { type: String, required: true },
  fileUrl:    String,
  uploadedAt: { type: Date, default: Date.now }
});

const employeeSchema = new mongoose.Schema({
  employeeId:   { type: String, unique: true },
  name:         { type: String, required: true, trim: true },
  email:        { type: String, required: true },
  phone:        String,
  // Role within company
  designation:  String,   // e.g. "Senior Trainer", "HR Executive", "BDM"
  department:   String,   // e.g. "Training", "Sales", "Operations"
  employeeType: {
    type: String,
    enum: ['full_time_trainer', 'staff'], // staff = non-trainer employees (HR, Finance, BDM etc.)
    required: true
  },
  joiningDate:  Date,
  dob:          Date,
  gender:       { type: String, enum: ['male','female','other'] },
  address:      String,
  pan:          String,
  aadhaar:      String,
  // Skills - relevant for trainers
  skills:       [String],
  // Salary structure
  salary: {
    basic:       { type: Number, default: 0 },
    hra:         { type: Number, default: 0 },
    allowances:  { type: Number, default: 0 },
    pfEmployee:  { type: Number, default: 0 }, // PF deducted from employee
    pfEmployer:  { type: Number, default: 0 }, // PF contributed by employer
    tds:         { type: Number, default: 0 }, // Monthly TDS
  },
  bank: {
    bankName:    String,
    accountNo:   String,
    ifsc:        String,
    accountType: { type: String, enum: ['savings','current'], default: 'savings' }
  },
  status:       { type: String, enum: ['active','inactive','on_leave'], default: 'active' },
  documents:    [documentSchema],
  performance:  [performanceSchema],
  userAccount:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

// Computed virtual: gross, deductions, net
employeeSchema.virtual('grossSalary').get(function() {
  const s = this.salary;
  return (s.basic || 0) + (s.hra || 0) + (s.allowances || 0);
});
employeeSchema.virtual('totalDeductions').get(function() {
  const s = this.salary;
  return (s.pfEmployee || 0) + (s.tds || 0);
});
employeeSchema.virtual('netSalary').get(function() {
  return this.grossSalary - this.totalDeductions;
});
employeeSchema.set('toJSON', { virtuals: true });

// Auto-generate employeeId
employeeSchema.pre('save', async function(next) {
  if (!this.employeeId) {
    const count = await mongoose.model('Employee').countDocuments();
    this.employeeId = `EMP-${String(count + 1).padStart(3, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Employee', employeeSchema);
