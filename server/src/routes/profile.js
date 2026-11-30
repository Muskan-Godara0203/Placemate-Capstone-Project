const r = require('express').Router();
const c = require('../controllers/profileController');
const { protect, authorize } = require('../middleware/auth');

r.use(protect, authorize('student'));
r.route('/').get(c.getMine).put(c.updateMine);

module.exports = r;
