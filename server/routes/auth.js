const router = require('express').Router();
const auth = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

router.get('/registration-status', auth.getRegistrationStatus);
router.post('/register', auth.register);
router.post('/login', auth.login);
router.post('/google', auth.googleLogin);
router.post('/microsoft', auth.microsoftLogin);
router.post('/link-provider', authenticate, auth.linkOAuthProvider);
router.get('/me', authenticate, auth.getMe);
router.put('/profile', authenticate, auth.updateProfile);
router.put('/change-password', authenticate, auth.changePassword);

module.exports = router;
