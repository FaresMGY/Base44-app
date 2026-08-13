import React from 'react';
import { Pill, ShoppingCart } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

export default function SuggestedMedicine({ med, onOrder }) {
  const { t } = useI18n();
  return (
    <div className="rounded-xl border border-border bg-card p-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <Pill className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="font-semibold text-foreground leading-tight">{med.name}</p>
            {med.active_ingredient && <p className="text-xs text-muted-foreground">{med.active_ingredient}</p>}
          </div>
        </div>
        {med.requires_prescription && <span className="shrink-0 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-600">Rx</span>}
      </div>
      {med.reason && <p className="mt-2 text-xs text-muted-foreground">{med.reason}</p>}
      <button type="button" onClick={() => onOrder(med)} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
        <ShoppingCart className="w-4 h-4" />
        {t('order_sim')}
      </button>
    </div>
  );
}
