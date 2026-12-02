import React from 'react';

// Small stroke-icon set (24px grid, lucide-style paths) used instead of emoji for a formal look.
const PATHS = {
  logo: <><path d="M12 22V10" /><path d="M12 10c0-3.5-2.5-6-6.5-6 0 3.8 2.5 6 6.5 6Z" /><path d="M12 13c0-3 2.2-5.2 6-5.2 0 3.3-2.2 5.2-6 5.2Z" /></>,
  wheat: <><path d="M2 22 16 8" /><path d="M3.5 13.5 5 15l1.5-1.5L5 12Z" /><path d="M7.5 9.5 9 11l1.5-1.5L9 8Z" /><path d="M11.5 5.5 13 7l1.5-1.5L13 4Z" /><path d="M10 16l1.5 1.5L13 16l-1.5-1.5Z" /><path d="M14 12l1.5 1.5L17 12l-1.5-1.5Z" /><path d="M18 8l1.5 1.5L21 8l-1.5-1.5Z" /></>,
  arrow: <><path d="M7 17 17 7" /><path d="M8 7h9v9" /></>,
  arrowRight: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
  shield: <><path d="M12 3 4 6v6c0 4.5 3.2 8 8 9 4.8-1 8-4.5 8-9V6l-8-3Z" /><path d="m9 12 2 2 4-4" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  pin: <><path d="M12 21s7-5.8 7-11a7 7 0 1 0-14 0c0 5.2 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></>,
  message: <><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" /></>,
  bot: <><rect x="4" y="8" width="16" height="12" rx="3" /><path d="M12 8V4" /><circle cx="12" cy="3.5" r="1" /><circle cx="9" cy="14" r="1" /><circle cx="15" cy="14" r="1" /></>,
  cart: <><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M2 3h3l2.6 12.2a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.1L21 8H6" /></>,
  package: <><path d="m3.5 7.5 8.5-4.5 8.5 4.5v9L12 21l-8.5-4.5Z" /><path d="m3.5 7.5 8.5 4.5 8.5-4.5" /><path d="M12 12v9" /></>,
  heart: <><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z" /></>,
  bell: <><path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9Z" /><path d="M10 20a2 2 0 0 0 4 0" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" /></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  camera: <><path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" /><circle cx="12" cy="13" r="3.6" /></>,
  check: <><path d="m5 12.5 4.5 4.5L19 7.5" /></>,
  flag: <><path d="M5 21V4" /><path d="M5 4h11l-2 4 2 4H5" /></>,
  truck: <><path d="M2 6h11v11H2z" /><path d="M13 10h4l4 3.5V17h-8z" /><circle cx="6.5" cy="18" r="1.8" /><circle cx="17" cy="18" r="1.8" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  logout: <><path d="M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4" /><path d="m16 8 4 4-4 4" /><path d="M20 12H9" /></>,
  menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
  x: <><path d="M6 6l12 12M18 6 6 18" /></>,
  send: <><path d="m21 3-9.5 18-2.5-8-8-2.5Z" /><path d="m21 3-12 10" /></>,
  tag: <><path d="M3 12V4h8l10 10-8 8Z" /><circle cx="7.5" cy="8.5" r="1.3" /></>,
  sparkle: <><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z" /><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8Z" /></>,
  snow: <><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7" /></>,
  leaf: <><path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15" /><path d="M5 19c3-5 6-7 10-9" /></>,
  store: <><path d="M4 9 5.5 4h13L20 9" /><path d="M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9" /><path d="M5 11.5V20h14v-8.5" /></>,
  filter: <><path d="M4 5h16l-6 7.5V19l-4 2v-8.5Z" /></>,
  trend: <><path d="m3 17 6-6 4 4 8-8" /><path d="M15 7h6v6" /></>,
  scale: <><path d="M12 3v18M7 21h10" /><path d="M5 7h14" /><path d="m5 7-3 7a3 3 0 0 0 6 0Z" /><path d="m19 7-3 7a3 3 0 0 0 6 0Z" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.7 2.9-6 6.5-6s6.5 2.3 6.5 6" /><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.3c2.2.7 3.5 2.6 3.5 5.7" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
  alert: <><path d="M12 3 2 20h20Z" /><path d="M12 10v4M12 17h.01" /></>,
  refresh: <><path d="M20 11a8 8 0 0 0-14.5-3.5L4 9" /><path d="M4 4v5h5" /><path d="M4 13a8 8 0 0 0 14.5 3.5L20 15" /><path d="M20 20v-5h-5" /></>,
  inbox: <><path d="M3 13h5l1.5 3h5l1.5-3h5" /><path d="m5 5-2 8v6h18v-6l-2-8Z" /></>,
  chevron: <><path d="m6 9 6 6 6-6" /></>,
  phone: <><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" /></>,
};

export default function Icon({ name, size = 18, stroke = 1.8, style, ...rest }) {
  const body = PATHS[name] || PATHS.info;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0, ...style }} {...rest}>
      {body}
    </svg>
  );
}

/** Pill button label with the round arrow chip from the reference design. */
export function ArrowChip() {
  return <span className="arrow-chip"><Icon name="arrow" size={15} /></span>;
}

// Maps the emoji that older screens still pass as `icon` props onto the line-icon set.
const EMOJI_TO_ICON = {
  '📦': 'package', '⏳': 'clock', '✅': 'check', '🛒': 'cart', '📊': 'grid', '👥': 'users', '🌾': 'wheat', '🚩': 'flag',
  '💰': 'tag', '💬': 'message', '👤': 'user', '📍': 'pin', '🔍': 'search', '🌱': 'leaf', '🚚': 'truck', '⭐': 'sparkle',
  '📈': 'trend', '🧾': 'package', '👨‍🌾': 'user', '🏷️': 'tag', '❤️': 'heart', '♡': 'heart', '🧑': 'user', '🎉': 'check', '⚠️': 'alert',
};

/** Renders a line icon from either an icon name or a legacy emoji string. */
export function Glyph({ name, size = 20 }) {
  if (!name) return null;
  const key = PATHS[name] ? name : EMOJI_TO_ICON[name];
  return key ? <Icon name={key} size={size} /> : <span style={{ fontSize: size }}>{name}</span>;
}
