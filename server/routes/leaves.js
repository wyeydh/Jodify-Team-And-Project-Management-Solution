const router = require('express').Router();
const leave = require('../controllers/leaveController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.post('/', leave.create);
router.get('/my', leave.getMyLeaves);
router.get('/', authorize('admin', 'team_leader'), leave.getAll);
router.patch('/:id/review', authorize('admin', 'team_leader'), leave.review);

module.exports = router;
