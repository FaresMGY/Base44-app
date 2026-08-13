import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

const SYMPTOM_MAP = [
  { keys: ["headache", "head ache", "migraine"], categories: ["Painkillers", "Analgesics"], active: ["paracetamol", "acetaminophen", "ibuprofen", "diclofenac"], advice: "For a headache, rest and drink water. An over-the-counter painkiller such as paracetamol or ibuprofen usually helps. See a doctor if it's severe, persistent, or comes with vision changes." },
  { keys: ["fever", "temperature", "hot"], categories: ["Painkillers", "Antipyretics"], active: ["paracetamol", "acetaminophen", "ibuprofen"], advice: "For a fever, drink plenty of fluids and rest. Paracetamol helps reduce the temperature. See a doctor if the fever is very high or lasts more than 3 days." },
  { keys: ["cold", "flu", "cough", "sneez", "congestion", "stuffy", "runny nose"], categories: ["Antihistamines", "Cold", "Cough", "Decongestants"], active: ["cetirizine", "loratadine", "chlorpheniramine", "pseudoephedrine", "dextromethorphan"], advice: "For a cold or cough, rest and fluids help. An antihistamine or decongestant can ease the symptoms. See a doctor if breathing becomes difficult or it lasts over a week." },
  { keys: ["allergy", "allergic", "itch", "rash", "hives"], categories: ["Antihistamines"], active: ["cetirizine", "loratadine", "chlorpheniramine", "fexofenadine"], advice: "For allergies, an over-the-counter antihistamine can relieve itching and sneezing. Avoid the trigger if you know it. See a doctor if there's swelling or trouble breathing." },
  { keys: ["stomach", "abdom", "belly", "cramp", "spasm", "colic"], categories: ["Antispasmodics", "Antacids"], active: ["hyoscine", "dicyclomine", "simethicone", "aluminum", "magnesium"], advice: "For stomach cramps, an antispasmodic can ease the pain. If it's heartburn, an antacid helps. See a doctor if the pain is severe or comes with vomiting or bleeding." },
  { keys: ["diarrhea", "loose motion"], categories: ["Antidiarrheals"], active: ["loperamide"], advice: "For diarrhea, stay hydrated with fluids and oral rehydration salts. Loperamide can help. See a doctor if blood appears or it lasts more than 2 days." },
  { keys: ["nausea", "vomit", "sick"], categories: ["Antiemitics", "Antiemetics"], active: ["ondansetron", "metoclopramide", "dimenhydrinate"], advice: "For nausea, sip water slowly and rest. An antiemetic can help. See a doctor if you can't keep any fluids down." },
  { keys: ["acid", "heartburn", "reflux", "indigestion", "burn"], categories: ["Antacids"], active: ["aluminum", "magnesium", "omeprazole", "ranitidine"], advice: "For heartburn or indigestion, an antacid gives quick relief. Avoid spicy and heavy meals. See a doctor if it's frequent or severe." },
  { keys: ["pain", "ache", "sore", "back", "muscle", "joint"], categories: ["Painkillers", "Analgesics", "NSAIDs"], active: ["ibuprofen", "diclofenac", "paracetamol", "naproxen"], advice: "For general pain, an over-the-counter painkiller helps. Rest the affected area. See a doctor if the pain is severe or doesn't go away." }
];

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function buildLocalFallback(base44, question) {
  const q = question.toLowerCase();
  const entry = SYMPTOM_MAP.find((e) => e.keys.some((k) => q.includes(k)));
  if (!entry) {
    return { reply: "I couldn't match your symptoms to a specific category. Please describe them more specifically (e.g. headache, fever, cold, allergy, stomach pain) or consult a pharmacist. This is general information, not a medical diagnosis.", suggested_medicines: [] };
  }
  const catQ = entry.categories.map((c) => base44.asServiceRole.entities.Medicine.filter({ category: { $regex: esc(c), $options: "i" } }, "price_egp", 8).catch(() => []));
  const actQ = entry.active.map((a) => base44.asServiceRole.entities.Medicine.filter({ active_ingredient: { $regex: esc(a), $options: "i" } }, "price_egp", 8).catch(() => []));
  const [catRes, actRes] = await Promise.all([Promise.all(catQ), Promise.all(actQ)]);
  const seen = new Set();
  const merged = [];
  for (const m of [...catRes.flat(), ...actRes.flat()]) {
    if (m && m.id && !seen.has(m.id)) { seen.add(m.id); merged.push(m); }
  }
  const otc = merged.filter((m) => !m.requires_prescription);
  const pool = (otc.length ? otc : merged).slice(0, 4);
  const suggested = pool.map((m) => ({ name: m.drug_name, active_ingredient: m.active_ingredient || "", reason: "Commonly used for " + entry.keys[0] + " — available in Egyptian pharmacies.", requires_prescription: !!m.requires_prescription }));
  return { reply: entry.advice, suggested_medicines: suggested };
}

export default async function (req) {
  const base44 = createClientFromRequest(req);
  let question = "";
  let history = [];
  try {
    const body = await req.json().catch(() => ({}));
    question = ((body && body.question) || "").toString().trim();
    if (Array.isArray(body && body.history)) history = body.history.slice(-6);
  } catch {}
  if (!question) return Response.json({ error: "Please describe your symptoms." }, { status: 400 });
  if (question.length > 600) return Response.json({ error: "Question too long (max 600 chars)." }, { status: 400 });

  const historyText = history.map((m) => (m.role === "user" ? "User: " + m.content : "Doctor: " + m.content)).join("\n");
  const prompt =
    "You are \"MedAlt Doctor\", a friendly AI health assistant for the Egyptian market. " +
    "A user describes symptoms or asks what to take. " +
    "Give concise, practical advice: likely cause, general self-care tips, and suggest over-the-counter medicines commonly available in Egyptian pharmacies that fit the symptoms. " +
    "For each suggested medicine give: name (brand common in Egypt), active_ingredient, a short reason why it helps, and whether it requires a prescription (true/false). " +
    "Do NOT diagnose serious conditions or present prescription drugs as over-the-counter; recommend seeing a doctor when red flags appear. " +
    "Keep the advice text under 120 words, warm and clear. " +
    (historyText ? "Conversation so far:\n" + historyText + "\n\n" : "") +
    'User question: "' + question + '". ' +
    "Return ONLY JSON matching the schema.";

  try {
    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      add_context_from_internet: false,
      model: "gemini_3_flash",
      response_json_schema: {
        type: "object",
        properties: {
          reply: { type: "string" },
          suggested_medicines: {
            type: "array",
            items: {
              type: "object",
              properties: {
                name: { type: "string" },
                active_ingredient: { type: "string" },
                reason: { type: "string" },
                requires_prescription: { type: "boolean" }
              }
            }
          }
        },
        required: ["reply", "suggested_medicines"]
      }
    });
    return Response.json({ result });
  } catch (error) {
    try {
      const fallback = await buildLocalFallback(base44, question);
      if (fallback) return Response.json({ result: fallback, fallback: true });
    } catch {}
    return Response.json({ error: error.message }, { status: 500 });
  }
}
