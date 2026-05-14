import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
    FiActivity, 
    FiHome, 
    FiBarChart2, 
    FiBell, 
    FiUser, 
    FiLogOut 
} from 'react-icons/fi';

const Layout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { path: '/dashboard', icon: FiHome, label: 'Dashboard' },
        { path: '/activities', icon: FiActivity, label: 'Activities' },
        { path: '/reports', icon: FiBarChart2, label: 'Reports' },
        { path: '/notifications', icon: FiBell, label: 'Notifications' },
        { path: '/profile', icon: FiUser, label: 'Profile' }
    ];

    return (
        <div className="layout">
            <aside className="sidebar">
                <NavLink to="/dashboard" className="sidebar-logo">
                    <FiActivity />
                    <span>FitTrack</span>
                </NavLink>

                <nav className="sidebar-nav">
                    {navItems.map(item => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) => 
                                `sidebar-link ${isActive ? 'active' : ''}`
                            }
                        >
                            <item.icon />
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div style={{ marginTop: 'auto', paddingTop: '2rem' }}>
                    <div style={{ 
                        padding: '1rem', 
                        background: 'var(--lighter-gray)', 
                        borderRadius: '10px',
                        marginBottom: '1rem'
                    }}>
                        <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>
                            {user?.name}
                        </p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--gray)' }}>
                            {user?.email}
                        </p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="sidebar-link"
                        style={{ width: '100%', border: 'none', background: 'none', cursor: 'pointer' }}
                    >
                        <FiLogOut />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            <main className="main-content">
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;
