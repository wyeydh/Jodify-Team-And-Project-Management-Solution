const router = require('express').Router();
const notifications = require('../controllers/notificationController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.get('/', notifications.getAll);
router.get('/unread-count', notifications.getUnreadCount);
router.patch('/mark', notifications.mark);
router.patch('/:id/read', notifications.markRead);
router.delete('/:id', notifications.remove);

module.exports = router;
