const cron = require('node-cron');
const Drive = require('../models/Drive');
const Application = require('../models/Application');
const StudentProfile = require('../models/StudentProfile');
const { eligibleStudentQuery } = require('../utils/eligibility');
const { notifyMany } = require('../utils/notify');

// 1) close drives whose last date has passed  2) one 48-hour reminder to eligible students who have not applied
async function runJobs() {
  try {
    const now = new Date();
    const closed = await Drive.updateMany({ status: 'open', lastDate: { $lt: now } }, { status: 'closed' });
    if (closed.modifiedCount) console.log(`[cron] closed ${closed.modifiedCount} drive(s)`);

    const soon = new Date(now.getTime() + 48 * 60 * 60 * 1000);
    const drives = await Drive.find({ status: 'open', lastDate: { $gte: now, $lte: soon }, deadlineReminded: false });
    for (const d of drives) {
      const applied = await Application.distinct('student', { drive: d._id });
      const profiles = await StudentProfile.find({ ...eligibleStudentQuery(d), user: { $nin: applied } }).select('user').lean();
      await notifyMany(profiles.map((p) => p.user), {
        title: `Closing soon: ${d.company}`,
        message: `${d.role} closes within 48 hours and you have not applied yet.`,
        type: 'reminder',
        link: '/drives',
      });
      d.deadlineReminded = true;
      await d.save();
    }
  } catch (err) {
    console.error('[cron] failed:', err.message);
  }
}

function startJobs() {
  runJobs();
  cron.schedule('0 * * * *', runJobs); // every hour
}

module.exports = { startJobs, runJobs };
