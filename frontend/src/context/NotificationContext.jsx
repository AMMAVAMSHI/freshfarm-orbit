import React, { createContext, useContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import { useAuth } from './AuthContext';
import * as alertService from '../services/alertService';

const NotificationContext = createContext(null);

// Backend serialises Lombok `boolean isRead` as `read`; accept either spelling.
const normalise = (n) => ({ ...n, read: n.read ?? n.isRead ?? false });

/**
 * Two jobs in one provider:
 *  1. toast helpers (notify.success / error / info) used across the app
 *  2. the live notification centre: unread counts + recent items, polled while the tab is visible
 *     and surfaced as a toast when something new arrives (new message, new order, ...)
 */
export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const [counts, setCounts] = useState({ notifications: 0, messages: 0 });
  const [items, setItems] = useState([]);
  const lastTopId = useRef(null);

  const refresh = useCallback(async ({ announce = true } = {}) => {
    if (!user) return;
    try {
      const [c, page] = await Promise.all([alertService.getUnreadCounts(), alertService.getNotifications({ page: 0, size: 15 })]);
      const list = (page.content || []).map(normalise);
      setCounts(c);
      setItems(list);
      const topId = list[0]?.id ?? null;
      if (announce && lastTopId.current != null && topId != null && topId > lastTopId.current) {
        list.filter(n => n.id > lastTopId.current && !n.read).slice(0, 3).forEach(n => toast.info(n.message));
      }
      lastTopId.current = topId;
    } catch { /* offline or logged out: ignore */ }
  }, [user]);

  useEffect(() => {
    lastTopId.current = null;
    if (!user) { setCounts({ notifications: 0, messages: 0 }); setItems([]); return undefined; }
    refresh({ announce: false });
    const timer = setInterval(() => { if (!document.hidden) refresh(); }, 15000);
    return () => clearInterval(timer);
  }, [user, refresh]);

  const markRead = useCallback(async (id) => {
    setItems(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    setCounts(prev => ({ ...prev, notifications: Math.max(0, prev.notifications - 1) }));
    try { await alertService.markNotificationRead(id); } catch { refresh({ announce: false }); }
  }, [refresh]);

  const markAllRead = useCallback(async () => {
    setItems(prev => prev.map(n => ({ ...n, read: true })));
    setCounts(prev => ({ ...prev, notifications: 0 }));
    try { await alertService.markAllNotificationsRead(); } catch { refresh({ announce: false }); }
  }, [refresh]);

  const notify = useMemo(() => ({
    success: (msg) => toast.success(msg),
    error: (msg) => toast.error(msg),
    info: (msg) => toast.info(msg),
    // live notification centre
    counts, items, refresh, markRead, markAllRead,
  }), [counts, items, refresh, markRead, markAllRead]);

  return (
    <NotificationContext.Provider value={notify}>
      {children}
      <ToastContainer position="top-right" autoClose={3500} hideProgressBar theme="colored" />
    </NotificationContext.Provider>
  );
}

export const useNotify = () => useContext(NotificationContext);
