const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  employeeId:  { type: String, unique: true },
  name:        { type: String, required: true },
  email:       { type: String, required: true },
  phone:       String,
  type:        { type: String, enum: ['permanent','freelance'], required: true },
  role:        String,
  department:  String,
  joiningDate: Date,
  dob:         Date,
  gender:      { type: String, enum: ['male','female','other'] },
  address:     String,
  pan:         String,
  aadhaar:     String,
  bank: {
    bankName:   String,
    accountNo:  String,
    ifsc:       String,
    accountType:{ type: String, enum: ['savings','current'], default: 'savings' }
  },
  skills:      [String],
  salary:      { basic: Number, allowances: Number },
  status:      { type: String, enum: ['active','inactive','on_leave'], default: 'active' },
  documents:   [{ name: String, filePath: String, uploadedAt: { type: Date, default: Date.now } }],
  userAccount: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

// Auto-generate employeeId
employeeSchema.pre('save', async function(next) {
  if (!this.employeeId) {
    const prefix = this.type === 'permanent' ? 'EMP' : 'FRL';
    const count = await mongoose.model('Employee').countDocuments({ type: this.type });
    this.employeeId = `${prefix}-${String(count + 1).padStart(3, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Employee', employeeSchema);
