import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

const ADMIN_EMAIL = "helloworld30112@gmail.com";

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const items = Array.isArray(body && body.items) ? body.items : [];
    const total = Number(body && body.total) || 0;
    const orderId = ((body && body.orderId) || "").toString().slice(0, 20);
    if (!items.length) return Response.json({ error: 'Cart is empty' }, { status: 400 });
    if (!orderId) return Response.json({ error: 'Missing order id' }, { status: 400 });

    const lines = items.map((i, idx) => {
      const name = (i.med && (i.med.drug_name || i.med.name)) || 'Unknown';
      const ing = (i.med && i.med.active_ingredient) || '';
      const price = i.med && i.med.price_egp != null ? i.med.price_egp : null;
      const lineTotal = price != null ? (price * i.qty) : null;
      return `${idx + 1}. ${name}${ing ? ' (' + ing + ')' : ''} — qty: ${i.qty}${lineTotal != null ? ' — ' + lineTotal.toFixed(2) + ' EGP' : ''}`;
    }).join('\n');

    const subject = `New MedAlt Order ${orderId}`;
    const bodyText =
      `New order received on MedAlt.\n\n` +
      `Order ID: ${orderId}\n` +
      `Customer: ${user.full_name || '—'} (${user.email || '—'})\n` +
      `Date: ${new Date().toISOString()}\n\n` +
      `Items:\n${lines}\n\n` +
      (total ? `Total: ${Number(total).toFixed(2)} EGP\n\n` : '') +
      `— MedAlt`;

    let orderRecord = null;
    try {
      orderRecord = await base44.asServiceRole.entities.Order.create({
        order_id: orderId,
        customer_name: user.full_name || '',
        customer_email: user.email || '',
        items_text: lines,
        total_egp: total,
        status: 'new',
        email_sent: false
      });
    } catch (e) {}

    let emailSent = false;
    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: ADMIN_EMAIL,
        subject,
        body: bodyText,
        from_name: "MedAlt Orders"
      });
      emailSent = true;
    } catch (e) {}

    if (orderRecord && orderRecord.id) {
      try {
        await base44.asServiceRole.entities.Order.update(orderRecord.id, {
          status: emailSent ? 'notified' : 'failed_email',
          email_sent: emailSent
        });
      } catch (e) {}
    }

    return Response.json({ ok: true, orderId, saved: !!orderRecord, email_sent: emailSent });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
