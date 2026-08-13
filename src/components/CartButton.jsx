import React from 'react';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '@/lib/cart';
import { useI18n } from '@/lib/i18n';

export default function CartButton() {
  const { count, openCart } = useCart();
  const { t } = useI18n();
  return (
    <button type="button" onClick={openCart} className="relative inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 h-9 text-sm font-medium text-foreground/80 hover:text-primary hover:border-primary/40 transition-colors" aria-label={t('cart_title')}>
      <ShoppingCart className="w-4 h-4" />
      <span className="hidden sm:inline">{t('cart_title')}</span>
      {count > 0 && (
        <span className="absolute -top-1.5 -end-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-primary-foreground">{count}</span>
      )}
    </button>
  );
}
