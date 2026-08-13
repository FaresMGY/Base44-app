import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useI18n } from '@/lib/i18n';
import TopBar from '@/components/TopBar';
import DoctorLogo from '@/components/doctor/DoctorLogo';
import MessageBubble from '@/components/doctor/MessageBubble';
import { useCart } from '@/lib/cart';

export default function DoctorChat() {
  const { t } = useI18n();
  const [messages, setMessages] = useState([{ role: 'doctor', greeting: true }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);
  const { addToCart } = useCart();

  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [messages, loading]);

  const send = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    const history = messages.filter((m) => !m.greeting && m.content).map((m) => ({ role: m.role === 'doctor' ? 'assistant' : 'user', content: m.content }));
    setMessages((m) => [...m, { role: 'user', content: text }]);
    setInput('');
    setLoading(true);
    try {
      const res = await base44.functions.invoke('doctorChat', { question: text, history });
      const data = res && res.data ? res.data : res;
      const result = data && data.result ? data.result : data;
      if (data && data.error) throw new Error(data.error);
      setMessages((m) => [...m, { role: 'doctor', content: result.reply || '', medicines: result.suggested_medicines || [] }]);
    } catch (err) {
      setMessages((m) => [...m, { role: 'doctor', content: t('doctor_error'), error: true }]);
    } finally { setLoading(false); }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar />
      <section className="relative overflow-hidden bg-gradient-to-br from-[#004d40] via-[#00695c] to-[#0d47a1]">
        <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-8 text-center sm:px-6">
          <DoctorLogo size={72} />
          <h1 className="mt-3 font-heading text-2xl font-bold text-white sm:text-3xl">{t('doctor_title')}</h1>
          <p className="mt-1 text-sm text-white/80">{t('doctor_tagline')}</p>
        </div>
      </section>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-6 sm:px-6">
        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto pb-4" style={{ maxHeight: '60vh' }}>
          {messages.map((m, i) => (<MessageBubble key={i} msg={m} onOrder={addToCart} />))}
          {loading && (<div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />{t('doctor_thinking')}</div>)}
        </div>
        <form onSubmit={send} className="sticky bottom-0 mt-2 flex items-center gap-2 rounded-2xl border border-border bg-card p-2 shadow-sm">
          <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder={t('doctor_placeholder')} className="h-11 flex-1 bg-transparent px-3 text-foreground placeholder:text-muted-foreground focus:outline-none" />
          <button type="submit" disabled={loading || !input.trim()} className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {t('doctor_send')}
          </button>
        </form>
      </main>
    </div>
  );
}
