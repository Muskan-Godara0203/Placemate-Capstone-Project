const StudentProfile = require('../models/StudentProfile');
const asyncHandler = require('../utils/asyncHandler');

exports.getMine = asyncHandler(async (req, res) => {
  const profile = await StudentProfile.findOne({ user: req.user._id }).lean();
  res.json({ profile: profile || {} });
});

exports.updateMine = asyncHandler(async (req, res) => {
  const { rollNo, branch, cgpa, backlogs, graduationYear, phone, skills } = req.body;
  const update = {};
  if (rollNo) update.rollNo = String(rollNo).trim();
  if (branch) update.branch = branch;
  if (cgpa !== undefined && cgpa !== '') update.cgpa = Number(cgpa);
  if (backlogs !== undefined && backlogs !== '') update.backlogs = Number(backlogs);
  if (graduationYear) update.graduationYear = Number(graduationYear);
  if (phone !== undefined) update.phone = phone;
  if (skills !== undefined) {
    update.skills = Array.isArray(skills) ? skills : String(skills).split(',').map((s) => s.trim()).filter(Boolean);
  }
  const profile = await StudentProfile.findOneAndUpdate({ user: req.user._id }, update, {
    new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true,
  });
  res.json({ profile });
});
