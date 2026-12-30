// Ortak liderlik tablosu (Netlify Functions + Netlify Blobs). Ek ayar gerekmez.
import { getStore } from '@netlify/blobs';

const NICK_RE = /^[\p{L}\p{N} _.\-]{2,16}$/u;
const MAX_SCORE = 100000;

export default async (req) => {
  const store = getStore('leaderboard');
  const data = (await store.get('all', { type: 'json' })) || {};

  if (req.method === 'GET') {
    const list = Object.values(data)
      .sort((a, b) => b.score - a.score)
      .slice(0, 50)
      .map(({ nick, score }) => ({ nick, score }));
    return Response.json(list, { headers: { 'Cache-Control': 'no-store' } });
  }

  if (req.method === 'POST') {
    let body;
    try {
      body = await req.json();
    } catch {
      return Response.json({ error: 'Geçersiz veri' }, { status: 400 });
    }
    const nick = String(body.nick || '').trim();
    const score = Math.round(Number(body.score));
    if (!NICK_RE.test(nick) || !Number.isFinite(score) || score < 0 || score > MAX_SCORE) {
      return Response.json({ error: 'Geçersiz rumuz veya puan' }, { status: 400 });
    }
    const key = nick.toLocaleLowerCase('tr');
    if (!data[key] || data[key].score < score) {
      data[key] = { nick, score, t: Date.now() };
      await store.setJSON('all', data);
    }
    return Response.json({ ok: true });
  }

  return new Response('Method Not Allowed', { status: 405 });
};

export const config = { path: '/api/scores' };
