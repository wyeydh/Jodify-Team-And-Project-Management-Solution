const router = require('express').Router();
const users = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.get('/', authorize('admin'), users.getAll);
router.get('/:id', users.getById);
router.post('/', authorize('admin'), users.create);
router.put('/:id', authorize('admin'), users.update);
router.delete('/:id', authorize('admin'), users.remove);

module.exports = router;
