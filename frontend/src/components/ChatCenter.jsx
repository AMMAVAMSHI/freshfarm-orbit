import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Icon from './Icon';
import LoadingSpinner from './LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useNotify } from '../context/NotificationContext';
import { timeAgo } from '../utils/format';

const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';
const dayLabel = (iso) => {
  const d = new Date(iso); const today = new Date(); const y = new Date(); y.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === y.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
};
const clock = (iso) => new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

function Avatar({ name, size = 44, tone = 'green' }) {
  return (
    <span style={{
      width: size, height: size, borderRadius: '50%', flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      fontWeight: 700, fontSize: size * 0.36, background: tone === 'green' ? 'var(--color-primary)' : 'var(--color-primary-darker)', color: 'var(--color-lime)',
    }}>{initials(name)}</span>
  );
}

/**
 * Dedicated chat section shared by customers and farmers.
 * `api` = { getConversations, getMessages, sendMessage }.  `role` = 'CUSTOMER' | 'FARMER'.
 * Opening a conversation marks the other person's messages as read (server side).
 */
export default function ChatCenter({ api, role }) {
  const { user } = useAuth();
  const { refresh } = useNotify();
  const [params, setParams] = useSearchParams();
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(() => (params.get('c') ? Number(params.get('c')) : null));
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const lastCount = useRef(0);

  const counterpart = useCallback((c) => role === 'FARMER'
    ? { title: c.customerName, sub: 'Customer' }
    : { title: c.farmName || c.farmerName, sub: c.farmerName }, [role]);

  const loadConversations = useCallback(() =>
    api.getConversations().then(list => {
      setConversations(list);
      setActiveId(prev => prev ?? (list[0]?.id ?? null));
    }).catch(() => {}), [api]);

  useEffect(() => { loadConversations().finally(() => setLoading(false)); }, [loadConversations]);
  useEffect(() => {
    const t = setInterval(() => { if (!document.hidden) loadConversations(); }, 8000);
    return () => clearInterval(t);
  }, [loadConversations]);

  // Load + poll the open thread (every 3s). The first load also marks the thread as read on the server.
  useEffect(() => {
    if (!activeId) { setMessages([]); return undefined; }
    let stop = false;
    lastCount.current = 0;
    const load = (first) => {
      if (document.hidden && !first) return;
      api.getMessages(activeId).then(list => {
        if (stop) return;
        setMessages(prev => (prev.length === list.length && prev[prev.length - 1]?.id === list[list.length - 1]?.id && prev[prev.length - 1]?.read === (list[list.length - 1]?.read ?? list[list.length - 1]?.isRead)) ? prev
          : list.map(m => ({ ...m, read: m.read ?? m.isRead })));
        if (first) { refresh({ announce: false }); loadConversations(); }
      }).catch(() => {});
    };
    load(true);
    const t = setInterval(() => load(false), 3000);
    return () => { stop = true; clearInterval(t); };
  }, [activeId, api, refresh, loadConversations]);

  useEffect(() => {
    if (messages.length !== lastCount.current) { { const box = bottomRef.current?.parentElement; if (box) box.scrollTo({ top: box.scrollHeight, behavior: lastCount.current === 0 ? 'auto' : 'smooth' }); } lastCount.current = messages.length; }
  }, [messages]);

  const active = conversations.find(c => c.id === activeId) || null;

  const select = (id) => {
    setActiveId(id);
    const next = new URLSearchParams(params); next.set('c', id); setParams(next, { replace: true });
  };
  const back = () => { setActiveId(null); const next = new URLSearchParams(params); next.delete('c'); setParams(next, { replace: true }); };

  const send = async (e) => {
    e?.preventDefault();
    const content = text.trim();
    if (!content || !active || sending) return;
    setSending(true);
    try {
      const msg = await api.sendMessage(active.id, content);
      setMessages(prev => [...prev, { ...msg, read: false }]);
      setText('');
      loadConversations();
    } finally { setSending(false); }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(c => `${c.customerName} ${c.farmName} ${c.farmerName} ${c.productName || ''}`.toLowerCase().includes(q));
  }, [conversations, query]);

  // group messages by day
  const grouped = useMemo(() => {
    const out = []; let last = '';
    messages.forEach(m => {
      const label = dayLabel(m.createdAt);
      if (label !== last) { out.push({ type: 'day', label, key: `d-${m.id}` }); last = label; }
      out.push({ type: 'msg', m, key: m.id });
    });
    return out;
  }, [messages]);

  if (loading) return <LoadingSpinner label="Loading your chats..." />;

  return (
    <div className="container" style={{ padding: '24px 24px 60px' }}>
      <p className="eyebrow">Chat</p>
      <h2 style={{ marginBottom: 18 }}>{role === 'FARMER' ? 'Customer chats' : 'Your conversations with farmers'}</h2>

      {conversations.length === 0 ? (
        <div className="empty-state">
          <Icon name="message" size={34} />
          <p style={{ marginBottom: 6 }}>{role === 'FARMER' ? 'No customer has messaged you yet.' : 'You have not started a chat yet.'}</p>
          {role !== 'FARMER' && <Link to="/marketplace" className="btn btn-primary" style={{ marginTop: 8 }}>Browse products and message a farmer</Link>}
        </div>
      ) : (
        <div className={`card chat-shell ${activeId ? 'has-active' : ''}`}>
          {/* Conversation list */}
          <div className="chat-list">
            <div style={{ padding: 14, borderBottom: '1px solid var(--color-border)', position: 'sticky', top: 0, background: 'var(--color-surface)', zIndex: 1 }}>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', display: 'flex' }}><Icon name="search" size={16} /></span>
                <input className="input" style={{ paddingLeft: 38, minHeight: 40, borderRadius: 999 }} placeholder="Search chats" value={query} onChange={(e) => setQuery(e.target.value)} />
              </div>
            </div>
            {filtered.map(c => {
              const who = counterpart(c);
              return (
                <div key={c.id} className={`chat-row ${c.id === activeId ? 'active' : ''}`} onClick={() => select(c.id)} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && select(c.id)}>
                  <Avatar name={who.title} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="flex-between" style={{ gap: 8 }}>
                      <strong style={{ fontSize: '0.92rem', color: 'var(--color-ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{who.title}</strong>
                      <span style={{ fontSize: '0.68rem', color: c.unreadCount ? 'var(--color-primary)' : 'var(--color-text-muted)', fontWeight: c.unreadCount ? 700 : 400, flexShrink: 0 }}>{timeAgo(c.lastMessageAt)}</span>
                    </div>
                    {c.productName && <div style={{ fontSize: '0.7rem', color: 'var(--color-primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}><Icon name="tag" size={11} /> {c.productName}</div>}
                    <div className="flex-between" style={{ gap: 8, marginTop: 2 }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: c.unreadCount ? 650 : 400 }}>{c.lastMessage || 'No messages yet'}</span>
                      {c.unreadCount > 0 && <span style={{ background: 'var(--color-primary)', color: '#fff', borderRadius: 10, minWidth: 20, height: 20, padding: '0 6px', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c.unreadCount}</span>}
                    </div>
                  </div>
                </div>
              );
            })}
            {filtered.length === 0 && <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: 24, fontSize: '0.86rem' }}>No chats match your search.</p>}
          </div>

          {/* Thread */}
          <div className="chat-pane" style={{ display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0, overflow: 'hidden', background: 'var(--color-bg)' }}>
            {!active ? (
              <div className="flex-center" style={{ flex: 1, color: 'var(--color-text-muted)', flexDirection: 'column', gap: 8 }}><Icon name="message" size={30} /><span>Select a chat to start</span></div>
            ) : (
              <>
                <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
                  <button className="btn btn-ghost btn-sm chat-back" onClick={back} aria-label="Back to chats" style={{ padding: 8 }}><Icon name="arrowRight" size={16} style={{ transform: 'rotate(180deg)' }} /></button>
                  <Avatar name={counterpart(active).title} size={40} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <strong style={{ display: 'block', color: 'var(--color-ink)' }}>{counterpart(active).title}</strong>
                    <span style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>{counterpart(active).sub}</span>
                  </div>
                  {active.productId && <Link to={`/products/${active.productId}`} className="btn btn-outline btn-sm"><Icon name="tag" size={14} /> {active.productName}</Link>}
                  {role !== 'FARMER' && <Link to={`/farmers/${active.farmerId}`} className="btn btn-ghost btn-sm">Farm profile</Link>}
                </div>

                <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {messages.length === 0 && <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', marginTop: 40 }}>No messages yet. Say hello.</p>}
                  {grouped.map(item => item.type === 'day' ? (
                    <div key={item.key} style={{ alignSelf: 'center', fontSize: '0.7rem', fontWeight: 650, color: 'var(--color-text-muted)', background: 'var(--color-surface)', border: '1px solid var(--color-border)', padding: '3px 12px', borderRadius: 999, margin: '10px 0 4px' }}>{item.label}</div>
                  ) : (() => {
                    const m = item.m; const mine = m.senderId === user.userId;
                    return (
                      <div key={item.key} style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '74%' }}>
                        <div style={{
                          background: mine ? 'var(--color-primary)' : 'var(--color-surface)', color: mine ? '#fff' : 'var(--color-text)',
                          border: mine ? 'none' : '1px solid var(--color-border)', padding: '9px 14px', borderRadius: 18,
                          borderBottomRightRadius: mine ? 5 : 18, borderBottomLeftRadius: mine ? 18 : 5, fontSize: '0.9rem', whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                        }}>{m.content}</div>
                        <div style={{ fontSize: '0.66rem', color: 'var(--color-text-muted)', margin: '3px 6px 0', textAlign: mine ? 'right' : 'left' }}>
                          {clock(m.createdAt)}{mine && <span style={{ marginLeft: 6, color: m.read ? 'var(--color-primary)' : undefined, fontWeight: m.read ? 700 : 400 }}>{m.read ? 'Seen' : 'Sent'}</span>}
                        </div>
                      </div>
                    );
                  })())}
                  <div ref={bottomRef} />
                </div>

                <form onSubmit={send} style={{ flexShrink: 0, display: 'flex', gap: 10, padding: 12, background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)' }}>
                  <input className="input" style={{ borderRadius: 999 }} placeholder="Type a message" value={text} maxLength={3000} onChange={(e) => setText(e.target.value)} />
                  <button className="btn btn-primary" type="submit" disabled={!text.trim() || sending} aria-label="Send"><Icon name="send" size={16} /> Send</button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
      <style>{`.chat-back { display: none; } @media (max-width: 760px) { .chat-back { display: inline-flex; } }`}</style>
    </div>
  );
}
