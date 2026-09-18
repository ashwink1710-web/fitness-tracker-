const express = require('express');
const router = express.Router();
const {
    createActivity,
    getActivities,
    getActivity,
    updateActivity,
    deleteActivity,
    getTodaySummary
} = require('../controllers/activityController');
const { protect } = require('../middleware/auth');

// All routes are protected
router.use(protect);

router.route('/')
    .get(getActivities)
    .post(createActivity);

router.get('/today/summary', getTodaySummary);

router.route('/:id')
    .get(getActivity)
    .put(updateActivity)
    .delete(deleteActivity);

module.exports = router;
