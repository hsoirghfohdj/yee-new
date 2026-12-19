// Keeps a person's library progress the same on every library link. Each browser keeps a random id; index.html
// sends the classdash_* values that changed (with when they changed) and pulls the ones another link changed later.
// Stored in Upstash Redis through the Vercel integration (KV_REST_API_URL / KV_REST_API_TOKEN):
//   t:<id>  one field per key: "written:changed:size" (written = server time, changed = the browser's time)
//           plus ">" = the id this one was merged into
//   d:<id>  one field per key: the value
// The newest change wins. Pulls hand back everything written after the time the browser asks from.
const crypto = require('crypto');
const BASE = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/+$/, '');
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
const TTL = 400 * 86400;
const ID = /^[A-Za-z0-9]{24}$/;
// per-computer things that stay where they are (same list as the export on Canvas, plus where games load from)
const LOCAL = new Set(['code', 'installed', 'admintoken', 'admin', 'lib', 'site', 'newGames', 'justUpdated', 'assignPool', 'noticeDone', 'gameSrc', 'lk', 'akf']);
// Classboard never sends these. A copy that does was changed to (its own code, the Admin key), so the browser gets locked (see api/gt.js)
const DANGER = /^classdash_(?:code|installed|admintoken|admin)(?::|$)/;
const MAX_KEYS = 400, MAX_VAL = 3.5e6, PULL_BUDGET = 3e6;
// links that don't sync any more: their copies still run an older page that tries to
const RETIRED = new Set(['https://newcnvctr.netlify.app', 'https://cvsnewrd-ctr.netlify.app']);

const okKey = k => typeof k === 'string' && k.length <= 420 && /^classdash_[A-Za-z]+(:[^]+)?$/.test(k) && !LOCAL.has(k.slice(10).split(':')[0]);
const meta = s => { const m = /^(\d+):(\d+):(\d+)$/.exec(s || ''); return m ? { w: +m[1], t: +m[2], n: +m[3] } : null; };
const toMap = a => { const o = Object.create(null); for (let i = 0; Array.isArray(a) && i + 1 < a.length; i += 2) o[a[i]] = a[i + 1]; return o; };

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

// follows "merged into" links to the id that holds the data now (links always point to a smaller id, so no loops)
async function root(id) {
  for (let i = 0; i < 8; i++) {
    const [to] = await redis([['HGET', 't:' + id, '>']]);
    if (!to || !ID.test(to)) return id;
    id = to;
  }
  return id;
}

async function pull(id, since) {
  const now = Date.now();
  const [all] = await redis([['HGETALL', 't:' + id]]);
  const m = toMap(all);
  if (m['>']) return { alias: await root(m['>']) };
  const rows = [];
  for (const k in m) { const x = meta(m[k]); if (x && x.w > since && okKey(k)) rows.push([k, x]); }
  rows.sort((a, b) => a[1].w - b[1].w);
  // whole writes at a time, up to about 3 MB; the browser asks again from the last one it got
  const keep = [];
  let used = 0, more = 0, top = now;
  for (let i = 0; i < rows.length;) {
    let j = i, size = 0;
    while (j < rows.length && rows[j][1].w === rows[i][1].w) size += rows[j++][1].n;
    if (keep.length && used + size > PULL_BUDGET) { more = 1; top = rows[i - 1][1].w; break; }
    while (i < j) keep.push(rows[i++]);
    used += size;
  }
  const vals = keep.length ? (await redis([['HMGET', 'd:' + id, ...keep.map(r => r[0])]]))[0] : [];
  return { top, more, k: keep.map((r, i) => [r[0], r[1].t, vals[i]]) };
}

async function lockId(id, ip) {
  const day = new Date().toISOString().slice(0, 10), rk = 'lk:r:' + crypto.createHash('sha256').update(ip).digest('hex').slice(0, 16) + ':' + day;
  const [n, had] = await redis([['INCR', rk], ['GET', 'lk:i:' + id], ['EXPIRE', rk, 90000]]);
  if (had || n > 20) return;
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', b = crypto.randomBytes(8), s = [...b].map(x => abc[x % abc.length]).join('');
  const c = s.slice(0, 4) + '-' + s.slice(4), at = Date.now();
  await redis([['SET', 'lk:c:' + c, JSON.stringify({ c, at, why: 'sync', m: 's', i: id, v: '', on: 1 }), 'EX', TTL, 'NX'], ['ZADD', 'lk:all', at, c], ['SET', 'lk:i:' + id, c, 'EX', TTL]]);
}

async function push(id, items, fresh) {
  const T = 't:' + id, D = 'd:' + id, w = Date.now();
  const [cur] = await redis([['HMGET', T, '>', ...items.map(x => x[0])]]);
  if (cur[0]) return { alias: await root(cur[0]) };
  const ds = [], ms = [];
  items.forEach(([k, t, v], i) => {
    const c = meta(cur[i + 1]);
    if (c && c.t > t) return;
    ds.push(k, v);
    ms.push(k, w + ':' + t + ':' + Buffer.byteLength(v));
  });
  const cmds = [];
  if (ds.length) cmds.push(['HSET', D, ...ds], ['HSET', T, ...ms]);
  if (fresh) cmds.push(['EXPIRE', D, TTL], ['EXPIRE', T, TTL]);
  if (cmds.length) await redis(cmds);
  return { ok: ds.length / 2 };
}

// Two ids turned out to be the same person (they opened a link that hadn't seen them yet). The smaller id keeps
// everything, newest change winning, and the other one points to it from now on.
async function link(a, b) {
  const ra = await root(a), rb = await root(b);
  if (ra === rb) return { id: ra };
  const [win, lose] = ra < rb ? [ra, rb] : [rb, ra];
  const [lm, wm] = await redis([['HGETALL', 't:' + lose], ['HGETALL', 't:' + win]]);
  const L = toMap(lm), W = toMap(wm), w = Date.now();
  const move = Object.keys(L).filter(k => { const x = meta(L[k]), y = meta(W[k]); return x && okKey(k) && (!y || x.t > y.t); });
  for (let i = 0; i < move.length;) {
    const chunk = [];
    let size = 0;
    while (i < move.length && (!chunk.length || size + meta(L[move[i]]).n <= PULL_BUDGET)) { size += meta(L[move[i]]).n; chunk.push(move[i++]); }
    const [vals] = await redis([['HMGET', 'd:' + lose, ...chunk]]);
    const ds = [], ms = [];
    chunk.forEach((k, j) => { if (vals[j] == null) return; const x = meta(L[k]); ds.push(k, vals[j]); ms.push(k, w + ':' + x.t + ':' + x.n); });
    if (ds.length) await redis([['HSET', 'd:' + win, ...ds], ['HSET', 't:' + win, ...ms]]);
  }
  await redis([['DEL', 'd:' + lose, 't:' + lose], ['HSET', 't:' + lose, '>', win], ['EXPIRE', 't:' + lose, TTL], ['EXPIRE', 'd:' + win, TTL], ['EXPIRE', 't:' + win, TTL]]);
  return { id: win };
}

async function readBody(req) {
  let b = req.body;
  if (b === undefined) { const parts = []; for await (const c of req) parts.push(c); b = Buffer.concat(parts); }
  if (Buffer.isBuffer(b)) b = b.toString('utf8');
  if (typeof b === 'string') b = JSON.parse(b);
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
  if (RETIRED.has(req.headers.origin)) return send(res, 403, { error: 'not synced here' });
  if (!BASE || !TOKEN) return send(res, 503, { error: 'not set up' });
  let q;
  try { q = await readBody(req); } catch (e) { return send(res, 400, { error: 'bad request' }); }
  try {
    if (q.o === 'g' && ID.test(q.id)) return send(res, 200, await pull(q.id, Math.max(0, Number(q.since) || 0)));
    if (q.o === 'l' && ID.test(q.a) && ID.test(q.b)) return send(res, 200, await link(q.a, q.b));
    if (q.o === 'p' && ID.test(q.id) && Array.isArray(q.k) && q.k.length && q.k.length <= MAX_KEYS) {
      const soon = Date.now() + 86400000, seen = new Set(), items = [];
      if (q.k.some(x => Array.isArray(x) && typeof x[0] === 'string' && DANGER.test(x[0]))) {
        await lockId(q.id, String(req.headers['x-forwarded-for'] || req.socket && req.socket.remoteAddress || '').split(',')[0].trim()).catch(() => {});
        return send(res, 403, { error: 'locked' });
      }
      for (const x of q.k) {
        if (!Array.isArray(x) || !okKey(x[0]) || seen.has(x[0])) return send(res, 400, { error: 'bad key' });
        const t = Number(x[1]);
        if (!Number.isFinite(t) || t < 0 || t > soon || typeof x[2] !== 'string' || x[2].length > MAX_VAL) return send(res, 400, { error: 'bad value' });
        seen.add(x[0]);
        items.push([x[0], Math.floor(t), x[2]]);
      }
      return send(res, 200, await push(q.id, items, !!q.e));
    }
    return send(res, 400, { error: 'bad request' });
  } catch (e) {
    return send(res, 502, { error: 'store unavailable' });
  }
};
