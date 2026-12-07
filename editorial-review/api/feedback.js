const { put, list, get } = require('@vercel/blob');
const OK = ['foundation-year-admission-january-2027','what-is-a-foundation-year','free-education-counselling-session'];
const clip = (s, n) => String(s || '').slice(0, n);
async function readAll() {
  const { blobs } = await list({ prefix: 'feedback/' });
  const items = [];
  for (const b of blobs) {
    try { const r = await get(b.pathname, { access: 'private' }); const txt = await new Response(r.stream).text(); items.push(JSON.parse(txt)); } catch (e) {}
  }
  return items.filter(x => x.editor !== 'Claude test').sort((a, b) => b.at.localeCompare(a.at));
}
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') return res.status(200).json({ items: await readAll() });
    if (req.method === 'POST') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
      if (!OK.includes(b.article) || !b.editor || !b.decision) return res.status(400).json({ error: 'missing fields' });
      const at = new Date().toISOString();
      const rec = { at, article: b.article, title: clip(b.title, 200), editor: clip(b.editor, 100), decision: clip(b.decision, 40),
        checks: (b.checks || []).slice(0, 9), facts: (b.facts || []).slice(0, 10).map(x => ({ q: clip(x.q, 300), a: clip(x.a, 2000) })),
        feedback: Object.fromEntries(Object.entries(b.feedback || {}).slice(0, 8).map(([k, v]) => [clip(k, 60), clip(v, 5000)])), summary: clip(b.summary, 20000) };
      await put(`feedback/${b.article}/${at.replace(/[:.]/g, '-')}.json`, JSON.stringify(rec), { access: 'private', contentType: 'application/json', addRandomSuffix: true });
      return res.status(200).json({ ok: true });
    }
    res.status(405).end();
  } catch (e) { console.error(e); res.status(500).json({ error: 'server error' }); }
};
