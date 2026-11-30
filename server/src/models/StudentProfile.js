const mongoose = require('mongoose');
const { BRANCHES } = require('../config/constants');

const profileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    rollNo: { type: String, trim: true, uppercase: true },
    branch: { type: String, enum: BRANCHES },
    cgpa: { type: Number, min: 0, max: 10 },
    backlogs: { type: Number, min: 0, default: 0 },
    graduationYear: Number,
    phone: String,
    skills: [String],
  },
  { timestamps: true }
);

profileSchema.index({ branch: 1, cgpa: -1 });
profileSchema.index({ rollNo: 1 }, { unique: true, partialFilterExpression: { rollNo: { $type: 'string' } } });

module.exports = mongoose.model('StudentProfile', profileSchema);
