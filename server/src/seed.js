const dns=require('dns');
dns.setServers(['8.8.8.8','8.8.4.4']);

require('dotenv').config();
const connectDB = require('./config/db');
const User = require('./models/User');
const StudentProfile = require('./models/StudentProfile');
const Drive = require('./models/Drive');
const Application = require('./models/Application');
const Notification = require('./models/Notification');
const { BRANCHES } = require('./config/constants');
const { checkEligibility } = require('./utils/eligibility');

const day = 24 * 60 * 60 * 1000;
const names = ['Aarav Sharma', 'Diya Patel', 'Rohan Iyer', 'Ananya Reddy', 'Kabir Singh', 'Meera Nair', 'Arjun Das', 'Isha Gupta', 'Vihaan Rao', 'Saanvi Menon', 'Aditya Joshi', 'Priya Kulkarni', 'Nikhil Verma', 'Tara Bose', 'Dev Malhotra', 'Riya Chatterjee', 'Yash Kapoor', 'Neha Pillai', 'Karan Mehta', 'Sneha Banerjee'];

(async () => {
  await connectDB();
  await Promise.all([User, StudentProfile, Drive, Application, Notification].map((m) => m.deleteMany()));

  await User.create({ name: 'Admin', email: 'admin@placemate.dev', password: 'Admin@123', role: 'admin' });
  const officer = await User.create({ name: 'Dr. Meera Krishnan', email: 'officer@placemate.dev', password: 'Officer@123', role: 'officer' });

  const students = [];
  for (let i = 0; i < names.length; i++) {
    const user = await User.create({ name: names[i], email: `student${i + 1}@placemate.dev`, password: 'Student@123' });
    const profile = await StudentProfile.create({
      user: user._id,
      rollNo: `22${BRANCHES[i % BRANCHES.length].slice(0, 2)}${String(101 + i)}`,
      branch: BRANCHES[i % BRANCHES.length],
      cgpa: +(6 + ((i * 0.43) % 3.8)).toFixed(2),
      backlogs: i % 6 === 0 ? 1 : 0,
      graduationYear: 2026,
      phone: `98765${String(10000 + i)}`,
      skills: ['JavaScript', 'SQL', 'Problem solving'].slice(0, 2 + (i % 2)),
    });
    students.push({ user, profile });
  }

  const drives = await Drive.insertMany([
    { company: 'Infosys', role: 'Systems Engineer', ctc: 4.5, location: 'Bengaluru', tier: 'regular', minCgpa: 6, maxBacklogs: 1, lastDate: new Date(Date.now() + 9 * day), description: 'Mass recruitment for 2026 batch.', skills: ['Aptitude', 'Java'] },
    { company: 'Zoho', role: 'Member Technical Staff', ctc: 8, location: 'Chennai', tier: 'dream', minCgpa: 7.5, maxBacklogs: 0, allowedBranches: ['CSE', 'IT', 'AIDS', 'ECE'], lastDate: new Date(Date.now() + 2 * day), description: 'Programming-heavy rounds, no backlogs.', skills: ['C', 'DSA'] },
    { company: 'Google', role: 'Software Engineer', ctc: 32, location: 'Hyderabad', tier: 'superdream', minCgpa: 8.5, maxBacklogs: 0, allowedBranches: ['CSE', 'IT', 'AIDS'], lastDate: new Date(Date.now() + 14 * day), description: 'Online assessment followed by 4 interviews.', skills: ['DSA', 'System design'] },
    { company: 'L&T Construction', role: 'Graduate Engineer Trainee', ctc: 5.2, location: 'Mumbai', tier: 'regular', minCgpa: 6.5, maxBacklogs: 0, allowedBranches: ['CIVIL', 'MECH', 'EEE'], lastDate: new Date(Date.now() + 6 * day), skills: ['AutoCAD'] },
    { company: 'Wipro', role: 'Project Engineer', ctc: 3.8, location: 'Pune', tier: 'regular', minCgpa: 6, maxBacklogs: 2, lastDate: new Date(Date.now() - 5 * day), status: 'closed', skills: ['Aptitude'] },
  ].map((d) => ({ ...d, createdBy: officer._id })));

  // sample applications and pipeline movement
  const stages = ['applied', 'test', 'interview', 'selected', 'rejected'];
  let k = 0;
  for (const d of drives) {
    for (const { user, profile } of students) {
      if (!checkEligibility(profile, d).eligible || (k++ % 2)) continue;
      const status = stages[k % stages.length];
      const history = [{ status: 'applied', remark: 'Application submitted', by: user._id }];
      for (const s of stages.slice(1, stages.indexOf(status) + 1)) history.push({ status: s, by: officer._id });
      await Application.create({ drive: d._id, student: user._id, status, history });
    }
  }
  console.log('Seeded. Logins: admin@placemate.dev / Admin@123, officer@placemate.dev / Officer@123, student1@placemate.dev / Student@123');
  process.exit(0);
})();
