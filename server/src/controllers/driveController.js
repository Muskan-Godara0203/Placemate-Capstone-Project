const Drive = require('../models/Drive');
const Application = require('../models/Application');
const StudentProfile = require('../models/StudentProfile');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { checkEligibility, isOpen, eligibleStudentQuery } = require('../utils/eligibility');
const { notifyMany } = require('../utils/notify');

const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const pickDrive = (b) => {
  const d = {};
  ['company', 'role', 'description', 'location', 'tier'].forEach((k) => { if (b[k] !== undefined) d[k] = String(b[k]).trim(); });
  ['ctc', 'minCgpa', 'maxBacklogs'].forEach((k) => { if (b[k] !== undefined && b[k] !== '') d[k] = Number(b[k]); });
  if (Array.isArray(b.allowedBranches)) d.allowedBranches = b.allowedBranches;
  if (b.skills !== undefined) d.skills = Array.isArray(b.skills) ? b.skills : String(b.skills).split(',').map((s) => s.trim()).filter(Boolean);
  if (b.lastDate) { const l = new Date(b.lastDate); l.setHours(23, 59, 59, 999); d.lastDate = l; }
  if (b.status) d.status = b.status;
  return d;
};

// Students: every drive with an eligibility verdict + reasons. Staff: drives with applicant counts.
exports.list = asyncHandler(async (req, res) => {
  const drives = await Drive.find().sort({ lastDate: 1 }).lean();

  if (req.user.role !== 'student') {
    const counts = await Application.aggregate([{ $group: { _id: '$drive', n: { $sum: 1 } } }]);
    const map = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
    return res.json({ drives: drives.map((d) => ({ ...d, open: isOpen(d), applicants: map[String(d._id)] || 0 })) });
  }

  const [profile, myApps] = await Promise.all([
    StudentProfile.findOne({ user: req.user._id }).lean(),
    Application.find({ student: req.user._id }).populate('drive', 'tier').lean(),
  ]);
  const appliedMap = Object.fromEntries(myApps.map((a) => [String(a.drive?._id), a.status]));
  const rank = { regular: 1, dream: 2, superdream: 3 };
  const bestTier = myApps
    .filter((a) => a.status === 'selected' && a.drive)
    .map((a) => a.drive.tier)
    .sort((a, b) => rank[b] - rank[a])[0];

  res.json({
    drives: drives.map((d) => ({
      ...d,
      open: isOpen(d),
      applied: appliedMap[String(d._id)] || null,
      eligibility: checkEligibility(profile, d, bestTier),
    })),
  });
});

exports.getOne = asyncHandler(async (req, res) => {
  const drive = await Drive.findById(req.params.id).lean();
  if (!drive) throw new ApiError(404, 'Drive not found');
  res.json({ drive });
});

exports.create = asyncHandler(async (req, res) => {
  const drive = await Drive.create({ ...pickDrive(req.body), createdBy: req.user._id });

  // eligibility query on StudentProfile -> notify every eligible student
  const eligible = await StudentProfile.find(eligibleStudentQuery(drive)).select('user').lean();
  await notifyMany(eligible.map((p) => p.user), {
    title: `New drive: ${drive.company}`,
    message: `You are eligible for ${drive.role} (${drive.ctc} LPA). Apply before ${fmt(drive.lastDate)}.`,
    type: 'drive',
    link: '/drives',
  });
  res.status(201).json({ drive, notified: eligible.length });
});

exports.update = asyncHandler(async (req, res) => {
  const drive = await Drive.findByIdAndUpdate(req.params.id, pickDrive(req.body), { new: true, runValidators: true });
  if (!drive) throw new ApiError(404, 'Drive not found');
  res.json({ drive });
});

exports.remove = asyncHandler(async (req, res) => {
  const drive = await Drive.findByIdAndDelete(req.params.id);
  if (!drive) throw new ApiError(404, 'Drive not found');
  await Application.deleteMany({ drive: drive._id });
  res.json({ message: 'Drive deleted' });
});

const withProfiles = async (apps) => {
  const profiles = await StudentProfile.find({ user: { $in: apps.map((a) => a.student._id) } }).lean();
  const map = Object.fromEntries(profiles.map((p) => [String(p.user), p]));
  return apps.map((a) => ({ ...a, profile: map[String(a.student._id)] || {} }));
};

const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

exports.applicants = asyncHandler(async (req, res) => {
  const drive = await Drive.findById(req.params.id).lean();
  if (!drive) throw new ApiError(404, 'Drive not found');
  const filter = { drive: drive._id };
  if (req.query.status) filter.status = req.query.status;
  const apps = await withProfiles(await Application.find(filter).populate('student', 'name email').sort({ createdAt: 1 }).lean());

  if (req.query.format === 'csv') {
    const rows = [['Name', 'Email', 'Roll No', 'Branch', 'CGPA', 'Backlogs', 'Status', 'Applied On']];
    apps.forEach((a) => rows.push([a.student.name, a.student.email, a.profile.rollNo, a.profile.branch, a.profile.cgpa, a.profile.backlogs, a.status, fmt(a.createdAt)]));
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${drive.company}-applicants.csv"`);
    return res.send(rows.map((r) => r.map(csvCell).join(',')).join('\n'));
  }
  res.json({ applicants: apps });
});

// eligible students (profile query) minus those who already applied
const findNotApplied = async (drive) => {
  const applied = await Application.distinct('student', { drive: drive._id });
  return StudentProfile.find({ ...eligibleStudentQuery(drive), user: { $nin: applied } })
    .populate({ path: 'user', select: 'name email isActive' })
    .sort({ cgpa: -1 })
    .lean();
};

exports.notApplied = asyncHandler(async (req, res) => {
  const drive = await Drive.findById(req.params.id).lean();
  if (!drive) throw new ApiError(404, 'Drive not found');
  const students = (await findNotApplied(drive)).filter((p) => p.user?.isActive);
  res.json({ students });
});

exports.remind = asyncHandler(async (req, res) => {
  const drive = await Drive.findById(req.params.id).lean();
  if (!drive) throw new ApiError(404, 'Drive not found');
  if (!isOpen(drive)) throw new ApiError(400, 'This drive is closed');
  const students = (await findNotApplied(drive)).filter((p) => p.user?.isActive);
  const count = await notifyMany(students.map((p) => p.user._id), {
    title: `Reminder: ${drive.company} closes ${fmt(drive.lastDate)}`,
    message: `You are eligible for ${drive.role} but have not applied yet.`,
    type: 'reminder',
    link: '/drives',
  });
  res.json({ reminded: count });
});
