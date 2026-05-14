const Activity = require('../models/Activity');
const User = require('../models/User');

// @desc    Get weekly report
// @route   GET /api/reports/weekly
// @access  Private
exports.getWeeklyReport = async (req, res) => {
    try {
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - 7);

        const activities = await Activity.find({
            user: req.user.id,
            date: { $gte: startDate, $lte: endDate }
        }).sort({ date: 1 });

        // Group by day
        const dailyStats = {};
        for (let i = 0; i < 7; i++) {
            const date = new Date(startDate);
            date.setDate(date.getDate() + i);
            const dateStr = date.toISOString().split('T')[0];
            dailyStats[dateStr] = {
                date: dateStr,
                calories: 0,
                steps: 0,
                duration: 0,
                distance: 0,
                activities: 0
            };
        }

        activities.forEach(activity => {
            const dateStr = activity.date.toISOString().split('T')[0];
            if (dailyStats[dateStr]) {
                dailyStats[dateStr].calories += activity.caloriesBurned;
                dailyStats[dateStr].steps += activity.steps;
                dailyStats[dateStr].duration += activity.duration;
                dailyStats[dateStr].distance += activity.distance;
                dailyStats[dateStr].activities += 1;
            }
        });

        const report = {
            period: 'weekly',
            startDate: startDate.toISOString().split('T')[0],
            endDate: endDate.toISOString().split('T')[0],
            totalActivities: activities.length,
            totalCalories: activities.reduce((sum, a) => sum + a.caloriesBurned, 0),
            totalSteps: activities.reduce((sum, a) => sum + a.steps, 0),
            totalDuration: activities.reduce((sum, a) => sum + a.duration, 0),
            totalDistance: activities.reduce((sum, a) => sum + a.distance, 0),
            averageCaloriesPerDay: Math.round(activities.reduce((sum, a) => sum + a.caloriesBurned, 0) / 7),
            averageStepsPerDay: Math.round(activities.reduce((sum, a) => sum + a.steps, 0) / 7),
            dailyBreakdown: Object.values(dailyStats)
        };

        res.status(200).json({
            success: true,
            data: report
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get monthly report
// @route   GET /api/reports/monthly
// @access  Private
exports.getMonthlyReport = async (req, res) => {
    try {
        const { month, year } = req.query;
        const currentDate = new Date();
        const targetMonth = month ? parseInt(month) - 1 : currentDate.getMonth();
        const targetYear = year ? parseInt(year) : currentDate.getFullYear();

        const startDate = new Date(targetYear, targetMonth, 1);
        const endDate = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59);

        const activities = await Activity.find({
            user: req.user.id,
            date: { $gte: startDate, $lte: endDate }
        }).sort({ date: 1 });

        // Group by activity type
        const activityByType = {};
        activities.forEach(activity => {
            if (!activityByType[activity.type]) {
                activityByType[activity.type] = {
                    type: activity.type,
                    count: 0,
                    totalDuration: 0,
                    totalCalories: 0,
                    totalDistance: 0
                };
            }
            activityByType[activity.type].count += 1;
            activityByType[activity.type].totalDuration += activity.duration;
            activityByType[activity.type].totalCalories += activity.caloriesBurned;
            activityByType[activity.type].totalDistance += activity.distance;
        });

        // Weekly breakdown
        const weeks = [];
        let weekStart = new Date(startDate);
        while (weekStart <= endDate) {
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekEnd.getDate() + 6);
            if (weekEnd > endDate) weekEnd.setTime(endDate.getTime());

            const weekActivities = activities.filter(a => 
                a.date >= weekStart && a.date <= weekEnd
            );

            weeks.push({
                weekStart: weekStart.toISOString().split('T')[0],
                weekEnd: weekEnd.toISOString().split('T')[0],
                activities: weekActivities.length,
                calories: weekActivities.reduce((sum, a) => sum + a.caloriesBurned, 0),
                steps: weekActivities.reduce((sum, a) => sum + a.steps, 0),
                duration: weekActivities.reduce((sum, a) => sum + a.duration, 0)
            });

            weekStart = new Date(weekEnd);
            weekStart.setDate(weekStart.getDate() + 1);
        }

        const daysInMonth = endDate.getDate();
        const report = {
            period: 'monthly',
            month: targetMonth + 1,
            year: targetYear,
            totalActivities: activities.length,
            totalCalories: activities.reduce((sum, a) => sum + a.caloriesBurned, 0),
            totalSteps: activities.reduce((sum, a) => sum + a.steps, 0),
            totalDuration: activities.reduce((sum, a) => sum + a.duration, 0),
            totalDistance: activities.reduce((sum, a) => sum + a.distance, 0),
            averageCaloriesPerDay: Math.round(activities.reduce((sum, a) => sum + a.caloriesBurned, 0) / daysInMonth),
            averageStepsPerDay: Math.round(activities.reduce((sum, a) => sum + a.steps, 0) / daysInMonth),
            activeDays: new Set(activities.map(a => a.date.toISOString().split('T')[0])).size,
            activityByType: Object.values(activityByType),
            weeklyBreakdown: weeks
        };

        res.status(200).json({
            success: true,
            data: report
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get progress towards goals
// @route   GET /api/reports/progress
// @access  Private
exports.getProgress = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        
        // Get last 30 days of activities
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - 30);

        const activities = await Activity.find({
            user: req.user.id,
            date: { $gte: startDate, $lte: endDate }
        });

        // Calculate averages
        const totalCalories = activities.reduce((sum, a) => sum + a.caloriesBurned, 0);
        const totalSteps = activities.reduce((sum, a) => sum + a.steps, 0);
        const avgCaloriesPerDay = Math.round(totalCalories / 30);
        const avgStepsPerDay = Math.round(totalSteps / 30);

        // Days goals were met
        const dailyStats = {};
        activities.forEach(activity => {
            const dateStr = activity.date.toISOString().split('T')[0];
            if (!dailyStats[dateStr]) {
                dailyStats[dateStr] = { calories: 0, steps: 0 };
            }
            dailyStats[dateStr].calories += activity.caloriesBurned;
            dailyStats[dateStr].steps += activity.steps;
        });

        let daysCalorieGoalMet = 0;
        let daysStepGoalMet = 0;
        Object.values(dailyStats).forEach(day => {
            if (day.calories >= user.dailyCalorieGoal) daysCalorieGoalMet++;
            if (day.steps >= user.dailyStepGoal) daysStepGoalMet++;
        });

        const progress = {
            user: {
                fitnessGoal: user.fitnessGoal,
                dailyCalorieGoal: user.dailyCalorieGoal,
                dailyStepGoal: user.dailyStepGoal
            },
            last30Days: {
                totalActivities: activities.length,
                totalCalories,
                totalSteps,
                avgCaloriesPerDay,
                avgStepsPerDay,
                activeDays: Object.keys(dailyStats).length,
                daysCalorieGoalMet,
                daysStepGoalMet,
                calorieGoalCompletionRate: Math.round((daysCalorieGoalMet / 30) * 100),
                stepGoalCompletionRate: Math.round((daysStepGoalMet / 30) * 100)
            },
            recommendations: generateRecommendations(user, avgCaloriesPerDay, avgStepsPerDay, activities.length)
        };

        res.status(200).json({
            success: true,
            data: progress
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Get activity statistics
// @route   GET /api/reports/stats
// @access  Private
exports.getStats = async (req, res) => {
    try {
        const { period = '30' } = req.query;
        const daysBack = parseInt(period);

        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - daysBack);

        const activities = await Activity.find({
            user: req.user.id,
            date: { $gte: startDate, $lte: endDate }
        });

        // Most common activity type
        const typeCounts = {};
        activities.forEach(a => {
            typeCounts[a.type] = (typeCounts[a.type] || 0) + 1;
        });
        const mostCommonType = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0];

        // Best day
        const dailyCalories = {};
        activities.forEach(a => {
            const dateStr = a.date.toISOString().split('T')[0];
            dailyCalories[dateStr] = (dailyCalories[dateStr] || 0) + a.caloriesBurned;
        });
        const bestDay = Object.entries(dailyCalories).sort((a, b) => b[1] - a[1])[0];

        // Streaks
        const sortedDates = [...new Set(activities.map(a => a.date.toISOString().split('T')[0]))].sort();
        let currentStreak = 0;
        let longestStreak = 0;
        let tempStreak = 1;

        for (let i = 1; i < sortedDates.length; i++) {
            const prevDate = new Date(sortedDates[i - 1]);
            const currDate = new Date(sortedDates[i]);
            const diffDays = Math.round((currDate - prevDate) / (1000 * 60 * 60 * 24));

            if (diffDays === 1) {
                tempStreak++;
            } else {
                longestStreak = Math.max(longestStreak, tempStreak);
                tempStreak = 1;
            }
        }
        longestStreak = Math.max(longestStreak, tempStreak);

        // Check if streak is current
        if (sortedDates.length > 0) {
            const lastActivityDate = new Date(sortedDates[sortedDates.length - 1]);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const diffFromToday = Math.round((today - lastActivityDate) / (1000 * 60 * 60 * 24));
            if (diffFromToday <= 1) {
                currentStreak = tempStreak;
            }
        }

        const stats = {
            period: `${daysBack} days`,
            totalActivities: activities.length,
            totalCalories: activities.reduce((sum, a) => sum + a.caloriesBurned, 0),
            totalSteps: activities.reduce((sum, a) => sum + a.steps, 0),
            totalDuration: activities.reduce((sum, a) => sum + a.duration, 0),
            totalDistance: Math.round(activities.reduce((sum, a) => sum + a.distance, 0) * 100) / 100,
            mostCommonActivity: mostCommonType ? { type: mostCommonType[0], count: mostCommonType[1] } : null,
            bestDay: bestDay ? { date: bestDay[0], calories: bestDay[1] } : null,
            currentStreak,
            longestStreak,
            activeDays: sortedDates.length,
            activityRate: Math.round((sortedDates.length / daysBack) * 100)
        };

        res.status(200).json({
            success: true,
            data: stats
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Helper function to generate recommendations
function generateRecommendations(user, avgCalories, avgSteps, totalActivities) {
    const recommendations = [];

    if (avgSteps < user.dailyStepGoal * 0.5) {
        recommendations.push({
            type: 'steps',
            message: 'Try to increase your daily steps. Consider taking short walks during breaks.',
            priority: 'high'
        });
    } else if (avgSteps < user.dailyStepGoal * 0.8) {
        recommendations.push({
            type: 'steps',
            message: 'You\'re close to your step goal! A 15-minute walk can help you reach it.',
            priority: 'medium'
        });
    }

    if (totalActivities < 10) {
        recommendations.push({
            type: 'consistency',
            message: 'Try to be more consistent with your workouts. Aim for at least 3-4 activities per week.',
            priority: 'high'
        });
    }

    if (user.fitnessGoal === 'weight_loss' && avgCalories < 300) {
        recommendations.push({
            type: 'calories',
            message: 'To support weight loss, try to burn at least 300-500 calories per day through exercise.',
            priority: 'medium'
        });
    }

    if (recommendations.length === 0) {
        recommendations.push({
            type: 'general',
            message: 'Great job! Keep up the good work and maintain your fitness routine.',
            priority: 'low'
        });
    }

    return recommendations;
}
