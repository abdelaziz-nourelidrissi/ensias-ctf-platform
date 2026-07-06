import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = user?.role === 'administrateur' ? [
    { to: '/',            icon: 'grid',        label: 'Tableau de bord' },
    { to: '/enseignants', icon: 'user-tie',    label: 'Enseignants' },
    { to: '/etudiants',   icon: 'users',       label: 'Étudiants' },
    { to: '/classes',     icon: 'building',    label: 'Classes & Groupes' },
    { to: '/matieres',    icon: 'book',        label: 'Matières' },
  ] : user?.role === 'enseignant' ? [
    { to: '/', icon: 'grid', label: 'Tableau de bord' },
  ] : [
    { to: '/', icon: 'grid', label: 'Tableau de bord' },
  ];

  const roleLabel = {
    administrateur: 'Administrateur',
    enseignant: 'Enseignant',
    eleve: 'Élève'
  }[user?.role] || '';

  const roleColor = {
    administrateur: '#dc2626',
    enseignant: '#2563eb',
    eleve: '#16a34a'
  }[user?.role] || '#6b7280';

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc', fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      {/* SIDEBAR */}
      <aside style={{
        width: sidebarOpen ? 260 : 72,
        background: '#0f172a',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        transition: 'width 0.25s ease',
        overflow: 'hidden',
        position: 'sticky',
        top: 0,
        height: '100vh'
      }}>
        {/* Logo */}
        <div style={{ padding: '20px 16px', borderBottom: '1px solid #1e293b', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0, fontSize: 18, fontWeight: 800, color: '#fff'
          }}>GS</div>
          {sidebarOpen && (
            <div>
              <div style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 15 }}>Gestion Scolaire</div>
              <div style={{ color: '#64748b', fontSize: 11 }}>Sprint 1</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 8px', overflowY: 'auto' }}>
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '10px 12px', borderRadius: 8, marginBottom: 4,
                textDecoration: 'none', transition: 'all 0.15s',
                background: isActive ? '#1e40af' : 'transparent',
                color: isActive ? '#fff' : '#94a3b8',
              })}
            >
              <SvgIcon name={item.icon} size={18} />
              {sidebarOpen && <span style={{ fontSize: 13.5, fontWeight: 500 }}>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User footer */}
        <div style={{ padding: '12px 16px', borderTop: '1px solid #1e293b' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: '#1e293b', display: 'flex', alignItems: 'center',
              justifyContent: 'center', color: '#94a3b8', fontSize: 13, fontWeight: 600,
              flexShrink: 0
            }}>
              {user?.prenom?.[0]}{user?.nom?.[0]}
            </div>
            {sidebarOpen && (
              <div style={{ overflow: 'hidden' }}>
                <div style={{ color: '#f1f5f9', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user?.prenom} {user?.nom}
                </div>
                <div style={{ color: roleColor, fontSize: 11, fontWeight: 500 }}>{roleLabel}</div>
              </div>
            )}
          </div>
          <button onClick={handleLogout} style={{
            width: '100%', padding: '8px 12px', borderRadius: 8, border: 'none',
            background: '#1e293b', color: '#ef4444', cursor: 'pointer',
            fontSize: 13, fontWeight: 500, display: 'flex', alignItems: 'center',
            gap: 8, transition: 'background 0.15s'
          }}
            onMouseOver={e => e.currentTarget.style.background = '#2d3748'}
            onMouseOut={e => e.currentTarget.style.background = '#1e293b'}
          >
            <SvgIcon name="logout" size={15} />
            {sidebarOpen && 'Déconnexion'}
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Top bar */}
        <header style={{
          height: 60, background: '#fff', borderBottom: '1px solid #e2e8f0',
          display: 'flex', alignItems: 'center', padding: '0 24px',
          gap: 16, position: 'sticky', top: 0, zIndex: 10
        }}>
          <button onClick={() => setSidebarOpen(o => !o)} style={{
            border: 'none', background: 'none', cursor: 'pointer',
            padding: 6, borderRadius: 6, color: '#64748b'
          }}>
            <SvgIcon name="menu" size={20} />
          </button>
          <div style={{ flex: 1 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{
              fontSize: 12, fontWeight: 600, padding: '3px 10px',
              borderRadius: 20, background: `${roleColor}20`, color: roleColor
            }}>{roleLabel}</span>
            <span style={{ fontSize: 13, color: '#374151', fontWeight: 500 }}>
              {user?.prenom} {user?.nom}
            </span>
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, padding: 24, overflowY: 'auto' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function SvgIcon({ name, size = 20 }) {
  const icons = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    'user-tie': <><circle cx="12" cy="7" r="4"/><path d="M12 14l-2 3 2 5 2-5-2-3"/><path d="M8 21H4a8 8 0 0 1 16 0h-4"/></>,
    users: <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></>,
    building: <><path d="M3 21h18M3 7l9-4 9 4M4 7v14M20 7v14M9 21v-4h6v4M9 11h2M9 15h2M13 11h2M13 15h2"/></>,
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></>,
    logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></>,
    menu: <><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></>,
    plus: <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
    edit: <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></>,
    trash: <><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></>,
    x: <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
    check: <><polyline points="20 6 9 17 4 12"/></>,
    alert: <><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></>,
    search: <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
    'chevron-down': <><polyline points="6 9 12 15 18 9"/></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  );
}

export { SvgIcon };
