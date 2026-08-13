import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Loader2, Sparkles, AlertTriangle } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useI18n } from '@/lib/i18n';
import MedicineCard from '@/components/MedicineCard';
import AdSlot from '@/components/AdSlot';
import { getMedicineNames, suggestCorrection } from '@/lib/fuzzy';
import { useCart } from '@/lib/cart';

const norm = (s) => (s || '').toString().trim().toLowerCase();
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default function SearchView() {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [status, setStatus] = useState('idle');
  const [searched, setSearched] = useState(null);
  const [alternatives, setAlternatives] = useState([]);
  const [isAi, setIsAi] = useState(false);
  const [notFoundMsg, setNotFoundMsg] = useState('');
  const [didYouMean, setDidYouMean] = useState(null);
  const { addToCart } = useCart();
  const debounceRef = useRef(null);

  useEffect(() => {
    const q = norm(query);
    if (q.length < 2) { setSuggestions([]); return; }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      const esc = escapeRegex(q);
      const [byName, byIng] = await Promise.all([
        base44.entities.Medicine.filter({ drug_name: { $regex: esc, $options: 'i' } }, 'drug_name', 6).catch(() => []),
        base44.entities.Medicine.filter({ active_ingredient: { $regex: esc, $options: 'i' } }, 'drug_name', 6).catch(() => []),
      ]);
      const seen = new Set();
      const merged = [];
      for (const m of [...(byName || []), ...(byIng || [])]) {
        if (m && m.id && !seen.has(m.id)) { seen.add(m.id); merged.push(m); }
        if (merged.length >= 6) break;
      }
      setSuggestions(merged);
    }, 280);
    return () => clearTimeout(debounceRef.current);
  }, [query]);

  const runSearch = async (raw, opts = {}) => {
    const { corrected = false } = opts;
    const q = norm(raw);
    if (!q) return;
    setStatus('searching');
    setSearched(null);
    setAlternatives([]);
    setIsAi(false);
    setNotFoundMsg('');
    setSuggestions([]);
    if (!corrected) setDidYouMean(null);

    const esc = escapeRegex(q);
    const [byName, byIng] = await Promise.all([
      base44.entities.Medicine.filter({ drug_name: { $regex: esc, $options: 'i' } }, 'drug_name', 50).catch(() => []),
      base44.entities.Medicine.filter({ active_ingredient: { $regex: esc, $options: 'i' } }, 'price_egp', 50).catch(() => []),
    ]);
    const seen = new Set();
    const list = [];
    for (const m of [...(byName || []), ...(byIng || [])]) {
      if (m && m.id && !seen.has(m.id)) { seen.add(m.id); list.push(m); }
    }

    const [mapByName, mapByIng] = await Promise.all([
      base44.entities.Alternative.filter({ trade_name: { $regex: esc, $options: 'i' } }, 'trade_name', 20).catch(() => []),
      base44.entities.Alternative.filter({ active_ingredient: { $regex: esc, $options: 'i' } }, 'trade_name', 20).catch(() => []),
    ]);
    const mapSeen = new Set();
    const mapRows = [];
    for (const r of [...(mapByName || []), ...(mapByIng || [])]) {
      if (r && r.id && !mapSeen.has(r.id)) { mapSeen.add(r.id); mapRows.push(r); }
    }

    if (list.length || mapRows.length) {
      const best =
        list.find((m) => norm(m.drug_name) === q) ||
        list.find((m) => norm(m.drug_name).startsWith(q)) ||
        list.find((m) => norm(m.active_ingredient) === q) ||
        list[0] || null;

      const mapRow =
        mapRows.find((r) => norm(r.trade_name) === q) ||
        mapRows.find((r) => norm(r.trade_name).startsWith(q)) ||
        (best && mapRows.find((r) => norm(r.active_ingredient) === norm(best.active_ingredient))) ||
        mapRows[0] || null;

      let searched = best;
      if (!searched && mapRow) {
        searched = { drug_name: mapRow.trade_name, active_ingredient: mapRow.active_ingredient || '', category: mapRow.category || '', form: mapRow.form || '' };
      }

      const ing = norm((searched && searched.active_ingredient) || (mapRow && mapRow.active_ingredient) || '');

      const altSeen = new Set();
      if (best) altSeen.add(best.id);
      const alts = [];

      const curatedNames = [];
      if (mapRow) {
        if (mapRow.alternative_1) curatedNames.push(mapRow.alternative_1);
        if (mapRow.alternative_2) curatedNames.push(mapRow.alternative_2);
      }
      if (curatedNames.length) {
        const curatedResults = await Promise.all(
          curatedNames.map((nm) => base44.entities.Medicine.filter({ drug_name: { $regex: `^${escapeRegex(nm)}$`, $options: 'i' } }, 'price_egp', 5).catch(() => []))
        );
        const resolvedNames = new Set();
        for (const arr of curatedResults) {
          for (const m of (arr || [])) {
            if (m && m.id && !altSeen.has(m.id)) { altSeen.add(m.id); alts.push(m); resolvedNames.add(norm(m.drug_name)); }
          }
        }
        for (const nm of curatedNames) {
          if (!resolvedNames.has(norm(nm))) {
            alts.push({ drug_name: nm, active_ingredient: ing || '', category: (mapRow && mapRow.category) || '', form: (mapRow && mapRow.form) || '' });
          }
        }
      }

      if (ing) {
        try {
          const altRows = await base44.entities.Medicine.filter({ active_ingredient: { $regex: `^${escapeRegex(ing)}$`, $options: 'i' } }, 'price_egp', 50);
          for (const m of (Array.isArray(altRows) ? altRows : [])) {
            if (m && m.id && !altSeen.has(m.id)) { altSeen.add(m.id); alts.push(m); }
          }
        } catch {}
      }

      setSearched(searched);
      setAlternatives(alts);
      setStatus('done');
      return;
    }

    if (!corrected) {
      try {
        const names = await getMedicineNames();
        const suggestion = suggestCorrection(q, names);
        if (suggestion) {
          setDidYouMean({ from: raw, to: suggestion.display });
          return runSearch(suggestion.searchTerm, { corrected: true });
        }
      } catch {}
    }

    setStatus('ai');
    try {
      const res = await base44.functions.invoke('findAlternatives', { medicine: raw });
      const data = res && res.data ? res.data : res;
      const result = data && data.result ? data.result : data;
      if (data && data.error) throw new Error(data.error);
      if (!result || result.found === false) {
        setNotFoundMsg(t('ai_not_found'));
        setStatus('error');
        return;
      }
      const s = result.searched || null;
      const mapMed = (x) => ({
        drug_name: x.name,
        active_ingredient: x.active_ingredient || '',
        form: x.form || '',
        dose: x.strength || '',
        price_egp: x.price_egp,
        manufacturer: x.manufacturer || '',
        requires_prescription: !!x.requires_prescription
      });
      setSearched(s ? { ...mapMed(s), drug_name: s.name || raw } : { drug_name: raw, active_ingredient: '' });
      setAlternatives((Array.isArray(result.alternatives) ? result.alternatives : []).map(mapMed));
      setIsAi(true);
      setStatus('done');
    } catch (e) {
      setNotFoundMsg(t('ai_failed'));
      setStatus('error');
    }
  };

  const handleSubmit = (e) => { e.preventDefault(); runSearch(query); };
  const pickSuggestion = (name) => { setQuery(name); runSearch(name); };

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="relative mx-auto max-w-2xl">
        <div className="flex items-center gap-1.5 rounded-2xl bg-background p-1.5 shadow-[8px_8px_18px_rgba(31,92,66,0.12),-8px_-8px_18px_rgba(255,255,255,0.9)] dark:shadow-[8px_8px_18px_rgba(0,0,0,0.45),-8px_-8px_18px_rgba(255,255,255,0.04)] transition-shadow">
          <div className="relative flex flex-1 items-center rounded-xl bg-card shadow-[inset_4px_4px_8px_rgba(31,92,66,0.10),inset_-4px_-4px_8px_rgba(255,255,255,0.7)] dark:shadow-[inset_4px_4px_8px_rgba(0,0,0,0.45),inset_-4px_-4px_8px_rgba(255,255,255,0.05)] focus-within:shadow-[inset_4px_4px_8px_rgba(31,92,66,0.18),inset_-4px_-4px_8px_rgba(255,255,255,0.7),0_0_30px_rgba(31,92,66,0.25)] dark:focus-within:shadow-[inset_4px_4px_8px_rgba(0,0,0,0.5),inset_-4px_-4px_8px_rgba(255,255,255,0.05),0_0_30px_rgba(46,125,92,0.45)] transition-shadow">
            <Search className="ms-4 w-5 h-5 text-primary/70 shrink-0" />
            <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('search_placeholder')} className="h-12 flex-1 bg-transparent px-3 text-foreground placeholder:text-muted-foreground focus:outline-none text-base sm:text-lg" aria-label={t('search_placeholder')} />
          </div>
          <button type="submit" disabled={status === 'searching' || status === 'ai'} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 sm:px-6 h-12 text-sm font-semibold text-primary-foreground shadow-[0_4px_12px_rgba(31,92,66,0.35)] hover:shadow-[0_6px_18px_rgba(31,92,66,0.45)] disabled:opacity-60 transition-shadow">
            {(status === 'searching' || status === 'ai') && <Loader2 className="w-4 h-4 animate-spin" />}
            {t('search_button')}
          </button>
        </div>

        {suggestions.length > 0 && query && status !== 'done' && status !== 'ai' && (
          <motion.div initial={{ opacity: 0, y: -8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.18, ease: 'easeOut' }} className="absolute z-20 mt-2 w-full overflow-hidden rounded-xl border border-border bg-popover/95 backdrop-blur-md shadow-lg">
            {suggestions.map((m, idx) => (
              <motion.button key={m.id} type="button" onClick={() => pickSuggestion(m.drug_name)} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.04 }} className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-start text-sm hover:bg-secondary/60 transition">
                <span className="font-medium text-foreground">{m.drug_name}</span>
                <span className="text-xs text-muted-foreground truncate">{m.active_ingredient}</span>
              </motion.button>
            ))}
          </motion.div>
        )}
      </form>

      <div className="mt-10">
        {status === 'idle' && (
          <div className="text-center py-16 animate-fade-in">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
              <Search className="w-7 h-7 text-primary" />
            </div>
            <h3 className="font-heading text-xl font-bold text-foreground">{t('empty_title')}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{t('empty_hint')}</p>
          </div>
        )}

        {(status === 'searching' || status === 'ai') && (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <Loader2 className="w-7 h-7 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">{status === 'ai' ? t('ai_looking') : t('searching')}</p>
          </div>
        )}

        {status === 'error' && (
          <div className="mx-auto max-w-md rounded-2xl border border-amber-500/30 bg-amber-500/5 p-6 text-center animate-fade-in">
            <AlertTriangle className="mx-auto mb-2 w-6 h-6 text-amber-500" />
            <p className="text-sm text-foreground/80">{notFoundMsg}</p>
          </div>
        )}

        {status === 'done' && searched && (
          <div className="animate-fade-in">
            {didYouMean && (
              <div className="mx-auto mb-4 max-w-3xl rounded-xl border border-primary/30 bg-primary/5 px-4 py-2.5 text-sm text-foreground">{t('did_you_mean', { to: didYouMean.to })}</div>
            )}
            {isAi && (
              <div className="mx-auto mb-4 flex max-w-fit items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
                <Sparkles className="w-3.5 h-3.5" />AI
              </div>
            )}
            <div className="mx-auto max-w-3xl">
              <MedicineCard med={searched} isPrimary isAi={isAi} onOrder={addToCart} />
            </div>
            <div className="mx-auto mt-8 max-w-3xl"><AdSlot slot="1111111111" className="my-2" minHeight={90} /></div>
            <div className="mt-8">
              <h2 className="font-heading text-lg font-bold text-foreground">{t('alternatives')}</h2>
              {alternatives.length ? (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {alternatives.map((m, i) => (<MedicineCard key={m.id || m.drug_name || i} med={m} isAi={isAi} onOrder={addToCart} />))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">{t('no_alternatives')}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
