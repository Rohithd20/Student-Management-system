const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { validateDateQuery } = require('../middleware/validators');
const c = require('../controllers/reportController');

router.use(authenticate);
router.get('/overview', validateDateQuery('from', 'to'), c.overview);
router.get('/students.csv', validateDateQuery('from', 'to'), c.studentsCsv);

module.exports = router;
