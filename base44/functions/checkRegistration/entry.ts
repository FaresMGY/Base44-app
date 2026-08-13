import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const email = ((body && body.email) || "").toString().trim().toLowerCase();
    const fullName = ((body && body.full_name) || "").toString().trim();

    let emailTaken = false;
    let nameTaken = false;
    let lookupOk = true;

    try {
      if (email) {
        const r = await base44.asServiceRole.entities.User.filter({ email });
        emailTaken = Array.isArray(r) && r.length > 0;
      }
      if (fullName) {
        const r2 = await base44.asServiceRole.entities.User.filter({ full_name: fullName });
        nameTaken = Array.isArray(r2) && r2.length > 0;
      }
    } catch (e) {
      lookupOk = false;
    }

    return Response.json({ email_taken: emailTaken, name_taken: nameTaken, lookup_available: lookupOk });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
