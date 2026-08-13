import React from 'react';

export default function Switch({ checked, onChange, id }) {
  return (
    <div className="med-switch">
      <input type="checkbox" id={id} checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <label htmlFor={id} className="ms-label" />
    </div>
  );
}
