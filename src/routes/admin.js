const express = require('express');
const router = express.Router();
const {
  getDashboardStats, getUsers, updateUser, getAllBusinesses, moderateReview,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/users', getUsers);
router.put('/users/:id', updateUser);
router.get('/businesses', getAllBusinesses);
router.put('/reviews/:id', moderateReview);

module.exports = router;
