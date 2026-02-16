import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, MessageSquare, Phone, Bookmark, Settings, LogOut, Hash } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Sidebar = () => {
  const location = useLocation();
  const { logout } = useAuth();
  
  const isActive = (path: string) => location.pathname === path;
  
  const navItems = [
    { icon: Home, label: 'Feed', path: '/' },
    { icon: MessageSquare, label: 'Chats', path: '/chats' },
    { icon: Phone, label: 'Calls', path: '/calls' },
    { icon: Hash, label: 'Channels', path: '/channels' },
    { icon: Bookmark, label: 'Saved', path: '/saved' },
    { icon: Settings, label: 'Settings', path: '/settings' },
  ];

  return (
    <aside style={{
      width: '280px',
      height: '100vh',
      backgroundColor: 'var(--color-surface)',
      borderRight: '1px solid var(--color-border)',
      position: 'fixed',
      left: 0,
      top: 0,
      display: 'flex',
      flexDirection: 'column',
      padding: '1.5rem',
      zIndex: 10
    }}>
      <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{
          width: '40px',
          height: '40px',
          backgroundColor: 'var(--color-primary)',
          borderRadius: 'var(--radius-md)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontWeight: 'bold',
          fontSize: '1.25rem'
        }}>U</div>
        <h1 style={{ fontWeight: 700, fontSize: '1.5rem', color: 'var(--color-text-main)' }}>Uroni</h1>
      </div>

      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {navItems.map((item) => {
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-md)',
                color: active ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                backgroundColor: active ? '#EEF2FF' : 'transparent', // Light indigo tint
                textDecoration: 'none',
                fontWeight: active ? 600 : 500,
                transition: 'all 0.2s ease',
              }}
            >
              <item.icon size={20} style={{ marginRight: '0.75rem' }} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <button
        onClick={logout}
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '0.75rem 1rem',
          color: 'var(--color-text-secondary)',
          marginTop: 'auto',
          cursor: 'pointer',
          borderRadius: 'var(--radius-md)'
        }}
      >
        <LogOut size={20} style={{ marginRight: '0.75rem' }} />
        Logout
      </button>
    </aside>
  );
};

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{
        flex: 1,
        marginLeft: '280px', // Width of sidebar
        padding: '2rem',
        maxWidth: '100%',
        backgroundColor: 'var(--color-background)'
      }}>
        <div className="container">
          {children}
        </div>
      </main>
    </div>
  );
};
