import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCategories, searchProducts } from '../services/productService';
import Icon, { ArrowChip } from '../components/Icon';

const FEATURES = [
  { icon: 'shield', title: 'Verified Farmers', desc: 'Every farmer is reviewed and approved by our admin team before they can list a single product.' },
  { icon: 'camera', title: 'Live Geo-tagged Photos', desc: 'Product photos can only be captured with the in-app camera, stamped with time and location, so listings cannot use fake or borrowed images.' },
  { icon: 'scale', title: 'AI Price Comparison', desc: 'Our AI compares each farmer\u2019s price with the market and with other farmers, so you know when a price is fair.' },
  { icon: 'search', title: 'Transparent Traceability', desc: 'Cultivation, harvest and expiry dates, storage method and origin are shown for every product.' },
  { icon: 'message', title: 'Direct Communication', desc: 'Chat with the farmer before you buy. Every conversation is saved in your Chat section.' },
  { icon: 'pin', title: 'Nearby Discovery', desc: 'Find verified farmers close to your location for quicker, fresher delivery.' },
];

const STEPS = [
  { icon: 'user', title: 'Farmers register', desc: 'Profile and farm details' },
  { icon: 'shield', title: 'Admin verifies', desc: 'Documents are reviewed' },
  { icon: 'camera', title: 'Live photo listing', desc: 'Captured on-site with GPS' },
  { icon: 'search', title: 'Customers discover', desc: 'Compare farmers side by side' },
  { icon: 'message', title: 'Direct chat', desc: 'Ask before you buy' },
  { icon: 'truck', title: 'Fresh delivery', desc: 'Order tracked end to end' },
];

// Newest farmer-uploaded products that have a photo, shown in the "Image authenticity" band.
function useLatestListings() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    let stop = false;
    searchProducts({ sort: 'newest', size: 12 })
      .then(page => {
        const list = (page?.content || page || [])
          .map(p => {
            const imgs = p.images || [];
            const img = imgs.find(i => i.liveCapture && i.dataUrl) || imgs.find(i => i.primary && i.dataUrl) || imgs.find(i => i.dataUrl);
            return img ? { id: p.id, name: p.name, farm: p.farmName || p.farmerName, place: p.location, lat: img.captureLatitude ?? p.latitude, lng: img.captureLongitude ?? p.longitude, at: img.capturedAt, live: !!img.liveCapture, src: img.dataUrl } : null;
          })
          .filter(Boolean)
          .slice(0, 5);
        if (!stop) setItems(list);
      })
      .catch(() => { if (!stop) setItems([]); });
    return () => { stop = true; };
  }, []);
  return items;
}

const fmtCapture = (at) => {
  if (!at) return null;
  const d = new Date(at);
  if (isNaN(d)) return null;
  return d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

export default function Home() {
  const latest = useLatestListings();
  const [slide, setSlide] = useState(0);
  useEffect(() => {
    if (latest.length < 2) return undefined;
    const t = setInterval(() => setSlide(i => (i + 1) % latest.length), 5000);
    return () => clearInterval(t);
  }, [latest.length]);
  const current = latest.length ? latest[slide % latest.length] : null;

  const [categories, setCategories] = useState([]);
  useEffect(() => { getCategories().then(setCategories).catch(() => setCategories([])); }, []);

  return (
    <div>
      {/* ---------- Hero ---------- */}
      <section className="hero">
        <div className="hero-glow" style={{ width: 420, height: 420, right: -80, top: 80, background: 'rgba(198,243,107,0.22)' }} />
        <div className="hero-glow" style={{ width: 360, height: 360, left: -120, bottom: 120, background: 'rgba(60,160,90,0.35)' }} />
        <div className="hero-rows" aria-hidden />

        <div className="container" style={{ position: 'relative' }}>
          <span className="pill-tag glass" style={{ padding: '6px 14px' }}>
            <span className="dot" /> Verified farmers. Live-captured produce.
          </span>
          <h1 className="animate-in">
            Premium farm produce,<br />
            <span className="serif-accent">direct to your door.</span>
          </h1>
          <p className="hero-lead animate-in" style={{ animationDelay: '60ms' }}>
            FreshFarm Orbit connects customers with verified farmers. See where every product was captured, compare prices
            with the market, and talk to the person who grew it.
          </p>
          <div className="animate-in" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', animationDelay: '120ms' }}>
            <Link to="/marketplace" className="btn btn-accent btn-lg btn-arrow">Explore Products <span className="arrow-chip"><Icon name="arrow" size={15} /></span></Link>
            <Link to="/nearby-farmers" className="btn btn-white btn-lg btn-arrow">Meet the Farmers <ArrowChip /></Link>
          </div>

          {/* Glass stat cards (reference: dark hero with frosted panels) */}
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 72, alignItems: 'flex-start' }}>
            <div className="glass stat-card"><strong>100%</strong><span>Admin-verified farmers</span></div>
            <div className="glass stat-card"><strong>GPS + Time</strong><span>Stamped on every live photo</span></div>
            <div className="glass stat-card"><strong>0</strong><span>Middlemen between you and the farm</span></div>

            <div className="glass hero-side" style={{ marginLeft: 'auto', padding: 14, width: 300, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="flex-between" style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                <span>AI price check</span>
                <Link to="/ai-assistant" aria-label="Open AI assistant" style={{ width: 32, height: 32, borderRadius: '50%', background: '#fff', color: 'var(--color-primary-darker)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="arrow" size={15} />
                </Link>
              </div>
              <div style={{ background: 'rgba(8,38,22,0.55)', borderRadius: 14, padding: 14 }}>
                <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.7)' }}>Tomato, per kg</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, margin: '4px 0 10px' }}>
                  <strong style={{ fontSize: '1.6rem' }}>&#8377;32</strong>
                  <span className="badge" style={{ background: 'var(--color-lime)', color: 'var(--color-primary-darker)' }}>Fair price</span>
                </div>
                <div style={{ height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.18)', position: 'relative' }}>
                  <div style={{ position: 'absolute', left: '22%', width: '48%', height: '100%', borderRadius: 3, background: 'rgba(198,243,107,0.6)' }} />
                  <div style={{ position: 'absolute', left: '44%', top: -3, width: 12, height: 12, borderRadius: '50%', background: '#fff' }} />
                </div>
                <div className="flex-between" style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.65)', marginTop: 8 }}><span>Market low</span><span>Market high</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Features ---------- */}
      <section className="container" style={{ padding: '84px 24px 40px' }}>
        <SectionHeading eyebrow="Why FreshFarm Orbit" title={<>Trust you can <span className="serif-accent">verify</span></>} lead="Built to reduce adulteration and fake listings, with transparency at every step between farm and home." />
        <div className="grid-cards-wide">
          {FEATURES.map((f, i) => (
            <div key={f.title} className="card card-interactive animate-in" style={{ padding: 28, animationDelay: `${i * 40}ms` }}>
              <div style={{ width: 46, height: 46, borderRadius: 14, background: 'var(--color-primary)', color: 'var(--color-lime)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 18 }}>
                <Icon name={f.icon} size={21} />
              </div>
              <h4 style={{ fontSize: '1.08rem' }}>{f.title}</h4>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', margin: 0 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Categories ---------- */}
      {categories.length > 0 && (
        <section className="container" style={{ padding: '40px 24px' }}>
          <SectionHeading eyebrow="Browse" title={<>Shop by <span className="serif-accent">category</span></>} />
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {categories.map(c => (
              <Link key={c.id} to={`/marketplace?categoryId=${c.id}`} className="btn btn-outline btn-arrow" style={{ paddingLeft: 20 }}>
                {c.name}<span className="arrow-chip" style={{ width: 26, height: 26 }}><Icon name="arrow" size={13} /></span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ---------- Authenticity band ---------- */}
      <section style={{ background: 'var(--color-primary-darker)', color: '#fff', padding: '84px 0', margin: '44px 0', position: 'relative', overflow: 'hidden' }}>
        <div className="hero-glow" style={{ width: 360, height: 360, right: -80, top: -60, background: 'rgba(198,243,107,0.14)' }} />
        <div className="container" style={{ display: 'grid', gap: 48, gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', alignItems: 'center', position: 'relative' }}>
          <div>
            <p className="eyebrow" style={{ color: 'var(--color-lime)' }}>Image authenticity</p>
            <h2 style={{ color: '#fff', fontSize: 'clamp(1.8rem, 3.4vw, 2.7rem)' }}>No stock photos. <span className="serif-accent">Only what is in the field.</span></h2>
            <p style={{ color: 'rgba(255,255,255,0.78)', maxWidth: 520 }}>
              Farmers cannot upload pictures from a gallery. Each product photo is taken live with the device camera and stamped with
              the capture time and GPS location. Customers can see exactly when and where a product was photographed.
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: '20px 0 0', display: 'grid', gap: 12 }}>
              {['Camera-only capture with a single-use session token', 'Location and timestamp burned into the image', 'Duplicate and reused photos are rejected'].map(t => (
                <li key={t} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: '0.93rem' }}>
                  <span style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--color-lime)', color: 'var(--color-primary-darker)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={13} stroke={2.6} /></span>{t}
                </li>
              ))}
            </ul>
          </div>
          <div className="glass" style={{ padding: 20 }}>
            <div style={{ aspectRatio: '4/3', borderRadius: 14, position: 'relative', overflow: 'hidden', background: 'linear-gradient(150deg, #2f8f4e, #134a28 60%, #0a2f19)' }}>
              {current ? (
                <Link to={`/products/${current.id}`} style={{ position: 'absolute', inset: 0, display: 'block', color: '#fff' }}>
                  <img key={current.id} src={current.src} alt={current.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div style={{ position: 'absolute', left: 12, bottom: 12, right: 12, background: 'rgba(0,0,0,0.62)', borderRadius: 10, padding: '10px 12px', fontSize: '0.72rem', lineHeight: 1.5 }}>
                    <div style={{ fontSize: '0.9rem', fontWeight: 700 }}>{current.name}</div>
                    {current.lat != null && current.lng != null && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--color-lime)', fontWeight: 700 }}>
                        <Icon name="pin" size={13} /> {Number(current.lat).toFixed(4)}&deg; N, {Number(current.lng).toFixed(4)}&deg; E
                      </div>
                    )}
                    <div>{current.live ? 'Captured live' : 'Listed'}{fmtCapture(current.at) ? <> &middot; {fmtCapture(current.at)}</> : null}</div>
                    <div style={{ opacity: 0.8 }}>{[current.farm, current.place].filter(Boolean).join(' \u00b7 ')}</div>
                  </div>
                </Link>
              ) : (
                <>
                  <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(100deg, rgba(198,243,107,0.16) 0 6px, transparent 6px 34px)' }} />
                  <div style={{ position: 'absolute', left: 12, bottom: 12, right: 12, background: 'rgba(0,0,0,0.6)', borderRadius: 10, padding: '10px 12px', fontSize: '0.72rem', lineHeight: 1.5 }}>
                    <div style={{ fontWeight: 700, color: 'var(--color-lime)' }}>Live farm photos appear here</div>
                    <div style={{ opacity: 0.8 }}>The newest product photos from our farmers, with name, location and capture time.</div>
                  </div>
                </>
              )}
              {latest.length > 1 && (
                <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', gap: 5 }}>
                  {latest.map((l, i) => (
                    <button key={l.id} type="button" aria-label={`Show ${l.name}`} onClick={() => setSlide(i)}
                      style={{ width: 8, height: 8, borderRadius: '50%', border: 'none', padding: 0, cursor: 'pointer', background: i === slide % latest.length ? 'var(--color-lime)' : 'rgba(255,255,255,0.5)' }} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="container" style={{ padding: '20px 24px 80px' }}>
        <SectionHeading eyebrow="Process" title={<>How it <span className="serif-accent">works</span></>} />
        <div className="grid-cards" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))' }}>
          {STEPS.map((s, i) => (
            <div key={s.title} className="card" style={{ padding: 22 }}>
              <div className="flex-between" style={{ marginBottom: 16 }}>
                <span style={{ color: 'var(--color-primary)' }}><Icon name={s.icon} size={24} /></span>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--color-text-muted)', letterSpacing: '0.1em' }}>0{i + 1}</span>
              </div>
              <p style={{ margin: 0, fontWeight: 650, color: 'var(--color-ink)' }}>{s.title}</p>
              <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="container" style={{ paddingBottom: 20 }}>
        <div style={{ background: 'var(--color-primary)', borderRadius: 28, padding: '56px 32px', textAlign: 'center', color: '#fff' }}>
          <h2 style={{ color: '#fff', fontSize: 'clamp(1.7rem, 3vw, 2.4rem)' }}>Ready to buy <span className="serif-accent">straight from the farm?</span></h2>
          <p style={{ color: 'rgba(255,255,255,0.8)', margin: '0 auto 26px', maxWidth: 520 }}>Join as a customer to compare farmers and prices, or register your farm to sell directly.</p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register?role=customer" className="btn btn-accent btn-lg btn-arrow">Join as Customer <span className="arrow-chip"><Icon name="arrow" size={15} /></span></Link>
            <Link to="/register?role=farmer" className="btn btn-glass btn-lg">Join as Farmer</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function SectionHeading({ eyebrow, title, lead }) {
  return (
    <div style={{ marginBottom: 32, maxWidth: 640 }}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 style={{ margin: 0, fontSize: 'clamp(1.7rem, 3vw, 2.4rem)' }}>{title}</h2>
      {lead && <p style={{ color: 'var(--color-text-muted)', margin: '12px 0 0' }}>{lead}</p>}
    </div>
  );
}
