import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { activityAPI, reportAPI } from '../services/api';
import { FiZap, FiTarget, FiClock, FiActivity, FiTrendingUp, FiPlus } from 'react-icons/fi';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { format } from 'date-fns';

const Dashboard = () => {
    const { user } = useAuth();
    const [todaySummary, setTodaySummary] = useState(null);
    const [weeklyReport, setWeeklyReport] = useState(null);
    const [recentActivities, setRecentActivities] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [summaryRes, weeklyRes, activitiesRes] = await Promise.all([
                activityAPI.getTodaySummary(),
                reportAPI.getWeekly(),
                activityAPI.getAll({ limit: 5 })
            ]);

            setTodaySummary(summaryRes.data.data);
            setWeeklyReport(weeklyRes.data.data);
            setRecentActivities(activitiesRes.data.data);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
            </div>
        );
    }

    const stats = [
        {
            icon: FiZap,
            label: 'Calories Burned',
            value: todaySummary?.totalCalories || 0,
            goal: todaySummary?.calorieGoal || 2000,
            progress: todaySummary?.calorieProgress || 0,
            unit: 'kcal',
            iconClass: 'calories'
        },
        {
            icon: FiTarget,
            label: 'Steps',
            value: todaySummary?.totalSteps || 0,
            goal: todaySummary?.stepGoal || 10000,
            progress: todaySummary?.stepProgress || 0,
            unit: 'steps',
            iconClass: 'steps'
        },
        {
            icon: FiClock,
            label: 'Active Time',
            value: todaySummary?.totalDuration || 0,
            unit: 'mins',
            iconClass: 'duration'
        },
        {
            icon: FiActivity,
            label: 'Distance',
            value: (todaySummary?.totalDistance || 0).toFixed(2),
            unit: 'km',
            iconClass: 'distance'
        }
    ];

    return (
        <div>
            <div className="header">
                <div>
                    <h1>Welcome back, {user?.name?.split(' ')[0]}!</h1>
                    <p style={{ color: 'var(--gray)' }}>
                        {format(new Date(), 'EEEE, MMMM d, yyyy')}
                    </p>
                </div>
                <Link to="/activities" className="btn btn-primary">
                    <FiPlus /> Log Activity
                </Link>
            </div>

            {/* Today's Stats */}
            <div className="stats-grid">
                {stats.map((stat, index) => (
                    <div key={index} className="stat-card">
                        <div className={`stat-icon ${stat.iconClass}`}>
                            <stat.icon />
                        </div>
                        <div className="stat-content">
                            <h3>{stat.value} <span style={{ fontSize: '0.875rem', fontWeight: 400 }}>{stat.unit}</span></h3>
                            <p>{stat.label}</p>
                            {stat.progress !== undefined && (
                                <div className="stat-progress">
                                    <div className="progress-bar">
                                        <div 
                                            className="progress-fill" 
                                            style={{ width: `${Math.min(stat.progress, 100)}%` }}
                                        ></div>
                                    </div>
                                    <p style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>
                                        {stat.progress}% of {stat.goal} {stat.unit}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts */}
            <div className="charts-grid">
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Weekly Calories</h3>
                        <FiTrendingUp style={{ color: 'var(--gray)' }} />
                    </div>
                    <div style={{ height: 250 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={weeklyReport?.dailyBreakdown || []}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                                <XAxis 
                                    dataKey="date" 
                                    tickFormatter={(date) => format(new Date(date), 'EEE')}
                                    stroke="#6B7280"
                                    fontSize={12}
                                />
                                <YAxis stroke="#6B7280" fontSize={12} />
                                <Tooltip 
                                    formatter={(value) => [`${value} kcal`, 'Calories']}
                                    labelFormatter={(date) => format(new Date(date), 'MMM d, yyyy')}
                                />
                                <Bar dataKey="calories" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Weekly Steps</h3>
                        <FiTrendingUp style={{ color: 'var(--gray)' }} />
                    </div>
                    <div style={{ height: 250 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={weeklyReport?.dailyBreakdown || []}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                                <XAxis 
                                    dataKey="date" 
                                    tickFormatter={(date) => format(new Date(date), 'EEE')}
                                    stroke="#6B7280"
                                    fontSize={12}
                                />
                                <YAxis stroke="#6B7280" fontSize={12} />
                                <Tooltip 
                                    formatter={(value) => [`${value} steps`, 'Steps']}
                                    labelFormatter={(date) => format(new Date(date), 'MMM d, yyyy')}
                                />
                                <Line 
                                    type="monotone" 
                                    dataKey="steps" 
                                    stroke="#10B981" 
                                    strokeWidth={2}
                                    dot={{ fill: '#10B981' }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Recent Activities */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">Recent Activities</h3>
                    <Link to="/activities" className="btn btn-secondary btn-sm">View All</Link>
                </div>
                {recentActivities.length === 0 ? (
                    <div className="empty-state">
                        <FiActivity />
                        <h3>No activities yet</h3>
                        <p>Start logging your workouts to see them here</p>
                    </div>
                ) : (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Activity</th>
                                    <th>Duration</th>
                                    <th>Calories</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentActivities.map(activity => (
                                    <tr key={activity._id}>
                                        <td>
                                            <span className={`activity-badge ${activity.type}`}>
                                                {activity.type}
                                            </span>
                                        </td>
                                        <td>{activity.duration} mins</td>
                                        <td>{activity.caloriesBurned} kcal</td>
                                        <td>{format(new Date(activity.date), 'MMM d, yyyy')}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
