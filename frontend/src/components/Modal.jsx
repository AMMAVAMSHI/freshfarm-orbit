import React from 'react';

export default function Modal({ title, onClose, children, footer }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box animate-in" onClick={(e) => e.stopPropagation()}>
        <div className="flex-between" style={{ marginBottom: 18 }}>
          <h3 style={{ margin: 0 }}>{title}</h3>
          <button className="btn-ghost" style={{ padding: 8, borderRadius: 10, fontSize: 22, lineHeight: 1 }} onClick={onClose} aria-label="Close">&times;</button>
        </div>
        <div>{children}</div>
        {footer && <div style={{ marginTop: 22, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>{footer}</div>}
      </div>
    </div>
  );
}
