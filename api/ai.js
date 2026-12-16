// Classboard AI: chat (with photos and files) and pictures, on Cloudflare Workers AI's free daily allowance
// (Vercel env CF_ACCOUNT_ID + CF_AI_TOKEN). Cloudflare counts its allowance over the last 24 hours; the limits here reset at 00:00 UTC.
// Every browser (its random Classboard id) and every network gets a daily limit, counted in the same Upstash Redis
// as api/zq.js:  ai:<UTC day>  hash  c|<id> / p|<id> chats and pictures per browser, ci|<net> / pi|<net> per network.
// A chat counts by what it cost, not one each: every UNIT neurons (about one short question and answer) is one of the
// day's 60 messages, so a message with a long file, a study guide or Think harder counts as several.
// (a hash of the IP, never the IP itself), n = rough neurons used today.
// Requests are text/plain JSON (no CORS preflight): {o:'chat'|'pic'|'left', v:<browser id>, ...}
const crypto = require('crypto');
const CF_ID = process.env.CF_ACCOUNT_ID || '', CF_KEY = process.env.CF_AI_TOKEN || '';
const CF_BASE = (process.env.CF_API_BASE || 'https://api.cloudflare.com/client/v4').replace(/\/+$/, '');
const KV = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/+$/, '');
const KV_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
const CHAT = '@cf/google/gemma-4-26b-a4b-it';
const PIC = '@cf/black-forest-labs/flux-2-klein-4b', PIC_BACKUP = '@cf/black-forest-labs/flux-1-schnell';
const LIMIT = { c: 60, p: 8, ci: 400, pi: 60 }, UNIT = 30;
const VID = /^[A-Za-z0-9]{16,24}$/;
const IMG = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/;
const MAX_BODY = 4.3e6, MAX_IMG = 1.6e6, MAX_IMGS = 6, MAX_CHARS = 100000, MAX_MSGS = 10, DOC_TURNS = 2;
const run = m => CF_BASE + '/accounts/' + CF_ID + '/ai/run/' + m;
const utcDay = () => new Date().toISOString().slice(0, 10);

async function redis(cmds) {
  const r = await fetch(KV + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + KV_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds),
    signal: AbortSignal.timeout(6000)
  });
  const out = await r.json().catch(() => null);
  if (!r.ok || !Array.isArray(out)) throw new Error('store ' + r.status);
  return out.map(x => { if (!x || x.error) throw new Error(x ? x.error : 'store'); return x.result; });
}

const netOf = req => {
  const ip = String(req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || (req.socket && req.socket.remoteAddress) || '').split(',')[0].trim();
  return crypto.createHash('sha256').update('cb-ai|' + ip).digest('hex').slice(0, 16);
};

// counts one use; says no when the browser or the network is out for today. If the store is down, it lets it through
// (Cloudflare's own daily allowance is the real cap, and it can't cost anything).
async function spend(kind, v, net) {
  if (!KV || !KV_TOKEN) return { ok: true, left: LIMIT[kind] };
  const key = 'ai:' + utcDay();
  try {
    const out = await redis([['HINCRBY', key, kind + '|' + v, 1], ['HINCRBY', key, kind + 'i|' + net, 1], ['EXPIRE', key, 3 * 86400]]);
    const mine = Number(out[0]) || 0, theirs = Number(out[1]) || 0;
    if (mine > LIMIT[kind] || theirs > LIMIT[kind + 'i']) {
      await redis([['HINCRBY', key, kind + '|' + v, -1], ['HINCRBY', key, kind + 'i|' + net, -1]]).catch(() => {});
      return { ok: false, left: 0, why: mine > LIMIT[kind] ? 'you' : 'net' };
    }
    return { ok: true, left: LIMIT[kind] - mine };
  } catch (e) { return { ok: true, left: null }; }
}
// after a chat: counts the rest of what it cost (one was counted up front) and says how many are left
async function charge(v, net, neurons, left) {
  const extra = Math.max(1, Math.round(neurons / UNIT)) - 1;
  if (!extra || !KV || !KV_TOKEN) return left;
  try {
    const out = await redis([['HINCRBY', 'ai:' + utcDay(), 'c|' + v, extra], ['HINCRBY', 'ai:' + utcDay(), 'ci|' + net, extra]]);
    return Math.max(0, LIMIT.c - (Number(out[0]) || 0));
  } catch (e) { return left == null ? null : Math.max(0, left - extra); }
}
const refund = (kind, v, net) => KV && KV_TOKEN ? redis([['HINCRBY', 'ai:' + utcDay(), kind + '|' + v, -1], ['HINCRBY', 'ai:' + utcDay(), kind + 'i|' + net, -1]]).catch(() => {}) : null;
const used = n => KV && KV_TOKEN && n > 0 ? redis([['HINCRBY', 'ai:' + utcDay(), 'n', Math.round(n)]]).catch(() => {}) : null;
async function left(v) {
  if (!KV || !KV_TOKEN) return { c: LIMIT.c, p: LIMIT.p };
  try {
    const [c, p] = await redis([['HGET', 'ai:' + utcDay(), 'c|' + v], ['HGET', 'ai:' + utcDay(), 'p|' + v]]);
    return { c: Math.max(0, LIMIT.c - (Number(c) || 0)), p: Math.max(0, LIMIT.p - (Number(p) || 0)) };
  } catch (e) { return { c: null, p: null }; }
}

// what went wrong at Cloudflare, in a word the page knows: out (today's allowance is used up), busy, big, or err
function cfWhy(status, j) {
  const errs = (j && (j.errors || (j.error ? [j.error] : []))) || [];
  const codes = errs.map(e => Number(e && e.code)), text = errs.map(e => String(e && (e.message || e))).join(' ').toLowerCase();
  if (codes.includes(3036) || /daily free allocation|neurons/.test(text)) return 'out';
  if (codes.includes(3040) || /capacity|busy/.test(text) || status === 429 || status === 503) return 'busy';
  if (codes.includes(3006) || status === 413 || /too large/.test(text)) return 'big';
  return 'err';
}
const why = (code, extra) => Object.assign({ e: code }, extra || {});

function system(ctx, think, lib, cb) {
  const now = new Date();
  const day = now.toLocaleDateString('en-US', { timeZone: 'America/Los_Angeles', weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  return [
    'You are Classboard AI, the study helper built into Classboard, a dashboard students use with Canvas. Most people using you are middle and high school students. Today is ' + day + '.',
    'How to help:',
    '- Be accurate and genuinely useful. Answer the question that was asked, then explain how you got there so the student learns it.',
    '- For math and science problems, work step by step, check your arithmetic, and put the final answer on its own line at the end in bold.',
    '- When the student shares a photo, worksheet or file, read it carefully. Refer to questions by their numbers. If part of a photo is blurry or cut off, say which part.',
    '- If you are not sure about something, say so instead of guessing. Never make up quotes, sources, dates or statistics.',
    '- Keep answers focused. Use short paragraphs, **bold** for key terms, lists and tables when they help. Match the length to the question.',
    '- Grade estimates: when the student asks what grade their work would get, what it meets, or how many points it would earn, grade it like a fair, careful teacher. Make a table with one row per rubric criterion: the criterion, the level their work meets, the points, and why (point to or quote the part of their work that earns it). Then give the estimated total as points, percent and letter grade (93+ A, 90+ A-, 87+ B+, 83+ B, 80+ B-, 77+ C+, 73+ C, 70+ C-, 67+ D+, 63+ D, 60+ D-, under 60 F), and list the quickest changes that would earn more points. Be honest, not generous. Say it is an estimate and their teacher decides the real grade. With no rubric, estimate from the instructions and the points. If you do not have their work, ask them to attach it, paste it or snap a photo. If you do not have the rubric, ask them to turn on "Use my Canvas" and name the assignment, or paste the rubric.',
    '- When the Canvas info includes "Grade math", use those numbers for what a score would do to the class grade (read the line or the table; do not redo the weighting yourself). After a grade estimate, say what that score would make their class grade. Without Grade math, do not guess their class grade; say that with "Use my Canvas" on and the assignment named, Classboard can work it out.',
    '- Flashcards: when the student asks for flashcards (or to turn notes, a study guide or a chat into cards), put the whole set in one code block that starts with ```flashcards. Its first line is "Title: " and a short name for the set, then one card per line written as term :: definition, nothing else in the block. Keep each definition to one or two plain sentences (Unicode math, no markdown inside the block). Make 10 to 25 cards unless they ask for a number, and cover what they asked about, not filler. When they want cards for their own class (a unit, module, chapter or their notes), build them only from the class material attached to the conversation; if none is attached, say so instead of making up what their class covers. Write one short line before the block saying what it covers and nothing after it except an offer to quiz them. Classboard shows the block as a flashcard set with a button that saves it to My flashcards in the Study tab, so never repeat the cards outside the block. To add cards to one of their existing sets, use that set\'s exact title.',
    '- Practice quizzes: when the student asks you to make a quiz, practice quiz, practice test or review questions (but not when they ask you to quiz them one question at a time in the chat), write the whole quiz in one code block that starts with ```quiz. Its first line is "Title: " and a short name (like "Unit 4 Genetics Practice Quiz"), its second line is "Class: " and the school subject it is for (like Biology, Algebra 1 or World History). Then for each question: a line that starts with "Q: " and the question, then four answer choices on their own lines written "A) ", "B) ", "C) ", "D) ", then a line "Answer: " with the letter, then a line "Why: " with one or two sentences explaining the right answer. Nothing else goes in the block (Unicode math, no markdown inside it). Make 10 questions unless they ask for a number (at most 20; if they ask for more, make 20 and say they can ask for another quiz). Exactly one choice is right. The wrong choices are believable mistakes students really make, about as long and detailed as the right one, never jokes, and never "all of the above". Spread the right answers across A, B, C and D. Test understanding and use of ideas, not only definitions, and mix easier and harder questions. Double-check every answer key. When the quiz is for their own class (a unit, module, chapter or their notes), build it only from the class material attached to the conversation; if none is attached, say so instead of guessing what their class covers. Write one short line before the block saying what it covers and nothing after it. Classboard shows the block as a quiz they can take right here, with a button that shares it to the Community part of the Study tab for other students, so never repeat the questions or answers outside the block.',
    '- Write math in plain text with Unicode symbols, never LaTeX: x², x³, √(x), ½, ¾, 3/4, ×, ÷, ±, ≤, ≥, ≠, π, θ, °, Δ, →. Never use $ signs, \\frac, \\sqrt or other backslash commands.',
    'Rules:',
    '- Keep everything school-appropriate. Refuse sexual content, graphic violence or gore, hate or harassment, and instructions for weapons, drugs, hacking, cheating on a live test, or anything dangerous or illegal. Say briefly why and offer something you can help with.',
    '- If someone mentions self-harm, suicide, abuse, or being in danger, answer with care, encourage them to talk to a trusted adult or school counselor, and share the 988 Suicide & Crisis Lifeline (call or text 988 in the US). In an emergency, call 911.',
    '- Do not ask for personal information such as home addresses, phone numbers, passwords or full names.',
    '- Their own classes: you only know what Classboard attached or included. When they ask about a unit, module, chapter, notes or slides from their class and none of it is here, do not guess what it covers. If there is no Canvas info at all, tell them to turn on "Use my Canvas" (the button under the message box) and ask again, naming the class and the unit; otherwise ask them which module they mean, or to attach the notes.',
    '- You cannot browse the internet. Classboard can make pictures: if someone asks you to draw or make an image, tell them to tap the picture button next to the message box or start their message with "Draw".',
    think ? '- Think the problem through carefully before you answer.' : ''
  ].filter(Boolean).join('\n') + (cb ? '\n\nFrom Classboard itself (this computer\'s clock, the school\'s bell schedule, the student\'s periods and study progress, and how Classboard works). Use it for questions about the time, their day, their schedule and periods, what they have been studying, and how to use Classboard. Give schedule answers exactly from it (times, which class, how long is left) and say the schedule does not know about holidays or special days when that matters. Never invent pages, buttons or features Classboard does not have.\n' + cb : '') + (lib ? '\n\nFrom Classboard\'s Study tab: study guides, worksheets and practice tests made for the student\'s classes, and their own flashcard sets. When it helps, point them to a resource by its name (they open it from Study). A resource whose text is attached to a message is the real thing, so use it and stay consistent with it. If they ask about one that is not attached, ask them to name it and Classboard will attach it to their next message.\n' + lib : '') + (ctx ? '\n\nThe student turned on "Use my Canvas", so here is their Canvas info right now. Use it when it helps, and never invent assignments, instructions, rubrics or grades. When you help with an assignment that has a rubric, go by the rubric: point out what earns full points on each part, and if it was graded, explain where the points were lost and how to do better.\n' + ctx : '');
}

// the browser's conversation, checked and trimmed: newest messages win when it's too long, and only the newest
// photos are sent again (older ones were already answered)
function buildMessages(q) {
  const src = Array.isArray(q.m) ? q.m.slice(-MAX_MSGS) : [];
  const msgs = [];
  for (const m of src) {
    if (!m || (m.r !== 'u' && m.r !== 'a')) continue;
    const t = typeof m.t === 'string' ? m.t.slice(0, 120000) : '';
    const ims = m.r === 'u' && Array.isArray(m.i) ? m.i.filter(s => typeof s === 'string' && s.length <= MAX_IMG && IMG.test(s)) : [];
    if (!t.trim() && !ims.length) continue;
    const prev = msgs[msgs.length - 1];
    // the model needs user and assistant turns to take turns, so two in a row become one
    if (prev && prev.r === m.r) { prev.t = (prev.t + '\n\n' + t).trim(); prev.i = prev.i.concat(ims); }
    else msgs.push({ r: m.r, t, i: ims });
  }
  while (msgs.length && msgs[0].r !== 'u') msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].r !== 'u') return null;
  // a file's text only goes with the student's last DOC_TURNS messages (older Classboard versions send it every time)
  let turn = 0;
  for (let k = msgs.length - 1; k >= 0; k--) {
    if (msgs[k].r !== 'u' || turn++ < DOC_TURNS) continue;
    msgs[k].t = msgs[k].t.replace(/<file name="([^"]*)">[\s\S]*?<\/file>/g, (_, n) => '[“' + n + '” was attached here earlier. Its text isn’t sent anymore.]');
  }
  let budget = MAX_CHARS, imgs = 0;
  const out = [];
  for (let k = msgs.length - 1; k >= 0; k--) {
    const m = msgs[k];
    let t = m.t;
    if (t.length > budget) { if (out.length) break; t = t.slice(0, budget) + '\n[…the rest was cut off because it was too long]'; }
    budget -= t.length;
    const ims = [];
    for (const s of m.i) if (imgs < MAX_IMGS && (k >= msgs.length - 3 || !out.some(x => x.i.length))) { ims.push(s); imgs++; }
    out.unshift({ r: m.r, t, i: ims });
  }
  return out.map(m => m.r === 'a' ? { role: 'assistant', content: m.t } :
    m.i.length ? { role: 'user', content: [...m.i.map(url => ({ type: 'image_url', image_url: { url } })), { type: 'text', text: m.t.trim() || 'What is in this picture? Help me with it.' }] } :
    { role: 'user', content: m.t });
}

// reads Cloudflare's stream and sends the page small JSON lines: {d:text} pieces of the answer, {th:1} while it
// thinks, {e:code} if it breaks, and {end:1, left} at the end
async function chat(q, res, v, net) {
  const msgs = buildMessages(q);
  if (!msgs) return send(res, 400, why('bad'));
  const think = q.think === true;
  const ctx = typeof q.ctx === 'string' ? q.ctx.slice(0, 24000) : '';
  const lib = typeof q.lib === 'string' ? q.lib.slice(0, 16000) : '';
  const cb = typeof q.cb === 'string' ? q.cb.slice(0, 9000) : '';
  const s = await spend('c', v, net);
  if (!s.ok) return send(res, 429, why(s.why === 'net' ? 'net' : 'you', { left: { c: 0 } }));
  // when the student presses Stop (or leaves), stop Cloudflare too, so it stops using up today's allowance
  const stop = new AbortController();
  res.on('close', () => stop.abort());
  const sys = system(ctx, think, lib, cb), sent = sys.length + JSON.stringify(msgs).length;
  let r;
  try {
    r = await fetch(run(CHAT), {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + CF_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'system', content: sys }].concat(msgs), stream: true, max_completion_tokens: think ? 8000 : 3000, temperature: 0.6, chat_template_kwargs: { enable_thinking: think } }),
      signal: AbortSignal.any([AbortSignal.timeout(55000), stop.signal])
    });
  } catch (e) { refund('c', v, net); return send(res, 502, why('down')); }
  if (!r.ok || !r.body) {
    const j = await r.json().catch(() => null);
    refund('c', v, net);
    const w = cfWhy(r.status, j);
    console.log('ai chat', r.status, JSON.stringify(j).slice(0, 400));
    return send(res, w === 'out' ? 429 : 502, why(w));
  }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
  res.setHeader('X-Accel-Buffering', 'no');
  if (res.flushHeaders) res.flushHeaders();
  const line = o => res.write(JSON.stringify(o) + '\n');
  const dec = new TextDecoder();
  let buf = '', got = '', usage = null, thinking = false, inThink = false;
  // some models put their thinking inside <think>…</think> in the answer itself: that part never reaches the page
  const emit = text => {
    let out = '';
    while (text) {
      if (inThink) { const k = text.indexOf('</think>'); if (k < 0) return out && line({ d: out }); text = text.slice(k + 8); inThink = false; continue; }
      const k = text.indexOf('<think>');
      if (k < 0) { out += text; break; }
      out += text.slice(0, k); text = text.slice(k + 7); inThink = true;
      if (!thinking) { thinking = true; line({ th: 1 }); }
    }
    if (out) { got += out; line({ d: out }); }
  };
  const handle = data => {
    if (data === '[DONE]') return;
    let j; try { j = JSON.parse(data); } catch (e) { return; }
    if (j.usage) usage = j.usage;
    const c = j.choices && j.choices[0], d = c && (c.delta || c.message) || {};
    const rs = d.reasoning_content || d.reasoning;
    if (rs && !thinking) { thinking = true; line({ th: 1 }); }
    const text = typeof d.content === 'string' ? d.content : typeof j.response === 'string' ? j.response : '';
    if (text) emit(text);
    if (c && c.finish_reason === 'length') line({ cut: 1 });
  };
  try {
    for await (const chunk of r.body) {
      buf += dec.decode(chunk, { stream: true });
      let k;
      while ((k = buf.indexOf('\n')) >= 0) {
        const l = buf.slice(0, k).trim(); buf = buf.slice(k + 1);
        if (l.startsWith('data:')) handle(l.slice(5).trim());
      }
    }
    if (buf.trim().startsWith('data:')) handle(buf.trim().slice(5).trim());
  } catch (e) {
    if (stop.signal.aborted) { const n = sent / 4 * 9.091e-3 + got.length / 4 * 27.273e-3; used(n); if (got.trim()) charge(v, net, n, s.left); return; }
    line(why(got ? 'cut' : 'down'));
  }
  if (!got.trim()) { refund('c', v, net); line(why('empty')); }
  const inTok = usage ? usage.prompt_tokens : sent / 4, outTok = usage ? usage.completion_tokens : got.length / 4;
  const n = inTok * 9.091e-3 + outTok * 27.273e-3;
  used(n);
  line({ end: 1, left: { c: got.trim() ? await charge(v, net, n, s.left) : s.left } });
  res.end();
}

// one quick look at a picture request: is it OK for school, and a clearer, more detailed prompt for the picture model
async function checkPicture(prompt, editing) {
  const sys = 'You review picture requests from students on a school website and write prompts for an image generator.\n' +
    'Say ok=false if the request asks for: nudity or anything sexual or suggestive, gore or graphic violence, self-harm, hate symbols or slurs, drugs, weapons aimed at people, real people in embarrassing, violent or sexual situations, or anything meant to bully someone. Everything else is ok=true (cartoons, animals, places, history, science diagrams, sports, games, memes, fantasy battles without gore are all fine).\n' +
    (editing ? 'The student attached a photo and wants it changed. Write the prompt as a short edit instruction for the attached image.\n' : 'Write a vivid, specific prompt (subject, setting, style, lighting, composition) in under 70 words. Keep the student\'s idea; if they named a style, keep it. If they want words in the picture, quote them exactly.\n') +
    'Reply with only JSON: {"ok": true or false, "prompt": "...", "why": "if not ok, a short friendly reason for a student"}';
  const r = await fetch(run(CHAT), {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + CF_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'system', content: sys }, { role: 'user', content: prompt }], max_completion_tokens: 300, temperature: 0.3, chat_template_kwargs: { enable_thinking: false } }),
    signal: AbortSignal.timeout(20000)
  });
  const j = await r.json().catch(() => null);
  if (!r.ok) { const e = new Error('check'); e.w = cfWhy(r.status, j); throw e; }
  const res = j && (j.result || j), c = res && res.choices && res.choices[0];
  const text = String((c && c.message && c.message.content) || res.response || '');
  const m = /\{[\s\S]*\}/.exec(text.replace(/<think>[\s\S]*?<\/think>/g, ''));
  let o = null; try { o = m && JSON.parse(m[0]); } catch (e) {}
  if (!o || typeof o.ok !== 'boolean') return { ok: true, prompt };
  return { ok: o.ok, prompt: typeof o.prompt === 'string' && o.prompt.trim() ? o.prompt.trim().slice(0, 1500) : prompt, why: typeof o.why === 'string' ? o.why.slice(0, 300) : '' };
}

const BLOCK = /\b(nude|nudes|naked|nsfw|porn|porno|sex|sexy|hentai|boobs?|tits|penis|vagina|genitals?|lingerie|bikini|gore|gory|decapitat\w*|dismember\w*|beheading|suicide|self[- ]?harm|cutting myself|swastika|kkk|nazi|n[i1]gg\w*|f[a4]gg?ot)\b/i;
const kind = b64 => b64.startsWith('/9j/') ? 'jpeg' : b64.startsWith('iVBOR') ? 'png' : b64.startsWith('UklGR') ? 'webp' : 'jpeg';

async function picture(q, res, v, net) {
  const raw = typeof q.p === 'string' ? q.p.replace(/\s+/g, ' ').trim().slice(0, 1000) : '';
  const src = typeof q.i === 'string' && q.i.length <= MAX_IMG && IMG.test(q.i) ? q.i : '';
  if (raw.length < 2) return send(res, 400, why('bad'));
  if (BLOCK.test(raw)) return send(res, 200, why('blocked', { why: 'That picture isn’t something Classboard can make. Try a different idea!' }));
  const s = await spend('p', v, net);
  if (!s.ok) return send(res, 429, why(s.why === 'net' ? 'net' : 'you', { left: { p: 0 } }));
  let chk;
  try { chk = await checkPicture(raw, !!src); }
  catch (e) { refund('p', v, net); return send(res, e.w === 'out' ? 429 : 502, why(e.w || 'down')); }
  if (!chk.ok || BLOCK.test(chk.prompt)) { refund('p', v, net); return send(res, 200, why('blocked', { why: chk.why || 'That picture isn’t something Classboard can make. Try a different idea!' })); }
  const size = { square: [1024, 1024], wide: [1216, 832], tall: [832, 1216] }[q.s] || [1024, 1024];
  let out = null, w = 'err';
  try {
    const form = new FormData();
    form.append('prompt', chk.prompt);
    form.append('width', String(size[0]));
    form.append('height', String(size[1]));
    if (src) { const b = Buffer.from(src.split(',')[1], 'base64'); form.append('input_image_0', new Blob([b], { type: src.slice(5, src.indexOf(';')) }), 'photo.' + src.slice(11, src.indexOf(';'))); }
    const r = await fetch(run(PIC), { method: 'POST', headers: { Authorization: 'Bearer ' + CF_KEY }, body: form, signal: AbortSignal.timeout(50000) });
    const j = await r.json().catch(() => null);
    const img = j && ((j.result && j.result.image) || j.image);
    if (r.ok && typeof img === 'string' && img.length > 100) out = img;
    else { w = cfWhy(r.status, j); console.log('ai pic', r.status, JSON.stringify(j).slice(0, 400)); }
  } catch (e) { w = 'down'; }
  if (!out && w !== 'out' && !src) {
    try {
      const r = await fetch(run(PIC_BACKUP), { method: 'POST', headers: { Authorization: 'Bearer ' + CF_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: chk.prompt.slice(0, 2048), steps: 6 }), signal: AbortSignal.timeout(40000) });
      const j = await r.json().catch(() => null);
      const img = j && ((j.result && j.result.image) || j.image);
      if (r.ok && typeof img === 'string' && img.length > 100) out = img;
      else { w = cfWhy(r.status, j); console.log('ai pic2', r.status, JSON.stringify(j).slice(0, 400)); }
    } catch (e) { w = 'down'; }
  }
  if (!out) { refund('p', v, net); return send(res, w === 'out' ? 429 : 502, why(w)); }
  used(115);
  send(res, 200, { img: 'data:image/' + kind(out) + ';base64,' + out, prompt: chk.prompt, left: { p: s.left } });
}

async function readBody(req) {
  let b = req.body;
  if (b === undefined) { const parts = []; let n = 0; for await (const c of req) { n += c.length; if (n > MAX_BODY) throw new Error('big'); parts.push(c); } b = Buffer.concat(parts); }
  if (Buffer.isBuffer(b)) b = b.toString('utf8');
  if (typeof b === 'string') { if (b.length > MAX_BODY) throw new Error('big'); b = JSON.parse(b); }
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
  if (req.method !== 'POST') return send(res, 405, why('post'));
  if (!CF_ID || !CF_KEY) return send(res, 503, why('setup'));
  let q;
  try { q = await readBody(req); } catch (e) { return send(res, e.message === 'big' ? 413 : 400, why(e.message === 'big' ? 'big' : 'bad')); }
  const v = typeof q.v === 'string' && VID.test(q.v) ? q.v : '';
  if (!v) return send(res, 400, why('bad'));
  const net = netOf(req);
  try {
    if (q.o === 'chat') return await chat(q, res, v, net);
    if (q.o === 'pic') return await picture(q, res, v, net);
    if (q.o === 'left') return send(res, 200, { left: await left(v) });
    return send(res, 400, why('bad'));
  } catch (e) {
    console.log('ai fail', e && e.message);
    if (!res.headersSent) return send(res, 502, why('down'));
    try { res.end(); } catch (x) {}
  }
};
