import React, { useState, useEffect } from 'react';
import { notificationAPI } from '../services/api';
import { 
    FiBell, FiPlus, FiX, FiTrash2, FiEdit2, FiCheck, 
    FiDroplet, FiSun, FiMoon, FiActivity, FiClock 
} from 'react-icons/fi';
import { format, formatDistanceToNow } from 'date-fns';

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [reminders, setReminders] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('notifications');
    const [showModal, setShowModal] = useState(false);
    const [editingReminder, setEditingReminder] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        message: '',
        type: 'workout',
        time: '09:00',
        days: [],
        isRecurring: true
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [notifRes, reminderRes] = await Promise.all([
                notificationAPI.getNotifications(),
                notificationAPI.getReminders()
            ]);

            setNotifications(notifRes.data.data);
            setUnreadCount(notifRes.data.unreadCount);
            setReminders(reminderRes.data.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleMarkAsRead = async (id) => {
        try {
            await notificationAPI.markAsRead(id);
            setNotifications(prev => 
                prev.map(n => n._id === id ? { ...n, isRead: true } : n)
            );
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error('Error marking as read:', error);
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            await notificationAPI.markAllAsRead();
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch (error) {
            console.error('Error marking all as read:', error);
        }
    };

    const handleDeleteNotification = async (id) => {
        try {
            await notificationAPI.deleteNotification(id);
            setNotifications(prev => prev.filter(n => n._id !== id));
        } catch (error) {
            console.error('Error deleting notification:', error);
        }
    };

    const handleClearAllNotifications = async () => {
        if (window.confirm('Are you sure you want to clear all notifications?')) {
            try {
                await notificationAPI.clearAllNotifications();
                setNotifications([]);
                setUnreadCount(0);
            } catch (error) {
                console.error('Error clearing notifications:', error);
            }
        }
    };

    const handleToggleReminder = async (id) => {
        try {
            await notificationAPI.toggleReminder(id);
            setReminders(prev =>
                prev.map(r => r._id === id ? { ...r, isActive: !r.isActive } : r)
            );
        } catch (error) {
            console.error('Error toggling reminder:', error);
        }
    };

    const handleDeleteReminder = async (id) => {
        if (window.confirm('Are you sure you want to delete this reminder?')) {
            try {
                await notificationAPI.deleteReminder(id);
                setReminders(prev => prev.filter(r => r._id !== id));
            } catch (error) {
                console.error('Error deleting reminder:', error);
            }
        }
    };

    const handleEditReminder = (reminder) => {
        setEditingReminder(reminder);
        setFormData({
            title: reminder.title,
            message: reminder.message || '',
            type: reminder.type,
            time: reminder.time,
            days: reminder.days || [],
            isRecurring: reminder.isRecurring
        });
        setShowModal(true);
    };

    const handleSubmitReminder = async (e) => {
        e.preventDefault();
        try {
            if (editingReminder) {
                await notificationAPI.updateReminder(editingReminder._id, formData);
            } else {
                await notificationAPI.createReminder(formData);
            }
            setShowModal(false);
            setEditingReminder(null);
            resetForm();
            fetchData();
        } catch (error) {
            console.error('Error saving reminder:', error);
        }
    };

    const resetForm = () => {
        setFormData({
            title: '',
            message: '',
            type: 'workout',
            time: '09:00',
            days: [],
            isRecurring: true
        });
    };

    const handleDayToggle = (day) => {
        setFormData(prev => ({
            ...prev,
            days: prev.days.includes(day)
                ? prev.days.filter(d => d !== day)
                : [...prev.days, day]
        }));
    };

    const getNotificationIcon = (type) => {
        switch (type) {
            case 'reminder': return FiBell;
            case 'achievement': return FiActivity;
            case 'goal_reached': return FiCheck;
            default: return FiBell;
        }
    };

    const getReminderIcon = (type) => {
        switch (type) {
            case 'workout': return FiActivity;
            case 'water': return FiDroplet;
            case 'meal': return FiSun;
            case 'sleep': return FiMoon;
            default: return FiClock;
        }
    };

    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

    if (loading) {
        return (
            <div className="loading">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div>
            <div className="header">
                <h1>Notifications & Reminders</h1>
                {activeTab === 'reminders' && (
                    <button 
                        className="btn btn-primary" 
                        onClick={() => { resetForm(); setShowModal(true); }}
                    >
                        <FiPlus /> Add Reminder
                    </button>
                )}
            </div>

            {/* Tab Navigation */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
                <button
                    className={`btn ${activeTab === 'notifications' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setActiveTab('notifications')}
                >
                    Notifications {unreadCount > 0 && `(${unreadCount})`}
                </button>
                <button
                    className={`btn ${activeTab === 'reminders' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setActiveTab('reminders')}
                >
                    Reminders ({reminders.length})
                </button>
            </div>

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
                <div className="card">
                    {notifications.length > 0 && (
                        <div className="card-header">
                            <span style={{ color: 'var(--gray)', fontSize: '0.875rem' }}>
                                {unreadCount} unread notifications
                            </span>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button 
                                    className="btn btn-secondary btn-sm"
                                    onClick={handleMarkAllAsRead}
                                    disabled={unreadCount === 0}
                                >
                                    Mark all as read
                                </button>
                                <button 
                                    className="btn btn-danger btn-sm"
                                    onClick={handleClearAllNotifications}
                                >
                                    Clear all
                                </button>
                            </div>
                        </div>
                    )}

                    {notifications.length === 0 ? (
                        <div className="empty-state">
                            <FiBell />
                            <h3>No notifications</h3>
                            <p>You're all caught up!</p>
                        </div>
                    ) : (
                        <div>
                            {notifications.map(notification => {
                                const Icon = getNotificationIcon(notification.type);
                                return (
                                    <div 
                                        key={notification._id}
                                        className={`notification-item ${!notification.isRead ? 'unread' : ''}`}
                                        onClick={() => !notification.isRead && handleMarkAsRead(notification._id)}
                                    >
                                        <div 
                                            className="notification-icon"
                                            style={{ 
                                                background: notification.type === 'goal_reached' ? '#D1FAE5' : '#E0E7FF',
                                                color: notification.type === 'goal_reached' ? '#047857' : '#4F46E5'
                                            }}
                                        >
                                            <Icon />
                                        </div>
                                        <div className="notification-content" style={{ flex: 1 }}>
                                            <h4>{notification.title}</h4>
                                            <p>{notification.message}</p>
                                            <span className="notification-time">
                                                {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                                            </span>
                                        </div>
                                        <button
                                            className="btn btn-icon btn-sm"
                                            style={{ background: 'transparent' }}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDeleteNotification(notification._id);
                                            }}
                                        >
                                            <FiTrash2 />
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* Reminders Tab */}
            {activeTab === 'reminders' && (
                <div className="card">
                    {reminders.length === 0 ? (
                        <div className="empty-state">
                            <FiClock />
                            <h3>No reminders set</h3>
                            <p>Create reminders to stay on track with your fitness goals</p>
                        </div>
                    ) : (
                        <div style={{ padding: '0.5rem' }}>
                            {reminders.map(reminder => {
                                const Icon = getReminderIcon(reminder.type);
                                return (
                                    <div key={reminder._id} className="reminder-card">
                                        <div className="reminder-info">
                                            <div 
                                                className="reminder-icon"
                                                style={{ 
                                                    background: reminder.isActive ? 'var(--primary)' : 'var(--light-gray)',
                                                    color: reminder.isActive ? 'white' : 'var(--gray)'
                                                }}
                                            >
                                                <Icon />
                                            </div>
                                            <div className="reminder-details">
                                                <h4>{reminder.title}</h4>
                                                <p>
                                                    {reminder.time} • {reminder.days.length > 0 
                                                        ? reminder.days.map(d => d.slice(0, 3)).join(', ')
                                                        : 'Every day'
                                                    }
                                                </p>
                                            </div>
                                        </div>
                                        <div className="reminder-actions">
                                            <label className="toggle">
                                                <input
                                                    type="checkbox"
                                                    checked={reminder.isActive}
                                                    onChange={() => handleToggleReminder(reminder._id)}
                                                />
                                                <span className="toggle-slider"></span>
                                            </label>
                                            <button
                                                className="btn btn-secondary btn-icon btn-sm"
                                                onClick={() => handleEditReminder(reminder)}
                                            >
                                                <FiEdit2 />
                                            </button>
                                            <button
                                                className="btn btn-danger btn-icon btn-sm"
                                                onClick={() => handleDeleteReminder(reminder._id)}
                                            >
                                                <FiTrash2 />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* Add/Edit Reminder Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editingReminder ? 'Edit Reminder' : 'Add New Reminder'}</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <FiX />
                            </button>
                        </div>
                        <form onSubmit={handleSubmitReminder}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label className="form-label">Title *</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        placeholder="e.g., Morning Workout"
                                        required
                                    />
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="form-label">Type</label>
                                        <select
                                            className="form-select"
                                            value={formData.type}
                                            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                        >
                                            <option value="workout">Workout</option>
                                            <option value="water">Drink Water</option>
                                            <option value="meal">Meal</option>
                                            <option value="medication">Medication</option>
                                            <option value="sleep">Sleep</option>
                                            <option value="custom">Custom</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Time *</label>
                                        <input
                                            type="time"
                                            className="form-input"
                                            value={formData.time}
                                            onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Days (leave empty for every day)</label>
                                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                        {days.map(day => (
                                            <button
                                                key={day}
                                                type="button"
                                                className={`btn btn-sm ${formData.days.includes(day) ? 'btn-primary' : 'btn-secondary'}`}
                                                onClick={() => handleDayToggle(day)}
                                            >
                                                {day.slice(0, 3)}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Message (optional)</label>
                                    <textarea
                                        className="form-input"
                                        value={formData.message}
                                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                        placeholder="Add a custom message..."
                                        rows="2"
                                    />
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    {editingReminder ? 'Update Reminder' : 'Create Reminder'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Notifications;
