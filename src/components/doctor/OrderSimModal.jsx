import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, X, Truck } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

export default function OrderSimModal({ med, onClose }) {
  const { t } = useI18n();
  if (!med) return null;
  const orderId = 'SIM-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
      <motion.div className="relative w-full max-w-sm rounded-2xl bg-card/95 backdrop-blur-xl p-6 shadow-xl" onClick={(e) => e.stopPropagation()} initial={{ opacity: 0, scale: 0.92, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 280, damping: 24 }}>
        <button type="button" onClick={onClose} className="absolute end-4 top-4 text-muted-foreground hover:text-foreground" aria-label={t('order_close')}>
          <X className="w-5 h-5" />
        </button>
        <div className="flex flex-col items-center text-center">
          <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.15 }}>
            <CheckCircle2 className="w-12 h-12 text-primary" />
          </motion.div>
          <h3 className="mt-3 font-heading text-lg font-bold text-foreground">{t('order_confirmed')}</h3>
          <p className="mt-1 text-sm font-medium text-foreground">{med.name || med.drug_name}</p>
          {med.active_ingredient && <p className="text-xs text-muted-foreground">{med.active_ingredient}</p>}
          <div className="mt-4 w-full space-y-2 rounded-xl bg-secondary/40 p-3 text-start text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t('order_id')}</span>
              <span className="font-mono font-semibold text-foreground">{orderId}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">{t('order_eta')}</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-foreground"><Truck className="w-4 h-4" />30–45 min</span>
            </div>
          </div>
          <p className="mt-4 rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-400">{t('order_sim_note')}</p>
          <button type="button" onClick={onClose} className="mt-5 w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">{t('order_close')}</button>
        </div>
      </motion.div>
    </motion.div>
  );
}
