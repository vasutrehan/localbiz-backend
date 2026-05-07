// ─── routes/auth.js ───────────────────────────────────────
const express = require('express');
const router = express.Router();
const {
  register, login, getMe, updateProfile, updatePassword, toggleSaved, logout, uploadAvatar,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/register', register);
router.post('/login', login);
router.get('/logout', protect, logout);
router.get('/me', protect, getMe);
router.put('/updateprofile', protect, updateProfile);
router.put('/updatepassword', protect, updatePassword);
router.put('/saved/:businessId', protect, toggleSaved);
router.put('/avatar', protect, upload.single('avatar'), uploadAvatar);

module.exports = router;
