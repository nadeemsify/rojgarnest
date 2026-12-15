import { DurableObject } from 'cloudflare:workers';

const origin = 'https://www.rojgarnest.in';
const dayMs = 86_400_000;
const indiaOffset = 330 * 60_000;
const restoredTotal = 5404;
const visitorId = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function send(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { 'Access-Control-Allow-Origin': origin, 'Cache-Control': 'no-store' },
  });
}

export class VisitorDay extends DurableObject {
  async count(id, today) {
    const storage = this.ctx.storage;
    if (!id) {
      const counts = await storage.get(['total', `day:${today}`]);
      return { count: counts.get(`day:${today}`) ?? 0, total: restoredTotal + (counts.get('total') ?? 0) };
    }
    const dayKey = `day:${today}`;
    const visitorKey = `visitor:${today}:${id}`;
    return storage.transaction(async tx => {
      const values = await tx.get(['total', dayKey, visitorKey]);
      const total = values.get('total') ?? 0;
      const count = values.get(dayKey) ?? 0;
      if (values.has(visitorKey)) return { count, total: restoredTotal + total };
      if ((await tx.getAlarm()) == null) await tx.setAlarm((today + 1) * dayMs - indiaOffset);
      await tx.put({ [visitorKey]: true, [dayKey]: count + 1, total: total + 1 });
      return { count: count + 1, total: restoredTotal + total + 1 };
    });
  }

  async alarm() {
    const storage = this.ctx.storage;
    const today = Math.floor((Date.now() + indiaOffset) / dayMs);
    await storage.transaction(async tx => {
      const visitors = await tx.list({ start: 'visitor:', end: `visitor:${today}:`, limit: 128 });
      const days = await tx.list({ start: 'day:', end: `day:${today}`, limit: 128 });
      const expired = [...visitors.keys(), ...days.keys()];
      if (expired.length) await tx.delete(expired.slice(0, 128));
      if (expired.length >= 128) {
        await tx.setAlarm(Date.now() + 1000);
      } else if (await tx.get(`day:${today}`)) {
        await tx.setAlarm((today + 1) * dayMs - indiaOffset);
      }
    });
  }
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/counts') return send({ error: 'Not found' }, 404);
    const readOnly = request.method === 'GET';
    let id;
    if (!readOnly) {
      if (request.method !== 'POST') return send({ error: 'Method not allowed' }, 405);
      if (request.headers.get('Origin') !== origin) return send({ error: 'Forbidden' }, 403);
      if (request.headers.get('Content-Length') !== '36') return send({ error: 'Invalid visitor ID' }, 400);
      id = (await request.text()).toLowerCase();
      if (!visitorId.test(id)) return send({ error: 'Invalid visitor ID' }, 400);
    }
    const today = Math.floor((Date.now() + indiaOffset) / dayMs);
    const tracker = env.DAYS.getByName('site');
    const { count, total } = await tracker.count(id, today);
    return send({ day: new Date(today * dayMs).toISOString().slice(0, 10), count, total });
  },
};
