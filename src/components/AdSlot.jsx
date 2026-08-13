import React, { useEffect } from 'react';
import { useI18n } from '@/lib/i18n';

export default function AdSlot({ slot = '0000000000', className = '', minHeight = 100 }) {
  const { t } = useI18n();
  useEffect(() => {
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
  }, []);
  return (
    <div className={`ad-slot w-full ${className}`} style={{ minHeight }} aria-label={t('ad_label')}>
      <ins className="adsbygoogle" style={{ display: 'block', width: '100%', height: '100%' }} data-ad-client="ca-pub-XXXXXXXXXXXXXXXX" data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true" />
    </div>
  );
}
