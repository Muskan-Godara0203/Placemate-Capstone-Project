const r = require('express').Router();
const c = require('../controllers/driveController');
const { protect, staff } = require('../middleware/auth');

r.use(protect);
r.get('/', c.list);
r.get('/:id', c.getOne);
r.post('/', staff, c.create);
r.put('/:id', staff, c.update);
r.delete('/:id', staff, c.remove);
r.get('/:id/applicants', staff, c.applicants);
r.get('/:id/not-applied', staff, c.notApplied);
r.post('/:id/remind', staff, c.remind);

module.exports = r;
