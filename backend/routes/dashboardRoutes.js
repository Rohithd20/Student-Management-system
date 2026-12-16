const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { validateDateQuery } = require('../middleware/validators');
const { dashboard } = require('../controllers/reportController');

router.get('/overview', authenticate, validateDateQuery('today'), dashboard);

module.exports = router;
