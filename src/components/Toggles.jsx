import React from 'react';
import { useTheme } from '@/lib/theme';
import { useI18n } from '@/lib/i18n';
import Switch from '@/components/Switch';

export default function Toggles() {
  const { toggleTheme, isDark } = useTheme();
  const { lang, toggleLang } = useI18n();
  return (
    <div className="flex items-center gap-3 sm:gap-4">
      <div className="flex flex-col items-center gap-1">
        <Switch id="lang-switch" checked={lang === 'ar'} onChange={() => toggleLang()} />
        <span className="text-[11px] font-semibold text-muted-foreground">{lang === 'en' ? 'عربي' : 'EN'}</span>
      </div>
      <div className="flex flex-col items-center gap-1">
        <Switch id="theme-switch" checked={isDark} onChange={() => toggleTheme()} />
        <span className="text-[11px] font-semibold text-muted-foreground">{isDark ? 'Light' : 'Dark'}</span>
      </div>
    </div>
  );
}
