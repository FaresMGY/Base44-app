import { base44 } from '@/api/base44Client';

let nameCache = null;

export async function getMedicineNames() {
  if (nameCache) return nameCache;
  const all = await base44.entities.Medicine.list('-drug_name', 2500);
  const set = new Set();
  for (const m of (Array.isArray(all) ? all : [])) {
    if (m.drug_name) set.add(m.drug_name);
    if (m.active_ingredient) set.add(m.active_ingredient);
  }
  nameCache = Array.from(set);
  return nameCache;
}

export const brandAliases = {
  Panadol: 'Paracetamol', Adol: 'Paracetamol', Cetal: 'Paracetamol', Paramol: 'Paracetamol',
  Cataflam: 'Diclofenac Sodium', Voltaren: 'Diclofenac Sodium', Olfen: 'Diclofenac Sodium', Declophen: 'Diclofenac Sodium',
  Brufen: 'Ibuprofen', Advil: 'Ibuprofen', Motrin: 'Ibuprofen', Profen: 'Ibuprofen',
  Aspirin: 'Aspirin', Aspen: 'Aspirin',
  Augmentin: 'Amoxicillin/Clavulanate', Amoxil: 'Amoxicillin',
  Zithromax: 'Azithromycin', Zmax: 'Azithromycin',
  Cipro: 'Ciprofloxacin', Flagyl: 'Metronidazole',
  Zyrtec: 'Cetirizine', Claritine: 'Loratadine', Telfast: 'Fexofenadine', Aerius: 'Desloratadine',
  Nexium: 'Esomeprazole', Zantac: 'Ranitidine', Motilium: 'Domperidone',
  Glucophage: 'Metformin', Norvasc: 'Amlodipine', Concor: 'Bisoprolol', Tenormin: 'Atenolol',
  Plavix: 'Clopidogrel', Lipitor: 'Atorvastatin', Crestor: 'Rosuvastatin', Lasix: 'Furosemide',
  Ventolin: 'Salbutamol', Singulair: 'Montelukast'
};

export function levenshtein(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  let prev = new Array(n + 1), curr = new Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    [prev, curr] = [curr, prev];
  }
  return prev[n];
}

export function bestMatch(query, names) {
  const q = query.toLowerCase();
  let best = null, bestDist = Infinity;
  for (const n of names) {
    const d = levenshtein(q, n.toLowerCase());
    if (d < bestDist) { bestDist = d; best = n; }
  }
  return { name: best, distance: bestDist };
}

export function suggestCorrection(query, names) {
  const q = query.toLowerCase();
  const dbSet = new Set(names.map((n) => n.toLowerCase()));
  const candidates = [...names, ...Object.keys(brandAliases)];
  const { name, distance } = bestMatch(q, candidates);
  const threshold = Math.max(2, Math.floor(q.length * 0.34));
  if (!name || distance > threshold) return null;
  const aliasOf = brandAliases[name];
  if (aliasOf && !dbSet.has(name.toLowerCase())) return { searchTerm: aliasOf, display: name, distance };
  if (name.toLowerCase() === q) return null;
  return { searchTerm: aliasOf || name, display: name, distance };
}
