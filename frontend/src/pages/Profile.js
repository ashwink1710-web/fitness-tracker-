import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';
import { FiUser, FiSave, FiLock, FiTrash2 } from 'react-icons/fi';

const calculateBmi = (height, weight) => {
    const heightValue = parseFloat(height);
    const weightValue = parseFloat(weight);

    if (!heightValue || !weightValue || heightValue <= 0 || weightValue <= 0) {
        return null;
    }

    const heightInMeters = heightValue / 100;
    return Math.round((weightValue / (heightInMeters * heightInMeters)) * 10) / 10;
};

const getBmiCategory = (bmi) => {
    if (bmi === null) {
        return null;
    }

    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25) return 'Normal';
    if (bmi < 30) return 'Overweight';
    return 'Obese';
};

const getRecommendedCaloriesToBurn = (bmi, fitnessGoal) => {
    if (bmi === null) {
        return null;
    }

    let targetCalories;

    if (bmi < 18.5) {
        targetCalories = 200;
    } else if (bmi < 25) {
        targetCalories = 300;
    } else if (bmi < 30) {
        targetCalories = 450;
    } else {
        targetCalories = 600;
    }

    switch (fitnessGoal) {
        case 'weight_loss':
            targetCalories += 100;
            break;
        case 'muscle_gain':
            targetCalories -= 50;
            break;
        case 'improve_endurance':
            targetCalories += 50;
            break;
        default:
            targetCalories += 25;
            break;
    }

    return Math.max(150, Math.round(targetCalories / 10) * 10);
};

const Profile = () => {
    const { user, updateUser, logout } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const [profileData, setProfileData] = useState({
        name: user?.name || '',
        age: user?.age || '',
        gender: user?.gender || '',
        height: user?.height || '',
        weight: user?.weight || '',
        fitnessGoal: user?.fitnessGoal || 'general_fitness',
        dailyStepGoal: user?.dailyStepGoal || 10000,
        dailyCalorieGoal: user?.dailyCalorieGoal || 2000,
        notificationsEnabled: user?.notificationsEnabled !== false
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const bmi = calculateBmi(profileData.height, profileData.weight);
    const bmiCategory = getBmiCategory(bmi);
    const recommendedCaloriesToBurn = getRecommendedCaloriesToBurn(bmi, profileData.fitnessGoal);

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const dataToUpdate = {
                ...profileData,
                age: profileData.age ? parseInt(profileData.age) : undefined,
                height: profileData.height ? parseFloat(profileData.height) : undefined,
                weight: profileData.weight ? parseFloat(profileData.weight) : undefined,
                dailyStepGoal: parseInt(profileData.dailyStepGoal),
                dailyCalorieGoal: parseInt(profileData.dailyCalorieGoal)
            };

            const response = await userAPI.updateProfile(dataToUpdate);
            updateUser(response.data.user);
            setMessage({ type: 'success', text: 'Profile updated successfully!' });
        } catch (error) {
            setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to update profile' });
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setMessage({ type: 'error', text: 'New passwords do not match' });
            return;
        }

        if (passwordData.newPassword.length < 6) {
            setMessage({ type: 'error', text: 'Password must be at least 6 characters' });
            return;
        }

        setLoading(true);

        try {
            await userAPI.updatePassword({
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            });
            setMessage({ type: 'success', text: 'Password updated successfully!' });
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (error) {
            setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to update password' });
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteAccount = async () => {
        if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
            if (window.confirm('This will permanently delete all your data. Continue?')) {
                try {
                    await userAPI.deleteAccount();
                    logout();
                } catch (error) {
                    setMessage({ type: 'error', text: 'Failed to delete account' });
                }
            }
        }
    };

    const fitnessGoals = [
        { value: 'general_fitness', label: 'General Fitness' },
        { value: 'weight_loss', label: 'Weight Loss' },
        { value: 'muscle_gain', label: 'Muscle Gain' },
        { value: 'maintain', label: 'Maintain Weight' },
        { value: 'improve_endurance', label: 'Improve Endurance' }
    ];

    return (
        <div>
            <div className="header">
                <h1>Profile Settings</h1>
            </div>

            {/* Profile Header */}
            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <div className="profile-header">
                    <div className="profile-avatar">
                        {user?.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <div className="profile-info">
                        <h2>{user?.name}</h2>
                        <p>{user?.email}</p>
                        <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
                            Goal: {fitnessGoals.find(g => g.value === user?.fitnessGoal)?.label || 'General Fitness'}
                        </p>
                    </div>
                </div>
            </div>

            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <div className="card-header">
                    <h3 className="card-title">Body Metrics</h3>
                </div>
                {bmi && bmiCategory && recommendedCaloriesToBurn ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
                        <div>
                            <p style={{ color: 'var(--gray)', fontSize: '0.875rem' }}>BMI</p>
                            <p style={{ fontSize: '2rem', fontWeight: 700 }}>{bmi}</p>
                        </div>
                        <div>
                            <p style={{ color: 'var(--gray)', fontSize: '0.875rem' }}>BMI Category</p>
                            <p style={{ fontSize: '1.25rem', fontWeight: 600 }}>{bmiCategory}</p>
                        </div>
                        <div>
                            <p style={{ color: 'var(--gray)', fontSize: '0.875rem' }}>Suggested Daily Calories to Burn</p>
                            <p style={{ fontSize: '1.25rem', fontWeight: 600 }}>{recommendedCaloriesToBurn} kcal</p>
                        </div>
                        <div>
                            <p style={{ color: 'var(--gray)', fontSize: '0.875rem' }}>How it works</p>
                            <p style={{ fontSize: '0.95rem', lineHeight: 1.6 }}>
                                Your height and weight are used to estimate BMI, then your fitness goal adjusts the daily burn target.
                            </p>
                        </div>
                    </div>
                ) : (
                    <p style={{ color: 'var(--gray)' }}>
                        Enter your height and weight below, then save to see your BMI and calorie burn suggestion.
                    </p>
                )}
            </div>

            {/* Tab Navigation */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
                <button
                    className={`btn ${activeTab === 'profile' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setActiveTab('profile')}
                >
                    <FiUser /> Profile
                </button>
                <button
                    className={`btn ${activeTab === 'security' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setActiveTab('security')}
                >
                    <FiLock /> Security
                </button>
            </div>

            {message.text && (
                <div className={`alert alert-${message.type}`} style={{ marginBottom: '1rem' }}>
                    {message.text}
                </div>
            )}

            {/* Profile Tab */}
            {activeTab === 'profile' && (
                <div className="card">
                    <form onSubmit={handleProfileSubmit}>
                        <div className="form-group">
                            <label className="form-label">Full Name</label>
                            <input
                                type="text"
                                className="form-input"
                                value={profileData.name}
                                onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                                required
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Age</label>
                                <input
                                    type="number"
                                    className="form-input"
                                    value={profileData.age}
                                    onChange={(e) => setProfileData({ ...profileData, age: e.target.value })}
                                    min={10}
                                    max={120}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Gender</label>
                                <select
                                    className="form-select"
                                    value={profileData.gender}
                                    onChange={(e) => setProfileData({ ...profileData, gender: e.target.value })}
                                >
                                    <option value="">Select gender</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Height (cm)</label>
                                <input
                                    type="number"
                                    className="form-input"
                                    value={profileData.height}
                                    onChange={(e) => setProfileData({ ...profileData, height: e.target.value })}
                                    min={0}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Weight (kg)</label>
                                <input
                                    type="number"
                                    className="form-input"
                                    value={profileData.weight}
                                    onChange={(e) => setProfileData({ ...profileData, weight: e.target.value })}
                                    min={0}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Fitness Goal</label>
                            <select
                                className="form-select"
                                value={profileData.fitnessGoal}
                                onChange={(e) => setProfileData({ ...profileData, fitnessGoal: e.target.value })}
                            >
                                {fitnessGoals.map(goal => (
                                    <option key={goal.value} value={goal.value}>{goal.label}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Daily Step Goal</label>
                                <input
                                    type="number"
                                    className="form-input"
                                    value={profileData.dailyStepGoal}
                                    onChange={(e) => setProfileData({ ...profileData, dailyStepGoal: e.target.value })}
                                    min={1000}
                                    step={500}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Daily Calorie Goal</label>
                                <input
                                    type="number"
                                    className="form-input"
                                    value={profileData.dailyCalorieGoal}
                                    onChange={(e) => setProfileData({ ...profileData, dailyCalorieGoal: e.target.value })}
                                    min={500}
                                    step={100}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
                                <input
                                    type="checkbox"
                                    checked={profileData.notificationsEnabled}
                                    onChange={(e) => setProfileData({ ...profileData, notificationsEnabled: e.target.checked })}
                                    style={{ width: '18px', height: '18px' }}
                                />
                                <span>Enable notifications and reminders</span>
                            </label>
                        </div>

                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            <FiSave /> {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </form>
                </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
                <div>
                    <div className="card" style={{ marginBottom: '1.5rem' }}>
                        <h3 className="card-title" style={{ marginBottom: '1.5rem' }}>Change Password</h3>
                        <form onSubmit={handlePasswordSubmit}>
                            <div className="form-group">
                                <label className="form-label">Current Password</label>
                                <input
                                    type="password"
                                    className="form-input"
                                    value={passwordData.currentPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">New Password</label>
                                    <input
                                        type="password"
                                        className="form-input"
                                        value={passwordData.newPassword}
                                        onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                        required
                                        minLength={6}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Confirm New Password</label>
                                    <input
                                        type="password"
                                        className="form-input"
                                        value={passwordData.confirmPassword}
                                        onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <button type="submit" className="btn btn-primary" disabled={loading}>
                                <FiLock /> {loading ? 'Updating...' : 'Update Password'}
                            </button>
                        </form>
                    </div>

                    <div className="card" style={{ borderColor: '#FEE2E2' }}>
                        <h3 className="card-title" style={{ color: '#DC2626', marginBottom: '1rem' }}>Danger Zone</h3>
                        <p style={{ color: 'var(--gray)', marginBottom: '1rem' }}>
                            Once you delete your account, there is no going back. Please be certain.
                        </p>
                        <button className="btn btn-danger" onClick={handleDeleteAccount}>
                            <FiTrash2 /> Delete Account
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Profile;
