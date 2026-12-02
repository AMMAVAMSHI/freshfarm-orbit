import React from 'react';
import Icon from './Icon';
import { Link } from 'react-router-dom';
import VerificationBadge from './VerificationBadge';
import RatingStars from './RatingStars';

export default function FarmerCard({ farmer }) {
  return (
    <Link to={`/farmers/${farmer.id}`} className="card card-interactive" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <div style={{
          width: 54, height: 54, borderRadius: '50%', background: 'linear-gradient(160deg, var(--color-primary-soft), var(--color-primary-light))',
          display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0,
          border: '2px solid var(--color-surface)', boxShadow: 'var(--shadow-xs)'
        }}>
          {farmer.profileImageDataUrl
            ? <img src={farmer.profileImageDataUrl} alt={farmer.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : <Icon name="user" size={22} />}
        </div>
        <div style={{ minWidth: 0 }}>
          <h4 style={{ margin: 0, fontSize: '1rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{farmer.farmName}</h4>
          <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{farmer.name}</p>
        </div>
      </div>
      <VerificationBadge status={farmer.verificationStatus} />
      <p style={{ margin: 0, fontSize: '0.83rem', color: 'var(--color-text-muted)' }}>
        <Icon name="pin" size={13} style={{ marginRight: 4, verticalAlign: -2 }} />{farmer.village ? `${farmer.village}, ` : ''}{farmer.district || farmer.state}
        {farmer.distanceKm != null && ` · ${farmer.distanceKm} km away`}
      </p>
      <RatingStars value={farmer.averageRating} />
      <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--color-text-muted)' }}><Icon name="wheat" size={13} style={{ marginRight: 4, verticalAlign: -2 }} />{farmer.totalProducts} products listed</p>
      <span className="btn btn-outline" style={{ marginTop: 4, textAlign: 'center' }}>
        View Farmer
      </span>
    </Link>
  );
}
