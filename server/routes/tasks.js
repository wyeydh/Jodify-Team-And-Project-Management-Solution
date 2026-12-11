const router = require('express').Router();
const tasks = require('../controllers/taskController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.get('/', tasks.getAll);
router.get('/:id', tasks.getById);
router.post('/', authorize('admin', 'team_leader'), tasks.create);
router.put('/:id', tasks.update);
router.delete('/:id', authorize('admin', 'team_leader'), tasks.remove);
router.post('/:id/comments', tasks.addComment);
router.patch('/:id/status', tasks.updateStatus);

module.exports = router;
