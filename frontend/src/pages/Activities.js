import React, { useState, useEffect } from 'react';
import { activityAPI } from '../services/api';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiActivity } from 'react-icons/fi';
import { format } from 'date-fns';

const Activities = () => {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingActivity, setEditingActivity] = useState(null);
    const [filter, setFilter] = useState({ type: '', startDate: '', endDate: '' });
    const [formData, setFormData] = useState({
        type: 'walking',
        duration: '',
        distance: '',
        steps: '',
        caloriesBurned: '',
        intensity: 'moderate',
        notes: '',
        date: format(new Date(), 'yyyy-MM-dd')
    });

    useEffect(() => {
        fetchActivities();
    }, [filter]);

    const fetchActivities = async () => {
        try {
            const params = {};
            if (filter.type) params.type = filter.type;
            if (filter.startDate) params.startDate = filter.startDate;
            if (filter.endDate) params.endDate = filter.endDate;

            const response = await activityAPI.getAll(params);
            setActivities(response.data.data);
        } catch (error) {
            console.error('Error fetching activities:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = {
                ...formData,
                duration: parseInt(formData.duration),
                distance: formData.distance ? parseFloat(formData.distance) : 0,
                steps: formData.steps ? parseInt(formData.steps) : 0,
                caloriesBurned: formData.caloriesBurned ? parseInt(formData.caloriesBurned) : 0
            };

            if (editingActivity) {
                await activityAPI.update(editingActivity._id, data);
            } else {
                await activityAPI.create(data);
            }

            setShowModal(false);
            setEditingActivity(null);
            resetForm();
            fetchActivities();
        } catch (error) {
            console.error('Error saving activity:', error);
        }
    };

    const handleEdit = (activity) => {
        setEditingActivity(activity);
        setFormData({
            type: activity.type,
            duration: activity.duration.toString(),
            distance: activity.distance?.toString() || '',
            steps: activity.steps?.toString() || '',
            caloriesBurned: activity.caloriesBurned?.toString() || '',
            intensity: activity.intensity || 'moderate',
            notes: activity.notes || '',
            date: format(new Date(activity.date), 'yyyy-MM-dd')
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this activity?')) {
            try {
                await activityAPI.delete(id);
                fetchActivities();
            } catch (error) {
                console.error('Error deleting activity:', error);
            }
        }
    };

    const resetForm = () => {
        setFormData({
            type: 'walking',
            duration: '',
            distance: '',
            steps: '',
            caloriesBurned: '',
            intensity: 'moderate',
            notes: '',
            date: format(new Date(), 'yyyy-MM-dd')
        });
    };

    const activityTypes = [
        'walking', 'running', 'cycling', 'swimming', 'gym', 
        'yoga', 'sports', 'hiking', 'dancing', 'other'
    ];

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
                <h1>Activities</h1>
                <button className="btn btn-primary" onClick={() => { resetForm(); setShowModal(true); }}>
                    <FiPlus /> Add Activity
                </button>
            </div>

            {/* Filters */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <div className="form-group" style={{ marginBottom: 0, flex: '1 1 200px' }}>
                        <label className="form-label">Activity Type</label>
                        <select
                            className="form-select"
                            value={filter.type}
                            onChange={(e) => setFilter({ ...filter, type: e.target.value })}
                        >
                            <option value="">All Types</option>
                            {activityTypes.map(type => (
                                <option key={type} value={type}>{type}</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group" style={{ marginBottom: 0, flex: '1 1 200px' }}>
                        <label className="form-label">Start Date</label>
                        <input
                            type="date"
                            className="form-input"
                            value={filter.startDate}
                            onChange={(e) => setFilter({ ...filter, startDate: e.target.value })}
                        />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0, flex: '1 1 200px' }}>
                        <label className="form-label">End Date</label>
                        <input
                            type="date"
                            className="form-input"
                            value={filter.endDate}
                            onChange={(e) => setFilter({ ...filter, endDate: e.target.value })}
                        />
                    </div>
                </div>
            </div>

            {/* Activities List */}
            <div className="card">
                {activities.length === 0 ? (
                    <div className="empty-state">
                        <FiActivity />
                        <h3>No activities found</h3>
                        <p>Start tracking your fitness journey by adding an activity</p>
                    </div>
                ) : (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Type</th>
                                    <th>Duration</th>
                                    <th>Distance</th>
                                    <th>Steps</th>
                                    <th>Calories</th>
                                    <th>Intensity</th>
                                    <th>Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {activities.map(activity => (
                                    <tr key={activity._id}>
                                        <td>
                                            <span className={`activity-badge ${activity.type}`}>
                                                {activity.type}
                                            </span>
                                        </td>
                                        <td>{activity.duration} mins</td>
                                        <td>{activity.distance ? `${activity.distance} km` : '-'}</td>
                                        <td>{activity.steps || '-'}</td>
                                        <td>{activity.caloriesBurned} kcal</td>
                                        <td style={{ textTransform: 'capitalize' }}>{activity.intensity}</td>
                                        <td>{format(new Date(activity.date), 'MMM d, yyyy')}</td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button
                                                    className="btn btn-secondary btn-icon btn-sm"
                                                    onClick={() => handleEdit(activity)}
                                                >
                                                    <FiEdit2 />
                                                </button>
                                                <button
                                                    className="btn btn-danger btn-icon btn-sm"
                                                    onClick={() => handleDelete(activity._id)}
                                                >
                                                    <FiTrash2 />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editingActivity ? 'Edit Activity' : 'Add New Activity'}</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <FiX />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="form-label">Activity Type *</label>
                                        <select
                                            className="form-select"
                                            value={formData.type}
                                            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                            required
                                        >
                                            {activityTypes.map(type => (
                                                <option key={type} value={type}>{type}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Date *</label>
                                        <input
                                            type="date"
                                            className="form-input"
                                            value={formData.date}
                                            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="form-label">Duration (minutes) *</label>
                                        <input
                                            type="number"
                                            className="form-input"
                                            value={formData.duration}
                                            onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                                            placeholder="e.g., 30"
                                            min="1"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Intensity</label>
                                        <select
                                            className="form-select"
                                            value={formData.intensity}
                                            onChange={(e) => setFormData({ ...formData, intensity: e.target.value })}
                                        >
                                            <option value="low">Low</option>
                                            <option value="moderate">Moderate</option>
                                            <option value="high">High</option>
                                            <option value="very_high">Very High</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="form-label">Distance (km)</label>
                                        <input
                                            type="number"
                                            className="form-input"
                                            value={formData.distance}
                                            onChange={(e) => setFormData({ ...formData, distance: e.target.value })}
                                            placeholder="e.g., 5.5"
                                            step="0.01"
                                            min="0"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Steps</label>
                                        <input
                                            type="number"
                                            className="form-input"
                                            value={formData.steps}
                                            onChange={(e) => setFormData({ ...formData, steps: e.target.value })}
                                            placeholder="e.g., 5000"
                                            min="0"
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Calories Burned (leave empty for auto-calculate)</label>
                                    <input
                                        type="number"
                                        className="form-input"
                                        value={formData.caloriesBurned}
                                        onChange={(e) => setFormData({ ...formData, caloriesBurned: e.target.value })}
                                        placeholder="Auto-calculated based on activity"
                                        min="0"
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Notes</label>
                                    <textarea
                                        className="form-input"
                                        value={formData.notes}
                                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                        placeholder="Add any notes about this activity..."
                                        rows="3"
                                        style={{ resize: 'vertical' }}
                                    />
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    {editingActivity ? 'Update Activity' : 'Add Activity'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Activities;
