import React from 'react';

const LOGO_URL = 'https://media.base44.com/images/public/6a79ca16c4842b395adbf1aa/ae20c2b8a_ChatGPTImageAug11202602_55_18PM.png';

export default function DoctorLogo({ size = 64, className = '' }) {
  return (
    <img src={LOGO_URL} alt="MedAlt Doctor" style={{ width: size, height: size, mixBlendMode: 'screen' }} className={`object-contain ${className}`} />
  );
}
