import React, { createContext, useState, useContext } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bell, CarFront, Check, ChevronDown, CircleHelp, Command, Compass, LayoutDashboard, LogOut, Menu, Moon, PanelLeftClose, ParkingSquare, ReceiptText, Settings, ShieldCheck, Sun, Users, X } from 'lucide-react';
import { useAuth } from './auth.jsx';

export function Logo({ compact = false }) { return <Link className="brand" to="/"><span className="brand-mark"><ParkingSquare size={18} strokeWidth={2.5} /></span>{!compact && <span>Park<span>Sync</span></span>}</Link>; }
export function Button({ children, variant = 'primary', size = '', type = 'button', disabled = false, onClick, className = '' }) { return <button type={type} disabled={disabled} onClick={onClick} className={`button ${variant} ${size} ${className}`}>{children}</button>; }
export function Field({ label, hint, error, ...props }) { return <label className="field"><span>{label}</span><input {...props} />{hint && <small>{hint}</small>}{error && <small className="field-error">{error}</small>}</label>; }
export function Select({ label, children, ...props }) { return <label className="field"><span>{label}</span><select {...props}>{children}</select></label>; }
export function TextArea({ label, ...props }) { return <label className="field"><span>{label}</span><textarea {...props} /></label>; }
export function Panel({ title, eyebrow, action, children, className = '' }) { return <section className={`panel ${className}`}>{(title || eyebrow || action) && <div className="panel-head">{<div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}{title && <h2>{title}</h2>}</div>}{action}</div>}{children}</section>; }
export function Badge({ children, tone = 'neutral' }) { return <span className={`badge ${tone}`}>{children}</span>; }
export function EmptyState({ icon: Icon = Compass, title, children, action }) { return <div className="empty-state"><span className="empty-icon"><Icon size={21} /></span><h3>{title}</h3>{children && <p>{children}</p>}{action}</div>; }
export function Spinner() { return <span className="spinner" aria-label="Loading" />; }
export function LoadingScreen() { return <div className="loading-screen"><Logo /><Spinner /></div>; }
export class ErrorBoundary extends React.Component {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error, info) { console.error('ParkSync UI error', error, info); }
  render() { if (!this.state.hasError) return this.props.children; return <div className="center-page"><Logo /><span className="eyebrow">TEMPORARY ERROR</span><h1>That workspace needs a refresh.</h1><p>ParkSync could not render this view. Your saved session is unchanged.</p><Button onClick={() => window.location.reload()}>Refresh workspace</Button></div>; }
}

const ToastContext = createContext({ notify: () => {} });
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const notify = (message, tone = 'success') => { const id = Date.now(); setToasts((items) => [...items, { id, message, tone }]); setTimeout(() => setToasts((items) => items.filter((item) => item.id !== id)), 4200); };
  return <ToastContext.Provider value={{ notify }}><>{children}<div className="toast-stack">{toasts.map((toast) => <div className={`toast ${toast.tone}`} key={toast.id}><Check size={16} />{toast.message}</div>)}</div></></ToastContext.Provider>;
}
export function useToast() { return useContext(ToastContext); }

const navItems = {
  driver: [{ to: '/app/driver', label: 'Discover parking', icon: Compass }, { to: '/app/driver/bookings', label: 'My bookings', icon: ReceiptText }, { to: '/app/driver/vehicles', label: 'Vehicles', icon: CarFront }],
  operator: [{ to: '/app/operator', label: 'Overview', icon: LayoutDashboard }, { to: '/app/operator/facilities', label: 'Facilities', icon: ParkingSquare }, { to: '/app/operator/operations', label: 'Operations', icon: Check }, { to: '/app/operator/analytics', label: 'Analytics', icon: ReceiptText }],
  administrator: [{ to: '/app/admin', label: 'System overview', icon: ShieldCheck }]
};

export function AppShell({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem('parksync_theme') === 'dark');
  const role = navItems[user?.role] ? user.role : 'driver';
  const toggleTheme = () => { const next = !dark; setDark(next); document.documentElement.dataset.theme = next ? 'dark' : 'light'; localStorage.setItem('parksync_theme', next ? 'dark' : 'light'); };
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}><div className="side-top"><Logo /> <button className="icon-button mobile-close" onClick={() => setMobileOpen(false)}><X size={18} /></button></div><div className="workspace-switch"><span className="workspace-dot" />{role === 'administrator' ? 'Admin console' : role === 'operator' ? 'Operator workspace' : 'Driver workspace'}<ChevronDown size={14} /></div><nav className="side-nav">{navItems[role].map(({ to, label, icon: Icon }) => <NavLink end={to.split('/').length < 4} onClick={() => setMobileOpen(false)} className={({ isActive }) => isActive ? 'active' : ''} to={to} key={to}><Icon size={17} />{label}</NavLink>)}</nav><div className="side-bottom"><Link to="/app/settings"><Settings size={17} />Settings</Link><button onClick={toggleTheme}><span>{dark ? <Sun size={17} /> : <Moon size={17} />}</span>{dark ? 'Light mode' : 'Dark mode'}</button><button onClick={() => { logout(); navigate('/login'); }}><LogOut size={17} />Sign out</button></div></aside>
    {mobileOpen && <button className="scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
    <main className="main-shell"><header className="topbar"><button className="icon-button menu-toggle" onClick={() => setMobileOpen(true)}><Menu size={20} /></button><div className="topbar-context"><span className="live-dot" />Live operations <span className="slash">/</span><span>{role === 'driver' ? 'Bengaluru' : role === 'operator' ? 'Facility command' : 'City operations'}</span></div><div className="topbar-actions"><button className="icon-button" title="Help"><CircleHelp size={18} /></button><button className="icon-button" title="Notifications"><Bell size={18} /></button><button className="profile-chip" onClick={() => navigate('/app/settings')}><span className="avatar">{user?.name?.slice(0, 1).toUpperCase()}</span><span className="profile-name">{user?.name}</span><ChevronDown size={14} /></button></div></header><div className="page-wrap">{children}</div></main>
  </div>;
}

export function PageHeader({ eyebrow, title, description, action }) { return <div className="page-header"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>; }
export function Metric({ label, value, detail, icon: Icon, tone = 'green' }) { return <div className="metric"><div className={`metric-icon ${tone}`}><Icon size={18} /></div><div><span>{label}</span><strong>{value}</strong>{detail && <small>{detail}</small>}</div></div>; }
export function SectionTabs({ items }) { return <div className="section-tabs">{items.map((item) => <NavLink key={item.to} end to={item.to}>{item.label}</NavLink>)}</div>; }
export function formatMoney(paise = 0) { return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(paise / 100); }
export function formatDate(value, options = {}) { if (!value) return '—'; return new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', ...options }).format(new Date(value)); }
export function formatDateTime(value) { if (!value) return '—'; return new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)); }
export function toneForStatus(status = '') { return { CONFIRMED: 'green', CHECKED_IN: 'blue', COMPLETED: 'neutral', CANCELLED: 'red', EXPIRED: 'orange', NO_SHOW: 'red', approved: 'green', pending: 'orange', suspended: 'red', active: 'green', disabled: 'neutral', paid: 'green' }[status] || 'neutral'; }

