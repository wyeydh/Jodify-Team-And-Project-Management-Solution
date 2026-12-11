const router = require('express').Router();
const depts = require('../controllers/departmentController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.get('/', depts.getAll);
router.get('/:id', depts.getById);
router.post('/', authorize('admin'), depts.create);
router.put('/:id', authorize('admin'), depts.update);
router.delete('/:id', authorize('admin'), depts.remove);

module.exports = router;
