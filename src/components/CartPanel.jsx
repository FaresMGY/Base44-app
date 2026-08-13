import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, Plus, Minus, CheckCircle2, Truck, ShoppingCart, Loader2, Lock } from 'lucide-react';
import { useCart } from '@/lib/cart';
import { useI18n } from '@/lib/i18n';
import { useAuth } from '@/lib/AuthContext';
import { base44 } from '@/api/base44Client';

export default function CartPanel() {
  const { t } = useI18n();
  const { items, open, closeCart, removeFromCart, setQty, clearCart } = useCart();
  const { isAuthenticated, navigateToLogin } = useAuth();
  const [ordered, setOrdered] = useState(null);
  const [placing, setPlacing] = useState(false);

  const placeOrder = async () => {
    if (!isAuthenticated) { navigateToLogin(); return; }
    setPlacing(true);
    const id = 'ORD-' + Math.random().toString(36).slice(2, 8).toUpperCase();
    const total = items.reduce((sum, i) => sum + (i.med.price_egp ? i.med.price_egp * i.qty : 0), 0);
    try {
      await base44.functions.invoke('placeOrder', { items, total, orderId: id });
    } catch (e) {}
    finally {
      setPlacing(false);
      setOrdered({ id });
      clearCart();
    }
  };

  const close = () => { setOrdered(null); closeCart(); };
  const total = items.reduce((sum, i) => sum + (i.med.price_egp ? i.med.price_egp * i.qty : 0), 0);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
          <motion.div className="relative flex h-full w-full max-w-md flex-col bg-card/95 backdrop-blur-xl shadow-2xl" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 320, damping: 34 }}>
            <div className="flex h-16 items-center justify-between border-b border-border px-5">
              <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-foreground">
                <ShoppingCart className="w-5 h-5 text-primary" />
                {t('cart_title')}
              </h2>
              <button type="button" onClick={close} className="text-muted-foreground hover:text-foreground" aria-label={t('order_close')}>
                <X className="w-5 h-5" />
              </button>
            </div>

            {ordered ? (
              <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.12 }}>
                  <CheckCircle2 className="w-14 h-14 text-primary" />
                </motion.div>
                <h3 className="mt-3 font-heading text-xl font-bold text-foreground">{t('order_confirmed')}</h3>
                <div className="mt-4 w-full rounded-xl bg-secondary/40 p-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('order_id')}</span>
                    <span className="font-mono font-semibold text-foreground">{ordered.id}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-muted-foreground">{t('order_eta')}</span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-foreground"><Truck className="w-4 h-4" />30–45 min</span>
                  </div>
                </div>
                <p className="mt-4 rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-400">{t('order_sim_note')}</p>
                <button type="button" onClick={close} className="mt-5 w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">{t('order_close')}</button>
              </motion.div>
            ) : items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center p-6 text-center text-muted-foreground">
                <ShoppingCart className="mb-3 w-12 h-12 opacity-40" />
                <p className="text-sm">{t('cart_empty')}</p>
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-3 overflow-y-auto p-4">
                  {items.map((i) => (
                    <div key={i.key} className="rounded-xl border border-border p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-foreground">{i.med.drug_name || i.med.name}</p>
                          {i.med.active_ingredient && <p className="truncate text-xs text-muted-foreground">{i.med.active_ingredient}</p>}
                        </div>
                        <button type="button" onClick={() => removeFromCart(i.key)} className="text-muted-foreground hover:text-destructive" aria-label={t('cart_remove')}>
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-border">
                          <button type="button" onClick={() => setQty(i.key, i.qty - 1)} className="px-2 py-1 text-muted-foreground hover:text-foreground"><Minus className="h-3.5 w-3.5" /></button>
                          <span className="px-3 text-sm font-semibold text-foreground">{i.qty}</span>
                          <button type="button" onClick={() => setQty(i.key, i.qty + 1)} className="px-2 py-1 text-muted-foreground hover:text-foreground"><Plus className="h-3.5 w-3.5" /></button>
                        </div>
                        {i.med.price_egp != null && (
                          <span className="text-sm font-bold text-primary">{(i.med.price_egp * i.qty).toLocaleString(undefined, { maximumFractionDigits: 1 })} EGP</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="space-y-3 border-t border-border p-4">
                  {total > 0 && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{t('cart_total')}</span>
                      <span className="font-heading text-lg font-bold text-primary">{total.toLocaleString(undefined, { maximumFractionDigits: 1 })} EGP</span>
                    </div>
                  )}
                  {!isAuthenticated && (
                    <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
                      <Lock className="w-3.5 h-3.5" />
                      {t('order_signin_required')}
                    </p>
                  )}
                  <button type="button" onClick={placeOrder} disabled={placing} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60">
                    {placing ? <Loader2 className="w-4 h-4 animate-spin" /> : (!isAuthenticated ? <Lock className="w-4 h-4" /> : null)}
                    {placing ? t('searching') : (!isAuthenticated ? t('login') : t('order_sim'))}
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
