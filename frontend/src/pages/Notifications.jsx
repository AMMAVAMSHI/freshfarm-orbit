import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import LoadingSpinner from '../components/LoadingSpinner';
import { useNotify } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import * as alertService from '../services/alertService';
import { timeAgo } from '../utils/format';
import { notificationIcon, notificationTarget } from '../utils/notifications';

export default function Notifications() {
  const { user } = useAuth();
  const { counts, markRead, markAllRead } = useNotify();
  const navigate = useNavigate();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    alertService.getNotifications({ page: 0, size: 100 })
      .then(p => setList((p.content || []).map(n => ({ ...n, read: n.read ?? n.isRead ?? false }))))
      .finally(() => setLoading(false));
  }, []);

  const open = (n) => {
    if (!n.read) { markRead(n.id); setList(prev => prev.map(x => x.id === n.id ? { ...x, read: true } : x)); }
    const t = notificationTarget(n, user.role);
    if (t) navigate(t);
  };
  const readAll = () => { markAllRead(); setList(prev => prev.map(x => ({ ...x, read: true }))); };

  const shown = list.filter(n => filter === 'all' || (filter === 'unread' ? !n.read : n.type === 'NEW_MESSAGE'));
  if (loading) return <LoadingSpinner label="Loading notifications..." />;

  return (
    <div className="container" style={{ padding: '36px 24px 70px', maxWidth: 820 }}>
      <div className="flex-between" style={{ flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <p className="eyebrow">Activity</p>
          <h2 style={{ margin: 0 }}>Notifications</h2>
        </div>
        <button className="btn btn-outline" disabled={counts.notifications === 0} onClick={readAll}>
          <Icon name="check" size={16} /> Mark all as read
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {[['all', 'All'], ['unread', `Unread (${counts.notifications})`], ['messages', 'Messages']].map(([k, label]) => (
          <button key={k} className={`btn btn-sm ${filter === k ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter(k)}>{label}</button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="empty-state"><Icon name="bell" size={30} /><p>Nothing here yet.</p></div>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          {shown.map(n => (
            <button key={n.id} onClick={() => open(n)} style={{
              display: 'flex', gap: 14, alignItems: 'center', width: '100%', textAlign: 'left', padding: '16px 20px', border: 'none',
              borderBottom: '1px solid var(--color-border)', background: n.read ? 'transparent' : 'var(--color-primary-tint)',
            }}>
              <span style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--color-primary-soft)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon name={notificationIcon(n.type)} size={18} />
              </span>
              <span style={{ flex: 1 }}>
                <span style={{ display: 'block', color: 'var(--color-text)', fontWeight: n.read ? 400 : 650 }}>{n.message}</span>
                <span style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>{timeAgo(n.createdAt)}</span>
              </span>
              {!n.read && <span className="badge badge-neutral">New</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
