import React, { useEffect, useState } from 'react';
import Icon from '../components/Icon';
import { getNearbyFarmers } from '../services/farmerService';
import FarmerCard from '../components/FarmerCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useNotify } from '../context/NotificationContext';

export default function NearbyFarmers() {
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [coords, setCoords] = useState(null);
  const [radius, setRadius] = useState(50);
  const notify = useNotify();

  const load = (lat, lng, radiusKm) => {
    setLoading(true);
    getNearbyFarmers({ lat, lng, radiusKm, size: 20 })
      .then(data => setFarmers(data.content))
      .catch(() => setFarmers([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load(null, null, radius);
  }, []);

  const requestLocation = () => {
    if (!navigator.geolocation) { notify.error('Location access is not supported by your browser'); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const c = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCoords(c);
        load(c.lat, c.lng, radius);
        notify.success('Showing farmers near your location');
      },
      () => notify.error('Could not access your location. You can search manually instead.')
    );
  };

  return (
    <div className="container" style={{ padding: '32px 24px 60px' }}>
      <h2>Nearby Farmers</h2>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: 20 }}>Discover verified farmers close to you.</p>

      <div className="card" style={{ padding: 18, display: 'flex', gap: 14, alignItems: 'flex-end', flexWrap: 'wrap', marginBottom: 24 }}>
        <button className="btn btn-primary" onClick={requestLocation}><Icon name="pin" size={16} /> Use My Location</button>
        <div>
          <label className="field-label">Radius (km)</label>
          <input className="input" type="number" style={{ width: 120 }} value={radius}
            onChange={(e) => setRadius(Number(e.target.value))} />
        </div>
        <button className="btn btn-outline" onClick={() => load(coords?.lat, coords?.lng, radius)}>Apply</button>
        {coords && <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Using your current location</span>}
      </div>

      {loading ? <LoadingSpinner label="Finding nearby farmers..." /> : (
        farmers.length === 0 ? (
          <div className="empty-state">No verified farmers found in this range yet.</div>
        ) : (
          <div className="grid-cards">
            {farmers.map(f => <FarmerCard key={f.id} farmer={f} />)}
          </div>
        )
      )}
    </div>
  );
}
