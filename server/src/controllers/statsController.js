const StudentProfile = require('../models/StudentProfile');
const Application = require('../models/Application');
const Drive = require('../models/Drive');
const asyncHandler = require('../utils/asyncHandler');

exports.overview = asyncHandler(async (req, res) => {
  const [branchBase, offerStats, funnel, totalDrives, openDrives] = await Promise.all([
    // students, placed students and applications per branch
    StudentProfile.aggregate([
      { $match: { branch: { $ne: null } } },
      { $lookup: { from: 'applications', localField: 'user', foreignField: 'student', as: 'apps' } },
      { $addFields: { offers: { $size: { $filter: { input: '$apps', as: 'a', cond: { $eq: ['$$a.status', 'selected'] } } } } } },
      { $group: {
          _id: '$branch',
          students: { $sum: 1 },
          placed: { $sum: { $cond: [{ $gt: ['$offers', 0] }, 1, 0] } },
          applications: { $sum: { $size: '$apps' } },
      } },
    ]),
    // package stats + top recruiters from selected applications ($facet = two pipelines in one pass)
    Application.aggregate([
      { $match: { status: 'selected' } },
      { $lookup: { from: 'drives', localField: 'drive', foreignField: '_id', as: 'drive' } },
      { $unwind: '$drive' },
      { $lookup: { from: 'studentprofiles', localField: 'student', foreignField: 'user', as: 'profile' } },
      { $unwind: '$profile' },
      { $facet: {
          byBranch: [{ $group: { _id: '$profile.branch', avgCtc: { $avg: '$drive.ctc' }, maxCtc: { $max: '$drive.ctc' }, offers: { $sum: 1 } } }],
          topCompanies: [
            { $group: { _id: '$drive.company', selected: { $sum: 1 }, ctc: { $max: '$drive.ctc' } } },
            { $sort: { selected: -1, ctc: -1 } },
            { $limit: 5 },
          ],
      } },
    ]),
    Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Drive.countDocuments(),
    Drive.countDocuments({ status: 'open', lastDate: { $gte: new Date() } }),
  ]);

  const pkg = Object.fromEntries((offerStats[0]?.byBranch || []).map((b) => [b._id, b]));
  const byBranch = branchBase
    .map((b) => ({
      branch: b._id,
      students: b.students,
      placed: b.placed,
      applications: b.applications,
      percent: b.students ? Math.round((b.placed / b.students) * 100) : 0,
      avgCtc: pkg[b._id] ? +pkg[b._id].avgCtc.toFixed(2) : 0,
      maxCtc: pkg[b._id]?.maxCtc || 0,
      offers: pkg[b._id]?.offers || 0,
    }))
    .sort((a, b) => a.branch.localeCompare(b.branch));

  const students = byBranch.reduce((s, b) => s + b.students, 0);
  const placed = byBranch.reduce((s, b) => s + b.placed, 0);
  const allOffers = offerStats[0]?.byBranch || [];
  const maxCtc = allOffers.reduce((m, b) => Math.max(m, b.maxCtc), 0);
  const offerCount = allOffers.reduce((s, b) => s + b.offers, 0);
  const avgCtc = offerCount ? +(allOffers.reduce((s, b) => s + b.avgCtc * b.offers, 0) / offerCount).toFixed(2) : 0;

  res.json({
    totals: { students, placed, percent: students ? Math.round((placed / students) * 100) : 0, drives: totalDrives, openDrives, avgCtc, maxCtc },
    byBranch,
    topCompanies: (offerStats[0]?.topCompanies || []).map((c) => ({ company: c._id, selected: c.selected, ctc: c.ctc })),
    funnel: funnel.map((f) => ({ status: f._id, count: f.count })),
  });
});
