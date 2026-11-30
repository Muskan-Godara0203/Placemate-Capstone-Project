const r = require('express').Router();
const c = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

r.use(protect, authorize('admin'));
r.get('/users', c.listUsers);
r.patch('/users/:id', c.updateUser);

module.exports = r;
