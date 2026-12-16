const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { validateId } = require('../middleware/validate');
const { validateEvent } = require('../middleware/validators');
const c = require('../controllers/crudController')(require('../models/eventModel'), 'Event');

router.use(authenticate);
router.get('/', c.list);
router.post('/', validateEvent, c.create);
router.get('/:id', validateId, c.getOne);
router.put('/:id', validateId, validateEvent, c.update);
router.delete('/:id', validateId, c.remove);

module.exports = router;
