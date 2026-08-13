import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const medicine = ((body && body.medicine) || "").toString().trim();
    if (!medicine) return Response.json({ error: "Medicine name is required" }, { status: 400 });
    if (medicine.length > 80) return Response.json({ error: "Query too long" }, { status: 400 });

    const prompt =
      "You are a pharmacy assistant specialized in the Egyptian market. " +
      'A user searched for the medicine "' + medicine + '". ' +
      "1) Identify its active ingredient(s). " +
      "2) List commonly available equivalent/alternative brand-name medicines sold in Egyptian pharmacies that contain the SAME active ingredient. " +
      "For the searched medicine and each alternative give: name, form (tablet/syrup/capsule/etc), strength, approximate price in Egyptian Pounds (EGP) at typical Egyptian pharmacy retail, manufacturer if known, and whether it requires a prescription. " +
      "Prices must be approximate and reflect current Egyptian market rates. " +
      'If the input is not a real, identifiable medicine, set "found" to false and return empty arrays. ' +
      "Return ONLY JSON matching the schema.";

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      add_context_from_internet: true,
      model: "gemini_3_flash",
      response_json_schema: {
        type: "object",
        properties: {
          found: { type: "boolean" },
          searched: {
            type: "object",
            properties: {
              name: { type: "string" },
              active_ingredient: { type: "string" },
              form: { type: "string" },
              strength: { type: "string" },
              price_egp: { type: "number" },
              manufacturer: { type: "string" },
              requires_prescription: { type: "boolean" }
            }
          },
          alternatives: {
            type: "array",
            items: {
              type: "object",
              properties: {
                name: { type: "string" },
                active_ingredient: { type: "string" },
                form: { type: "string" },
                strength: { type: "string" },
                price_egp: { type: "number" },
                manufacturer: { type: "string" },
                requires_prescription: { type: "boolean" }
              }
            }
          }
        },
        required: ["found", "alternatives"]
      }
    });

    return Response.json({ result });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
