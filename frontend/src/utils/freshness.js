export const FRESHNESS_CONFIG = {
  FRESH: { label: 'Fresh', className: 'badge-fresh' },
  FRESHNESS_WARNING: { label: 'Freshness Warning', className: 'badge-warning' },
  EXPIRING_SOON: { label: 'Expiring Soon', className: 'badge-expiring' },
  EXPIRED: { label: 'Item expired', className: 'badge-expired' },
};

export const getFreshnessConfig = (status) => FRESHNESS_CONFIG[status] || FRESHNESS_CONFIG.FRESH;

export const VERIFICATION_CONFIG = {
  VERIFIED: { label: 'Verified Farmer', className: 'badge-verified' },
  PENDING: { label: 'Pending Verification', className: 'badge-pending' },
  REJECTED: { label: 'Rejected', className: 'badge-rejected' },
  SUSPENDED: { label: 'Suspended', className: 'badge-rejected' },
};

export const getVerificationConfig = (status) => VERIFICATION_CONFIG[status] || VERIFICATION_CONFIG.PENDING;
