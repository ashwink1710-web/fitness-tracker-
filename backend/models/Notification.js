const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: [true, 'Please add a notification title'],
        trim: true
    },
    message: {
        type: String,
        required: [true, 'Please add a notification message']
    },
    type: {
        type: String,
        enum: ['reminder', 'achievement', 'goal_reached', 'goal_progress', 'system', 'tip'],
        default: 'system'
    },
    isRead: {
        type: Boolean,
        default: false
    },
    relatedActivity: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Activity'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Index for efficient queries
notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
