import React, { useState, useEffect } from 'react';
import { reportAPI } from '../services/api';
import { FiTrendingUp, FiAward, FiTarget, FiZap } from 'react-icons/fi';
import { 
    LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';
import { format } from 'date-fns';

const Reports = () => {
    const [weeklyReport, setWeeklyReport] = useState(null);
    const [monthlyReport, setMonthlyReport] = useState(null);
    const [stats, setStats] = useState(null);
    const [progress, setProgress] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('weekly');

    useEffect(() => {
        fetchReports();
    }, []);

    const fetchReports = async () => {
        try {
            const [weeklyRes, monthlyRes, statsRes, progressRes] = await Promise.all([
                reportAPI.getWeekly(),
                reportAPI.getMonthly(),
                reportAPI.getStats({ period: 30 }),
                reportAPI.getProgress()
            ]);

            setWeeklyReport(weeklyRes.data.data);
            setMonthlyReport(monthlyRes.data.data);
            setStats(statsRes.data.data);
            setProgress(progressRes.data.data);
        } catch (error) {
            console.error('Error fetching reports:', error);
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

    const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'];

    const summaryStats = [
        { 
            icon: FiTrendingUp, 
            label: 'Total Activities', 
            value: stats?.totalActivities || 0,
            color: '#4F46E5'
        },
        { 
            icon: FiZap, 
            label: 'Calories Burned', 
            value: `${stats?.totalCalories || 0} kcal`,
            color: '#EF4444'
        },
        { 
            icon: FiTarget, 
            label: 'Current Streak', 
            value: `${stats?.currentStreak || 0} days`,
            color: '#10B981'
        },
        { 
            icon: FiAward, 
            label: 'Longest Streak', 
            value: `${stats?.longestStreak || 0} days`,
            color: '#F59E0B'
        }
    ];

    return (
        <div>
            <div className="header">
                <h1>Analytics & Reports</h1>
            </div>

            {/* Summary Stats */}
            <div className="stats-grid">
                {summaryStats.map((stat, index) => (
                    <div key={index} className="stat-card">
                        <div 
                            className="stat-icon" 
                            style={{ background: `${stat.color}20`, color: stat.color }}
                        >
                            <stat.icon />
                        </div>
                        <div className="stat-content">
                            <h3>{stat.value}</h3>
                            <p>{stat.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Tab Navigation */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
                <button
                    className={`btn ${activeTab === 'weekly' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setActiveTab('weekly')}
                >
                    Weekly Report
                </button>
                <button
                    className={`btn ${activeTab === 'monthly' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setActiveTab('monthly')}
                >
                    Monthly Report
                </button>
                <button
                    className={`btn ${activeTab === 'progress' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setActiveTab('progress')}
                >
                    Progress Overview
                </button>
            </div>

            {/* Weekly Report */}
            {activeTab === 'weekly' && weeklyReport && (
                <div>
                    <div className="charts-grid">
                        <div className="card">
                            <div className="card-header">
                                <h3 className="card-title">Daily Calories</h3>
                            </div>
                            <div style={{ height: 300 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={weeklyReport.dailyBreakdown}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                                        <XAxis 
                                            dataKey="date" 
                                            tickFormatter={(date) => format(new Date(date), 'EEE')}
                                            stroke="#6B7280"
                                        />
                                        <YAxis stroke="#6B7280" />
                                        <Tooltip 
                                            formatter={(value) => [`${value} kcal`, 'Calories']}
                                            labelFormatter={(date) => format(new Date(date), 'MMM d')}
                                        />
                                        <Bar dataKey="calories" fill="#EF4444" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="card">
                            <div className="card-header">
                                <h3 className="card-title">Daily Steps</h3>
                            </div>
                            <div style={{ height: 300 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={weeklyReport.dailyBreakdown}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                                        <XAxis 
                                            dataKey="date" 
                                            tickFormatter={(date) => format(new Date(date), 'EEE')}
                                            stroke="#6B7280"
                                        />
                                        <YAxis stroke="#6B7280" />
                                        <Tooltip 
                                            formatter={(value) => [`${value} steps`, 'Steps']}
                                            labelFormatter={(date) => format(new Date(date), 'MMM d')}
                                        />
                                        <Line 
                                            type="monotone" 
                                            dataKey="steps" 
                                            stroke="#4F46E5" 
                                            strokeWidth={2}
                                            dot={{ fill: '#4F46E5' }}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">Weekly Summary</h3>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1.5rem' }}>
                            <div>
                                <p style={{ color: 'var(--gray)', fontSize: '0.875rem' }}>Total Activities</p>
                                <p style={{ fontSize: '1.5rem', fontWeight: 600 }}>{weeklyReport.totalActivities}</p>
                            </div>
                            <div>
                                <p style={{ color: 'var(--gray)', fontSize: '0.875rem' }}>Total Calories</p>
                                <p style={{ fontSize: '1.5rem', fontWeight: 600 }}>{weeklyReport.totalCalories} kcal</p>
                            </div>
                            <div>
                                <p style={{ color: 'var(--gray)', fontSize: '0.875rem' }}>Total Steps</p>
                                <p style={{ fontSize: '1.5rem', fontWeight: 600 }}>{weeklyReport.totalSteps.toLocaleString()}</p>
                            </div>
                            <div>
                                <p style={{ color: 'var(--gray)', fontSize: '0.875rem' }}>Total Duration</p>
                                <p style={{ fontSize: '1.5rem', fontWeight: 600 }}>{weeklyReport.totalDuration} mins</p>
                            </div>
                            <div>
                                <p style={{ color: 'var(--gray)', fontSize: '0.875rem' }}>Avg Calories/Day</p>
                                <p style={{ fontSize: '1.5rem', fontWeight: 600 }}>{weeklyReport.averageCaloriesPerDay} kcal</p>
                            </div>
                            <div>
                                <p style={{ color: 'var(--gray)', fontSize: '0.875rem' }}>Avg Steps/Day</p>
                                <p style={{ fontSize: '1.5rem', fontWeight: 600 }}>{weeklyReport.averageStepsPerDay.toLocaleString()}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Monthly Report */}
            {activeTab === 'monthly' && monthlyReport && (
                <div>
                    <div className="charts-grid">
                        <div className="card">
                            <div className="card-header">
                                <h3 className="card-title">Weekly Breakdown</h3>
                            </div>
                            <div style={{ height: 300 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={monthlyReport.weeklyBreakdown}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                                        <XAxis 
                                            dataKey="weekStart" 
                                            tickFormatter={(date) => `Week ${format(new Date(date), 'd')}`}
                                            stroke="#6B7280"
                                        />
                                        <YAxis stroke="#6B7280" />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="calories" fill="#EF4444" name="Calories" />
                                        <Bar dataKey="duration" fill="#4F46E5" name="Duration (mins)" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="card">
                            <div className="card-header">
                                <h3 className="card-title">Activity Distribution</h3>
                            </div>
                            <div style={{ height: 300 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={monthlyReport.activityByType}
                                            dataKey="count"
                                            nameKey="type"
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={100}
                                            label={({ type, percent }) => `${type} ${(percent * 100).toFixed(0)}%`}
                                        >
                                            {monthlyReport.activityByType.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">Monthly Summary</h3>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1.5rem' }}>
                            <div>
                                <p style={{ color: 'var(--gray)', fontSize: '0.875rem' }}>Total Activities</p>
                                <p style={{ fontSize: '1.5rem', fontWeight: 600 }}>{monthlyReport.totalActivities}</p>
                            </div>
                            <div>
                                <p style={{ color: 'var(--gray)', fontSize: '0.875rem' }}>Active Days</p>
                                <p style={{ fontSize: '1.5rem', fontWeight: 600 }}>{monthlyReport.activeDays}</p>
                            </div>
                            <div>
                                <p style={{ color: 'var(--gray)', fontSize: '0.875rem' }}>Total Calories</p>
                                <p style={{ fontSize: '1.5rem', fontWeight: 600 }}>{monthlyReport.totalCalories} kcal</p>
                            </div>
                            <div>
                                <p style={{ color: 'var(--gray)', fontSize: '0.875rem' }}>Total Distance</p>
                                <p style={{ fontSize: '1.5rem', fontWeight: 600 }}>{monthlyReport.totalDistance.toFixed(1)} km</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Progress Overview */}
            {activeTab === 'progress' && progress && (
                <div>
                    <div className="charts-grid">
                        <div className="card">
                            <div className="card-header">
                                <h3 className="card-title">Goal Completion Rate</h3>
                            </div>
                            <div style={{ padding: '2rem' }}>
                                <div style={{ marginBottom: '2rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                        <span>Calorie Goal</span>
                                        <span>{progress.last30Days.calorieGoalCompletionRate}%</span>
                                    </div>
                                    <div className="progress-bar" style={{ height: '12px' }}>
                                        <div 
                                            className="progress-fill" 
                                            style={{ 
                                                width: `${progress.last30Days.calorieGoalCompletionRate}%`,
                                                background: '#EF4444'
                                            }}
                                        ></div>
                                    </div>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--gray)', marginTop: '0.25rem' }}>
                                        Met {progress.last30Days.daysCalorieGoalMet} out of 30 days
                                    </p>
                                </div>

                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                        <span>Step Goal</span>
                                        <span>{progress.last30Days.stepGoalCompletionRate}%</span>
                                    </div>
                                    <div className="progress-bar" style={{ height: '12px' }}>
                                        <div 
                                            className="progress-fill" 
                                            style={{ 
                                                width: `${progress.last30Days.stepGoalCompletionRate}%`,
                                                background: '#4F46E5'
                                            }}
                                        ></div>
                                    </div>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--gray)', marginTop: '0.25rem' }}>
                                        Met {progress.last30Days.daysStepGoalMet} out of 30 days
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="card">
                            <div className="card-header">
                                <h3 className="card-title">Recommendations</h3>
                            </div>
                            <div>
                                {progress.recommendations.map((rec, index) => (
                                    <div key={index} style={{ 
                                        padding: '1rem', 
                                        borderBottom: index < progress.recommendations.length - 1 ? '1px solid var(--light-gray)' : 'none'
                                    }}>
                                        <div style={{ 
                                            display: 'inline-block',
                                            padding: '0.25rem 0.5rem',
                                            borderRadius: '4px',
                                            fontSize: '0.75rem',
                                            fontWeight: 500,
                                            marginBottom: '0.5rem',
                                            background: rec.priority === 'high' ? '#FEE2E2' : rec.priority === 'medium' ? '#FEF3C7' : '#D1FAE5',
                                            color: rec.priority === 'high' ? '#DC2626' : rec.priority === 'medium' ? '#B45309' : '#047857'
                                        }}>
                                            {rec.priority.toUpperCase()}
                                        </div>
                                        <p style={{ fontSize: '0.875rem' }}>{rec.message}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-header">
                            <h3 className="card-title">Last 30 Days Summary</h3>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1.5rem' }}>
                            <div>
                                <p style={{ color: 'var(--gray)', fontSize: '0.875rem' }}>Total Activities</p>
                                <p style={{ fontSize: '1.5rem', fontWeight: 600 }}>{progress.last30Days.totalActivities}</p>
                            </div>
                            <div>
                                <p style={{ color: 'var(--gray)', fontSize: '0.875rem' }}>Active Days</p>
                                <p style={{ fontSize: '1.5rem', fontWeight: 600 }}>{progress.last30Days.activeDays}</p>
                            </div>
                            <div>
                                <p style={{ color: 'var(--gray)', fontSize: '0.875rem' }}>Avg Calories/Day</p>
                                <p style={{ fontSize: '1.5rem', fontWeight: 600 }}>{progress.last30Days.avgCaloriesPerDay} kcal</p>
                            </div>
                            <div>
                                <p style={{ color: 'var(--gray)', fontSize: '0.875rem' }}>Avg Steps/Day</p>
                                <p style={{ fontSize: '1.5rem', fontWeight: 600 }}>{progress.last30Days.avgStepsPerDay.toLocaleString()}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Reports;
