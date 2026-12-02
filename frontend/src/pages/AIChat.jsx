import React, { useState, useRef, useEffect } from 'react';
import * as customerService from '../services/customerService';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';

const SUGGESTIONS = [
  'Which farmers are near me?',
  'Compare tomato prices across farmers',
  'Where is my latest order?',
  'Is \u20b970/kg a fair price for Sona Masoori rice?',
  'Which farmer has the cheapest onions?',
  'How should I store turmeric?',
  'Recommend organic products',
];

export default function AIChat() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hello, I'm FreshFarm AI. I can compare prices between farmers and against typical market rates, find farmers near you, check your orders, explain how the site works, and advise on freshness and storage. Market figures are estimates, while farmer prices come from live listings." }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    // Scroll only the message list (not the whole page) and skip the initial greeting.
    if (messages.length <= 1) return;
    const box = bottomRef.current?.parentElement;
    if (box) box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const send = async (text) => {
    if (!text.trim() || loading) return;
    setMessages(prev => [...prev, { role: 'user', content: text }]);
    setInput('');
    setLoading(true);
    try {
      if (!user || user.role !== 'CUSTOMER') {
        setMessages(prev => [...prev, { role: 'assistant', content: 'Please log in as a customer to chat with FreshFarm AI.' }]);
        return;
      }
      const res = await customerService.aiChat(text);
      setMessages(prev => [...prev, { role: 'assistant', content: res?.reply || 'Sorry, I could not find an answer for that.' }]);
    } catch (err) {
      console.error('AI chat failed:', err.response?.status, err.response?.data || err.message);
      const status = err.response?.status;
      const detail = err.response?.data?.message || err.message;
      const friendly = status === 401 ? 'Your session has expired. Please log in again.'
        : !err.response ? 'Cannot reach the server. Check that the backend is running on port 8081.'
        : `FreshFarm AI error (${status}): ${detail}`;
      setMessages(prev => [...prev, { role: 'assistant', content: friendly }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '24px 24px 60px', maxWidth: 800 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 22 }}>
        <span style={{ width: 52, height: 52, borderRadius: 16, background: 'var(--color-primary)', color: 'var(--color-lime)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="bot" size={26} /></span>
        <div>
          <p className="eyebrow" style={{ margin: 0 }}>AI Assistant</p>
          <h2 style={{ margin: 0 }}>FreshFarm <span className="serif-accent" style={{ fontSize: '1.15em' }}>AI</span></h2>
        </div>
      </div>

      <div className="card" style={{ height: 560, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: 22, display: 'flex', flexDirection: 'column', gap: 12, background: 'var(--color-bg)' }}>
          {messages.map((m, i) => (
            <div key={i} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '80%' }}>
              <div style={{
                background: m.role === 'user' ? 'var(--color-primary)' : 'var(--color-surface)',
                color: m.role === 'user' ? '#fff' : 'var(--color-text)',
                border: m.role === 'user' ? 'none' : '1px solid var(--color-border)',
                padding: '11px 16px', borderRadius: 18, fontSize: '0.92rem', whiteSpace: 'pre-line', lineHeight: 1.55,
              }}>{m.content}</div>
            </div>
          ))}
          {loading && <div className="spinner" style={{ alignSelf: 'flex-start' }} />}
          <div ref={bottomRef} />
        </div>

        <div style={{ flexShrink: 0, padding: '12px 16px 0', display: 'flex', gap: 8, flexWrap: 'wrap', borderTop: '1px solid var(--color-border)' }}>
          {SUGGESTIONS.map(s => (
            <button key={s} className="btn btn-outline btn-sm" onClick={() => send(s)}>{s}</button>
          ))}
        </div>

        <form onSubmit={(e) => { e.preventDefault(); send(input); }} style={{ flexShrink: 0, display: 'flex', gap: 8, padding: 14 }}>
          <input className="input" style={{ borderRadius: 999 }} placeholder="Ask about prices, products or storage" value={input} onChange={(e) => setInput(e.target.value)} />
          <button className="btn btn-primary" type="submit" disabled={loading}><Icon name="send" size={16} /> Send</button>
        </form>
      </div>
    </div>
  );
}
