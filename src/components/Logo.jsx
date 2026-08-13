import React from 'react';

const LOGO_URL = 'https://media.base44.com/images/public/6a79ca16c4842b395adbf1aa/ae20c2b8a_ChatGPTImageAug11202602_55_18PM.png';

export default function Logo({ size = 36, withWordmark = false, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#004d40] to-[#0d47a1]" style={{ width: size, height: size, isolation: 'isolate' }}>
        <img src={LOGO_URL} alt="MedAlt" style={{ width: size, height: size, mixBlendMode: 'screen' }} className="object-contain" />
      </span>
      {withWordmark && (
        <span className="leading-none">
          <span className="block font-heading font-bold text-foreground text-lg tracking-tight">MedAlt</span>
        </span>
      )}
    </span>
  );
}
