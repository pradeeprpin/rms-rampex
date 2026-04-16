const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User     = require('./models/User');
const Employee   = require('./models/Employee');
const Freelancer = require('./models/Freelancer');
const Client   = require('./models/Client');
const { Account } = require('./models/Finance');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Seeding...');

  await Promise.all([
    User.deleteMany(), Employee.deleteMany(), Freelancer.deleteMany(),
    Client.deleteMany(), Account.deleteMany()
  ]);

  // Users
  const users = await User.insertMany([
    { name: 'Super Admin',    email: 'admin@rampex.in',   password: await bcrypt.hash('admin123', 12),   role: 'admin' },
    { name: 'HR Manager',     email: 'hr@rampex.in',      password: await bcrypt.hash('hr123', 12),      role: 'hr' },
    { name: 'Finance Manager',email: 'finance@rampex.in', password: await bcrypt.hash('finance123', 12), role: 'finance' },
    { name: 'Arun Ramesh',    email: 'arun@rampex.in',    password: await bcrypt.hash('trainer123', 12), role: 'trainer' },
    { name: 'Priya Sharma',   email: 'priya@rampex.in',   password: await bcrypt.hash('bdm123', 12),     role: 'bdm' },
  ]);

  // Full-Time Employees (permanent staff + full-time trainers)
  const emps = await Employee.insertMany([
    { name: 'Arun Ramesh',  email: 'arun@rampex.in',  phone: '9876543210', employeeType: 'full_time_trainer', designation: 'Senior Trainer',  department: 'Training', skills: ['Python','Machine Learning','Cloud Computing','Data Science'], salary: { basic: 60000, hra: 15000, allowances: 10000, pfEmployee: 7200, tds: 5000 }, status: 'active', userAccount: users[3]._id },
    { name: 'Priya Sharma', email: 'priya@rampex.in', phone: '9876543211', employeeType: 'staff',             designation: 'BDM',             department: 'Sales',    skills: ['Sales','CRM','Negotiation'],                                  salary: { basic: 55000, hra: 12000, allowances: 8000,  pfEmployee: 6600, tds: 4000 }, status: 'active', userAccount: users[4]._id },
    { name: 'Rahul Pillai', email: 'rahul@rampex.in', phone: '9876543214', employeeType: 'staff',             designation: 'Finance Manager', department: 'Finance',  skills: ['Accounts','GST','Tally'],                                    salary: { basic: 65000, hra: 16000, allowances: 9000,  pfEmployee: 7800, tds: 6000 }, status: 'active' },
    { name: 'Meera L',      email: 'meera@rampex.in', phone: '9876543217', employeeType: 'staff',             designation: 'HR Executive',    department: 'HR',       skills: ['Recruitment','Payroll','HR'],                                 salary: { basic: 40000, hra: 10000, allowances: 5000,  pfEmployee: 4800, tds: 2000 }, status: 'active' },
  ]);

  // Freelance Trainers (separate collection)
  const freelancers = await Freelancer.insertMany([
    { name: 'Karthik Menon', email: 'karthik@gmail.com', phone: '9876543212', skills: ['Java','Spring Boot','DevOps'],                               expertise: 'Java & DevOps Specialist', defaultDayRate: 7000, status: 'active' },
    { name: 'Nisha Desai',   email: 'nisha@gmail.com',   phone: '9876543213', skills: ['Project Management','Agile','PMP','Scrum'],                  expertise: 'PM & Agile Coach',         defaultDayRate: 8000, status: 'active' },
    { name: 'Sneha Bhat',    email: 'sneha@gmail.com',   phone: '9876543215', skills: ['Data Science','Python','Statistics','Machine Learning'],      expertise: 'Data Science Trainer',     defaultDayRate: 8500, status: 'active' },
    { name: 'Vijay Kumar',   email: 'vijay@gmail.com',   phone: '9876543216', skills: ['AWS','Azure','GCP','Cloud Architecture','Cyber Security'],    expertise: 'Cloud & Security Expert',  defaultDayRate: 9000, status: 'active' },
  ]);

  // Link user accounts to employees
  await User.findByIdAndUpdate(users[3]._id, { employeeRef: emps[0]._id });
  await User.findByIdAndUpdate(users[4]._id, { employeeRef: emps[1]._id });

  // Clients
  await Client.insertMany([
    { name: 'IIT Madras',       type: 'college',    gstNumber: '33AAACI1234A1Z5', address: { city: 'Chennai',    state: 'Tamil Nadu' },    contacts: [{ name: 'Dr. Ramesh',  email: 'ramesh@iitm.ac.in',  phone: '044-22574000', designation: 'HOD CSE', isPrimary: true }],  pipelineStage: 'won',            assignedBDM: users[4]._id },
    { name: 'TCS Ltd',          type: 'corporate',  gstNumber: '27AAACT1234A1Z5', address: { city: 'Mumbai',     state: 'Maharashtra' },   contacts: [{ name: 'Anita Singh', email: 'anita@tcs.com',       phone: '022-67789999', designation: 'L&D Head',  isPrimary: true }],  pipelineStage: 'won',            assignedBDM: users[4]._id },
    { name: 'VIT Vellore',      type: 'college',    gstNumber: '33AAACV1234A1Z5', address: { city: 'Vellore',    state: 'Tamil Nadu' },    contacts: [{ name: 'Dr. Kumar',   email: 'kumar@vit.ac.in',    phone: '0416-2202000', designation: 'Director', isPrimary: true }],   pipelineStage: 'proposal_sent',  assignedBDM: users[4]._id },
    { name: 'Infosys Ltd',      type: 'corporate',  gstNumber: '29AAACI1234A1Z5', address: { city: 'Bangalore',  state: 'Karnataka' },     contacts: [{ name: 'Ravi Nair',   email: 'ravi@infosys.com',   phone: '080-28520261', designation: 'HR Head',  isPrimary: true }],   pipelineStage: 'negotiation',    assignedBDM: users[4]._id },
    { name: 'Anna University',  type: 'college',    gstNumber: '33AAACA1234A1Z5', address: { city: 'Chennai',    state: 'Tamil Nadu' },    contacts: [{ name: 'Prof. Lakshmi',email:'lakshmi@annauniv.edu',phone:'044-22357004', designation: 'Dean',    isPrimary: true }],   pipelineStage: 'inquiry',        assignedBDM: users[4]._id },
  ]);

  // Bank Accounts
  await Account.insertMany([
    { name: 'HDFC Bank Current A/C', type: 'bank', bankName: 'HDFC Bank',  accountNo: 'XXXX4312', openingBalance: 500000, currentBalance: 500000 },
    { name: 'ICICI Bank A/C',        type: 'bank', bankName: 'ICICI Bank', accountNo: 'XXXX7890', openingBalance: 250000, currentBalance: 250000 },
    { name: 'Petty Cash',            type: 'cash', openingBalance: 10000,  currentBalance: 10000 },
  ]);

  console.log('✅ Seed complete!');
  console.log('\nLogin credentials:');
  console.log('  Admin:   admin@rampex.in   / admin123');
  console.log('  HR:      hr@rampex.in      / hr123');
  console.log('  Finance: finance@rampex.in / finance123');
  console.log('  Trainer: arun@rampex.in    / trainer123');
  console.log('  BDM:     priya@rampex.in   / bdm123');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
