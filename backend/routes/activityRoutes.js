const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { validateId } = require('../middleware/validate');
const { validateActivity, validateDateQuery } = require('../middleware/validators');

// Optional ?from=YYYY-MM-DD limits the list to that day and later
const c = require('../controllers/crudController')(require('../models/activityModel'), 'Activity',
  (req) => (req.query.from ? { where: 'WHERE activity_date >= ?', params: [req.query.from] } : {}));

router.use(authenticate);
router.get('/', validateDateQuery('from'), c.list);
router.post('/', validateActivity, c.create);
router.get('/:id', validateId, c.getOne);
router.put('/:id', validateId, validateActivity, c.update);
router.delete('/:id', validateId, c.remove);

module.exports = router;
