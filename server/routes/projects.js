const router = require('express').Router();
const projects = require('../controllers/projectController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.get('/', projects.getAll);
router.get('/:id', projects.getById);
router.post('/', authorize('admin', 'team_leader'), projects.create);
router.put('/:id', authorize('admin', 'team_leader'), projects.update);
router.delete('/:id', authorize('admin'), projects.remove);

router.post('/:id/members', authorize('admin', 'team_leader'), projects.addMember);
router.delete('/:id/members/:userId', authorize('admin', 'team_leader'), projects.removeMember);

module.exports = router;
