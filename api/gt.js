// Check-in for teacher and district blocks, and the lock list.
// GET: which Classboard addresses are up right now. Every time Classboard opens it loads cbc.html from each one, and a
// school filter (like Securly) that blocks one keeps Classboard (or, for the games address, its games) closed. This is
// checked from here, not from the school, so an address that was taken off Vercel never looks like a block. The list
// is the addresses below plus site.json "links" (Admin > Links). Cached for a minute here and 2 minutes on Vercel's CDN.
// POST (text/plain JSON):
//   {o:'lk', i, v, c, why, m}  opening: is this browser locked? i = its sync id, v = its visitor id, c = the lock code
//                              it has (if any). A code the list doesn't have yet is added (that's how a lock is made).
//                              Answers {lk: code} when locked, {clear: true} when Admin unlocked the code it sent.
//   {o:'list', k}              Admin > Locks (k = the admin's GitHub key, which has to be able to change the repo)
//   {o:'unlock', k, c}
// Stored in the same Upstash Redis as api/zq.js: lk:c:<code> = the lock, lk:i:<sync id> and lk:v:<visitor id> = its
// code, lk:all = every code by time. No names or anything about who someone is.
const crypto = require('crypto');
const LINKS = ['https://educationalcanvas.vercel.app', 'https://classboard-check.vercel.app', 'https://classboard-games-check.vercel.app', 'https://clsbrdlibrary.vercel.app', 'https://clssbrdlbry.vercel.app', 'https://ap-nap-time.vercel.app', 'https://ap-lunch-studying.vercel.app'];
const SITE = 'https://raw.githubusercontent.com/hsoirghfohdj/yee-new/main/site.json';
const BASE = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/+$/, '');
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
const REPO = 'hsoirghfohdj/yee-new';
const TTL = 400 * 86400, NEW_PER_DAY = 20;
const CODE = /^[A-Z0-9]{4}-[A-Z0-9]{4}$/, SID = /^[A-Za-z0-9]{24}$/, VID = /^[A-Za-z0-9]{16,24}$/;
const WHY = new Set(['screen', 'admin', 'community', 'sync']), MODES = new Set(['c', 'l', 'p', 's']);
const okOrigin = u => { try { const x = new URL(String(u)); return x.protocol === 'https:' && /^[a-z0-9-]+\.vercel\.app$/.test(x.hostname) ? x.origin : ''; } catch (e) { return ''; } };
let memo = null;

async function up(origin) {
  try {
    const r = await fetch(origin + '/cbc.html', { redirect: 'manual', signal: AbortSignal.timeout(3500) });
    return r.status === 200 && (await r.text()).includes('cbc-ok');
  } catch (e) { return false; }
}

async function live() {
  let more = [];
  try {
    const j = await (await fetch(SITE, { signal: AbortSignal.timeout(3000) })).json();
    if (j && Array.isArray(j.links)) more = j.links;
  } catch (e) {}
  const all = [...new Set(LINKS.concat(more).map(okOrigin).filter(Boolean))].slice(0, 12);
  const ok = await Promise.all(all.map(up));
  return all.filter((o, i) => ok[i]);
}

async function redis(cmds) {
  const r = await fetch(BASE + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds),
    signal: AbortSignal.timeout(9000)
  });
  const out = await r.json().catch(() => null);
  if (!r.ok || !Array.isArray(out)) throw new Error('store ' + r.status);
  return out.map(x => { if (!x || x.error) throw new Error(x ? x.error : 'store'); return x.result; });
}
const parse = s => { try { const j = JSON.parse(s); return j && typeof j === 'object' ? j : null; } catch (e) { return null; } };

// the GitHub key has to be able to change the repo; a good answer is remembered for 10 minutes
const okKeys = new Map();
async function allowed(key) {
  if (typeof key !== 'string' || key.length < 20 || key.length > 300) return false;
  const h = crypto.createHash('sha256').update(key).digest('hex');
  const t = okKeys.get(h);
  if (t && t > Date.now()) return true;
  const r = await fetch('https://api.github.com/repos/' + REPO, { headers: { Authorization: 'Bearer ' + key, Accept: 'application/vnd.github+json', 'User-Agent': 'classboard-locks' }, signal: AbortSignal.timeout(8000) }).catch(() => null);
  if (!r || !r.ok) return false;
  const j = await r.json().catch(() => null);
  if (!j || !j.permissions || !j.permissions.push) return false;
  okKeys.set(h, Date.now() + 6e5);
  return true;
}

async function check(q, ip) {
  const i = SID.test(q.i || '') ? q.i : '', v = VID.test(q.v || '') ? q.v : '', c = CODE.test(q.c || '') ? q.c : '';
  const [rc, ri, rv] = await redis([['GET', 'lk:c:' + (c || '-')], ['GET', 'lk:i:' + (i || '-')], ['GET', 'lk:v:' + (v || '-')]]);
  const rec = parse(rc);
  if (rec && rec.on) return { ok: 1, lk: c, why: rec.why };
  // this browser's sync id or visitor id is on a lock (it may have cleared its own copy)
  const other = [ri, rv].find(x => CODE.test(x || '') && x !== c);
  if (other) {
    const o = parse((await redis([['GET', 'lk:c:' + other]]))[0]);
    if (o && o.on) return { ok: 1, lk: other, why: o.why };
  }
  if (rec) return { ok: 1, lk: null, clear: true };
  if (!c) return { ok: 1, lk: null };
  // a lock this browser made that the list doesn't have yet
  const day = new Date().toISOString().slice(0, 10), rk = 'lk:r:' + crypto.createHash('sha256').update(ip).digest('hex').slice(0, 16) + ':' + day;
  const [n] = await redis([['INCR', rk], ['EXPIRE', rk, 90000]]);
  const why = WHY.has(q.why) ? q.why : 'screen';
  if (n > NEW_PER_DAY) return { ok: 1, lk: c, why };
  const at = Date.now(), cmds = [['SET', 'lk:c:' + c, JSON.stringify({ c, at, why, m: MODES.has(q.m) ? q.m : 'p', i, v, on: 1 }), 'EX', TTL, 'NX'], ['ZADD', 'lk:all', at, c]];
  if (i) cmds.push(['SET', 'lk:i:' + i, c, 'EX', TTL]);
  if (v) cmds.push(['SET', 'lk:v:' + v, c, 'EX', TTL]);
  await redis(cmds);
  return { ok: 1, lk: c, why };
}

async function list() {
  const codes = await redis([['ZREVRANGE', 'lk:all', 0, 299]]).then(x => x[0] || []);
  if (!codes.length) return { ok: 1, items: [] };
  const recs = (await redis([['MGET'].concat(codes.map(c => 'lk:c:' + c))]))[0] || [];
  return { ok: 1, items: recs.map(parse).filter(Boolean).map(x => ({ c: x.c, at: x.at, why: x.why, m: x.m, on: !!x.on, un: x.un || 0 })) };
}

async function unlock(c) {
  if (!CODE.test(c || '')) return { ok: 0, e: 'code' };
  const rec = parse((await redis([['GET', 'lk:c:' + c]]))[0]);
  if (!rec) return { ok: 0, e: 'gone' };
  rec.on = 0; rec.un = Date.now();
  const cmds = [['SET', 'lk:c:' + c, JSON.stringify(rec), 'EX', TTL]];
  if (rec.i) cmds.push(['DEL', 'lk:i:' + rec.i]);
  if (rec.v) cmds.push(['DEL', 'lk:v:' + rec.v]);
  await redis(cmds);
  return { ok: 1 };
}

async function readBody(req) {
  let b = req.body;
  if (b === undefined) { const parts = []; for await (const c of req) parts.push(c); b = Buffer.concat(parts); }
  if (Buffer.isBuffer(b)) b = b.toString('utf8');
  if (typeof b === 'string') b = JSON.parse(b);
  if (!b || typeof b !== 'object') throw new Error('bad body');
  return b;
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') { res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS'); res.setHeader('Access-Control-Allow-Headers', 'Content-Type'); return res.status(204).end(); }
  if (req.method === 'GET') {
    if (!memo || Date.now() - memo.at > 60000) memo = { at: Date.now(), run: live() };
    const list = await memo.run;
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=120, stale-while-revalidate=60');
    return res.status(200).json({ ok: 1, live: list });
  }
  if (req.method !== 'POST') return res.status(405).json({ ok: 0 });
  res.setHeader('Cache-Control', 'no-store');
  let q;
  try { q = await readBody(req); } catch (e) { return res.status(400).json({ ok: 0, e: 'body' }); }
  // without the store nothing can be locked here (each browser still keeps its own lock)
  if (!BASE || !TOKEN) return res.status(200).json({ ok: 1, lk: null });
  const ip = String(req.headers['x-forwarded-for'] || req.socket && req.socket.remoteAddress || '').split(',')[0].trim();
  try {
    if (q.o === 'lk') return res.status(200).json(await check(q, ip));
    if (q.o === 'list' || q.o === 'unlock') {
      if (!await allowed(q.k)) return res.status(401).json({ ok: 0, e: 'key' });
      return res.status(200).json(q.o === 'list' ? await list() : await unlock(q.c));
    }
    return res.status(400).json({ ok: 0, e: 'op' });
  } catch (e) {
    return res.status(502).json({ ok: 0, e: 'store' });
  }
};
