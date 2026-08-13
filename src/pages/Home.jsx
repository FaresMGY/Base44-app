import React from 'react';
import { motion } from 'framer-motion';
import { Search, GitCompareArrows, ListChecks } from 'lucide-react';
import TopBar from '@/components/TopBar';
import SearchView from '@/components/SearchView';
import AdSlot from '@/components/AdSlot';
import Logo from '@/components/Logo';
import { useI18n } from '@/lib/i18n';

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] } })
};

export default function Home() {
  const { t } = useI18n();
  const steps = [
    { icon: Search, title: t('how_1_title'), text: t('how_1_text') },
    { icon: GitCompareArrows, title: t('how_2_title'), text: t('how_2_text') },
    { icon: ListChecks, title: t('how_3_title'), text: t('how_3_text') }
  ];
  return (
    <div className="min-h-screen flex flex-col">
      <TopBar />
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-primary/10 via-background to-background" />
        <motion.div aria-hidden className="pointer-events-none absolute -top-24 start-1/2 -z-10 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-primary/20 blur-3xl" animate={{ y: [0, 18, 0], x: [0, -20, 0], opacity: [0.5, 0.8, 0.5] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div aria-hidden className="pointer-events-none absolute top-24 -start-24 -z-10 h-64 w-64 rounded-full bg-accent/25 blur-3xl" animate={{ y: [0, -22, 0], x: [0, 16, 0], opacity: [0.35, 0.65, 0.35] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div aria-hidden className="pointer-events-none absolute top-10 -end-20 -z-10 h-60 w-60 rounded-full bg-chart-3/20 blur-3xl" animate={{ y: [0, 24, 0], x: [0, -14, 0], opacity: [0.3, 0.6, 0.3] }} transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div aria-hidden className="pointer-events-none absolute bottom-0 start-1/3 -z-10 h-52 w-52 rounded-full bg-chart-5/15 blur-3xl" animate={{ y: [0, -16, 0], opacity: [0.25, 0.5, 0.25] }} transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }} />
        <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-12 pb-10 sm:pt-20 sm:pb-16 text-center">
          <motion.div variants={fadeUp} custom={0} initial="hidden" animate="show" className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 ring-1 ring-primary/15 shadow-[0_8px_30px_rgba(31,92,66,0.18)]"><Logo size={44} /></motion.div>
          <motion.h1 variants={fadeUp} custom={1} initial="hidden" animate="show" className="font-heading text-3xl sm:text-5xl font-bold leading-tight text-foreground">{t('hero_title')}</motion.h1>
          <motion.p variants={fadeUp} custom={2} initial="hidden" animate="show" className="mx-auto mt-4 max-w-2xl text-base sm:text-lg text-muted-foreground">{t('hero_subtitle')}</motion.p>
          <motion.div variants={fadeUp} custom={3} initial="hidden" animate="show" className="mt-10"><SearchView /></motion.div>
        </div>
      </section>
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6"><AdSlot slot="2222222222" className="my-6" minHeight={100} /></div>
      <section className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-12">
        <motion.h2 variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.6 }} className="text-center font-heading text-2xl sm:text-3xl font-bold text-foreground">{t('how_title')}</motion.h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {steps.map((s, i) => (
            <motion.div key={i} variants={fadeUp} custom={i} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }} whileHover={{ y: -6 }} className="glass-card rounded-2xl border border-border/60 bg-card/60 p-6 shadow-sm backdrop-blur-md transition-colors hover:border-primary/30">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15"><s.icon className="w-5 h-5" /></div>
              <h3 className="mt-4 font-heading text-lg font-bold text-foreground">{s.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
            </motion.div>
          ))}
        </div>
      </section>
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6"><AdSlot slot="3333333333" className="my-6" minHeight={120} /></div>
      <footer className="mt-auto border-t border-border/60 bg-secondary/30 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
            <div className="flex items-center gap-2.5"><Logo size={32} /><span className="font-heading text-lg font-bold text-foreground">MedAlt</span></div>
            <p className="max-w-3xl text-xs leading-relaxed text-muted-foreground">{t('disclaimer')}</p>
          </div>
          <p className="mt-6 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} MedAlt · {t('rights')}</p>
        </div>
      </footer>
    </div>
  );
}
