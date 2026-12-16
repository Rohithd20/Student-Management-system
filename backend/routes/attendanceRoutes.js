const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { validateAttendanceBatch, validateDateQuery } = require('../middleware/validators');
const c = require('../controllers/attendanceController');

router.use(authenticate);
router.get('/', validateDateQuery('date'), c.forDate);
router.put('/', validateAttendanceBatch, c.save);

module.exports = router;
