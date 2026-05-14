const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const cron = require('node-cron');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Body parser
app.use(express.json());

// Enable CORS
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:5173'],
    credentials: true
}));

// Import routes
const userRoutes = require('./routes/userRoutes');
const activityRoutes = require('./routes/activityRoutes');
const reportRoutes = require('./routes/reportRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

// Mount routes
app.use('/api/users', userRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api', notificationRoutes);

// Health check route
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Fitness Tracker API is running',
        timestamp: new Date().toISOString()
    });
});

// Root route
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to Smart Fitness Tracker API',
        version: '1.0.0',
        endpoints: {
            users: '/api/users',
            activities: '/api/activities',
            reports: '/api/reports',
            reminders: '/api/reminders',
            notifications: '/api/notifications'
        }
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: 'Server Error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// Cron job to check reminders (runs every minute)
const Reminder = require('./models/Reminder');
const Notification = require('./models/Notification');

cron.schedule('* * * * *', async () => {
    try {
        const now = new Date();
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        const currentDay = days[now.getDay()];

        // Find active reminders for current time and day
        const reminders = await Reminder.find({
            isActive: true,
            time: currentTime,
            $or: [
                { days: currentDay },
                { days: { $size: 0 } },
                { isRecurring: false }
            ]
        });

        for (const reminder of reminders) {
            // Check if already triggered today
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (!reminder.lastTriggered || reminder.lastTriggered < today) {
                // Create notification
                await Notification.create({
                    user: reminder.user,
                    title: reminder.title,
                    message: reminder.message || `Time for your ${reminder.type} reminder!`,
                    type: 'reminder'
                });

                // Update last triggered
                reminder.lastTriggered = new Date();
                await reminder.save();

                console.log(`Reminder triggered: ${reminder.title} for user ${reminder.user}`);
            }
        }
    } catch (error) {
        console.error('Cron job error:', error);
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`API available at http://localhost:${PORT}`);
});
