import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNotify } from '../context/NotificationContext';
import Icon, { ArrowChip } from './Icon';
import NotificationBell, { CountBubble } from './NotificationBell';

const NAV_LINKS = [
  { to: '/marketplace', label: 'Marketplace' },
  { to: '/nearby-farmers', label: 'Nearby Farmers' },
  { to: '/ai-assistant', label: 'AI Assistant' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const { counts } = useNotify();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef(null);

  // Over the hero the bar is frosted glass; everywhere else it is a solid white pill
  const overHero = location.pathname === '/' && !scrolled;
  const dashboardLink = user?.role === 'ADMIN' ? '/admin' : user?.role === 'FARMER' ? '/farmer' : '/dashboard';
  const chatLink = user?.role === 'FARMER' ? '/farmer/chat' : '/chat';
  const hasChat = user && (user.role === 'FARMER' || user.role === 'CUSTOMER');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => { setMenuOpen(false); setMobileOpen(false); }, [location.pathname]);
  useEffect(() => {
    const handler = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const fg = overHero ? '#fff' : 'var(--color-text)';
  const isActive = (to) => location.pathname === to || location.pathname.startsWith(to + '/');

  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 100, height: 84, padding: '14px 20px', pointerEvents: 'none' }}>
      <div style={{
        pointerEvents: 'auto', maxWidth: 1240, margin: '0 auto', height: 56, padding: '0 8px 0 18px', borderRadius: 999,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
        background: overHero ? 'rgba(8, 38, 22, 0.35)' : 'rgba(255,255,255,0.94)',
        border: overHero ? '1px solid rgba(255,255,255,0.22)' : '1px solid var(--color-border)',
        backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)',
        boxShadow: overHero ? 'none' : 'var(--shadow-sm)', transition: 'background .25s, box-shadow .25s', color: fg,
      }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700, fontSize: '1.08rem', letterSpacing: '-0.02em', color: fg }}>
          <span style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--color-lime)', color: 'var(--color-primary-darker)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="logo" size={19} stroke={2} />
          </span>
          FreshFarm <span className="serif-accent" style={{ fontSize: '1.2em', marginLeft: -4 }}>Orbit</span>
        </Link>

        <nav className="navbar-links-desktop" style={{ display: 'flex', gap: 2 }}>
          {NAV_LINKS.map(link => (
            <Link key={link.to} to={link.to} className="navbar-link" style={{
              fontSize: '0.88rem', fontWeight: 500, padding: '8px 14px', borderRadius: 999, color: fg,
              background: isActive(link.to) ? (overHero ? 'rgba(255,255,255,0.18)' : 'var(--color-primary-soft)') : 'transparent',
            }}>{link.label}</Link>
          ))}
          {hasChat && (
            <Link to={chatLink} className="navbar-link" style={{
              position: 'relative', fontSize: '0.88rem', fontWeight: 500, padding: '8px 14px', borderRadius: 999, color: fg,
              background: isActive(chatLink) ? (overHero ? 'rgba(255,255,255,0.18)' : 'var(--color-primary-soft)') : 'transparent',
            }}>
              Chat
              <CountBubble count={counts.messages} style={{ top: 0, right: 0, '--bubble-ring': overHero ? 'rgba(8,38,22,0.9)' : '#fff' }} />
            </Link>
          )}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {user && <NotificationBell tone={overHero ? 'dark' : 'light'} />}

          {user?.role === 'CUSTOMER' && (
            <Link to="/cart" aria-label="Cart" className={overHero ? 'btn btn-glass' : 'btn btn-ghost'}
              style={{ position: 'relative', padding: 0, width: 40, height: 40, borderRadius: '50%' }}>
              <Icon name="cart" size={18} />
              <CountBubble count={itemCount} style={{ background: 'var(--color-lime)', color: 'var(--color-primary-darker)', '--bubble-ring': overHero ? 'rgba(8,38,22,0.9)' : '#fff' }} />
            </Link>
          )}

          {user ? (
            <div style={{ position: 'relative' }} ref={menuRef} className="navbar-account-desktop">
              <button className={overHero ? 'btn btn-white' : 'btn btn-primary'} style={{ padding: '6px 14px 6px 6px', height: 42 }} onClick={() => setMenuOpen(!menuOpen)}>
                <span style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--color-lime)', color: 'var(--color-primary-darker)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>
                  {user.name?.[0]?.toUpperCase()}
                </span>
                {user.name?.split(' ')[0]}
                <Icon name="chevron" size={14} style={{ transform: menuOpen ? 'rotate(180deg)' : 'none', transition: 'transform .15s' }} />
              </button>
              {menuOpen && (
                <div className="card animate-in" style={{ position: 'absolute', right: 0, top: 52, minWidth: 210, padding: 8, zIndex: 20, boxShadow: 'var(--shadow-lg)' }}>
                  <MenuLink to={dashboardLink} label="Dashboard" icon="grid" />
                  {user.role === 'CUSTOMER' && <>
                    <MenuLink to="/orders" label="My Orders" icon="package" />
                    <MenuLink to="/wishlist" label="Wishlist" icon="heart" />
                    <MenuLink to="/price-compare" label="Price Compare (AI)" icon="scale" />
                  </>}
                  {hasChat && <MenuLink to={chatLink} label="Chat" icon="message" />}
                  <MenuLink to="/notifications" label="Notifications" icon="bell" />
                  <div style={{ height: 1, background: 'var(--color-border)', margin: '6px 4px' }} />
                  <button className="btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', textAlign: 'left', padding: '9px 12px', borderRadius: 10, border: 'none', color: 'var(--color-danger)', fontSize: '0.9rem' }}
                    onClick={() => { logout(); setMenuOpen(false); navigate('/'); }}>
                    <Icon name="logout" size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="navbar-auth-desktop" style={{ display: 'flex', gap: 8 }}>
              <Link to="/login" className={overHero ? 'btn btn-glass' : 'btn btn-outline'} style={{ height: 42 }}>Login</Link>
              <Link to="/register" className={overHero ? 'btn btn-white btn-arrow' : 'btn btn-primary btn-arrow'} style={{ height: 42 }}>
                Join Now <ArrowChip />
              </Link>
            </div>
          )}

          <button className="navbar-hamburger" aria-label="Menu" onClick={() => setMobileOpen(!mobileOpen)}
            style={{ display: 'none', background: 'transparent', border: 'none', color: fg, padding: 8 }}>
            <Icon name={mobileOpen ? 'x' : 'menu'} size={22} />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="card animate-in" style={{ pointerEvents: 'auto', maxWidth: 1240, margin: '8px auto 0', padding: '12px 16px 16px', boxShadow: 'var(--shadow-lg)' }}>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {NAV_LINKS.map(link => <Link key={link.to} to={link.to} style={{ padding: '11px 10px', fontWeight: 600, borderRadius: 10 }}>{link.label}</Link>)}
            {user ? (
              <>
                <div style={{ height: 1, background: 'var(--color-border)', margin: '8px 0' }} />
                <Link to={dashboardLink} style={{ padding: '11px 10px', fontWeight: 600 }}>Dashboard</Link>
                {hasChat && <Link to={chatLink} style={{ padding: '11px 10px', fontWeight: 600 }}>Chat {counts.messages > 0 && `(${counts.messages})`}</Link>}
                <Link to="/notifications" style={{ padding: '11px 10px', fontWeight: 600 }}>Notifications {counts.notifications > 0 && `(${counts.notifications})`}</Link>
                {user.role === 'CUSTOMER' && <>
                  <Link to="/cart" style={{ padding: '11px 10px', fontWeight: 600 }}>Cart {itemCount > 0 && `(${itemCount})`}</Link>
                  <Link to="/orders" style={{ padding: '11px 10px', fontWeight: 600 }}>My Orders</Link>
                  <Link to="/wishlist" style={{ padding: '11px 10px', fontWeight: 600 }}>Wishlist</Link>
                  <Link to="/price-compare" style={{ padding: '11px 10px', fontWeight: 600 }}>Price Compare (AI)</Link>
                </>}
                <button className="btn btn-danger" style={{ marginTop: 10 }} onClick={() => { logout(); navigate('/'); }}>Logout</button>
              </>
            ) : (
              <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                <Link to="/login" className="btn btn-outline" style={{ flex: 1 }}>Login</Link>
                <Link to="/register" className="btn btn-primary" style={{ flex: 1 }}>Join Now</Link>
              </div>
            )}
          </nav>
        </div>
      )}

      <style>{`
        @media (max-width: 900px) {
          .navbar-links-desktop, .navbar-account-desktop, .navbar-auth-desktop { display: none !important; }
          .navbar-hamburger { display: inline-flex !important; align-items: center; justify-content: center; }
        }
        .navbar-link:hover { background: rgba(127,150,135,0.18) !important; }
      `}</style>
    </header>
  );
}

function MenuLink({ to, label, icon }) {
  return (
    <Link to={to} className="btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '9px 12px', borderRadius: 10, fontSize: '0.9rem' }}>
      <Icon name={icon} size={16} />{label}
    </Link>
  );
}
