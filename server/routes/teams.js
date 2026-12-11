const router = require('express').Router();
const teams = require('../controllers/teamController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.get('/my-team', teams.getMyTeam);
router.get('/', teams.getAll);
router.get('/:id', teams.getById);
router.post('/', authorize('admin', 'team_leader'), teams.create);
router.put('/:id', authorize('admin', 'team_leader'), teams.update);
router.delete('/:id', authorize('admin'), teams.remove);
router.post('/:id/members', authorize('admin', 'team_leader'), teams.addMember);
router.delete('/:id/members/:userId', authorize('admin', 'team_leader'), teams.removeMember);

module.exports = router;
