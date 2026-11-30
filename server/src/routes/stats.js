const r = require('express').Router();
const c = require('../controllers/statsController');
const { protect, staff } = require('../middleware/auth');

r.get('/overview', protect, staff, c.overview);

module.exports = r;
