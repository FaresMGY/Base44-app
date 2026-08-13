import React from 'react';
import { Stethoscope, User, AlertTriangle } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import SuggestedMedicine from '@/components/doctor/SuggestedMedicine';

const Avatar = ({ doctor }) => (
  <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${doctor ? 'bg-primary/10 text-primary' : 'bg-secondary text-muted-foreground'}`}>
    {doctor ? <Stethoscope className="w-4 h-4" /> : <User className="w-4 h-4" />}
  </div>
);

const Disclaimer = () => {
  const { t } = useI18n();
  return (
    <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
      <AlertTriangle className="mt-0.5 w-3.5 h-3.5 shrink-0 text-amber-500" />
      <span>{t('doctor_disclaimer')}</span>
    </p>
  );
};

export default function MessageBubble({ msg, onOrder }) {
  const { t } = useI18n();
  const isUser = msg.role === 'user';

  if (msg.greeting) {
    return (
      <div className="flex gap-3">
        <Avatar doctor />
        <div className="max-w-[85%] space-y-2">
          <div className="rounded-2xl rounded-tl-sm border border-border bg-card px-4 py-3 text-sm text-foreground">{t('doctor_greeting')}</div>
          <Disclaimer />
        </div>
      </div>
    );
  }

  if (isUser) {
    return (
      <div className="flex justify-end gap-3">
        <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-4 py-3 text-sm text-primary-foreground">{msg.content}</div>
        <Avatar />
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <Avatar doctor />
      <div className="max-w-[85%] space-y-3">
        <div className={`rounded-2xl rounded-tl-sm border px-4 py-3 text-sm ${msg.error ? 'border-destructive/30 bg-destructive/10 text-destructive' : 'border-border bg-card text-foreground'}`}>{msg.content}</div>
        {Array.isArray(msg.medicines) && msg.medicines.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2">
            {msg.medicines.map((med, i) => (<SuggestedMedicine key={i} med={med} onOrder={onOrder} />))}
          </div>
        )}
        <Disclaimer />
      </div>
    </div>
  );
}
