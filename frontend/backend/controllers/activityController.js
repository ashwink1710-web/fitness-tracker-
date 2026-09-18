const Activity = require('../models/Activity');
const Notification = require('../models/Notification');
const User = require('../models/User');

// @desc    Create new activity
// @route   POST /api/activities
// @access  Private
exports.createActivity = async (req, res) => {
    try {
        req.body.user = req.user.id;
        const activity = await Activity.create(req.body);

        // Check if daily goal is reached and create notification
        await checkAndNotifyGoals(req.user.id);

        res.status(201).json({
            success: true,
            data: activity
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get all activities for user
// @route   GET /api/activities
// @access  Private
exports.getActivities = async (req, res) => {
    try {
        const { type, startDate, endDate, limit = 50, page = 1 } = req.query;
        
        let query = { user: req.user.id };

        if (type) {
            query.type = type;
        }

        if (startDate || endDate) {
            query.date = {};
            if (startDate) query.date.$gte = new Date(startDate);
            if (endDate) query.date.$lte = new Date(endDate);
        }

        const skip = (page - 1) * limit;

        const activities = await Activity.find(query)
            .sort({ date: -1 })
            .limit(parseInt(limit))
            .skip(skip);

        const total = await Activity.countDocuments(query);

        res.status(200).json({
            success: true,
            count: activities.length,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / limit),
            data: activities
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get single activity
// @route   GET /api/activities/:id
// @access  Private
exports.getActivity = async (req, res) => {
    try {
        const activity = await Activity.findById(req.params.id);

        if (!activity) {
            return res.status(404).json({
                success: false,
                message: 'Activity not found'
            });
        }

        // Make sure user owns the activity
        if (activity.user.toString() !== req.user.id) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to access this activity'
            });
        }

        res.status(200).json({
            success: true,
            data: activity
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Update activity
// @route   PUT /api/activities/:id
// @access  Private
exports.updateActivity = async (req, res) => {
    try {
        let activity = await Activity.findById(req.params.id);

        if (!activity) {
            return res.status(404).json({
                success: false,
                message: 'Activity not found'
            });
        }

        // Make sure user owns the activity
        if (activity.user.toString() !== req.user.id) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to update this activity'
            });
        }

        activity = await Activity.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({
            success: true,
            data: activity
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Delete activity
// @route   DELETE /api/activities/:id
// @access  Private
exports.deleteActivity = async (req, res) => {
    try {
        const activity = await Activity.findById(req.params.id);

        if (!activity) {
            return res.status(404).json({
                success: false,
                message: 'Activity not found'
            });
        }

        // Make sure user owns the activity
        if (activity.user.toString() !== req.user.id) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to delete this activity'
            });
        }

        await activity.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Activity deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get today's activities summary
// @route   GET /api/activities/today/summary
// @access  Private
exports.getTodaySummary = async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const activities = await Activity.find({
            user: req.user.id,
            date: { $gte: today, $lt: tomorrow }
        });

        const user = await User.findById(req.user.id);

        const summary = {
            totalActivities: activities.length,
            totalDuration: activities.reduce((sum, a) => sum + a.duration, 0),
            totalCalories: activities.reduce((sum, a) => sum + a.caloriesBurned, 0),
            totalSteps: activities.reduce((sum, a) => sum + a.steps, 0),
            totalDistance: activities.reduce((sum, a) => sum + a.distance, 0),
            calorieGoal: user.dailyCalorieGoal,
            stepGoal: user.dailyStepGoal,
            calorieProgress: Math.round((activities.reduce((sum, a) => sum + a.caloriesBurned, 0) / user.dailyCalorieGoal) * 100),
            stepProgress: Math.round((activities.reduce((sum, a) => sum + a.steps, 0) / user.dailyStepGoal) * 100)
        };

        res.status(200).json({
            success: true,
            data: summary
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Helper function to check goals and create notifications
async function checkAndNotifyGoals(userId) {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const activities = await Activity.find({
            user: userId,
            date: { $gte: today, $lt: tomorrow }
        });

        const user = await User.findById(userId);
        const totalSteps = activities.reduce((sum, a) => sum + a.steps, 0);
        const totalCalories = activities.reduce((sum, a) => sum + a.caloriesBurned, 0);

        // Check step goal
        if (totalSteps >= user.dailyStepGoal) {
            const existingNotification = await Notification.findOne({
                user: userId,
                type: 'goal_reached',
                title: 'Daily Step Goal Reached!',
                createdAt: { $gte: today }
            });

            if (!existingNotification) {
                await Notification.create({
                    user: userId,
                    title: 'Daily Step Goal Reached!',
                    message: `Congratulations! You've reached your daily step goal of ${user.dailyStepGoal} steps!`,
                    type: 'goal_reached'
                });
            }
        }

        // Check calorie goal
        if (totalCalories >= user.dailyCalorieGoal) {
            const existingNotification = await Notification.findOne({
                user: userId,
                type: 'goal_reached',
                title: 'Daily Calorie Goal Reached!',
                createdAt: { $gte: today }
            });

            if (!existingNotification) {
                await Notification.create({
                    user: userId,
                    title: 'Daily Calorie Goal Reached!',
                    message: `Great job! You've burned ${totalCalories} calories today, reaching your goal!`,
                    type: 'goal_reached'
                });
            }
        }
    } catch (error) {
        console.error('Error checking goals:', error);
    }
}
