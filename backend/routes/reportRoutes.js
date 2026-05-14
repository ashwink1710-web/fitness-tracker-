const express = require('express');
const router = express.Router();
const {
    getWeeklyReport,
    getMonthlyReport,
    getProgress,
    getStats
} = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

// All routes are protected
router.use(protect);

router.get('/weekly', getWeeklyReport);
router.get('/monthly', getMonthlyReport);
router.get('/progress', getProgress);
router.get('/stats', getStats);

module.exports = router;
