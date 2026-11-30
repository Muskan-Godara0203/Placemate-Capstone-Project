const Application = require('../models/Application');
const Drive = require('../models/Drive');
const StudentProfile = require('../models/StudentProfile');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { checkEligibility, isOpen } = require('../utils/eligibility');
const { notifyMany } = require('../utils/notify');
const { STAGES, STATUSES, TIER_RANK } = require('../config/constants');

exports.apply = asyncHandler(async (req, res) => {
  const drive = await Drive.findById(req.params.driveId).lean();
  if (!drive) throw new ApiError(404, 'Drive not found');
  if (!isOpen(drive)) throw new ApiError(400, 'Applications for this drive are closed');

  const [profile, offers] = await Promise.all([
    StudentProfile.findOne({ user: req.user._id }).lean(),
    Application.find({ student: req.user._id, status: 'selected' }).populate('drive', 'tier').lean(),
  ]);
  const bestTier = offers.map((o) => o.drive?.tier).filter(Boolean).sort((a, b) => TIER_RANK[b] - TIER_RANK[a])[0];
  const { eligible, reasons } = checkEligibility(profile, drive, bestTier);
  if (!eligible) throw new ApiError(403, 'You are not eligible for this drive', reasons);

  const application = await Application.create({
    drive: drive._id,
    student: req.user._id,
    history: [{ status: 'applied', remark: 'Application submitted', by: req.user._id }],
  });
  res.status(201).json({ application });
});

exports.mine = asyncHandler(async (req, res) => {
  const applications = await Application.find({ student: req.user._id }).populate('drive').sort({ updatedAt: -1 }).lean();
  res.json({ applications: applications.filter((a) => a.drive) });
});

// forward-only pipeline; rejection is allowed at any non-final stage
async function moveStatus(app, status, remark, byId) {
  if (!STATUSES.includes(status)) throw new ApiError(400, 'Invalid status');
  if (['selected', 'rejected'].includes(app.status)) throw new ApiError(400, `Application is already ${app.status}`);
  if (status !== 'rejected' && STAGES.indexOf(status) <= STAGES.indexOf(app.status)) {
    throw new ApiError(400, 'Status can only move forward');
  }
  app.status = status;
  app.history.push({ status, remark: remark || '', by: byId });
  await app.save();

  const company = app.drive?.company || 'a company';
  const msg = { test: 'moved to the test round', interview: 'shortlisted for the interview', selected: 'selected. Congratulations!', rejected: 'not shortlisted this time' }[status];
  await notifyMany([app.student], {
    title: `${company}: ${status}`,
    message: `Your application for ${app.drive?.role || 'the role'} has been ${msg}${remark ? ` (${remark})` : ''}`,
    type: 'status',
    link: '/applications',
  });
}

exports.updateStatus = asyncHandler(async (req, res) => {
  const app = await Application.findById(req.params.id).populate('drive', 'company role');
  if (!app) throw new ApiError(404, 'Application not found');
  await moveStatus(app, req.body.status, req.body.remark, req.user._id);
  res.json({ application: app });
});

exports.bulkUpdate = asyncHandler(async (req, res) => {
  const { ids, status, remark } = req.body;
  if (!Array.isArray(ids) || !ids.length) throw new ApiError(400, 'Select at least one applicant');
  const apps = await Application.find({ _id: { $in: ids } }).populate('drive', 'company role');
  let updated = 0;
  const skipped = [];
  for (const app of apps) {
    try { await moveStatus(app, status, remark, req.user._id); updated++; } catch (e) { skipped.push(e.message); }
  }
  res.json({ updated, skipped: skipped.length });
});
