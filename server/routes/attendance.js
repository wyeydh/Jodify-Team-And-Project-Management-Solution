const router = require('express').Router();
const attendance = require('../controllers/attendanceController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.post('/check-in', attendance.checkIn);
router.post('/check-out', attendance.checkOut);
router.get('/today', attendance.getToday);
router.get('/my', attendance.getMyAttendance);
router.get('/', authorize('admin', 'team_leader'), attendance.getAllAttendance);

module.exports = router;
