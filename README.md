# Smart Fitness Tracking System

A comprehensive fitness tracking application with active monitoring capabilities. Built with React, Node.js, and MongoDB.

## Features

### Module 1: User Management
- User registration and authentication (JWT-based)
- Profile management (personal details, fitness goals)
- Secure password handling with bcrypt
- Goal settings (daily steps, calories)

### Module 2: Activity Tracking
- Log various activity types (walking, running, cycling, swimming, gym, yoga, etc.)
- Track duration, distance, steps, and calories burned
- Auto-calculate calories based on activity type
- Filter and search activities by type and date range
- Edit and delete activities

### Module 3: Data Analysis and Reports
- **Dashboard**: Real-time today's summary with progress indicators
- **Weekly Reports**: Daily breakdown charts for calories and steps
- **Monthly Reports**: Activity distribution pie charts, weekly comparisons
- **Progress Overview**: Goal completion rates, personalized recommendations
- **Statistics**: Streaks, activity rates, best days

### Module 4: Notifications and Reminders
- Create custom reminders (workout, water, meal, sleep, medication)
- Set recurring reminders for specific days
- Toggle reminders on/off
- Automatic notifications for goal achievements
- Mark notifications as read, clear all functionality
- Cron-based reminder system for time-based alerts

## Tech Stack

- **Frontend**: React 18, React Router v6, Recharts, React Icons, date-fns
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Scheduling**: node-cron for reminder notifications

## Project Structure

```
fitness-tracker/
├── backend/
│   ├── config/
│   │   └── db.js           # MongoDB connection
│   ├── controllers/
│   │   ├── userController.js
│   │   ├── activityController.js
│   │   ├── reportController.js
│   │   └── notificationController.js
│   ├── middleware/
│   │   └── auth.js         # JWT authentication
│   ├── models/
│   │   ├── User.js
│   │   ├── Activity.js
│   │   ├── Reminder.js
│   │   └── Notification.js
│   ├── routes/
│   │   ├── userRoutes.js
│   │   ├── activityRoutes.js
│   │   ├── reportRoutes.js
│   │   └── notificationRoutes.js
│   ├── .env
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   └── Layout.js
    │   ├── context/
    │   │   └── AuthContext.js
    │   ├── pages/
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   ├── Dashboard.js
    │   │   ├── Activities.js
    │   │   ├── Reports.js
    │   │   ├── Notifications.js
    │   │   └── Profile.js
    │   ├── services/
    │   │   └── api.js
    │   ├── App.js
    │   ├── index.js
    │   └── index.css
    └── package.json
```

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

## Installation & Setup

### 1. Clone or navigate to the project

```bash
cd C:\Projects\fitness-tracker
```

### 2. Setup Backend

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Configure environment variables
# Edit .env file and update:
# - MONGODB_URI (your MongoDB connection string)
# - JWT_SECRET (change to a secure random string for production)

# Start the backend server
npm run dev
```

The backend will run on `http://localhost:5000`

### 3. Setup Frontend

```bash
# Open a new terminal and navigate to frontend folder
cd C:\Projects\fitness-tracker\frontend

# Install dependencies
npm install

# Start the frontend development server
npm start
```

The frontend will run on `http://localhost:3000`

### 4. Setup MongoDB

**Option A: Local MongoDB**
- Install MongoDB Community Edition
- Start MongoDB service
- The app will connect to `mongodb://localhost:27017/fitness_tracker`

**Option B: MongoDB Atlas (Cloud)**
- Create a free account at https://www.mongodb.com/atlas
- Create a cluster and get the connection string
- Update `MONGODB_URI` in `backend/.env`

## API Endpoints

### User Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/users/register | Register a new user |
| POST | /api/users/login | Login user |
| GET | /api/users/me | Get current user profile |
| PUT | /api/users/profile | Update user profile |
| PUT | /api/users/password | Update password |
| DELETE | /api/users/me | Delete account |

### Activity Tracking
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/activities | Get all activities (with filters) |
| POST | /api/activities | Create new activity |
| GET | /api/activities/:id | Get single activity |
| PUT | /api/activities/:id | Update activity |
| DELETE | /api/activities/:id | Delete activity |
| GET | /api/activities/today/summary | Get today's summary |

### Reports & Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/reports/weekly | Get weekly report |
| GET | /api/reports/monthly | Get monthly report |
| GET | /api/reports/progress | Get progress overview |
| GET | /api/reports/stats | Get activity statistics |

### Notifications & Reminders
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/reminders | Get all reminders |
| POST | /api/reminders | Create reminder |
| PUT | /api/reminders/:id | Update reminder |
| DELETE | /api/reminders/:id | Delete reminder |
| PUT | /api/reminders/:id/toggle | Toggle reminder status |
| GET | /api/notifications | Get all notifications |
| PUT | /api/notifications/:id/read | Mark as read |
| PUT | /api/notifications/read-all | Mark all as read |
| DELETE | /api/notifications/clear-all | Clear all notifications |

## Usage Guide

1. **Register/Login**: Create an account with your fitness details
2. **Dashboard**: View today's progress and weekly trends
3. **Log Activities**: Add workouts with duration, distance, steps
4. **View Reports**: Analyze your fitness data with charts and insights
5. **Set Reminders**: Create reminders for workouts, hydration, etc.
6. **Track Progress**: Monitor goal completion and get recommendations

## Environment Variables

### Backend (.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/fitness_tracker
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d
```

## Screenshots

The application includes:
- Modern, responsive UI with sidebar navigation
- Interactive charts and graphs (bar charts, line charts, pie charts)
- Progress indicators with goal tracking
- Activity badges with color coding
- Modal forms for data entry
- Toast notifications for user feedback

## Security Features

- Passwords hashed with bcrypt
- JWT token-based authentication
- Protected API routes with middleware
- Input validation and sanitization
- CORS configuration

## Future Enhancements

- Push notifications (web push, email)
- Social features (friends, challenges)
- Integration with fitness devices/wearables
- Export data to CSV/PDF
- Dark mode theme
- Mobile app (React Native)

## License

MIT License

## Support

For issues or questions, please create an issue in the repository.
