import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Briefcase, ClipboardList, UserRound, BarChart3, Users, Bell, Sun, Moon, LogOut, Menu, GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';

const NAV = {
  student: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/drives', label: 'Drives', icon: Briefcase },
    { to: '/applications', label: 'My applications', icon: ClipboardList },
    { to: '/profile', label: 'My profile', icon: UserRound },
  ],
  officer: [
    { to: '/officer', label: 'Placement stats', icon: BarChart3, end: true },
    { to: '/officer/drives', label: 'Manage drives', icon: Briefcase },
  ],
  admin: [
    { to: '/officer', label: 'Placement stats', icon: BarChart3, end: true },
    { to: '/officer/drives', label: 'Manage drives', icon: Briefcase },
    { to: '/admin/users', label: 'Users', icon: Users },
  ],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  // refresh the bell on every navigation and once a minute
  useEffect(() => {
    let alive = true;
    const load = () => api('/notifications').then((d) => alive && setUnread(d.unread)).catch(() => {});
    load();
    const t = setInterval(load, 60000);
    setOpen(false);
    return () => { alive = false; clearInterval(t); };
  }, [pathname]);

  return (
    <div className="app">
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand"><span className="brand-mark"><GraduationCap size={18} /></span>PlaceMate</div>
        <nav className="nav">
          {NAV[user.role].map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}><Icon size={18} />{label}</NavLink>
          ))}
          <NavLink to="/notifications"><Bell size={18} />Notifications{unread > 0 && <span className="badge b-bad" style={{ marginLeft: 'auto' }}>{unread}</span>}</NavLink>
        </nav>
        <div className="side-foot">
          <b>{user.name}</b>
          <span className="small" style={{ textTransform: 'capitalize' }}>{user.role === 'officer' ? 'Placement officer' : user.role}</span>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setOpen(!open)} aria-label="Open menu"><Menu size={18} /></button>
          <button className="icon-btn" onClick={() => navigate('/notifications')} aria-label="Notifications">
            <Bell size={18} />{unread > 0 && <span className="dot">{unread > 9 ? '9+' : unread}</span>}
          </button>
          <button className="icon-btn" onClick={() => setDark(!dark)} aria-label="Toggle theme">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
          <button className="icon-btn" onClick={logout} aria-label="Log out"><LogOut size={18} /></button>
        </header>
        <main className="page"><Outlet /></main>
      </div>
    </div>
  );
}
