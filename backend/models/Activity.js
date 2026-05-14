const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        required: [true, 'Please specify activity type'],
        enum: ['walking', 'running', 'cycling', 'swimming', 'gym', 'yoga', 'sports', 'hiking', 'dancing', 'other']
    },
    duration: {
        type: Number, // in minutes
        required: [true, 'Please add duration'],
        min: [1, 'Duration must be at least 1 minute']
    },
    distance: {
        type: Number, // in kilometers
        default: 0
    },
    caloriesBurned: {
        type: Number,
        default: 0
    },
    steps: {
        type: Number,
        default: 0
    },
    heartRateAvg: {
        type: Number,
        min: 0,
        max: 250
    },
    heartRateMax: {
        type: Number,
        min: 0,
        max: 250
    },
    intensity: {
        type: String,
        enum: ['low', 'moderate', 'high', 'very_high'],
        default: 'moderate'
    },
    notes: {
        type: String,
        maxlength: [500, 'Notes cannot be more than 500 characters']
    },
    date: {
        type: Date,
        default: Date.now
    },
    startTime: {
        type: String
    },
    endTime: {
        type: String
    },
    location: {
        type: String
    }
}, {
    timestamps: true
});

// Calculate calories burned based on activity type and duration
activitySchema.pre('save', function(next) {
    if (!this.caloriesBurned || this.caloriesBurned === 0) {
        const caloriesPerMinute = {
            walking: 4,
            running: 10,
            cycling: 8,
            swimming: 9,
            gym: 6,
            yoga: 3,
            sports: 7,
            hiking: 6,
            dancing: 5,
            other: 5
        };
        this.caloriesBurned = Math.round(this.duration * (caloriesPerMinute[this.type] || 5));
    }
    next();
});

// Index for efficient queries
activitySchema.index({ user: 1, date: -1 });
activitySchema.index({ user: 1, type: 1 });

module.exports = mongoose.model('Activity', activitySchema);
