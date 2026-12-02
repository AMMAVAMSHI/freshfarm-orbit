import React from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';

export default function Footer() {
  return (
    <footer style={{ background: 'var(--color-primary-darker)', color: 'rgba(255,255,255,0.78)', marginTop: 60 }}>
      <div className="container" style={{ padding: '52px 24px 28px', display: 'grid', gap: 32, gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#fff', fontWeight: 700, fontSize: '1.1rem', marginBottom: 12 }}>
            <span style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--color-lime)', color: 'var(--color-primary-darker)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="logo" size={19} stroke={2} />
            </span>
            FreshFarm <span className="serif-accent" style={{ fontSize: '1.2em' }}>Orbit</span>
          </div>
          <p style={{ fontSize: '0.86rem', margin: 0, maxWidth: 280 }}>A verified farmer-to-customer marketplace with real-time traceability and AI-assisted price transparency.</p>
        </div>
        <FooterCol title="Marketplace" links={[['/marketplace', 'All Products'], ['/nearby-farmers', 'Nearby Farmers'], ['/ai-assistant', 'AI Assistant']]} />
        <FooterCol title="Join" links={[['/register?role=farmer', 'Sell as a Farmer'], ['/register?role=customer', 'Buy as a Customer'], ['/login', 'Login']]} />
        <div>
          <h5 style={{ color: '#fff', fontSize: '0.78rem', letterSpacing: '0.12em', textTransform: 'uppercase' }}>Our promise</h5>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '0.86rem', display: 'grid', gap: 8 }}>
            <li>Verified farmers only</li>
            <li>Live, geo-tagged product photos</li>
            <li>Harvest and expiry transparency</li>
          </ul>
        </div>
      </div>
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.12)', padding: '16px 24px', textAlign: 'center', fontSize: '0.78rem' }}>
        &copy; {new Date().getFullYear()} FreshFarm Orbit. Major Project, Department of Information Technology.
      </div>
    </footer>
  );
}

function FooterCol({ title, links }) {
  return (
    <div>
      <h5 style={{ color: '#fff', fontSize: '0.78rem', letterSpacing: '0.12em', textTransform: 'uppercase' }}>{title}</h5>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8, fontSize: '0.86rem' }}>
        {links.map(([to, label]) => <li key={to}><Link to={to} style={{ color: 'inherit' }}>{label}</Link></li>)}
      </ul>
    </div>
  );
}
