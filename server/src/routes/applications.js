const r = require('express').Router();
const c = require('../controllers/applicationController');
const { protect, authorize, staff } = require('../middleware/auth');

r.use(protect);
r.get('/mine', authorize('student'), c.mine);
r.post('/:driveId/apply', authorize('student'), c.apply);
r.patch('/bulk-status', staff, c.bulkUpdate);
r.patch('/:id/status', staff, c.updateStatus);

module.exports = r;
