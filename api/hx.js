// Usage counts for Admin > Stats. Classboard (on Canvas, other pages and the library site), the homepage and the
// install page send small batches: a random id for the browser, where it was opened, the kind of device, and how
// many times things were used. Nothing about who someone is. Stored in the same Upstash Redis as api/zq.js:
//   s:c:<day>   counters for one Pacific day (opens, where, devices, hours, tabs, actions, seconds in Classboard)
//   s:g:<day>   per game: "p|<id>" plays, "s|<id>" seconds played
//   s:d:<day>   per study resource: opens
//   s:q:<day>   searches: "<kind>|<text>" (kind g = games, s = study, o = the search box; "!" after it = no results)
//   s:u:<day>   unique browsers that opened Classboard that day, and s:u:<day>:<where> for each place
//   s:ua        unique browsers ever         s:on   last time each browser sent something (for "online now")
// Reading needs the admin's GitHub key: it has to be able to change the repo, like everything else in Admin.
const crypto = require('crypto');
const BASE = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/+$/, '');
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
const REPO = 'hsoirghfohdj/yee-new';
const TTL = 400 * 86400;
const MODES = ['c', 'p', 'l', 'h', 'i'];
const VID = /^[A-Za-z0-9]{16,24}$/, DAYS = /^\d{4}-\d\d-\d\d$/;
const TZ = 'America/Los_Angeles';
const dayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
const hourFmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: '2-digit', hourCycle: 'h23' });
const dayOf = t => dayFmt.format(t);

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

const toMap = a => { const o = {}; for (let i = 0; Array.isArray(a) && i + 1 < a.length; i += 2) o[a[i]] = Number(a[i + 1]) || 0; return o; };
const int = (v, max) => { const n = Math.floor(Number(v)); return Number.isFinite(n) && n > 0 ? Math.min(n, max) : 0; };
const word = (s, max) => typeof s === 'string' && s.length <= max && /^[a-z0-9][a-z0-9.\-]*$/.test(s) ? s : '';
const path = s => typeof s === 'string' && s.length <= 200 && /^(offline|study)\/[^\u0000-\u001f]+$/.test(s) && !s.includes('..') ? s : '';
const gapBucket = g => g <= 1 ? '1' : g <= 6 ? '2-6' : g <= 29 ? '7-29' : '30+';
const ageBucket = a => a <= 0 ? '0' : a <= 6 ? '1-6' : a <= 29 ? '7-29' : '30+';

async function record(q) {
  const now = Date.now(), day = dayOf(now), v = q.v, m = MODES.includes(q.m) ? q.m : 'p';
  const C = 's:c:' + day, cmds = [['ZADD', 's:on', now, v]];
  const inc = (key, field, n) => { if (n > 0 && field) cmds.push(['HINCRBY', key, field, n]); };
  let first = -1;
  const n = q.n && typeof q.n === 'object' ? q.n : null;
  if (n) {
    first = cmds.length;
    inc(C, 'o', 1);
    const host = typeof n.h === 'string' && n.h.length <= 80 && /^[a-z0-9.\-]*$/.test(n.h) ? n.h : '?';
    inc(C, 'w:' + m + '|' + (host || '-'), 1);
    const ua = typeof n.u === 'string' && /^[a-z]{1,10}\|[a-z]{1,10}\|[a-z]{1,10}$/.test(n.u) ? n.u : 'other|other|other';
    inc(C, 'u:' + ua, 1);
    inc(C, 'hr:' + hourFmt.format(now).padStart(2, '0'), 1);
    if (n.w) inc(C, 'new', 1), inc(C, 'new:' + m, 1);
    if (n.d) {
      inc(C, 'vd', 1);
      if (Number.isFinite(n.g)) inc(C, 'rt:' + gapBucket(Math.max(0, n.g)), 1);
      inc(C, 'ag:' + ageBucket(Math.max(0, Number(n.a) || 0)), 1);
      cmds.push(['PFADD', 's:ua', v]);
    }
    cmds.push(['PFADD', 's:u:' + day, v], ['PFADD', 's:u:' + day + ':' + m, v]);
  }
  inc(C, 't:' + m, int(q.t, 1800));
  if (q.c && typeof q.c === 'object') Object.keys(q.c).slice(0, 40).forEach(k => inc(C, word(k, 30) && 'c:' + k, int(q.c[k], 200)));
  if (Array.isArray(q.p)) q.p.slice(0, 25).forEach(x => { const id = Array.isArray(x) && path(x[0]); if (id) { inc('s:g:' + day, 'p|' + id, int(x[1], 50)); inc('s:g:' + day, 's|' + id, int(x[2], 1800)); } });
  if (Array.isArray(q.s)) q.s.slice(0, 25).forEach(x => { const id = Array.isArray(x) && path(x[0]); if (id) inc('s:d:' + day, id, int(x[1], 50)); });
  if (Array.isArray(q.q)) q.q.slice(0, 20).forEach(x => {
    if (!Array.isArray(x) || !['g', 's', 'o'].includes(x[0]) || typeof x[1] !== 'string') return;
    const text = x[1].toLowerCase().replace(/[\u0000-\u001f|]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
    if (text.length >= 2) inc('s:q:' + day, x[0] + (x[2] ? '' : '!') + '|' + text, 1);
  });
  const out = await redis(cmds);
  // the first open of a Pacific day sets how long that day's (and the day before's) counts are kept
  if (first >= 0 && out[first] === 1) {
    const prev = dayOf(now - 864e5), keys = [];
    [day, prev].forEach(d => { keys.push('s:c:' + d, 's:g:' + d, 's:d:' + d, 's:q:' + d, 's:u:' + d); MODES.forEach(x => keys.push('s:u:' + d + ':' + x)); });
    await redis([...keys.map(k => ['EXPIRE', k, TTL]), ['SET', 's:start', day, 'NX'], ['ZREMRANGEBYSCORE', 's:on', 0, now - 36e5]]).catch(() => {});
  }
  return { ok: 1 };
}

// the GitHub key has to be able to change the repo; a good answer is remembered for 10 minutes
const okKeys = new Map();
async function allowed(key) {
  if (typeof key !== 'string' || key.length < 20 || key.length > 300) return false;
  const h = crypto.createHash('sha256').update(key).digest('hex');
  const t = okKeys.get(h);
  if (t && t > Date.now()) return true;
  const r = await fetch('https://api.github.com/repos/' + REPO, { headers: { Authorization: 'Bearer ' + key, Accept: 'application/vnd.github+json', 'User-Agent': 'classboard-stats' }, signal: AbortSignal.timeout(8000) }).catch(() => null);
  if (!r || !r.ok) return false;
  const j = await r.json().catch(() => null);
  if (!j || !j.permissions || !j.permissions.push) return false;
  okKeys.set(h, Date.now() + 6e5);
  return true;
}

async function read(q) {
  const now = Date.now();
  const days = (Array.isArray(q.d) ? q.d : []).filter(d => typeof d === 'string' && DAYS.test(d)).slice(0, 100);
  const ranges = (Array.isArray(q.r) ? q.r : []).slice(0, 4).map(r => (Array.isArray(r) ? r : []).filter(d => typeof d === 'string' && DAYS.test(d)).slice(0, 200)).filter(r => r.length);
  const cmds = [['ZREMRANGEBYSCORE', 's:on', 0, now - 36e5], ['ZCOUNT', 's:on', now - 12 * 6e4, '+inf'], ['ZCARD', 's:on'], ['PFCOUNT', 's:ua'], ['GET', 's:start']];
  days.forEach(d => cmds.push(['HGETALL', 's:c:' + d], ['HGETALL', 's:g:' + d], ['HGETALL', 's:d:' + d], ['HGETALL', 's:q:' + d], ['PFCOUNT', 's:u:' + d]));
  ranges.forEach(r => { cmds.push(['PFCOUNT', ...r.map(d => 's:u:' + d)]); MODES.forEach(m => cmds.push(['PFCOUNT', ...r.map(d => 's:u:' + d + ':' + m)])); });
  const out = await redis(cmds);
  let i = 5;
  const res = { now, today: dayOf(now), live: out[1], hour: out[2], ever: out[3], start: out[4] || null, days: {}, ranges: [] };
  days.forEach(d => { res.days[d] = { c: toMap(out[i]), g: toMap(out[i + 1]), d: toMap(out[i + 2]), q: toMap(out[i + 3]), u: out[i + 4] }; i += 5; });
  ranges.forEach(() => { const um = {}; MODES.forEach((m, j) => { um[m] = out[i + 1 + j]; }); res.ranges.push({ u: out[i], um }); i += 1 + MODES.length; });
  return res;
}

async function readBody(req) {
  let b = req.body;
  if (b === undefined) { const parts = []; for await (const c of req) parts.push(c); b = Buffer.concat(parts); }
  if (Buffer.isBuffer(b)) b = b.toString('utf8');
  if (typeof b === 'string') { if (b.length > 64000) throw new Error('big'); b = JSON.parse(b); }
  if (!b || typeof b !== 'object') throw new Error('bad body');
  return b;
}

const send = (res, code, obj) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(obj)); };

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  if (!BASE || !TOKEN) return send(res, 503, { error: 'not set up' });
  let q;
  try { q = await readBody(req); } catch (e) { return send(res, 400, { error: 'bad request' }); }
  try {
    if (q.o === 'e' && VID.test(q.v)) return send(res, 200, await record(q));
    if (q.o === 'r') {
      if (!(await allowed(q.k))) return send(res, 401, { error: 'key' });
      return send(res, 200, await read(q));
    }
    return send(res, 400, { error: 'bad request' });
  } catch (e) {
    return send(res, 502, { error: 'store unavailable' });
  }
};
