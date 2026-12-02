import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from './Icon';
import { useNotify } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { timeAgo } from '../utils/format';
import { notificationIcon, notificationTarget } from '../utils/notifications';

export function CountBubble({ count, style }) {
  if (!count) return null;
  return (
    <span style={{
      position: 'absolute', top: -3, right: -3, minWidth: 17, height: 17, padding: '0 4px', borderRadius: 9,
      background: '#d64533', color: '#fff', fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center',
      justifyContent: 'center', boxShadow: '0 0 0 2px var(--bubble-ring, #fff)', ...style,
    }}>{count > 99 ? '99+' : count}</span>
  );
}

export default function NotificationBell({ tone = 'light' }) {
  const { user } = useAuth();
  const { counts, items, markRead, markAllRead } = useNotify();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const openItem = (n) => {
    if (!n.read) markRead(n.id);
    const target = notificationTarget(n, user.role);
    setOpen(false);
    if (target) navigate(target);
  };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button aria-label="Notifications" onClick={() => setOpen(!open)}
        className={tone === 'dark' ? 'btn btn-glass' : 'btn btn-ghost'}
        style={{ position: 'relative', padding: 0, width: 40, height: 40, borderRadius: '50%' }}>
        <Icon name="bell" size={18} />
        <CountBubble count={counts.notifications} style={{ '--bubble-ring': tone === 'dark' ? 'rgba(8,38,22,0.9)' : '#fff' }} />
      </button>

      {open && (
        <div className="card animate-in" style={{ position: 'absolute', right: 0, top: 50, width: 360, maxWidth: '88vw', zIndex: 30, overflow: 'hidden', boxShadow: 'var(--shadow-lg)' }}>
          <div className="flex-between" style={{ padding: '14px 16px', borderBottom: '1px solid var(--color-border)' }}>
            <strong style={{ color: 'var(--color-ink)' }}>Notifications</strong>
            {counts.notifications > 0 && <button className="btn btn-ghost btn-sm" onClick={markAllRead}>Mark all read</button>}
          </div>
          <div style={{ maxHeight: 380, overflowY: 'auto' }}>
            {items.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: 32, margin: 0, fontSize: '0.88rem' }}>You are all caught up.</p>
            ) : items.slice(0, 8).map(n => (
              <button key={n.id} onClick={() => openItem(n)}
                style={{
                  display: 'flex', gap: 12, width: '100%', textAlign: 'left', padding: '12px 16px', border: 'none',
                  borderBottom: '1px solid var(--color-border)', background: n.read ? 'transparent' : 'var(--color-primary-tint)',
                }}>
                <span style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--color-primary-soft)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon name={notificationIcon(n.type)} size={16} />
                </span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: 'block', fontSize: '0.86rem', color: 'var(--color-text)', fontWeight: n.read ? 400 : 600 }}>{n.message}</span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>{timeAgo(n.createdAt)}</span>
                </span>
                {!n.read && <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#d64533', marginTop: 6, flexShrink: 0 }} />}
              </button>
            ))}
          </div>
          <Link to="/notifications" onClick={() => setOpen(false)} style={{ display: 'block', textAlign: 'center', padding: 12, fontSize: '0.84rem', fontWeight: 600, color: 'var(--color-primary)' }}>
            View all notifications
          </Link>
        </div>
      )}
    </div>
  );
}
