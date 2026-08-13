import React from 'react';
import { motion } from 'framer-motion';
import { Pill, FlaskConical, ShieldCheck, Banknote, Factory, Package, ShoppingCart } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

function Field({ icon: Icon, label, value }) {
  if (!value && value !== 0) return null;
  return (
    <div className="flex items-start gap-2 text-sm">
      <Icon className="mt-0.5 w-4 h-4 text-muted-foreground shrink-0" />
      <div className="min-w-0">
        <div className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</div>
        <div className="text-foreground font-medium break-words">{String(value)}</div>
      </div>
    </div>
  );
}

export default function MedicineCard({ med, isPrimary = false, isAi = false, onOrder = null }) {
  const { t } = useI18n();
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      className={['glass-card rounded-2xl border bg-card/70 p-5 shadow-sm backdrop-blur-md transition-colors', isPrimary ? 'border-primary/40 ring-1 ring-primary/20 shadow-md' : 'border-border hover:border-primary/30'].join(' ')}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-heading text-lg font-bold text-foreground truncate">{med.drug_name}</h3>
            {isPrimary && <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">{t('searched_label')}</span>}
          </div>
          <p className="mt-0.5 text-sm text-muted-foreground">{med.active_ingredient || '—'}</p>
        </div>
        <span className={['shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold', med.requires_prescription ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'].join(' ')}>
          <Pill className="w-3 h-3" />
          {med.requires_prescription ? t('rx_required') : t('otc')}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
        <Field icon={FlaskConical} label={t('active_ingredient')} value={med.active_ingredient} />
        <Field icon={Package} label={t('form')} value={med.form} />
        <Field icon={ShieldCheck} label={t('strength')} value={med.dose} />
        <Field icon={Factory} label={t('manufacturer')} value={med.manufacturer} />
      </div>

      {med.price_egp != null && (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-primary/5 px-3 py-2">
          <Banknote className="w-4 h-4 text-primary" />
          <span className="text-[11px] uppercase tracking-wide text-muted-foreground">{t('price')}</span>
          <span className="ml-auto font-heading text-lg font-bold text-primary">{Number(med.price_egp).toLocaleString(undefined, { maximumFractionDigits: 1 })} EGP</span>
        </div>
      )}

      {onOrder && (
        <button type="button" onClick={() => onOrder(med)} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
          <ShoppingCart className="w-4 h-4" />
          {t('order_sim')}
        </button>
      )}

      {isAi && <p className="mt-3 text-[11px] text-muted-foreground/80">{t('ai_results')}</p>}
    </motion.div>
  );
}
