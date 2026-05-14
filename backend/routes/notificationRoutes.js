const express = require('express');
const router = express.Router();
const {
    createReminder,
    getReminders,
    getReminder,
    updateReminder,
    deleteReminder,
    toggleReminder,
    getNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications
} = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');

// All routes are protected
router.use(protect);

// Reminder routes
router.route('/reminders')
    .get(getReminders)
    .post(createReminder);

router.route('/reminders/:id')
    .get(getReminder)
    .put(updateReminder)
    .delete(deleteReminder);

router.put('/reminders/:id/toggle', toggleReminder);

// Notification routes
router.get('/notifications', getNotifications);
router.put('/notifications/read-all', markAllAsRead);
router.delete('/notifications/clear-all', clearAllNotifications);
router.put('/notifications/:id/read', markAsRead);
router.delete('/notifications/:id', deleteNotification);

module.exports = router;
