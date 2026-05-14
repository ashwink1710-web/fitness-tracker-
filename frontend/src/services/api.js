import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    headers: {
        'Content-Type': 'application/json'
    }
});

// Request interceptor to add token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor to handle errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// User API
export const userAPI = {
    register: (data) => api.post('/users/register', data),
    login: (data) => api.post('/users/login', data),
    getProfile: () => api.get('/users/me'),
    updateProfile: (data) => api.put('/users/profile', data),
    updatePassword: (data) => api.put('/users/password', data),
    deleteAccount: () => api.delete('/users/me')
};

// Activity API
export const activityAPI = {
    getAll: (params) => api.get('/activities', { params }),
    getOne: (id) => api.get(`/activities/${id}`),
    create: (data) => api.post('/activities', data),
    update: (id, data) => api.put(`/activities/${id}`, data),
    delete: (id) => api.delete(`/activities/${id}`),
    getTodaySummary: () => api.get('/activities/today/summary')
};

// Reports API
export const reportAPI = {
    getWeekly: () => api.get('/reports/weekly'),
    getMonthly: (params) => api.get('/reports/monthly', { params }),
    getProgress: () => api.get('/reports/progress'),
    getStats: (params) => api.get('/reports/stats', { params })
};

// Notifications & Reminders API
export const notificationAPI = {
    getReminders: (params) => api.get('/reminders', { params }),
    createReminder: (data) => api.post('/reminders', data),
    updateReminder: (id, data) => api.put(`/reminders/${id}`, data),
    deleteReminder: (id) => api.delete(`/reminders/${id}`),
    toggleReminder: (id) => api.put(`/reminders/${id}/toggle`),
    
    getNotifications: (params) => api.get('/notifications', { params }),
    markAsRead: (id) => api.put(`/notifications/${id}/read`),
    markAllAsRead: () => api.put('/notifications/read-all'),
    deleteNotification: (id) => api.delete(`/notifications/${id}`),
    clearAllNotifications: () => api.delete('/notifications/clear-all')
};

export default api;
