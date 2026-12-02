import React, { useCallback, useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import * as farmerService from '../services/farmerService';

/**
 * Live-only product photo capture.
 *
 * - There is deliberately NO file picker: pictures come from getUserMedia (webcam or phone camera) only.
 * - The shutter stays disabled until a GPS fix is obtained.
 * - The capture time, coordinates (and a best-effort place name) are burned into the pixels,
 *   and the same data plus a single-use server token is sent with the photo for server-side checks.
 *
 * `value` is an array of captures { id, blob, previewUrl, latitude, longitude, accuracy, capturedAt, token }.
 */
export default function CameraCapture({ value, onChange, farmName, max = 4 }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [geo, setGeo] = useState(null);           // { latitude, longitude, accuracy }
  const [place, setPlace] = useState('');
  const [token, setToken] = useState(null);
  const [facing, setFacing] = useState('environment');
  const [busy, setBusy] = useState(false);
  const watchRef = useRef(null);

  const stopAll = useCallback(() => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    if (watchRef.current != null) navigator.geolocation?.clearWatch(watchRef.current);
    watchRef.current = null;
  }, []);

  useEffect(() => stopAll, [stopAll]);

  const startCamera = useCallback(async (mode) => {
    setError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('This browser cannot access the camera. Camera access needs HTTPS (or localhost). Open the site over HTTPS on your phone.');
      return;
    }
    try {
      streamRef.current?.getTracks().forEach(t => t.stop());
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: mode }, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play().catch(() => {}); }
    } catch (e) {
      setError(e?.name === 'NotAllowedError' ? 'Camera permission was denied. Allow camera access in your browser settings and try again.' : 'Could not start the camera on this device.');
    }
  }, []);

  const startGeo = useCallback(() => {
    if (!navigator.geolocation) { setError('This device does not support location. A location-stamped photo is required.'); return; }
    watchRef.current = navigator.geolocation.watchPosition(
      (p) => setGeo({ latitude: p.coords.latitude, longitude: p.coords.longitude, accuracy: p.coords.accuracy }),
      () => setError('Location is required to stamp the photo. Allow location access and reopen the camera.'),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
  }, []);

  const openCamera = async () => {
    setOpen(true); setGeo(null); setPlace('');
    try { const t = await farmerService.getCaptureToken(); setToken(t.token); } catch { setError('Could not start a capture session. Please try again.'); }
    startGeo();
    setTimeout(() => startCamera(facing), 50);
  };
  const closeCamera = () => { stopAll(); setOpen(false); };

  // Best-effort human-readable place for the stamp (never blocks the capture)
  useEffect(() => {
    if (!geo || place) return;
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 3500);
    fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=14&lat=${geo.latitude}&lon=${geo.longitude}`, { signal: ctl.signal })
      .then(r => r.json()).then(j => setPlace((j.display_name || '').split(',').slice(0, 3).join(',').trim()))
      .catch(() => {}).finally(() => clearTimeout(timer));
    return () => { clearTimeout(timer); ctl.abort(); };
  }, [geo, place]);

  const flip = () => { const next = facing === 'environment' ? 'user' : 'environment'; setFacing(next); startCamera(next); };

  const capture = async () => {
    const video = videoRef.current;
    if (!video || !geo || !token || !video.videoWidth) return;
    setBusy(true);
    const w = video.videoWidth, h = video.videoHeight;
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, w, h);

    const now = new Date();
    const lines = [
      `${geo.latitude.toFixed(5)}\u00b0 N, ${geo.longitude.toFixed(5)}\u00b0 E  (\u00b1${Math.round(geo.accuracy)} m)`,
      now.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'medium' }),
      place || 'Location name unavailable',
      `${farmName || 'FreshFarm Orbit'} \u2022 Live capture`,
    ];
    const fs = Math.max(14, Math.round(w / 48));
    const pad = Math.round(fs * 0.7);
    const boxH = lines.length * (fs * 1.35) + pad * 2;
    ctx.fillStyle = 'rgba(0,0,0,0.62)';
    ctx.fillRect(0, h - boxH, w, boxH);
    ctx.fillStyle = '#c6f36b';
    ctx.font = `700 ${fs}px Inter, Arial, sans-serif`;
    ctx.textBaseline = 'top';
    lines.forEach((l, i) => {
      ctx.fillStyle = i === 0 ? '#c6f36b' : '#ffffff';
      ctx.font = `${i === 0 ? 700 : 500} ${fs}px Inter, Arial, sans-serif`;
      ctx.fillText(l, pad, h - boxH + pad + i * fs * 1.35, w - pad * 2);
    });

    canvas.toBlob((blob) => {
      if (blob) {
        const capture = {
          id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
          blob, previewUrl: URL.createObjectURL(blob),
          latitude: geo.latitude, longitude: geo.longitude, accuracy: geo.accuracy,
          capturedAt: now.toISOString(), token,
        };
        onChange([...(value || []), capture]);
      }
      setBusy(false);
      // Each photo needs its own single-use session token; fetch the next one now
      farmerService.getCaptureToken().then(t => setToken(t.token)).catch(() => setToken(null));
    }, 'image/jpeg', 0.88);
  };

  const remove = (id) => {
    const target = (value || []).find(c => c.id === id);
    if (target) URL.revokeObjectURL(target.previewUrl);
    onChange((value || []).filter(c => c.id !== id));
  };

  const count = (value || []).length;
  const ready = !!geo && !!token && !busy && count < max;

  return (
    <div>
      <label className="field-label">Product photos (live camera only) *</label>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
        {(value || []).map((c, i) => (
          <div key={c.id} style={{ position: 'relative', width: 112, height: 112, borderRadius: 14, overflow: 'hidden', border: '1px solid var(--color-border)' }}>
            <img src={c.previewUrl} alt={`Captured ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <span className="badge" style={{ position: 'absolute', left: 6, bottom: 6, background: 'rgba(8,38,22,0.85)', color: 'var(--color-lime)', fontSize: '0.6rem' }}><Icon name="pin" size={10} /> GPS</span>
            <button type="button" onClick={() => remove(c.id)} aria-label="Remove photo"
              style={{ position: 'absolute', top: 5, right: 5, width: 24, height: 24, borderRadius: '50%', border: 'none', background: 'rgba(0,0,0,0.65)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="x" size={13} />
            </button>
          </div>
        ))}
        {count < max && !open && (
          <button type="button" onClick={openCamera} style={{
            width: 112, height: 112, borderRadius: 14, border: '1.5px dashed var(--color-border-strong)', background: 'var(--color-primary-tint)',
            color: 'var(--color-primary)', display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center', justifyContent: 'center', fontSize: '0.76rem', fontWeight: 650,
          }}>
            <Icon name="camera" size={22} /> Open camera
          </button>
        )}
      </div>

      <p style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)', margin: 0, display: 'flex', gap: 6 }}>
        <Icon name="shield" size={14} style={{ marginTop: 1 }} />
        Gallery uploads are not allowed. Photos are taken live and stamped with your location and time. Up to {max} photos.
      </p>

      {open && (
        <div className="modal-backdrop" style={{ alignItems: 'stretch', padding: 0, background: 'rgba(5,20,12,0.92)' }}>
          <div style={{ margin: 'auto', width: 'min(720px, 100%)', maxHeight: '100%', display: 'flex', flexDirection: 'column', gap: 12, padding: 16 }}>
            <div className="flex-between" style={{ color: '#fff' }}>
              <strong style={{ fontSize: '1.05rem' }}>Capture product photo</strong>
              <button type="button" className="btn btn-glass btn-sm" onClick={closeCamera}>Done ({count}/{max})</button>
            </div>

            <div style={{ position: 'relative', borderRadius: 18, overflow: 'hidden', background: '#000', aspectRatio: '4 / 3' }}>
              <video ref={videoRef} playsInline muted autoPlay style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              {!error && (
                <div style={{ position: 'absolute', left: 10, right: 10, bottom: 10, background: 'rgba(0,0,0,0.6)', borderRadius: 10, padding: '8px 12px', color: '#fff', fontSize: '0.76rem', lineHeight: 1.5 }}>
                  {geo ? (
                    <>
                      <div style={{ color: 'var(--color-lime)', fontWeight: 700 }}><Icon name="pin" size={12} /> {geo.latitude.toFixed(5)}, {geo.longitude.toFixed(5)} (&plusmn;{Math.round(geo.accuracy)} m)</div>
                      <div>{place || 'Finding place name...'}</div>
                    </>
                  ) : <div><span className="spinner" style={{ width: 12, height: 12, borderWidth: 2, display: 'inline-block', verticalAlign: -2, marginRight: 8 }} />Waiting for GPS location...</div>}
                </div>
              )}
            </div>

            {error && <div style={{ background: 'var(--color-danger-light)', color: 'var(--color-danger)', padding: '10px 14px', borderRadius: 12, fontSize: '0.85rem' }}>{error}</div>}

            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', alignItems: 'center' }}>
              <button type="button" className="btn btn-glass" onClick={flip}><Icon name="refresh" size={16} /> Flip camera</button>
              <button type="button" className="btn btn-accent btn-lg" disabled={!ready} onClick={capture}>
                <Icon name="camera" size={18} /> {busy ? 'Saving...' : count >= max ? 'Limit reached' : geo ? 'Capture photo' : 'Waiting for location'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
