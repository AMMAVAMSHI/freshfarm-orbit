import React from 'react';
import { NavLink } from 'react-router-dom';
import Icon from './Icon';
import { CountBubble } from './NotificationBell';

export default function Sidebar({ title, links }) {
  return (
    <aside style={{ width: 244, flexShrink: 0, borderRight: '1px solid var(--color-border)', background: 'var(--color-surface)', minHeight: 'calc(100vh - 84px)', padding: '26px 14px', position: 'sticky', top: 84 }}>
      <p style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.14em', color: 'var(--color-text-muted)', padding: '0 12px', marginBottom: 14, fontWeight: 700 }}>{title}</p>
      <nav style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {links.map(link => (
          <NavLink key={link.to} to={link.to} end={link.exact} className="sidebar-link"
            style={({ isActive }) => ({
              position: 'relative', padding: '11px 14px', borderRadius: 999, fontSize: '0.88rem', fontWeight: 550,
              color: isActive ? '#fff' : 'var(--color-text)', background: isActive ? 'var(--color-primary)' : 'transparent',
              display: 'flex', alignItems: 'center', gap: 11, transition: 'background var(--dur-fast), color var(--dur-fast)',
            })}>
            <Icon name={link.icon} size={17} />{link.label}
            {link.badge ? <CountBubble count={link.badge} style={{ top: '50%', right: 12, transform: 'translateY(-50%)' }} /> : null}
          </NavLink>
        ))}
      </nav>
      <style>{`.sidebar-link:not(.active):hover { background: var(--color-primary-soft) !important; }`}</style>
    </aside>
  );
}
