const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { validateStudent, validateId } = require('../middleware/validate');
const students = require('../controllers/studentController');

router.use(authenticate);

// Fixed paths must come before /:id
router.get('/stats', students.stats);
router.get('/departments', students.departments);

router.get('/', students.list);
router.get('/:id', validateId, students.getOne);
router.get('/:id/profile', validateId, students.profile);
router.post('/', validateStudent, students.create);
router.put('/:id', validateId, validateStudent, students.update);
router.delete('/:id', validateId, students.remove);

module.exports = router;
