const r = require('express').Router();
const c = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');

r.use(protect);
r.get('/', c.list);
r.patch('/read-all', c.readAll);
r.patch('/:id/read', c.readOne);

module.exports = r;
