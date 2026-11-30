const { BRANCHES, TIER_RANK } = require('../config/constants');

// Rule engine: returns whether a student is eligible AND the exact reasons if not
function checkEligibility(profile, drive, bestOfferTier) {
  if (!profile || profile.cgpa == null || !profile.branch) {
    return { eligible: false, reasons: ['Complete your profile (branch, CGPA and backlogs) to check eligibility'] };
  }
  const reasons = [];
  if (profile.cgpa < drive.minCgpa) reasons.push(`CGPA ${profile.cgpa} is below the required ${drive.minCgpa}`);
  if (drive.allowedBranches.length && !drive.allowedBranches.includes(profile.branch)) {
    reasons.push(`${profile.branch} is not an allowed branch (${drive.allowedBranches.join(', ')})`);
  }
  if (profile.backlogs > drive.maxBacklogs) {
    reasons.push(drive.maxBacklogs === 0 ? 'No active backlogs allowed' : `${profile.backlogs} backlogs exceed the limit of ${drive.maxBacklogs}`);
  }
  if (bestOfferTier && TIER_RANK[drive.tier] <= TIER_RANK[bestOfferTier]) {
    reasons.push(`You already hold a ${bestOfferTier} offer, only higher tiers are open to you`);
  }
  return { eligible: reasons.length === 0, reasons };
}

const isOpen = (drive) => drive.status === 'open' && new Date(drive.lastDate) >= new Date();

// The same rules expressed as a MongoDB query on StudentProfile
function eligibleStudentQuery(drive) {
  return {
    cgpa: { $gte: drive.minCgpa },
    branch: { $in: drive.allowedBranches.length ? drive.allowedBranches : BRANCHES },
    backlogs: { $lte: drive.maxBacklogs },
  };
}

module.exports = { checkEligibility, isOpen, eligibleStudentQuery };
