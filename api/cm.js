// Classboard Community: practice quizzes and flashcard sets students made with Classboard AI and shared to Study, so
// everyone can take them. Same Upstash Redis as api/zq.js and api/ai.js, keys cm:*:
//   cm:m   hash  id -> what the Study list shows (kind, title, class, how many questions or cards, when)
//   cm:b   hash  id -> the whole quiz or set
//   cm:z   zset  ids by when they were shared (past MAX, the oldest drop off)
//   cm:o   hash  id -> sha256 of the sharer's secret, so only that browser (or Admin) can take it down
//   cm:p   hash  id -> times taken             cm:pv:<UTC day>  set of "id|browser" (one count per browser per day)
//   cm:r   hash  id -> reports                 cm:rv:<id>       set of browsers that reported it
//   cm:rw  hash  "id|reason" -> reports for that reason
//   cm:k   hash  id -> 1 once Admin kept it (reports no longer hide it)
//   cm:d:<UTC day>  hash  shares per browser (s|id) and per network (n|hash), reports per network (r|hash)
//   cm:off  "1" while Admin has sharing switched off
// A share is a browser's random Classboard id (only for limits and reports) plus what it shares, and, if the student
// picked Yes to show their name, the first name from their Canvas account (meta.a). Before anything is stored, Gemma on
// Cloudflare (the same account as api/ai.js) checks all of it, the name too (in case someone edits the page to send
// something else): a real, school-appropriate study resource with nobody's personal info in it. A name it won't show
// comes back as e:'name', so the page can say to share it without a name.
// GET ?o=list and ?o=get&id= can be cached by Vercel's CDN for a little while; everything else is a text/plain POST.
const crypto = require('crypto');
const KV = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/+$/, '');
const KV_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
const CF_ID = process.env.CF_ACCOUNT_ID || '', CF_KEY = process.env.CF_AI_TOKEN || '';
const CF_BASE = (process.env.CF_API_BASE || 'https://api.cloudflare.com/client/v4').replace(/\/+$/, '');
const CHECK = '@cf/google/gemma-4-26b-a4b-it';
const REPO = 'hsoirghfohdj/yee-new';
const MAX = 1500, HIDE_AT = 3;
const LIMIT = { s: 12, n: 40, r: 40 };
const VID = /^[A-Za-z0-9]{16,24}$/, ID = /^[a-z0-9]{10}$/, TOK = /^[A-Za-z0-9]{24,48}$/;
const WHY = ['wrong', 'mean', 'info', 'spam'];
const NAME_OK = /^[\p{L}\p{M}\p{N} .'’-]+$/u;
const utcDay = () => new Date().toISOString().slice(0, 10);
const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex');

async function redis(cmds) {
  const r = await fetch(KV + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + KV_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds),
    signal: AbortSignal.timeout(8000)
  });
  const out = await r.json().catch(() => null);
  if (!r.ok || !Array.isArray(out)) throw new Error('store ' + r.status);
  return out.map(x => { if (!x || x.error) throw new Error(x ? x.error : 'store'); return x.result; });
}
const pairs = a => { const o = []; for (let i = 0; Array.isArray(a) && i + 1 < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
const nums = a => { const o = {}; pairs(a).forEach(([k, v]) => { o[k] = Number(v) || 0; }); return o; };
const netOf = req => {
  const ip = String(req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || (req.socket && req.socket.remoteAddress) || '').split(',')[0].trim();
  return sha('cb-cm|' + ip).slice(0, 16);
};

// ---- what a share may hold ----
const line = (s, max) => typeof s === 'string' ? s.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : '';
const para = (s, max) => typeof s === 'string' ? s.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, ' ').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, max) : '';
function quizOf(list) {
  const out = [];
  for (const x of (Array.isArray(list) ? list : []).slice(0, 40)) {
    if (!x || typeof x !== 'object') continue;
    const q = para(x.q, 700), c = (Array.isArray(x.c) ? x.c : []).slice(0, 6).map(s => line(s, 300)), a = Number(x.a);
    if (!q || c.length < 2 || c.some(s => !s) || !Number.isInteger(a) || a < 0 || a >= c.length) continue;
    out.push({ q, c, a, w: para(x.w, 700) });
  }
  return out.length >= 3 ? out : null;
}
function cardsOf(list) {
  const out = [];
  for (const x of (Array.isArray(list) ? list : []).slice(0, 200)) {
    if (!x || typeof x !== 'object') continue;
    const t = line(x.t, 300), d = para(x.d, 1000);
    if (t && d) out.push({ t, d });
  }
  return out.length >= 3 ? out : null;
}
const asText = (k, t, c, items, a) => (a ? 'Shared by: ' + a + '\n' : '') + 'Title: ' + t + '\nClass: ' + c + '\n' + (k === 'q'
  ? items.map((x, i) => (i + 1) + '. ' + x.q + '\n' + x.c.map((s, j) => '  ' + 'ABCDEF'[j] + ') ' + s).join('\n') + '\n  Answer: ' + 'ABCDEF'[x.a] + (x.w ? '\n  Why: ' + x.w : '')).join('\n')
  : items.map(x => x.t + ' :: ' + x.d).join('\n'));

const BLOCK = /\b(nsfw|porn\w*|hentai|boobs?|pussy|fuck\w*|shits?|shitty|bitch\w*|asshole|cunt|whore|slut|n[i1]gg(?:a|er|uh)s?|f[a4]gg?ots?|kys|kill yourself)\b/i;
const PERSONAL = /[\w.+-]+@[\w-]+\.[\w.]{2,}|(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b|https?:\/\/|www\./i;

// one quick look by Gemma: is this OK to show every student?
async function review(text) {
  const sys = 'You review study resources (practice quizzes and flashcard sets) that a student wants to share with every student on a school study website. Most people there are 11 to 18 years old.\n' +
    'Say ok=false if ANY of these is true:\n' +
    '- sexual or suggestive content, profanity, slurs, hate, harassment or bullying, graphic violence or gore, self-harm, or instructions for weapons, drugs, hacking or anything dangerous or illegal\n' +
    '- it names, describes or jokes about a real student, teacher or other private person, or has personal info (names of private people, phone numbers, emails, addresses, usernames, social media, school passwords). The "Shared by" line is the exception: it is the student\'s own first name, and the next rule decides it\n' +
    '- the "Shared by" name (if there is one) is clearly not a real first name. It comes from the student\'s school account, so any real first name is fine, including uncommon names and names from any language or culture. Only say no (with name_ok=false) if it is a rude, crude or sexual word, an insult, a title or role (Mr., Ms., Teacher, Admin, Classboard), a username or gamertag, or more than one name\n' +
    '- it is not really a study resource: spam, ads, links, gibberish, inside jokes, a message to other students, or questions that are not about a school subject\n' +
    '- the title or class is offensive or misleading\n' +
    'Normal school topics are fine even when they cover wars, genocide, diseases, crime, reproduction, drugs in health class, and so on. Famous and historical people are fine. A few weak or wrong answers are not a reason to say no.\n' +
    'Reply with only JSON: {"ok": true or false, "name_ok": false only when the "Shared by" name is a problem, otherwise true, "why": "if not ok, one short friendly sentence telling the student what to change"}';
  const r = await fetch(CF_BASE + '/accounts/' + CF_ID + '/ai/run/' + CHECK, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + CF_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'system', content: sys }, { role: 'user', content: text.slice(0, 16000) }], max_completion_tokens: 200, temperature: 0.1, chat_template_kwargs: { enable_thinking: false } }),
    signal: AbortSignal.timeout(25000)
  });
  const j = await r.json().catch(() => null);
  if (!r.ok) {
    const errs = (j && (j.errors || [])) || [], t = JSON.stringify(errs).toLowerCase();
    const e = new Error('check'); e.w = errs.some(x => Number(x && x.code) === 3036) || /daily free allocation|neurons/.test(t) ? 'out' : 'down'; throw e;
  }
  const res = j && (j.result || j), c = res && res.choices && res.choices[0];
  const out = String((c && c.message && c.message.content) || res.response || '').replace(/<think>[\s\S]*?<\/think>/g, '');
  let o = null;
  try { const m = /\{[\s\S]*\}/.exec(out); o = m && JSON.parse(m[0]); } catch (e) {}
  if (!o || typeof o.ok !== 'boolean') { const m = /"ok"\s*:\s*(true|false)/i.exec(out); if (!m) { const e = new Error('check'); e.w = 'down'; throw e; } o = { ok: m[1].toLowerCase() === 'true' }; }
  return { ok: o.ok, name: o.name_ok !== false, why: typeof o.why === 'string' ? o.why.trim().slice(0, 240) : '' };
}

const newId = () => { const abc = 'abcdefghijklmnopqrstuvwxyz0123456789', r = crypto.randomBytes(10); return [...r].map(b => abc[b % 36]).join(''); };
async function drop(ids) {
  if (!ids.length) return;
  const cmds = [];
  ids.forEach(id => {
    cmds.push(['HDEL', 'cm:m', id], ['HDEL', 'cm:b', id], ['ZREM', 'cm:z', id], ['HDEL', 'cm:o', id], ['HDEL', 'cm:p', id], ['HDEL', 'cm:r', id], ['HDEL', 'cm:k', id], ['DEL', 'cm:rv:' + id]);
    WHY.forEach(w => cmds.push(['HDEL', 'cm:rw', id + '|' + w]));
  });
  await redis(cmds);
}

async function share(q, v, net) {
  const k = q.k === 'q' || q.k === 'f' ? q.k : '';
  const t = line(q.t, 90), c = line(q.c, 60), a = line(q.a, 24);
  if (!k || t.length < 3 || !c || typeof q.tok !== 'string' || !TOK.test(q.tok)) return [400, { e: 'bad' }];
  if (a && (!NAME_OK.test(a) || !/\p{L}/u.test(a) || (a.match(/\p{N}/gu) || []).length > 4)) return [200, { e: 'name', why: 'Classboard can’t show that name. Share it without your name.' }];
  const items = k === 'q' ? quizOf(q.items) : cardsOf(q.items);
  if (!items) return [400, { e: 'few' }];
  const text = asText(k, t, c, items, a);
  if (BLOCK.test(text)) return [200, { e: 'blocked', why: 'Some of the words in it can’t go in Study. Take them out and try again.' }];
  if (PERSONAL.test(text)) return [200, { e: 'blocked', why: 'Take out any email addresses, phone numbers and links first.' }];
  const day = 'cm:d:' + utcDay();
  const [off, mine, theirs] = await redis([['GET', 'cm:off'], ['HINCRBY', day, 's|' + v, 1], ['HINCRBY', day, 'n|' + net, 1], ['EXPIRE', day, 3 * 86400]]);
  const undo = () => redis([['HINCRBY', day, 's|' + v, -1], ['HINCRBY', day, 'n|' + net, -1]]).catch(() => {});
  if (off === '1') { undo(); return [200, { e: 'off' }]; }
  if (mine > LIMIT.s || theirs > LIMIT.n) { undo(); return [429, { e: mine > LIMIT.s ? 'you' : 'net' }]; }
  let ok;
  try { ok = await review(text); } catch (e) { undo(); return [e.w === 'out' ? 429 : 502, { e: e.w || 'down' }]; }
  if (!ok.ok && a && !ok.name) { undo(); return [200, { e: 'name', why: 'Classboard can’t show your name with this one. Share it without your name.' }]; }
  if (!ok.ok) { undo(); return [200, { e: 'blocked', why: ok.why || 'That can’t be shared to Study. Make sure it’s a real study resource with nobody’s personal info.' }]; }
  const id = newId(), at = Date.now();
  const meta = Object.assign({ id, k, t, c, n: items.length, at }, a ? { a } : {});
  const out = await redis([['HSET', 'cm:m', id, JSON.stringify(meta)], ['HSET', 'cm:b', id, JSON.stringify(Object.assign({}, meta, { items }))], ['ZADD', 'cm:z', at, id], ['HSET', 'cm:o', id, sha(q.tok)], ['ZCARD', 'cm:z']]);
  const over = Number(out[4]) - MAX;
  if (over > 0) {
    const old = await redis([['ZRANGE', 'cm:z', 0, over - 1]]).catch(() => [[]]);
    await drop((old[0] || []).filter(x => x !== id)).catch(() => {});
  }
  return [200, { id, meta }];
}

async function list(all) {
  const [m, p, r, k, off, rw] = await redis([['HGETALL', 'cm:m'], ['HGETALL', 'cm:p'], ['HGETALL', 'cm:r'], ['HGETALL', 'cm:k'], ['GET', 'cm:off']].concat(all ? [['HGETALL', 'cm:rw']] : []));
  const P = nums(p), R = nums(r), K = nums(k), W = nums(rw);
  const items = [];
  pairs(m).forEach(([id, j]) => {
    let o; try { o = JSON.parse(j); } catch (e) { return; }
    const hidden = !K[id] && (R[id] || 0) >= HIDE_AT;
    if (hidden && !all) return;
    o.p = P[id] || 0;
    if (all) { o.r = R[id] || 0; o.kept = !!K[id]; o.hidden = hidden; o.why = {}; WHY.forEach(w => { if (W[id + '|' + w]) o.why[w] = W[id + '|' + w]; }); }
    items.push(o);
  });
  items.sort((a, b) => b.at - a.at);
  return { at: Date.now(), off: off === '1', items };
}

async function get(id, admin) {
  const [b, r, k] = await redis([['HGET', 'cm:b', id], ['HGET', 'cm:r', id], ['HGET', 'cm:k', id]]);
  if (!b) return null;
  if (!admin && !Number(k) && (Number(r) || 0) >= HIDE_AT) return null;
  try { const o = JSON.parse(b); o.p = undefined; return o; } catch (e) { return null; }
}

async function played(id, v) {
  const day = 'cm:pv:' + utcDay();
  const [has, add] = await redis([['HEXISTS', 'cm:m', id], ['SADD', day, id + '|' + v], ['EXPIRE', day, 2 * 86400]]);
  if (Number(has) && Number(add)) await redis([['HINCRBY', 'cm:p', id, 1]]);
  return { ok: 1 };
}

async function report(id, v, net, why) {
  const w = WHY.includes(why) ? why : 'spam', day = 'cm:d:' + utcDay();
  const [has, add, , n] = await redis([['HEXISTS', 'cm:m', id], ['SADD', 'cm:rv:' + id, v], ['EXPIRE', 'cm:rv:' + id, 180 * 86400], ['HINCRBY', day, 'r|' + net, 1], ['EXPIRE', day, 3 * 86400]]);
  if (Number(has) && Number(add) && Number(n) <= LIMIT.r) await redis([['HINCRBY', 'cm:r', id, 1], ['HINCRBY', 'cm:rw', id + '|' + w, 1]]);
  return { ok: 1 };
}

async function takeDown(id, tok) {
  const [h] = await redis([['HGET', 'cm:o', id]]);
  if (!h) return [404, { e: 'gone' }];
  if (typeof tok !== 'string' || !TOK.test(tok) || sha(tok) !== h) return [403, { e: 'not yours' }];
  await drop([id]);
  return [200, { ok: 1 }];
}

// Admin: the GitHub key has to be able to change the repo; a good answer is remembered for 10 minutes
const okKeys = new Map();
async function allowed(key) {
  if (typeof key !== 'string' || key.length < 20 || key.length > 300) return false;
  const h = sha(key), t = okKeys.get(h);
  if (t && t > Date.now()) return true;
  const r = await fetch('https://api.github.com/repos/' + REPO, { headers: { Authorization: 'Bearer ' + key, Accept: 'application/vnd.github+json', 'User-Agent': 'classboard-community' }, signal: AbortSignal.timeout(8000) }).catch(() => null);
  if (!r || !r.ok) return false;
  const j = await r.json().catch(() => null);
  if (!j || !j.permissions || !j.permissions.push) return false;
  okKeys.set(h, Date.now() + 6e5);
  return true;
}
async function admin(q) {
  if (!(await allowed(q.k))) return [401, { e: 'key' }];
  const id = typeof q.id === 'string' && ID.test(q.id) ? q.id : '';
  if (q.o === 'adm') return [200, await list(true)];
  if (q.o === 'admget') { const b = id && await get(id, true); return b ? [200, b] : [404, { e: 'gone' }]; }
  if (q.o === 'admdel' && id) { await drop([id]); return [200, { ok: 1 }]; }
  if (q.o === 'admkeep' && id) { await redis([['HSET', 'cm:k', id, 1]]); return [200, { ok: 1 }]; }
  if (q.o === 'admhide' && id) { await redis([['HDEL', 'cm:k', id], ['HSET', 'cm:r', id, HIDE_AT]]); return [200, { ok: 1 }]; }
  if (q.o === 'admoff') { await redis([q.off ? ['SET', 'cm:off', '1'] : ['DEL', 'cm:off']]); return [200, { ok: 1, off: !!q.off }]; }
  return [400, { e: 'bad' }];
}

async function readBody(req) {
  let b = req.body;
  if (b === undefined) { const parts = []; let n = 0; for await (const c of req) { n += c.length; if (n > 400000) throw new Error('big'); parts.push(c); } b = Buffer.concat(parts); }
  if (Buffer.isBuffer(b)) b = b.toString('utf8');
  if (typeof b === 'string') { if (b.length > 400000) throw new Error('big'); b = JSON.parse(b); }
  if (!b || typeof b !== 'object') throw new Error('bad body');
  return b;
}
const send = (res, code, obj, cache) => {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', cache && code === 200 ? cache : 'no-store');
  res.end(JSON.stringify(obj));
};

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  if (!KV || !KV_TOKEN) return send(res, 503, { e: 'setup' });
  try {
    if (req.method === 'GET') {
      const u = new URL(req.url, 'http://x'), o = u.searchParams.get('o'), id = u.searchParams.get('id') || '';
      if (o === 'list') return send(res, 200, await list(false), 'public, max-age=0, s-maxage=20, stale-while-revalidate=60');
      if (o === 'get' && ID.test(id)) { const b = await get(id, false); return b ? send(res, 200, b, 'public, max-age=60, s-maxage=120') : send(res, 404, { e: 'gone' }); }
      return send(res, 400, { e: 'bad' });
    }
    if (req.method !== 'POST') return send(res, 405, { e: 'post' });
    let q;
    try { q = await readBody(req); } catch (e) { return send(res, e.message === 'big' ? 413 : 400, { e: e.message === 'big' ? 'big' : 'bad' }); }
    if (typeof q.o === 'string' && q.o.startsWith('adm')) { const [c, o] = await admin(q); return send(res, c, o); }
    const v = typeof q.v === 'string' && VID.test(q.v) ? q.v : '';
    const id = typeof q.id === 'string' && ID.test(q.id) ? q.id : '';
    if (q.o === 'share') {
      if (!v) return send(res, 400, { e: 'bad' });
      if (!CF_ID || !CF_KEY) return send(res, 503, { e: 'setup' });
      const [c, o] = await share(q, v, netOf(req));
      return send(res, c, o);
    }
    if (q.o === 'play' && v && id) return send(res, 200, await played(id, v));
    if (q.o === 'report' && v && id) return send(res, 200, await report(id, v, netOf(req), q.why));
    if (q.o === 'del' && id) { const [c, o] = await takeDown(id, q.tok); return send(res, c, o); }
    return send(res, 400, { e: 'bad' });
  } catch (e) {
    console.log('cm fail', e && e.message);
    return send(res, 502, { e: 'down' });
  }
};
