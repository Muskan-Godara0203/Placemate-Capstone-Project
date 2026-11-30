const mongoose = require('mongoose');
const { BRANCHES, TIERS } = require('../config/constants');

const driveSchema = new mongoose.Schema(
  {
    company: { type: String, required: [true, 'Company is required'], trim: true },
    role: { type: String, required: [true, 'Role is required'], trim: true },
    description: { type: String, trim: true },
    ctc: { type: Number, min: 0, default: 0 }, // in LPA
    location: { type: String, trim: true },
    tier: { type: String, enum: TIERS, default: 'regular' },
    minCgpa: { type: Number, min: 0, max: 10, default: 0 },
    allowedBranches: { type: [{ type: String, enum: BRANCHES }], default: () => [...BRANCHES] },
    maxBacklogs: { type: Number, min: 0, default: 0 }, // 0 = no backlogs allowed
    skills: [String],
    lastDate: { type: Date, required: [true, 'Last date is required'] },
    status: { type: String, enum: ['open', 'closed'], default: 'open' },
    deadlineReminded: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

driveSchema.index({ status: 1, lastDate: 1 });
driveSchema.index({ company: 'text', role: 'text' });

module.exports = mongoose.model('Drive', driveSchema);
