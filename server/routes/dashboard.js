const router = require('express').Router();
const dashboard = require('../controllers/dashboardController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.get('/stats', dashboard.getDashboardStats);
router.get('/notifications', dashboard.getMyNotifications);
router.patch('/notifications/:id/read', dashboard.markRead);
router.patch('/notifications/read-all', dashboard.markAllRead);
router.get('/activities', authorize('admin'), dashboard.getActivityLogs);

module.exports = router;
