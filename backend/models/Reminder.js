const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: [true, 'Please add a reminder title'],
        trim: true,
        maxlength: [100, 'Title cannot be more than 100 characters']
    },
    message: {
        type: String,
        maxlength: [500, 'Message cannot be more than 500 characters']
    },
    type: {
        type: String,
        enum: ['workout', 'water', 'meal', 'medication', 'sleep', 'custom'],
        default: 'workout'
    },
    time: {
        type: String, // HH:MM format
        required: [true, 'Please add reminder time']
    },
    days: [{
        type: String,
        enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
    }],
    isActive: {
        type: Boolean,
        default: true
    },
    isRecurring: {
        type: Boolean,
        default: true
    },
    lastTriggered: {
        type: Date
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Index for efficient queries
reminderSchema.index({ user: 1, isActive: 1 });

module.exports = mongoose.model('Reminder', reminderSchema);
