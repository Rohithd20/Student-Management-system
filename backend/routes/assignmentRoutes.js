const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { validateId } = require('../middleware/validate');
const { validateAssignment, validateSubmissions } = require('../middleware/validators');
const c = require('../controllers/assignmentController');

router.use(authenticate);
router.get('/', c.list);
router.post('/', validateAssignment, c.create);
router.get('/:id', validateId, c.getOne);
router.put('/:id', validateId, validateAssignment, c.update);
router.delete('/:id', validateId, c.remove);
router.get('/:id/submissions', validateId, c.getSubmissions);
router.put('/:id/submissions', validateId, validateSubmissions, c.saveSubmissions);

module.exports = router;
