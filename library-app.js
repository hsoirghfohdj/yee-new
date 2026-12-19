(() => {
// The full app is only started by the Classboard library page.
if (window.__classDashMode !== 'library') return;
const ID = 'class-dash-root';
const prev = document.getElementById(ID);
if (prev) { if (prev.__close) prev.__close(); else prev.remove(); return; }
const ENV = {};
const isCanvas = false;
const LIB = true;
const DAY = 864e5;
const REPO = 'hsoirghfohdj/yee-new', BRANCH = 'main', DIR = 'offline/', STUDY = 'study/';
const PAGES = 'https://hsoirghfohdj.github.io/yee-new/';
const WEB_DASHERS_GAME = 'offline/web-dashers/index.html';
const INTERSTELLAR_GAME = 'offline/interstellar/index.html';
const GEO_DASH_GAME = 'offline/geometry-dash-webport/index.html';
// Geometry Dash Webport tries the HTML directly from the repository first;
// GitHub Pages is available as its fallback if that cannot run in the Classboard frame.
const PINNED_GAMES = {};
const pinnedUrl = id => PINNED_GAMES[id] || null;
const rawOf = p => 'https://raw.githubusercontent.com/' + REPO + '/' + BRANCH + '/' + p.split('/').map(encodeURIComponent).join('/');
const store = {
get(k, d) { try { const v = localStorage.getItem('classdash_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
set(k, v) { try { localStorage.setItem('classdash_' + k, JSON.stringify(v)); } catch (e) {} }
};
// Personal settings (the Settings page). Saved in this browser as classdash_prefs, so updates never reset them.
const PREF_DEFAULT = { theme: 'dark', accent: '', size: 'normal', full: false, motion: true, start: 'home', clock24: false, seconds: false, outside: true, blurGrades: false, gameOpen: 'here', recent: true, tiles: 'medium', gameMute: true, gpaW: false, glass: true, snow: true, qsKey: { code: 'KeyQ', alt: true, ctrl: false, shift: false, meta: false } };
let P = Object.assign({}, PREF_DEFAULT, store.get('prefs', {}));
const VIEWS = ['home', 'todo', 'grades', 'classes', 'calendar', 'schedule', 'hallpass', 'study', 'ai', 'games', 'links', 'browser'];
// every address the Classboard website is on (the first is the main one); Admin > Links adds more (site.json "links")
const LINKS_DEFAULT = ['https://educationalcanvas.vercel.app', 'https://clsbrdlibrary.vercel.app', 'https://clssbrdlbry.vercel.app', 'https://ap-nap-time.vercel.app', 'https://ap-lunch-studying.vercel.app'];
const STUDY_VIEWS = new Set(['study', 'ai', 'games', 'play', 'links', 'read', 'cards', 'quiz', 'settings', 'changelog', 'admin', 'teachers']);
const CANVAS_VIEWS = ['home', 'todo', 'grades', 'classes', 'calendar'];
// ---- Teacher and district blocks ----
// Every time Classboard opens, on any page, it checks in with each of its web addresses: the address has to load
// cbc.html in a hidden frame and answer back, and answer a normal request too. When a school filter like Securly blocks
// one of them (a teacher's blocking plan or Site Lock during class, or the district's filter), the answer never comes,
// so Classboard stays closed on every tab until a check gets through. /api/gt on the main address lists the addresses
// that are up right now (it checks them from Vercel, not from the school), so an address that was taken off Vercel never
// looks like a block. teachers.html on the website tells teachers what to block. When site.json on GitHub has
// "gate": {"on": false} (Admin > Maintenance), a check that fails lets Classboard open anyway.
const GATE_HOME = LINKS_DEFAULT[0], GATE_CHECK = 'https://classboard-check.vercel.app', GATE_MS = 8000;
// blocking only this one turns off the games and leaves the rest of Classboard on
const GATE_GAMES = 'https://classboard-games-check.vercel.app';
const gateOrigin = u => { try { const x = new URL(String(u)); return x.protocol === 'https:' && /^[a-z0-9-]+\.vercel\.app$/.test(x.hostname) ? x.origin : ''; } catch (e) { return ''; } };
const gateNonce = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const gateGet = (url, need) => fetch(url, { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout ? AbortSignal.timeout(GATE_MS) : undefined })
.then(r => r.ok ? r.text() : null).then(t => t != null && (!need || t.includes(need)) ? t : null).catch(() => null);
function gateFrame(origin) {
return new Promise(done => {
const n = gateNonce(), f = document.createElement('iframe');
let t = 0, over = false;
const end = ok => { if (over) return; over = true; clearTimeout(t); window.removeEventListener('message', on); f.remove(); done(ok); };
const on = e => { if (e.origin === origin && e.data && e.data.cbc === n) end(true); };
window.addEventListener('message', on);
f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; f.title = 'Classboard check-in';
f.style.cssText = 'position:fixed;left:-200px;top:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none';
// the page answers while it loads; a block page (or an error page) loads without answering
f.onload = () => { clearTimeout(t); t = setTimeout(() => end(false), 1500); };
t = setTimeout(() => end(false), GATE_MS);
f.src = origin + '/cbc.html#' + n;
(document.body || document.documentElement).appendChild(f);
});
}
let gateTurn = 0;
// light = the quick check while Classboard is open: the main address, the check address and one more each time
async function gateCheck(light) {
if (navigator.onLine === false) return { ok: false, why: 'offline' };
let csp = false;
const seen = [GATE_HOME];
const onCsp = e => { const u = String(e.blockedURI || ''); if (seen.some(o => u.startsWith(o))) csp = true; };
document.addEventListener('securitypolicyviolation', onCsp);
const list = await gateGet(GATE_HOME + '/api/gt').then(t => { try { const j = JSON.parse(t); return j && Array.isArray(j.live) ? j.live : null; } catch (e) { return null; } });
let hosts = [...new Set([GATE_HOME].concat((list || []).map(gateOrigin).filter(Boolean)))].slice(0, 12);
const gamesLive = hosts.includes(GATE_GAMES);
hosts = hosts.filter(o => o !== GATE_GAMES);
if (light && hosts.length > 3) { const rest = hosts.filter(o => o !== GATE_HOME && o !== GATE_CHECK); hosts = hosts.filter(o => o === GATE_HOME || o === GATE_CHECK).concat(rest[gateTurn++ % rest.length]); }
seen.push(...hosts, GATE_GAMES);
const probe = o => Promise.all([gateFrame(o), o === GATE_HOME ? !!list : gateGet(o + '/cbc.html?n=' + gateNonce(), 'cbc-ok').then(Boolean)]).then(a => a[0] && a[1]);
const [res, games] = await Promise.all([Promise.all(hosts.map(probe)), gamesLive ? probe(GATE_GAMES) : true]);
document.removeEventListener('securitypolicyviolation', onCsp);
const all = res.every(Boolean);
if (all && games) return { ok: true, games: true };
const off = await gateGet(rawOf('site.json') + '?t=' + Date.now()).then(t => { try { const g = JSON.parse(t).gate; return !!g && g.on === false; } catch (e) { return false; } });
if (off) return { ok: true, games: true, off: true };
if (all) return { ok: true, games: false };
return { ok: false, why: csp ? 'page' : navigator.onLine === false ? 'offline' : 'blocked', bad: hosts.filter((o, i) => !res[i]) };
}
const gateFirst = gateCheck(false);
// ---- Tamper lock ----
// When someone tries to change how Classboard works on a computer (hides or removes the turned-off or locked screen,
// keeps guessing Admin keys, tries to put code into Community, or a changed copy sends Classboard's own code or Admin
// key to the sync store), Classboard locks itself there: every time it opens, on any tab, it only shows "Classboard is
// locked on this computer". The lock is kept in three places so clearing one doesn't undo it: this browser
// (classdash_lk, never synced), the lock list on the server (api/gt, by this browser's sync id and visitor id, so every
// Classboard page this browser syncs with is locked too) and, on Canvas, the student's own Canvas account (custom_data,
// so it follows them to other computers). Only Admin > Locks unlocks it. A browser with a working Admin key is never locked.
const LK_NS = 'com.classboard.cb', LK_API = GATE_HOME + '/api/gt', LK_CODE = /^[A-Z0-9]{4}-[A-Z0-9]{4}$/;
const lkMode = () => LIB ? 'l' : isCanvas ? 'c' : 'p';
const lkOnCanvas = () => isCanvas && !LIB && !!(ENV.current_user_id || ENV.current_user);
function lkIds() {
let i = '', v = '';
try { i = (JSON.parse(localStorage.getItem('zq.s') || '{}') || {}).i || ''; } catch (e) {}
const x = store.get('vid', null);
if (x && typeof x.id === 'string') v = x.id;
return { i: /^[A-Za-z0-9]{24}$/.test(i) ? i : '', v: /^[A-Za-z0-9]{16,24}$/.test(v) ? v : '' };
}
const lkPost = body => fetch(LK_API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body), credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout ? AbortSignal.timeout(GATE_MS) : undefined })
.then(r => r.json().catch(() => null)).catch(() => null);
// the lock on the student's Canvas account (only Classboard on Canvas can read or change it)
const lkCanvas = (method, data) => fetch('/api/v1/users/self/custom_data/lk?ns=' + LK_NS, {
method, credentials: 'same-origin',
headers: method === 'GET' ? { Accept: 'application/json' } : { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-Token': csrfTok() },
body: data === undefined ? undefined : JSON.stringify({ ns: LK_NS, data })
}).then(async r => { if (!r.ok) return null; try { return JSON.parse((await r.text()).replace(/^while\(1\);/, '')); } catch (e) { return null; } }).catch(() => null);
// true = the key can change the repo, false = GitHub turned it down, null = couldn't ask
const ghKeyOk = key => fetch('https://api.github.com/repos/' + REPO, { cache: 'no-store', headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + key } })
.then(async r => r.status === 401 || r.status === 403 || r.status === 404 ? false : r.ok ? !!((await r.json().catch(() => ({}))).permissions || {}).push : null).catch(() => null);
// opening: is this browser (or this Canvas account) locked? Admin unlocking it clears all three places.
async function lockCheck() {
const mine = store.get('lk', null), ids = lkIds(), onCanvas = lkOnCanvas();
const acct = onCanvas ? await lkCanvas('GET') : null;
const ac = acct && acct.data && LK_CODE.test(acct.data.c) ? acct.data : null;
const own = mine && LK_CODE.test(mine.c) ? mine : null;
const c = (own && own.c) || (ac && ac.c) || '';
const r = await lkPost({ o: 'lk', i: ids.i, v: ids.v, c, why: (own && own.why) || (ac && ac.why) || '', m: lkMode() });
if (r && r.clear && !(r.lk && LK_CODE.test(r.lk))) { if (own) store.set('lk', null); if (ac) lkCanvas('DELETE'); return null; }
const code = (r && LK_CODE.test(r.lk || '') && r.lk) || c;
if (!code) return null;
const why = (r && r.why) || (own && own.why) || (ac && ac.why) || '';
if (!own || own.c !== code) store.set('lk', { c: code, at: Date.now(), why });
if (onCanvas && (!ac || ac.c !== code)) lkCanvas('PUT', { c: code, at: Date.now(), why });
return { c: code, why };
}
const lockFirst = lockCheck();
// Anything that might be a real attack is checked here before it's sent or shown: a tag with an event handler
// (<img onerror=…>) or a javascript:/data: page link in an attribute. Ordinary study text never looks like that.
const INJECT = /<[a-z][^>]*[\s/]on[a-z]+\s*=|\b(?:href|src|action|formaction|xlink:href|srcdoc)\s*=\s*["'`]?\s*(?:javascript:|vbscript:|data:text\/html)/i;

function startView() {
if (LIB) return window.__classDashStart === 'games' ? 'games' : 'study';
let v = P.start === 'last' ? store.get('lastView', 'home') : P.start;
if (!VIEWS.includes(v)) v = 'home';
return !isCanvas && CANVAS_VIEWS.includes(v) ? 'games' : v;
}
// What's new in this version (shown in the update prompt). Change it when you publish an update.
const WHATSNEW = 'Classboard checks in when it opens now. If your class or the district turns it off, or just its games, with the school’s web filter, it stays off until it’s allowed again.';
// A release whose WHATSNEW matches this installs itself the next time Classboard opens, with no Update bar.
// The next release with a new WHATSNEW asks again as usual.
const QUIET_UPDATE = 'Classboard now keeps simple anonymous counts, like which games and study guides get used the most, so the popular stuff gets more love. No names and nothing about you.';
// Every published version gets the next number: add 1 to RELEASE (and add a line at the top of CHANGELOG) every time you publish.
// RELEASE is only the update counter (copies compare it to update). People see VERSION, worked out from CHANGELOG below.
const RELEASE = 95;
// How many versions older a copy of bookmarklet.js is than this one (copies from before version numbers count as very old)
const behind = code => { const m = /^const RELEASE = (\d+);$/m.exec(code); return m ? RELEASE - Number(m[1]) : Infinity; };
// Every update, newest first: [RELEASE number, date, what changed, size]. Add a line at the top when you publish (same number as RELEASE).
// Size sets the version people see. Since v75 (v4.41) versions go up slowly: 0 = big update (tenths, v4.4 → v4.5), 1 = medium (hundredths,
// v4.41 → v4.42), 2 = small (thousandths), 3 = fix (ten-thousandths), 4 = tiny (hundred-thousandths). Before v75 every size was one place
// bigger (a big update was a whole number). Smaller digits reset when a bigger one goes up; a digit past 9 carries over.
const SLOW_FROM = 75;
const CHANGELOG = [
[95, '2026-12-18', 'For teachers is now next to Settings and Changelog, and its Copy buttons copy the address again.', 4],
[94, '2026-12-18', 'Classboard checks in every time it opens. If your class or the district turns off Classboard, or just its games, with the school’s web filter (like Securly), it stays off on every tab until it’s allowed again; refresh to check again. A For teachers button next to Settings shows teachers how. Classboard also locks itself on a computer where someone tries to get around this.', 3],
[93, '2026-12-18', 'Published alerts now appear on already-open Classboard instances when the announcement settings refresh.', 4],
[92, '2026-12-18', 'Admin banner messages can now be up to 400 characters.', 4],
[91, '2026-12-18', 'Admin banners now show character counts and enforce the title, message and button text limits before publishing.', 4],
[90, '2026-12-17', 'Separated the retired bookmarklet from the website app so the final notice is smaller and more reliable.', 2],
[89, '2026-12-17', 'The final retirement notice is shown one more time to every bookmarklet user, including those who saw an earlier version.', 3],
[88, '2026-12-17', 'The website Games library is back. The retired bookmarklet keeps its final data download on the same screen as its notice.', 1],
[87, '2026-12-17', 'The final retirement notice now appears for fifteen seconds before the one-time four-second data download.', 3],
[86, '2026-12-17', 'Fixed the website-only notice for users whose bookmarklet was already retired.', 3],
[85, '2026-12-17', 'After the final backup download, the retired bookmarklet shows a ten-second notice linking to the study website.', 3],
[84, '2026-12-17', 'The retired bookmarklet now attempts one final data download and closes after four seconds. The study website remains available.', 2],
[83, '2026-12-17', 'Classboard is now study-only: the Games library is retired. Study resources, flashcards, practice quizzes and AI study help remain available.', 1],
[82, '2026-12-17', 'The Classboard bookmarklet is deprecated: download your data and import it on the website. The website library remains available.', 1],
[81, '2026-12-16', 'It’s snowing on Classboard this winter: light snow falls, snow sits on top of the sidebar and the big cards, a little drift lines the bottom and ice sparkles on the page you’re on. It stays off games, study guides and the AI chat, and Settings > Snow turns it off.', 4],
[80, '2026-12-16', 'Requesting study help on the Study page now asks for the unit or topic too, so what gets added is what you need.', 3],
[79, '2026-12-15', 'Classboard AI uses much less of the free daily AI, so it runs out less often: it only sends your schedule when you ask about your day, and a file or study guide only with the message it came with and the next one (ask about that topic again and the guide comes back). Long messages now count as more than one of your 60 a day. When the AI is used up for everyone, it now says it comes back a little at a time instead of giving a wrong time.', 3],
[78, '2026-12-15', 'Sharing to Study: instead of typing a name, pick Yes or No to show your first name from Canvas with it.', 3],
[77, '2026-12-15', 'Sharing a practice quiz or flashcards to Study now has an optional Your name box, so your first name or nickname can show with it in Community. Classboard AI checks the name too, so nothing inappropriate goes up.', 3],
[76, '2026-12-15', 'Classboard AI has usage limits like a meter now: the ring next to the send button fills up as you use today’s messages. Tap it to see how many messages and pictures you have left today, what percent you’ve used and when they reset (every day).', 1],
[75, '2026-12-15', 'Classboard AI knows your Classboard now: your bell schedule, which class is which period (from My periods), what time it is, what you’ve been studying and how every part of Classboard works, so you can ask what class is next, when lunch starts or how to change a setting. With Use my Canvas on it also sees your teachers, GPA, announcements and the next six weeks of your calendar. Also fixed Canvas quizzes opened inside Classboard showing the wrong page.', 1],
[74, '2026-12-15', 'Classboard AI makes practice quizzes you can take right in the chat (ask for a practice quiz on any unit). Press Share + add to Study and it goes into the new Community part of Study, where everyone can take the quizzes and flashcards other students made. Quizzes show your best score, and you can report anything that’s wrong.', 1],
[73, '2026-12-14', 'Classboard AI can open a unit from your Canvas class: ask about unit 4 in bio (with Use my Canvas on) and it reads that module’s pages, files and assignments, so its flashcards and quizzes match your class. Asking for unit 4 no longer pulls in unit 3 or another class’s topic 4, and if two classes both have a unit 4 it asks which one.', 1],
[72, '2026-12-14', 'Classboard AI grades your work: press Grade my work on an assignment (or ask what your work would get) for a rubric-by-rubric estimate, and with Use my Canvas on it shows what each score would make your class grade. It also makes flashcards you save to My flashcards in one tap, reads the study guides in Study when you name one, and quizzes you on your own sets.', 1],
[71, '2026-12-14', 'Classboard AI can read every assignment in your classes now, with the instructions and rubric. Ask about one by name, even a short one like "my dbq", and with Use my Canvas on it sees what the rubric wants for full points, how you scored on each part and what your teacher said. Ask AI on an assignment brings its rubric too.', 1],
[70, '2026-12-14', 'Classboard AI, a free AI helper on the new AI page. Ask anything, attach photos of your homework or PDF, Word, PowerPoint and Excel files, let it see your Canvas to-dos and grades, make pictures from a description or change a photo, and pick up old chats (they stay in your browser). Ask it right from the top of the Overview, or with Ask AI on any assignment. Search is smarter too: capitals, apostrophes, word order, missing spaces and small typos don’t matter anymore. Plus all 5 Classboard links are back on the Links page.', 0],
[69, '2026-12-14', 'The file viewer opens way more kinds of files right in Classboard: Word, Excel and PowerPoint, Google Docs and LibreOffice files, Photoshop (.psd), TIFF, RTF, old .doc files, ePub books, Pages, Keynote and Numbers previews, zips, fonts, CSV, Markdown and any code or text file.', 1],
[68, '2026-12-14', 'A graded discussion’s page now has a Go to the discussion button after you’ve posted too, and shows it turned in as soon as you post from Classboard.', 3],
[67, '2026-12-14', 'Discussions do what Canvas does: reply to anyone (even replies to replies), edit or delete your own, likes, New marks, search, sort, collapse threads, subscribe, attach a file, and group discussions. Search is now a glass bar in the middle of Classboard that finds anything: every assignment (even old ones), quiz, discussion, announcement, page, file, module, to-do, flashcard set and setting. Click Search or press Ctrl K (⌘K on a Mac).', 1],
[66, '2026-12-13', 'When Classboard is down, status updates show under the message, so you know what’s going on and when it’ll be fixed.', 2],
[65, '2026-12-13', 'If Classboard ever has to go down for a bit, every page says so, with a Try again button that lets you back in as soon as it’s fixed.', 2],
[64, '2026-12-13', 'Updates install by themselves: Classboard shows a quick updating screen when you open it, with no Update button to click.', 2],
[63, '2026-12-13', 'Add to my calendar on the Calendar page puts your Canvas due dates in Google or Apple Calendar. Plus this changelog, version numbers, and updates that install by themselves when you’re 3 or more versions behind.', 1],
[62, '2026-12-12', 'A new sync window, and educationalcanvas.vercel.app is now the one Classboard link.', 2],
[61, '2026-12-11', 'The Liquid Glass look. Announcements, discussions, pages, quizzes, files and modules open inside Classboard, every class gets its own tabs, and you can turn in work and reply to discussions.', 0],
[60, '2026-12-10', 'Assignments open right in Classboard: the instructions, your work, your score, the rubric and teacher comments on one page.', 1],
[59, '2026-12-10', 'Add your own to-dos, New dots on fresh grades, and a Weighted GPA switch (+1 for AP and Honors).', 1],
[58, '2026-12-10', 'The usage counts update installed by itself, with no Update bar.', 4],
[57, '2026-12-10', 'Simple anonymous usage counts, so the most-used games and study guides get more love. No names and nothing about you.', 2],
[56, '2026-12-09', 'A Links tab with every Classboard link, and Classboard connects by itself the first time.', 2],
[55, '2026-12-09', 'Daily streaks are gone, and the Classboard website shows on the home page.', 2],
[54, '2026-12-09', 'Classboard is back! Click Connect once and your game saves, study progress and settings match the Classboard website. Search moves to the top of the sidebar.', 1],
[53, '2026-12-09', 'Library: search in the sidebar, numbered about:blank tabs, and the same progress on every link.', 2],
[52, '2026-12-08', 'A Notice tab, and opening Classboard again skips the loading screen.', 2],
[51, '2026-12-08', 'Classboard on Canvas took a break: you could export your data, and the study and game library became the home page.', 1],
[50, '2026-11-20', 'Game pages say “from --” instead of naming where a game loads from.', 3],
[49, '2026-11-20', 'Geometry Dash Webport tries GitHub first, then GitHub Pages.', 3],
[48, '2026-11-20', 'Geometry Dash Webport loads from GitHub Pages.', 3],
[47, '2026-11-20', 'Game pages show where each game loads from again.', 3],
[46, '2026-11-20', 'Games load from Classboard’s new game server.', 2],
[45, '2026-11-20', 'Important news pops up in a box the next time you open Classboard, so you won’t miss it.', 2],
[44, '2026-11-18', 'A calmer daily streak, and updates show a simple progress bar.', 2],
[43, '2026-11-18', 'Game pages stop showing where each game loads from.', 3],
[42, '2026-11-18', 'A Browser tab in the sidebar.', 2],
[41, '2026-11-18', 'Move your study progress to another device with a save code.', 2],
[40, '2026-11-17', 'Interstellar joins Games.', 2],
[39, '2026-11-17', 'Admin stays locked until a GitHub key is entered.', 3],
[38, '2026-11-17', 'The update screen says “Updating version”.', 4],
[37, '2026-11-17', 'New this week moves to the top of Games.', 3],
[36, '2026-11-17', 'Study classes slide together when you fold them, with no empty gaps.', 3],
[35, '2026-11-17', 'Web Dashers loads more reliably.', 3],
[34, '2026-11-17', 'Study classes fold up (yours stay open), plus the new study and game library website.', 1],
[33, '2026-11-17', 'Web Dashers is featured in Games, with an Open in new tab button.', 3],
[32, '2026-11-17', 'New game: Web Dashers.', 2],
[31, '2026-11-17', 'Daily streaks, a warp-speed update screen, study requests that ask for your teacher, and more Biology and Algebra 2 study material.', 1],
[30, '2026-11-16', 'A Biology Unit 3 practice test, and practice tests remember your scores and where you left off.', 2],
[29, '2026-11-15', 'New study resources show up as soon as you open Classboard.', 2],
[28, '2026-11-15', 'Algebra 1 Topic 4 guide, quiz and worksheet, and classes match their study folders better.', 2],
[27, '2026-11-10', 'Games load much more reliably (Flash games work again), and you can rate study resources out of 5.', 1],
[26, '2026-11-10', 'Worksheets can come with their answer key, one click away.', 2],
[25, '2026-11-07', 'Class Dash is now Classboard: a new name, a new look and a new website.', 0],
[24, '2026-11-06', 'Make your own flashcards, report broken games, see your play time, and games that won’t load try another copy.', 1],
[23, '2026-11-06', 'Games start muted (with a Sound button), and the briefcase button or Alt+Q jumps to a Canvas assignment.', 2],
[22, '2026-11-06', 'Game cards show a coloured tile when their picture can’t load.', 3],
[21, '2026-11-06', 'Games get a loading screen and a New this week row, plus Sketchbook.', 2],
[20, '2026-11-06', 'A full Admin panel for study categories, games and tabs.', 1],
[19, '2026-11-06', 'A more compact Study page with class panels side by side.', 2],
[18, '2026-11-06', 'A redesigned Study page: classes on the side, filters, Continue studying and one-tap requests.', 1],
[17, '2026-11-06', 'A Settings page: themes, text size, 24-hour clock, start page, hide grades and more.', 1],
[16, '2026-11-05', 'Study resources can be PDFs, pictures, links or any file.', 2],
[15, '2026-11-05', 'A Check for updates button at the bottom of the sidebar.', 3],
[14, '2026-11-06', 'The Grades page fits the window again, and announcement banners.', 2],
[13, '2026-11-06', 'A test update with no changes.', 4],
[12, '2026-11-05', 'A Hall Pass button, requests for games and study help, and new tabs numbered by day.', 1],
[11, '2026-11-05', 'The sidebar shows when your version was installed.', 3],
[10, '2026-11-05', 'A test update to check the update popup works.', 4],
[9, '2026-11-05', 'Pick which class each period is on the Schedule page, and updates ask before installing.', 2],
[8, '2026-11-05', 'The search bar at the top: search everything, or type an address like study.ecology-study.', 1],
[7, '2026-11-05', 'Study pages load straight from GitHub, so new ones show up right away.', 2],
[6, '2026-11-04', 'A Study page with study resources you can search.', 1],
[5, '2026-11-04', 'Back up and running, with a Schedule page for the bell schedule.', 1],
[4, '2026-10-31', 'A broken upload (the bell schedule replaced the code by mistake).', 3],
[3, '2026-10-31', 'Bigger game titles and pictures, a light theme, and Open in new tab for games.', 2],
[2, '2026-10-31', 'Game search, and every game gets its own tile.', 2],
[1, '2026-10-30', 'Class Dash begins: Overview, To-Do, Grades with an estimated GPA, Classes, Calendar and Games, right on top of Canvas.', 0]
];
const VERS = (() => {
const out = {}, rows = CHANGELOG.slice().reverse();
if (!rows.length || rows[rows.length - 1][0] !== RELEASE) rows.push([RELEASE, '', '', 2]);
let d = null;
rows.forEach(([n, , , lv]) => {
if (!d) d = [1];
else {
lv = Math.max(0, Math.min(4, lv == null ? 2 : lv)) + (n >= SLOW_FROM ? 1 : 0);
d = d.slice(0, lv + 1);
while (d.length <= lv) d.push(0);
d[lv]++;
for (let i = lv; i > 0 && d[i] > 9; i--) { d[i] = 0; d[i - 1]++; }
while (d.length > 1 && !d[d.length - 1]) d.pop();
}
out[n] = d[0] + '.' + (d.slice(1).join('') || '0');
});
return out;
})();
const verOf = n => VERS[n] || String(n), VERSION = verOf(RELEASE);
// Updates: the bookmark always downloads the newest bookmarklet.js. When it differs from the installed copy, this new
// version opens with the "Updating Classboard" screen and installs itself (no Update button to click).
let autoUpdate = null;
if (!LIB) {
const pinned = window.__classDashPinned;
window.__classDashPinned = false;
if (!pinned) {
let fresh = null;
try { fresh = localStorage.getItem('classdash_code'); } catch (e) {}
const inst = store.get('installed', null);
if (fresh && (!inst || !inst.code)) store.set('installed', { code: fresh, at: Date.now() });
else if (fresh && inst.code !== fresh) {
if (WHATSNEW === QUIET_UPDATE) store.set('installed', { code: fresh, at: Date.now() });
else autoUpdate = fresh;
}
}
}
// ---- Usage counts for Admin > Stats (api/hx.js on the website). A random id for this browser, where Classboard was
// opened, the kind of device, and how often things get used. No names, Canvas details or anything typed, except
// short searches. Browsers with Admin unlocked aren't counted. Batches go out a few seconds after opening, every
// 10 minutes while open, and when the page is hidden or Classboard closes.
const ST_API = ['https://educationalcanvas.vercel.app/api/hx'];
const ST_MODE = LIB ? 'l' : isCanvas ? 'c' : 'p';
const ST_ACTS = { newtab: 'newtab', besttab: 'newtab', libtab: 'libtab', altsrc: 'game.altsrc', full: 'game.full', sound: 'game.sound', random: 'game.random', license: 'game.license', report: 'report.open', zconnect: 'sync.click', zlater: 'sync.later', alrgo: 'alert.click', hallpass: 'hallpass', checkupd: 'checkupd', update: 'update', refresh: 'refresh', fcnew: 'cards.new', fcshare: 'cards.share', fcimport: 'cards.import', fcstudy: 'cards.study', xferout: 'save.get', xferload: 'save.load', ratehide: 'rate.hide', tdadd: 'todo.add', preset: 'settings.reset', aiqznew: 'ai.qznew', cmshowall: 'cm.all' };
const ST = { id: '', on: false, open: null, c: {}, t: 0, p: {}, s: {}, q: [], last: 0, timer: 0 };
const pacDay = (t = new Date()) => { try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit' }).format(t); } catch (e) { return t.toISOString().slice(0, 10); } };
const stat = (name, n) => { if (ST.on) ST.c[name] = (ST.c[name] || 0) + (n || 1); };
const statGame = (id, plays, secs) => { if (!ST.on || !id) return; const g = ST.p[id] || (ST.p[id] = [0, 0]); g[0] += plays; g[1] += secs; };
const statDoc = id => { if (ST.on && id) ST.s[id] = (ST.s[id] || 0) + 1; };
const searchT = {};
function statSearch(kind, raw, hits) {
clearTimeout(searchT[kind]);
const q = String(raw || '').trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 40);
if (!ST.on || q.length < 2) return;
searchT[kind] = setTimeout(async () => {
if (kind === 'o' && ((await sealed(String(raw))) || (await sealed(String(raw).trim())))) return;
ST.q.push([kind, q, hits ? 1 : 0]); if (ST.q.length > 20) ST.q.shift();
}, 2500);
}
function uaInfo() {
const u = navigator.userAgent || '', touchMac = /Macintosh/.test(u) && navigator.maxTouchPoints > 1;
const os = /CrOS/.test(u) ? 'chromeos' : /iPhone|iPad|iPod/.test(u) || touchMac ? 'ios' : /Android/.test(u) ? 'android' : /Windows/.test(u) ? 'windows' : /Mac OS X/.test(u) ? 'mac' : /Linux/.test(u) ? 'linux' : 'other';
const br = /Edg\//.test(u) ? 'edge' : /OPR\/|Opera/.test(u) ? 'opera' : /Firefox\/|FxiOS/.test(u) ? 'firefox' : /SamsungBrowser/.test(u) ? 'samsung' : /Chrome\/|CriOS/.test(u) ? 'chrome' : /Safari\//.test(u) ? 'safari' : 'other';
const dev = /iPad/.test(u) || touchMac || (os === 'android' && !/Mobile/.test(u)) ? 'tablet' : /Mobi|iPhone|iPod/.test(u) ? 'phone' : 'desktop';
return dev + '|' + os + '|' + br;
}
const dayGap = (a, b) => Math.max(0, Math.round((Date.parse(b) - Date.parse(a)) / DAY)) || 0;
function statOpen(view) {
if (store.get('admin', false)) return;
const day = pacDay(), info = {};
let v = store.get('vid', null);
if (!v || typeof v.id !== 'string' || !/^[A-Za-z0-9]{16,24}$/.test(v.id)) {
const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', r = crypto.getRandomValues(new Uint8Array(20));
v = { id: [...r].map(x => abc[x % 62]).join(''), f: day, l: '' }; info.w = 1;
}
if (v.l !== day) { info.d = 1; if (v.l) info.g = dayGap(v.l, day); info.a = dayGap(v.f || day, day); v.l = day; store.set('vid', v); }
Object.assign(ST, { id: v.id, on: true, open: Object.assign({ h: (location.hostname || '').toLowerCase().slice(0, 80), u: uaInfo() }, info) });
stat('v.' + view);
setTimeout(statFlush, 3000);
ST.timer = setInterval(() => { if (Date.now() - ST.last >= 10 * 6e4) statFlush(); }, 6e4);
document.addEventListener('visibilitychange', statHidden);
window.addEventListener('pagehide', statBye);
}
const statHidden = () => { if (document.hidden && (ST.open || Date.now() - ST.last >= 2 * 6e4)) statFlush(true); };
const statBye = () => statFlush(true);
function statStop() {
statFlush(true);
ST.on = false; clearInterval(ST.timer);
document.removeEventListener('visibilitychange', statHidden);
window.removeEventListener('pagehide', statBye);
}
function statFlush(quick) {
if (!ST.id) return;
const b = { o: 'e', v: ST.id, m: ST_MODE }, t = Math.floor(ST.t);
const p = Object.keys(ST.p).map(k => [k, ST.p[k][0], Math.round(ST.p[k][1])]).filter(x => x[1] || x[2]), s = Object.keys(ST.s).map(k => [k, ST.s[k]]);
if (ST.open) b.n = ST.open;
if (Object.keys(ST.c).length) b.c = ST.c;
if (t >= 5) b.t = t;
if (p.length) b.p = p;
if (s.length) b.s = s;
if (ST.q.length) b.q = ST.q;
if (!b.n && !b.c && !b.t && !b.p && !b.s && !b.q) return;
const sent = { open: ST.open, c: ST.c, t: b.t || 0, p: ST.p, s: ST.s, q: ST.q };
Object.assign(ST, { open: null, c: {}, t: ST.t - (b.t || 0), p: {}, s: {}, q: [], last: Date.now() });
const text = JSON.stringify(b);
if (quick && navigator.sendBeacon) { try { if (navigator.sendBeacon(ST_API[0], new Blob([text], { type: 'text/plain' }))) return; } catch (e) {} }
const put = () => {
if (quick) return;
if (sent.open && !ST.open) ST.open = sent.open;
Object.keys(sent.c).forEach(k => { ST.c[k] = (ST.c[k] || 0) + sent.c[k]; });
ST.t += sent.t;
Object.keys(sent.p).forEach(k => { const g = ST.p[k] || (ST.p[k] = [0, 0]); g[0] += sent.p[k][0]; g[1] += sent.p[k][1]; });
Object.keys(sent.s).forEach(k => { ST.s[k] = (ST.s[k] || 0) + sent.s[k]; });
ST.q = sent.q.concat(ST.q).slice(-20);
};
const send = i => fetch(ST_API[i], { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: text, credentials: 'omit', cache: 'no-store', keepalive: text.length < 60000 })
.then(r => { if (r.status >= 500) throw new Error(r.status); })
.catch(() => i + 1 < ST_API.length ? send(i + 1) : put());
send(0);
}
const S = {
view: startView(), back: 'classes', seg: 'all',
loading: false, error: null, loadedAt: null,
me: null, courses: [], work: [], grades: [], ann: [],
done: new Set(store.get('done', [])), courseCache: {}, courseId: null, tdDraft: '', tdDate: '', gradeSince: null, asg: null, asgFrom: 'home', asgCache: {}, asgUrl: {}, cv: null, cvCache: {}, cvUrl: {}, stack: [], navFrom: 'home', ctab: 'home', ctCache: {}, cfolder: {}, tin: {}, drep: {}, dui: {},
game: null,
lib: store.get('lib', null), libLoading: false, libError: null, libTried: 0, q: '', cat: 'All',
lunch: store.get('lunch', 1), schedKey: null,
doc: null, sq: '', scls: 'All', skind: 'all',
periods: store.get('periods', {}),
req: {}, reqMsg: {},
delArm: null,
resetArm: false, setMsg: null,
fc: { id: null, mode: 'study' }, rep: { open: false, why: '' },
xfer: { open: null, code: '', info: '', msg: null, copied: false, inCode: '' },
ai: null
};
const svg = p => '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>';
const I = {
home: svg('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
check: svg('<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>'),
chart: svg('<path d="M4 20V11M10 20V5M16 20v-6M22 20H2"/>'),
book: svg('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>'),
cal: svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
game: svg('<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3M15 12h.01M18 14h.01"/>'),
refresh: svg('<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/>'),
hist: svg('<path d="M3 12a9 9 0 1 0 2.6-6.4L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>'),
x: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
board: svg('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><path d="M12 3.5v17M3.5 12h17"/><path d="M12 3.5h3.5a5 5 0 0 1 5 5V12H12z" fill="currentColor" stroke="none"/>'),
cap: svg('<path d="M22 10 12 5 2 10l10 5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>'),
search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
shuffle: svg('<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>'),
ext: svg('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
up: svg('<path d="M12 19V5M5 12l7-7 7 7"/>'),
down: svg('<path d="M12 5v14M19 12l-7 7-7-7"/>'),
link: svg('<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>'),
clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
study: svg('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>'),
leaf: svg('<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10z"/><path d="M2 21c0-3 1.9-5.4 5.1-6C9.5 14.5 12 13 13 12"/>'),
flask: svg('<path d="M9 3h6M10 3v6l-5.5 9.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7 15h10"/>'),
atom: svg('<circle cx="12" cy="12" r="1.5"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>'),
math: svg('<path d="M18 4H6l6 8-6 8h12"/>'),
globe: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
talk: svg('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>'),
code: svg('<path d="m8 8-5 4 5 4M16 8l5 4-5 4M14 4l-4 16"/>'),
pass: svg('<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v2M14 11v2M14 16v2"/>'),
send: svg('<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>'),
star: svg('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
bolt: svg('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
rocket: svg('<path d="M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2"/><path d="M9 12a17 17 0 0 1 11-9 17 17 0 0 1-9 11z"/><path d="M9 12 6 11l3-4h4M12 15l1 3 4-3v-4"/>'),
heart: svg('<path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/>'),
news: svg('<path d="M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1z"/><path d="M17 8a5 5 0 0 1 0 8"/>'),
gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
quiz: svg('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="m8.5 10 2 2 4-4M8.5 16.5h7"/>'),
doc: svg('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>'),
chain: svg('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
pic: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>'),
file: svg('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>'),
plus: svg('<path d="M12 5v14M5 12h14"/>'),
cards: svg('<rect x="2" y="6" width="15" height="13" rx="2"/><path d="M7 3h13a2 2 0 0 1 2 2v11"/>'),
users: svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20.5a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 20.5a6.5 6.5 0 0 0-2.7-5.3"/>'),
sync: svg('<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>'),
flag: svg('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'),
dots: svg('<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>'),
brief: svg('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>'),
vol: svg('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'),
mute: svg('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 6M21 9l-5 6"/>'),
key: svg('<circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 9.2-9.2M16 7l3 3M14 9l2 2"/>'),
chev: svg('<path d="m6 9 6 6 6-6"/>'),
lock: svg('<rect x="4" y="10.5" width="16" height="10.5" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><path d="M12 15v2"/>'),
bell: svg('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>'),
warn: svg('<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>'),
folder: svg('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
ai: svg('<path d="M11 3.5l1.7 4.6a2 2 0 0 0 1.2 1.2L18.5 11l-4.6 1.7a2 2 0 0 0-1.2 1.2L11 18.5l-1.7-4.6a2 2 0 0 0-1.2-1.2L3.5 11l4.6-1.7a2 2 0 0 0 1.2-1.2z"/><path d="M19 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>'),
clip: svg('<path d="m21 11.5-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6L15 7.1"/>'),
bulb: svg('<path d="M9 18h6M10 21.5h4"/><path d="M12 2.5a6.5 6.5 0 0 0-3.9 11.7c.6.5.9 1.1.9 1.9V18h6v-1.9c0-.8.3-1.4.9-1.9A6.5 6.5 0 0 0 12 2.5z"/>'),
copy: svg('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5"/>'),
stop: '<svg width="14" height="14" viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor"/></svg>',
tick:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>'
};
const CSS = `
:host{all:initial}
*{box-sizing:border-box;margin:0;padding:0}
.bd{--bg:#0b0a10;--p1:#121018;--p2:#1a1721;--p3:#252130;--ln:#24202d;--tx:#f1eef5;--mu:#918aa0;--ac:#a78bfa;--act:var(--ac);--gd:#3ecf8e;--wn:#f5b546;--bad:#f2637a;
position:fixed;inset:0;background:radial-gradient(55% 45% at 18% 12%,color-mix(in srgb,var(--ac) 16%,transparent),transparent 70%),radial-gradient(50% 45% at 85% 92%,rgba(226,85,155,.13),transparent 70%),rgba(5,4,9,.64);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;
font:14px/1.45 Geist,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--tx);animation:fd .3s ease}
@keyframes fd{from{opacity:0}}
@keyframes pop{from{opacity:0;transform:translateY(8px) scale(.985)}}
@keyframes sp{to{transform:rotate(360deg)}}
a{color:inherit;text-decoration:none}
button{font:inherit;color:inherit}
.win{zoom:var(--z,1);width:min(1200px,calc((100vw - 32px) / var(--z,1)));height:min(780px,calc((100vh - 32px) / var(--z,1)));background:var(--bg);border:1px solid var(--ln);border-radius:20px;
display:grid;grid-template-columns:208px 1fr;overflow:hidden;box-shadow:0 40px 100px -20px rgba(0,0,0,.7),0 0 120px -40px color-mix(in srgb,var(--ac) 45%,transparent);animation:pop .5s cubic-bezier(.2,.8,.2,1)}
.sb{background:var(--p1);border-right:1px solid var(--ln);display:flex;flex-direction:column;padding:16px 10px;gap:2px}
.brand{font-weight:700;font-size:16px;padding:2px 10px 18px;display:flex;gap:10px;align-items:center}
.logo{width:30px;height:30px;border-radius:9px;background:linear-gradient(135deg,var(--ac),color-mix(in srgb,var(--ac) 35%,#e2559b));display:grid;place-items:center;color:#0b0a10}
.nav{display:flex;flex-direction:column;gap:2px}
.nav button{all:unset;display:flex;align-items:center;gap:11px;padding:9px 12px;border-radius:9px;color:var(--mu);cursor:pointer;font-weight:550;white-space:nowrap}
.nav button:hover{background:var(--p2);color:var(--tx)}
.nav button.on{background:var(--p3);color:var(--tx)}
.nav button.on svg{color:var(--act)}
.badge{margin-left:auto;background:var(--bad);color:#fff;font-size:11px;font-weight:700;border-radius:10px;padding:0 7px;line-height:18px}
.sbf{margin-top:auto;padding:10px 12px;color:var(--mu);font-size:12px}
.clock{font-size:26px;color:var(--tx);font-weight:650;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.sched{margin:10px -4px 0;padding:9px 11px;border-radius:10px;background:var(--p2);cursor:pointer}
.sched:hover{background:var(--p3)}
.sched .sl{color:var(--tx);font-weight:650;font-size:13px}
.sched .bar{margin-top:7px;height:4px}
.schnow{display:flex;align-items:center;gap:16px;margin-bottom:16px}
.schnow .big{font-size:24px}
.schbar{display:flex;gap:10px;flex-wrap:wrap;justify-content:space-between}
.row.past{opacity:.5}
.mn{display:flex;flex-direction:column;min-width:0;min-height:0;position:relative}
.hd{display:flex;align-items:center;gap:10px;padding:14px 20px 14px 24px;border-bottom:1px solid var(--ln)}
.hd h1{font-size:18px;font-weight:650;flex:0 1 auto;max-width:28%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hd .upd{flex:1}
.omni{position:relative;flex:1;max-width:580px;margin:0 auto;display:flex;align-items:center;gap:8px;height:38px;padding:0 8px 0 12px;border-radius:11px;background:var(--p2);border:1px solid var(--ln);color:var(--mu);transition:border-color .12s,box-shadow .12s}
.omni:focus-within{border-color:var(--ac);box-shadow:0 0 0 3px color-mix(in srgb,var(--ac) 18%,transparent);background:var(--bg)}
.omni .oi{display:grid}
.omni input{all:unset;flex:1;min-width:0;color:var(--tx);font-size:14px}
.omni input::placeholder{color:var(--mu)}
.omni:not(:focus-within) input{color:var(--mu);font-family:ui-monospace,monospace;font-size:13px}
.omni:focus-within>.kbd{display:none}
.oit{display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:9px;cursor:pointer;color:var(--tx)}
.oit.on{background:var(--p3)}
.oit .oic{width:30px;height:30px;border-radius:8px;display:grid;place-items:center;flex:none;background:var(--p3);color:var(--tx)}
.oit .oic svg{width:16px;height:16px}
.oit .addr{font:12px ui-monospace,monospace;color:var(--mu);white-space:nowrap;max-width:45%;overflow:hidden;text-overflow:ellipsis}
.oit.on .addr{color:var(--act)}
.ohint{padding:8px 10px;color:var(--mu);font-size:12px}
.ohint b{font:12px ui-monospace,monospace;color:var(--tx);background:var(--p3);border-radius:5px;padding:1px 5px}
.sb .omni{flex:none;max-width:none;margin:0 0 12px;height:36px;padding:0 8px 0 11px;z-index:30}
.sb .omni input{font-size:13.5px}
button.omni{font:inherit;text-align:left;cursor:pointer;box-sizing:border-box;-webkit-appearance:none;appearance:none}
.omni .oph{flex:1;min-width:0;font-size:13.5px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
button.omni:hover{border-color:color-mix(in srgb,var(--ac) 45%,var(--ln))}
.sb .omni .kbd{font-size:11px;padding:1px 6px;flex:none}
.ubar{display:flex;align-items:center;gap:12px;margin:12px 24px 0;padding:10px 12px 10px 14px;border-radius:12px;background:color-mix(in srgb,var(--ac) 12%,transparent);border:1px solid color-mix(in srgb,var(--ac) 35%,transparent);animation:pop .22s ease}
.ubar[hidden]{display:none}
.ubar .uic{width:32px;height:32px;border-radius:9px;background:var(--ac);color:#0b0a10;display:grid;place-items:center;flex:none}
.ubar .sub{white-space:normal}
.pcls{color:var(--act);font-weight:600}
.sched .sl{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ver{margin-top:4px;font-size:11px;opacity:.75}
.cupd{all:unset;cursor:pointer;display:inline-flex;align-items:center;margin-top:10px;font-size:11.5px;font-weight:650;color:var(--act)}
.cupd:hover{text-decoration:underline}
.req{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;padding:14px 16px;border-radius:14px;background:var(--p1);border:1px solid var(--ln);margin-bottom:16px}
.req .ric{width:36px;height:36px;border-radius:10px;background:var(--gd);color:#0b0a10;display:grid;place-items:center;flex:none}
.rtxt{flex:1 1 230px;min-width:0}
.rtxt .sub{white-space:normal}
.rfields{display:flex;flex-wrap:wrap;gap:8px;flex:2 1 360px}
.rfields input{all:unset;box-sizing:border-box;flex:1 1 150px;min-width:0;height:36px;padding:0 11px;border-radius:9px;background:var(--p2);border:1px solid var(--ln);color:var(--tx);font-size:13px}
.rfields input:focus{border-color:var(--ac)}
.rfields input::placeholder{color:var(--mu)}
.rfields .btn{height:36px;box-sizing:border-box;display:inline-flex;align-items:center}
.rmsg{flex-basis:100%;font-size:12px;color:var(--mu)}
.rmsg:empty{display:none}
.rmsg.ok{color:var(--gd)}
.rmsg.err{color:var(--bad)}
.bnrs{display:flex;flex-direction:column;gap:8px;margin:12px 24px 0}
.bnrs:empty{display:none}
.bnr{display:flex;align-items:center;gap:12px;padding:9px 8px 9px 12px;border-radius:12px;background:color-mix(in srgb,var(--bc) 13%,transparent);border:1px solid color-mix(in srgb,var(--bc) 45%,transparent);animation:pop .22s ease}
.bnr .bic{width:30px;height:30px;border-radius:9px;background:var(--bc);color:#0b0a10;display:grid;place-items:center;flex:none}
.bnr .grow{font-size:13.5px}
.bnr .btn{background:var(--bc);color:#0b0a10}
.ib.bx{width:28px;height:28px;background:transparent}
.adm{margin-bottom:16px}
.adm select{height:34px;padding:0 8px;border-radius:9px;background:var(--p2);border:1px solid var(--ln);color:var(--tx);font:13px system-ui,sans-serif;color-scheme:dark;min-width:160px}
.adm input[type=file]{font:12px system-ui,sans-serif;color:var(--mu);flex:3 1 260px}
.ares{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--ln)}
.ares .grow{display:flex;gap:8px;align-items:baseline;min-width:0}
.adm input:not([type=checkbox]):not([type=color]):not([type=file]),.adm textarea{all:unset;box-sizing:border-box;height:34px;padding:0 10px;border-radius:9px;background:var(--p2);border:1px solid var(--ln);color:var(--tx);font-size:13px;min-width:0}
.adm input:focus,.adm textarea:focus{border-color:var(--ac)}
.adm textarea{display:block;width:100%;height:240px;padding:10px;font:12px/1.5 ui-monospace,monospace;white-space:pre;overflow:auto}
.adm input[type=datetime-local]{color-scheme:dark;flex:0 1 210px}
.arow{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:10px}
.arow input{flex:1 1 160px}
.arow input.wide{flex:3 1 260px}
.alab{display:block;font-size:12px;font-weight:650;color:var(--mu);margin:14px 0 6px}
.arow .alab{display:inline;margin:0 2px 0 6px}
.icons,.sws{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.icn{all:unset;cursor:pointer;width:34px;height:34px;border-radius:9px;background:var(--p2);display:grid;place-items:center;color:var(--mu);border:1px solid var(--ln)}
.icn.on{color:var(--tx);border-color:var(--ac);background:var(--p3)}
.sw{all:unset;cursor:pointer;width:24px;height:24px;border-radius:50%;border:2px solid transparent;box-sizing:border-box}
.sw.on{border-color:var(--tx)}
.sws input[type=color]{width:34px;height:28px;border:0;background:none;padding:0;cursor:pointer}
.abn{padding:12px;border:1px solid var(--ln);border-radius:12px;margin-top:12px;background:var(--bg)}
.seg.mini{margin:0}
.seg.mini button{padding:4px 10px;font-size:12px}
.chk{display:inline-flex;align-items:center;gap:6px;margin:6px 16px 0 0;font-size:13px;cursor:pointer}
.amsg{font-size:12px;color:var(--mu)}
.amsg.ok{color:var(--gd)}
.amsg.err{color:var(--bad)}
a.pcls{cursor:pointer}
a.pcls:hover{text-decoration:underline}
.pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px 14px;margin-top:4px}
.pset{display:flex;align-items:center;gap:10px}
.pset label{width:92px;flex:none;font-weight:600;font-size:13px;color:var(--mu)}
.pset input{all:unset;box-sizing:border-box;flex:1;min-width:0;height:34px;padding:0 10px;border-radius:9px;background:var(--p2);border:1px solid var(--ln);color:var(--tx);font-size:13px}
.pset input:focus{border-color:var(--ac)}
.pset input::placeholder{color:var(--mu)}
.upd{font-size:12px;color:var(--mu)}
.ib{all:unset;cursor:pointer;width:34px;height:34px;display:grid;place-items:center;border-radius:9px;color:var(--mu);background:var(--p2)}
.ib:hover{color:var(--tx);background:var(--p3)}
.ib.spinning svg{animation:sp .8s linear infinite}
.ct{flex:1;overflow:auto;padding:22px 24px}
.ct:has(.browser-page){padding:0;overflow:hidden;min-height:0}
.browser-page{width:100%;height:100%;min-height:0;display:flex;flex-direction:column}
.browser-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;background:var(--p1);border-bottom:1px solid var(--ln)}
.browser-bar .sub{min-width:0}
.browser-bar a{display:inline-flex;align-items:center;gap:5px;padding:6px 10px;border-radius:8px;background:var(--p2);font-weight:600;font-size:12px;white-space:nowrap}
.browser-bar a:hover{background:var(--p3)}
.browser-frame{flex:1;min-height:0;width:100%;border:0;background:#fff}
.ct::-webkit-scrollbar{width:12px}
.ct::-webkit-scrollbar-thumb{background:var(--p3);border-radius:10px;border:3px solid var(--bg)}
.hello{margin-bottom:18px}
.hello .h{font-size:24px;font-weight:700;letter-spacing:-.01em}
.card{background:var(--p1);border:1px solid var(--ln);border-radius:14px;padding:16px 18px}
.card h2{font-size:12px;font-weight:650;color:var(--mu);text-transform:uppercase;letter-spacing:.07em;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center}
.card h2 a,.card h2 span{text-transform:none;letter-spacing:0;font-weight:550;color:var(--act);cursor:pointer;font-size:13px}
.card h2 span{color:var(--mu);cursor:default}
.lks-card{max-width:760px}
.lks{display:grid;gap:8px;margin-top:12px}
.lk{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;background:var(--p2);border:1px solid var(--ln)}
.lk .lkic{width:34px;height:34px;border-radius:9px;display:grid;place-items:center;flex:none;color:var(--ac);background:color-mix(in srgb,var(--ac) 16%,transparent)}
.lk b{display:block;font-size:14px;font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lk .btn{flex:none;display:inline-flex;align-items:center;gap:6px}
.lk .btn svg{width:14px;height:14px}
.tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-bottom:16px}
.card{min-width:0}
.tile .k{font-size:12px;color:var(--mu);font-weight:550}
.tile .v{font-size:30px;font-weight:700;margin:2px 0;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.cols{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:16px;align-items:start}
.stack{display:flex;flex-direction:column;gap:16px;min-width:0}
.row{display:flex;align-items:center;gap:12px;padding:10px 8px;margin:0 -8px;border-top:1px solid var(--ln)}
.row:first-of-type{border-top:0}
a.row:hover,.row.click:hover{background:var(--p2);border-radius:10px;border-top-color:transparent}
.row.click{cursor:pointer}
.row a.grow:hover .t{color:var(--act)}
.dot{width:10px;height:10px;border-radius:50%;flex:none}
.grow{flex:1;min-width:0}
.t{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sub{font-size:12px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wrap{white-space:normal}
.chip{font-size:11px;font-weight:650;padding:2px 9px;border-radius:20px;white-space:nowrap;background:var(--p3);color:var(--mu)}
.chip.bad{background:rgba(242,99,122,.15);color:var(--bad)}
.chip.wn{background:rgba(245,181,70,.15);color:var(--wn)}
.chip.gd{background:rgba(62,207,142,.15);color:var(--gd)}
.chip.ac{background:color-mix(in srgb,var(--ac) 15%,transparent);color:var(--act)}
.due{font-size:12px;text-align:right;white-space:nowrap;min-width:118px}
.gr{text-align:right;min-width:64px}
.big{font-size:28px;font-weight:700;letter-spacing:-.02em;line-height:1.1}
.bar{height:6px;background:var(--p3);border-radius:6px;overflow:hidden}
.bar i{display:block;height:100%;border-radius:6px}
.cgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}
.cc{cursor:pointer;padding:0;overflow:hidden;transition:transform .12s,border-color .12s}
.cc:hover{transform:translateY(-2px);border-color:var(--p3)}
.cc .top{height:6px}
.cc .in{padding:14px 16px 16px}
.cg{display:flex;align-items:flex-end;justify-content:space-between;margin:14px 0 10px}
.meta{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}
.ch{display:flex;gap:18px;align-items:center;margin:14px 0 16px;padding:18px;border-left:6px solid}
.links{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}
.btn{all:unset;cursor:pointer;padding:7px 14px;border-radius:9px;background:var(--p2);color:var(--tx);font-weight:600;font-size:13px;white-space:nowrap}
.btn:hover{background:var(--p3)}
.btn.pri{background:var(--ac);color:#0b0a10}
.empty{color:var(--mu);padding:22px 8px;text-align:center}
.spin{width:28px;height:28px;border:3px solid var(--p3);border-top-color:var(--ac);border-radius:50%;animation:sp .8s linear infinite;margin:48px auto}
.seg{display:flex;gap:6px;margin-bottom:16px;flex-wrap:wrap}
.seg button{all:unset;cursor:pointer;padding:6px 13px;border-radius:20px;background:var(--p2);color:var(--mu);font-size:13px;font-weight:550}
.seg button:hover{color:var(--tx)}
.seg button.on{background:var(--ac);color:#0b0a10}
.seg b{font-weight:700;margin-left:4px;opacity:.8}
.grp{font-size:12px;font-weight:650;color:var(--mu);text-transform:uppercase;letter-spacing:.07em;margin:18px 0 4px}
.grp:first-child{margin-top:0}
.cb{all:unset;cursor:pointer;width:18px;height:18px;border-radius:6px;border:2px solid var(--p3);flex:none;display:grid;place-items:center;color:#0b0a10}
.cb:hover{border-color:var(--gd)}
.cb.on{background:var(--gd);border-color:var(--gd)}
.tdadd{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:7px 7px 7px 12px;border-radius:12px;background:var(--p1);border:1px solid var(--ln);margin:0 0 12px}
.tdadd:focus-within{border-color:color-mix(in srgb,var(--ac) 55%,var(--ln))}
.tdadd .tdi{color:var(--act);display:grid;place-items:center;flex:none}
.tdadd .tdi svg{width:16px;height:16px}
.tdadd input{all:unset;box-sizing:border-box;height:34px;padding:0 8px;border-radius:9px;color:var(--tx);font-size:13px;min-width:0}
.tdadd input[data-tdin]{flex:1 1 220px}
.tdadd input[type=date]{flex:none;padding:0 10px;background:var(--p2);border:1px solid var(--ln);color:var(--mu);font-size:12px;color-scheme:dark}
.tdadd input[type=date]:focus{border-color:var(--ac)}
.bd.th-light .tdadd input[type=date]{color-scheme:light}
.tdadd .btn{box-sizing:border-box;height:34px;padding:0 16px;margin:0;display:inline-flex;align-items:center}
.tdx{all:unset;cursor:pointer;flex:none;width:24px;height:24px;display:grid;place-items:center;border-radius:7px;color:var(--mu);opacity:.5}
.tdx:hover,.tdx:focus-visible{opacity:1;color:var(--bad);background:var(--p2)}
.tdx svg{width:14px;height:14px}
.asgtop{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.asgtop .btn svg,.asgcta svg{width:14px;height:14px}
.ch .t.asgt{font-size:20px;white-space:normal;line-height:1.25;overflow-wrap:anywhere}
.ch .sub a{color:var(--act);cursor:pointer}
.asgchips{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}
.asgfacts{display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:14px 20px;margin-bottom:16px}
.asgfacts .k{font-size:12px;color:var(--mu);font-weight:550}
.asgfacts .v{font-size:14px;font-weight:650;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.asgwarn{display:flex;gap:10px;align-items:center;margin-bottom:16px;color:var(--wn);font-size:13px}
.asgwarn svg{width:16px;height:16px;flex:none}
.asgcta{margin-top:12px}
.asub{font-size:13px;font-weight:600;margin-bottom:2px}
.adesc{font-size:14px;line-height:1.6;color:var(--tx);overflow-wrap:anywhere}
.adesc p,.adesc ul,.adesc ol,.adesc table,.adesc blockquote,.adesc pre{margin:0 0 .8em}
.adesc ul,.adesc ol{padding-left:1.4em}
.card .adesc h1,.card .adesc h2,.card .adesc h3,.card .adesc h4,.card .adesc h5{display:block;font-size:15px;font-weight:700;color:var(--tx);text-transform:none;letter-spacing:0;margin:1em 0 .4em}
.card .adesc h1{font-size:17px}
.adesc>:first-child{margin-top:0}
.adesc>:last-child{margin-bottom:0}
.adesc a{color:var(--act);text-decoration:underline;text-underline-offset:2px}
.adesc img{max-width:100%;height:auto;border-radius:6px}
.adesc img[data-eq]{background:#fff;padding:1px 3px;border-radius:3px;vertical-align:middle}
.adesc table{border-collapse:collapse;display:block;max-width:100%;overflow-x:auto}
.adesc td,.adesc th{border:1px solid var(--ln);padding:6px 8px;vertical-align:top}
.adesc iframe,.adesc video{max-width:100%;border:0;border-radius:8px}
.adesc pre,.adesc code{font-family:ui-monospace,Menlo,monospace;font-size:12.5px;background:var(--p2);border-radius:6px}
.adesc pre{padding:10px;white-space:pre-wrap}
.adesc hr{border:0;border-top:1px solid var(--ln);margin:1em 0}
.adesc blockquote{padding-left:12px;border-left:3px solid var(--p3);color:var(--mu)}
.adesc.abox{margin-top:8px;padding:10px 12px;border-radius:10px;background:var(--p2);font-size:13px}
.afile{display:flex;align-items:center;gap:10px;padding:9px 11px;border-radius:10px;background:var(--p2);margin-top:8px}
.afile:hover{background:var(--p3)}
.afile svg{width:16px;height:16px;color:var(--act);flex:none}
.afile .t{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rcr{padding:12px 0;border-top:1px solid var(--ln)}
.rcr:first-of-type{border-top:0;padding-top:2px}
.rch{display:flex;gap:12px;align-items:flex-start}
.rch .t{white-space:normal}
.rpts{font-weight:700;white-space:nowrap;font-variant-numeric:tabular-nums;font-size:13px}
.rrts{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.rrt{font-size:12px;padding:4px 9px;border-radius:8px;background:var(--p2);color:var(--mu);border:1px solid transparent}
.rrt b{color:var(--tx);margin-right:5px}
.rrt.on{border-color:var(--ac);background:color-mix(in srgb,var(--ac) 14%,transparent);color:var(--tx)}
.rcm{margin-top:8px;font-size:13px;padding:8px 10px;border-radius:8px;background:var(--p2);white-space:pre-wrap}
.cmt{display:flex;gap:10px;padding:11px 0;border-top:1px solid var(--ln)}
.cmt:first-of-type{border-top:0;padding-top:2px}
.cmt .t{white-space:normal}
.cmt .t .sub{display:inline;font-weight:500;margin-left:4px}
.cav{width:30px;height:30px;border-radius:50%;flex:none;display:grid;place-items:center;font-weight:700;font-size:13px;color:#0b0a10;background:var(--ac);overflow:hidden}
.cav img{width:100%;height:100%;object-fit:cover}
.ctx{font-size:13.5px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere;margin-top:3px}
.gnew{flex:none;width:8px;height:8px;border-radius:50%;background:var(--ac);box-shadow:0 0 0 3px color-mix(in srgb,var(--ac) 22%,transparent)}
.card h2 .gnc{color:var(--act);font-weight:650}
.gpsw{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:6px;font-weight:600;color:var(--mu);vertical-align:middle}
.gpsw:hover,.gpsw.on{color:var(--tx)}
.gpsw i{position:relative;flex:none;width:24px;height:14px;border-radius:8px;background:var(--p3);transition:background .15s}
.gpsw i::after{content:'';position:absolute;top:2px;left:2px;width:10px;height:10px;border-radius:50%;background:var(--mu);transition:transform .15s,background .15s}
.gpsw.on i{background:var(--ac)}
.gpsw.on i::after{transform:translateX(10px);background:#0b0a10}
.gpsw:focus-visible i{outline:2px solid var(--ac);outline-offset:2px}
.cbx{width:18px;flex:none}
.calh,.cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px}
.calh{font-size:12px;color:var(--mu);font-weight:650;text-transform:uppercase;letter-spacing:.07em;margin-bottom:6px;padding-left:4px}
.cal{margin-bottom:8px}
.calbar{display:flex;justify-content:flex-end;margin:0 0 10px}
.calbar .btn,.calopts .btn{display:inline-flex;align-items:center;gap:7px}
.calbar .btn svg{width:15px;height:15px}
.calsub{margin:0 0 12px}
.calsub .t{font-weight:700;font-size:15px;margin-bottom:4px}
.calopts{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:12px 0 10px}
.calurl{all:unset;box-sizing:border-box;width:100%;height:34px;padding:0 10px;border-radius:9px;background:var(--p2);border:1px solid var(--ln);color:var(--mu);font-size:12px;text-overflow:ellipsis;margin-bottom:8px}
.calurl:focus{border-color:var(--ac);color:var(--tx)}
.clog{max-width:760px}
.clhd{display:flex;align-items:center;gap:12px;margin-bottom:4px}
.clhd .t{font-weight:750;font-size:17px}
.clist{list-style:none;margin:6px 0 0;padding:0}
.clist li{display:flex;align-items:flex-start;gap:12px;padding:10px 0;border-top:1px solid var(--ln)}
.clist li.clm{border:0;padding:18px 0 4px;font-size:11px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--mu)}
.clist .cv{flex:none;min-width:58px;font-weight:750;font-size:13px;font-variant-numeric:tabular-nums;color:var(--act);line-height:1.45}
.clist .clt{font-size:13px;line-height:1.45}
.clist .cbig{display:inline-block;margin-right:7px;padding:0 7px;border-radius:99px;font-size:10.5px;font-weight:750;line-height:17px;vertical-align:1px;background:color-mix(in srgb,var(--ac) 22%,transparent);color:var(--act)}
.clist .sub{margin-top:2px}
.clist .cnow{flex:none;font-size:11px;font-weight:650;padding:2px 9px;border-radius:99px;background:var(--p2);color:var(--tx);white-space:nowrap}
.day{background:var(--p1);border:1px solid var(--ln);border-radius:12px;min-height:128px;padding:8px;min-width:0}
.day.past{opacity:.55}
.day.today{border-color:var(--ac)}
.day .dn{font-size:13px;font-weight:650;color:var(--mu);margin:0 0 6px 2px}
.day.today .dn{color:var(--act)}
.ev{display:block;font-size:12px;padding:4px 7px;border-radius:7px;margin-bottom:4px;background:var(--p2);border-left:3px solid;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ev:hover{background:var(--p3)}
.ev.dn2{opacity:.5;text-decoration:line-through}
.ghero{padding:22px;border-radius:18px;border:1px solid var(--ln);margin-bottom:16px;
background:radial-gradient(120% 160% at 0% 0%,color-mix(in srgb,var(--ac) 20%,transparent),transparent 55%),radial-gradient(120% 160% at 100% 100%,rgba(62,207,142,.12),transparent 55%),var(--p1)}
.ghero .gh{font-size:24px;font-weight:750;letter-spacing:-.02em}
.ghead{display:flex;align-items:flex-start;gap:12px}
.ghead .btn{display:inline-flex;align-items:center;gap:7px;flex:none}
.ghero .sub{margin:2px 0 16px}
.gfind{display:flex;gap:10px;flex-wrap:wrap}
.gsearch{flex:1;min-width:220px;display:flex;align-items:center;gap:10px;height:50px;padding:0 14px;border-radius:14px;background:var(--bg);border:1px solid var(--ln);color:var(--mu);transition:border-color .12s,box-shadow .12s}
.gsearch:focus-within{border-color:var(--ac);box-shadow:0 0 0 3px color-mix(in srgb,var(--ac) 18%,transparent)}
.gsearch input{all:unset;flex:1;min-width:0;color:var(--tx);font-size:15px}
.gsearch input::placeholder{color:var(--mu)}
.kbd{font:12px ui-monospace,monospace;background:var(--p3);color:var(--mu);border-radius:6px;padding:2px 8px}
.btn.big{height:50px;padding:0 20px;border-radius:14px;display:inline-flex;align-items:center;gap:8px;box-sizing:border-box}
.tgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:14px;margin-bottom:6px}
.gt{all:unset;box-sizing:border-box;display:block;cursor:pointer;position:relative;aspect-ratio:1;border-radius:20px;overflow:hidden;background:var(--p2);box-shadow:0 0 0 1px var(--ln);transition:transform .14s,box-shadow .14s}
.gt[hidden]{display:none}
.gt:hover,.gt:focus-visible{transform:translateY(-3px) scale(1.03);box-shadow:0 0 0 2px var(--ac),0 14px 30px rgba(0,0,0,.45)}
.gt .art{position:absolute;inset:0;display:grid;place-items:center;font-size:36px;font-weight:800;letter-spacing:-.02em;color:rgba(15,18,24,.78)}
.gt .art img{width:100%;height:100%;object-fit:cover;display:block}
.gt .art .aimg{position:absolute;inset:0;z-index:1}
.gt .tn{position:absolute;z-index:2;left:0;right:0;bottom:0;padding:38px 10px 9px;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.62) 38%,rgba(0,0,0,.92));color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.85);line-height:1.2;font-weight:650;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gt .art.gen{color:#fff}
.art .pat{position:absolute;inset:0;width:100%;height:100%;opacity:.14}
.art .ico{position:absolute;right:-16%;bottom:-16%;width:74%;height:74%;fill:none;stroke:#fff;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;opacity:.3;transform:rotate(-14deg)}
.art .gtitle{position:relative;padding:0 12px;max-width:100%;text-align:center;font-weight:850;line-height:1.05;letter-spacing:-.01em;text-transform:uppercase;text-shadow:0 2px 12px rgba(0,0,0,.4);overflow-wrap:break-word;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.gbar{display:flex;gap:10px;align-items:center;width:100%;max-width:560px}
.play{display:flex;flex-direction:column;gap:12px;height:100%;min-height:420px}
.gbar.wide{max-width:none}
.frame{flex:1;position:relative;border-radius:14px;overflow:hidden;border:1px solid var(--ln);background:var(--p1)}
.rate{position:relative;display:flex;align-items:center;gap:10px 14px;flex-wrap:wrap;padding:9px 46px 9px 14px;border-radius:12px;background:color-mix(in srgb,var(--ac) 12%,var(--p1));border:1px solid color-mix(in srgb,var(--ac) 38%,transparent)}
.rate .rq{font-weight:650;font-size:13.5px;line-height:1.25}
.rate .rq span{display:block;font-weight:500;font-size:11.5px;color:var(--mu)}
.stars{display:inline-flex;gap:1px}
.stars button{all:unset;cursor:pointer;width:30px;height:30px;display:grid;place-items:center;border-radius:8px;color:var(--mu)}
.stars svg{width:23px;height:23px}
.stars svg path{fill:transparent;stroke:currentColor;stroke-width:1.7;stroke-linejoin:round;transition:fill .12s}
.stars button.on,.stars:hover button{color:#f5b546}
.stars button.on svg path,.stars:hover button svg path{fill:currentColor}
.stars button:hover~button{color:var(--mu)}
.stars button:hover~button svg path{fill:transparent}
.stars button:focus-visible{outline:2px solid var(--ac)}
.rate input{flex:1 1 200px;min-width:150px;height:34px;padding:0 11px;border-radius:9px;background:var(--bg);border:1px solid var(--ln);color:var(--tx);font:13px/1 inherit;outline:none}
.rate input:focus{border-color:var(--ac)}
.rate .amsg{font-size:12.5px}
.ib.rx{width:28px;height:28px;background:transparent}
.ib.rx:hover{background:color-mix(in srgb,var(--tx) 10%,transparent)}
.ib.rx svg{width:15px;height:15px}
.rate .rx{position:absolute;top:8px;right:9px}
.rated .rx{margin-left:auto;width:24px;height:24px;flex:none}
.rated{display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--mu);padding:0 4px}
.rated .stars button{width:18px;height:18px;cursor:default}
.rated .stars svg{width:15px;height:15px}
.rated .stars:hover button{color:var(--mu)}
.rated .stars:hover button svg path{fill:transparent}
.rated .stars button.on,.rated .stars:hover button.on{color:#f5b546}
.rated .stars:hover button.on svg path{fill:currentColor}
.rated .lnk{all:unset;cursor:pointer;color:var(--act);font-weight:600}
.gframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff}
.lic{position:absolute;inset:0;overflow:auto;margin:0;padding:20px;background:var(--p1);color:var(--mu);font:12px/1.5 ui-monospace,monospace;white-space:pre-wrap}
.note{color:var(--mu);font-size:12px;text-align:center}
.nc{max-width:460px;margin:50px auto;text-align:center;padding:30px}
.nc .logo{width:52px;height:52px;border-radius:14px;margin:0 auto 14px}
.nc h3{font-size:18px;margin-bottom:6px}
.nc p{margin-bottom:18px;white-space:normal}
.nc .dnback{margin:-10px 0 18px;font-size:12.5px}
.dnup{max-width:460px;margin:-34px auto 40px;padding:16px 20px}
.dnuh{font-size:11px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--mu);margin-bottom:2px}
.dnul{list-style:none;margin:0;padding:0}
.dnul li{padding:10px 0;border-top:1px solid var(--ln)}
.dnul li:first-child{border-top:0}
.dnut{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dnul p{margin:5px 0 0;font-size:13px;line-height:1.45;white-space:normal}
.adm .dnul{margin-top:12px}
.dnpv{display:flex;align-items:center;gap:10px;max-width:460px;margin:24px auto -26px;padding:8px 10px 8px 14px;border-radius:12px;border:1px dashed var(--ln);font-size:12px;color:var(--mu)}
.alock{max-width:440px}
.alock .logo{background:color-mix(in srgb,var(--ac) 18%,var(--p2));color:var(--act);border:1px solid color-mix(in srgb,var(--ac) 40%,transparent)}
.alock .logo svg{width:24px;height:24px}
.alk{display:flex;gap:8px;text-align:left}
.adm .alk input{flex:1;height:38px}
.alk .btn{display:inline-flex;align-items:center;gap:7px;height:38px;box-sizing:border-box;padding:0 16px}
.alk .btn svg{width:15px;height:15px;margin:0}
.alk .btn[disabled],.adm .alk input[disabled]{opacity:.6;cursor:default}
.alock .amsg{min-height:1.4em;margin-top:10px;font-size:12.5px}
.ahow{margin-top:14px;text-align:left;font-size:13px;color:var(--mu)}
.ahow summary{cursor:pointer;text-align:center;color:var(--act);list-style:none}
.ahow summary::-webkit-details-marker{display:none}
.ahow .asteps{margin:10px 0 0 18px}
.alkf{display:flex;justify-content:center;gap:18px;margin-top:18px;padding-top:14px;border-top:1px solid var(--ln)}
.alkf .lnk{all:unset;cursor:pointer;font-size:12.5px;color:var(--mu)}
.alkf .lnk:hover{color:var(--tx)}
@media (max-width:480px){.alk{flex-direction:column}}
.ann .sub{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.ghero.shero{background:radial-gradient(120% 160% at 0% 0%,rgba(62,207,142,.18),transparent 55%),radial-gradient(120% 160% at 100% 100%,color-mix(in srgb,var(--ac) 14%,transparent),transparent 55%),var(--p1)}
.shead{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:12px}
.shead .gh{font-size:22px;font-weight:750;letter-spacing:-.02em}
.shead .sub{margin-top:1px}
.shead .gsearch{flex:1 1 300px;height:42px;min-width:220px;max-width:460px;margin-left:auto;background:var(--p1);border-radius:12px}
.sbar{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}
.sbar button{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:20px;background:var(--p1);border:1px solid var(--ln);color:var(--mu);font-size:12.5px;font-weight:550}
.sbar button svg{width:14px;height:14px}
.sbar button:hover{color:var(--tx)}
.sbar button.on{background:var(--ac);border-color:var(--ac);color:#0b0a10}
.sbar b{font-weight:700;opacity:.75}
.sbar .sep{width:1px;align-self:stretch;background:var(--ln);margin:2px 4px}
.scont{margin-bottom:16px}
.scont[hidden]{display:none}
.ccards{display:flex;flex-wrap:wrap;gap:8px}
.ccard{display:flex;align-items:center;gap:10px;padding:7px 12px 7px 7px;border-radius:12px;background:var(--p1);border:1px solid var(--ln);cursor:pointer;max-width:280px;min-width:0}
.ccard:hover,.ccard:focus-visible{border-color:var(--ac);outline:none}
.ccard .t{font-size:13px}
.ccard .sub{font-size:11.5px}
.spans{position:relative;display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;align-items:start;margin-bottom:14px}
.spans.mas{grid-auto-rows:2px;row-gap:0}
.cpan.opening .rr{animation:fd .32s ease-out}
.cpan{min-width:0;background:var(--p1);border:1px solid var(--ln);border-radius:14px;overflow:hidden}
.cpan[hidden]{display:none}
.cph{display:flex;align-items:center;gap:10px;padding:11px 12px 9px;border-top:3px solid var(--c)}
.cph .ssi{width:32px;height:32px;border-radius:9px;display:grid;place-items:center;color:#0b0a10;flex:none;background:var(--c)}
.cph .ssi svg{width:17px;height:17px}
.cph .chip{font-size:10.5px;padding:1px 8px}
.cph .t{white-space:normal;line-height:1.25}
.cph[data-sfold]{cursor:pointer;user-select:none;transition:background .15s}
.cph[data-sfold]:hover{background:var(--p2)}
.cph[data-sfold]:focus-visible{outline:2px solid var(--ac);outline-offset:-2px}
.cph .fch{width:24px;height:24px;display:grid;place-items:center;flex:none;color:var(--mu);transition:transform .25s}
.cph .fch svg{width:16px;height:16px}
.cpan.shut .fch{transform:rotate(-90deg)}
.cpan.shut .rr{display:none}
.cpan.nofold .cph{cursor:default}.cpan.nofold .cph:hover{background:none}.cpan.nofold .fch{display:none}
.rr{display:flex;align-items:center;gap:10px;padding:8px 8px 8px 12px;cursor:pointer;border-top:1px solid var(--ln);min-width:0}
.rr:hover,.rr:focus-visible{background:var(--p2);outline:none}
.rr[hidden]{display:none}
.rri{width:30px;height:30px;border-radius:8px;display:grid;place-items:center;flex:none;background:color-mix(in srgb,var(--c) 22%,var(--p2));color:var(--c)}
.rri svg{width:16px;height:16px}
.rr .t,.ccard .t{font-size:13.5px;line-height:1.3}
.rr .sub{font-size:11.5px;display:flex;gap:6px;align-items:center}
.chip.new{background:var(--ac);color:#0b0a10;font-size:10px;padding:0 7px}
.rnt{width:28px;height:28px;flex:none;background:transparent;opacity:0;transition:opacity .12s}
.chip.kch{display:inline-flex;align-items:center;gap:3px;font-size:10px;padding:0 7px;background:color-mix(in srgb,var(--ac) 18%,transparent);color:var(--act)}
.chip.kch svg{width:10px;height:10px}
.kseg button{display:inline-flex;align-items:center;gap:5px}
.kseg svg{width:13px;height:13px}
.rr:hover .rnt,.rr:focus-within .rnt{opacity:1}
.sneed{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:9px 12px;border-radius:12px;border:1px dashed var(--p3);margin-bottom:14px;font-size:12.5px}
.sneed .t{margin-right:2px;font-size:12.5px}
.sneed button{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:20px;background:var(--p2);font-size:12px;font-weight:600}
.sneed button:hover{background:var(--p3)}
.sneed button svg{width:12px;height:12px;color:var(--act)}
.snone{text-align:center;padding:24px 12px;color:var(--mu)}
.snone[hidden]{display:none}
.snone .btn{margin-top:12px;display:inline-flex;gap:6px;align-items:center}
.sreq{margin-top:6px}
.btn.snd{display:inline-flex;align-items:center;gap:6px}
.gt .tn{font-size:14px;font-weight:750;white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.bd.tl-s .gt .tn{font-size:12px;padding:30px 8px 7px}
.gbar .btn{display:inline-flex;align-items:center;gap:6px}
.gbar .btn svg{width:15px;height:15px;margin:0}
.rep{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;padding:10px 12px;border-radius:12px;background:var(--p1);border:1px solid var(--ln)}
.rep[hidden]{display:none}
.rep .seg{margin:0}
.fcp{margin-bottom:16px}
.fcslim{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;padding:9px 12px;border-radius:12px;background:var(--p1);border:1px solid var(--ln);margin-bottom:16px;font-size:13px}
.fcslim .ssi{width:28px;height:28px;border-radius:8px;display:grid;place-items:center;color:#0b0a10;flex:none}
.fcslim .ssi svg{width:15px;height:15px}
.fcslim .fcimp{flex-basis:100%;margin-top:4px;padding-top:8px}
.fcslim .fcshare{flex-basis:100%}
.fcslim.xfer .grow{flex:1 1 260px;min-width:0}
.fcslim.xfer .grow .sub{white-space:normal}
.gmw{position:relative}
.gmenu{position:absolute;right:0;top:calc(100% + 6px);z-index:5;min-width:230px;padding:6px;border-radius:12px;background:var(--p1);border:1px solid var(--ln);box-shadow:0 18px 40px rgba(0,0,0,.45)}
.gmenu[hidden]{display:none}
.gmenu button{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:10px;width:100%;padding:8px 10px;border-radius:8px;cursor:pointer;font-size:13px;font-weight:550}
.gmenu button:hover{background:var(--p2)}
.gmenu svg{width:15px;height:15px;color:var(--mu)}
.tgrid.one{grid-auto-rows:0;grid-template-rows:auto;overflow:hidden;row-gap:0}
.bmore{all:unset;cursor:pointer;align-self:flex-start;font-size:12px;font-weight:600;color:var(--mu);padding:0 4px}
.bmore:hover{color:var(--tx)}
.bnr{padding:7px 8px 7px 10px}
.bnr .bic{width:26px;height:26px;border-radius:8px}
.bnr .bic svg{width:15px;height:15px}
.bnr .grow{font-size:13px}
.fch{display:flex;align-items:center;gap:12px}
.fch .ssi{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;color:#0b0a10;flex:none}
.fcrow{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 0 0;margin-top:10px;border-top:1px solid var(--ln)}
.fcshare{padding:8px 0 0}
.fcshare textarea{width:100%;height:70px;margin:8px 0;padding:8px;border-radius:9px;background:var(--p2);border:1px solid var(--ln);color:var(--tx);font:11px/1.4 ui-monospace,monospace;resize:vertical;box-sizing:border-box}
.fcimp{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:12px;padding-top:12px;border-top:1px solid var(--ln)}
.fcimp input{all:unset;box-sizing:border-box;flex:1 1 240px;height:34px;padding:0 10px;border-radius:9px;background:var(--p2);border:1px solid var(--ln);color:var(--tx);font-size:13px}
.fcimp input:focus{border-color:var(--ac)}
.fced{display:flex;align-items:center;gap:8px;margin-top:8px}
.fced .fcn{width:22px;text-align:right;color:var(--mu);font-size:12px;flex:none}
.adm .fced input:not([type=checkbox]){flex:1 1 0;min-width:0}
.fcard{perspective:1200px;cursor:pointer;height:min(340px,48vh);margin:0 auto;max-width:720px}
.fcard .fin{position:relative;width:100%;height:100%;transition:transform .45s;transform-style:preserve-3d}
.fcard.flip .fin{transform:rotateY(180deg)}
.fcf,.fcb{position:absolute;inset:0;backface-visibility:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:24px;border-radius:18px;background:var(--p1);border:1px solid var(--ln);font-size:clamp(18px,2.6vw,28px);font-weight:650;text-align:center;overflow:auto;white-space:pre-wrap}
.fcb{transform:rotateY(180deg);font-size:clamp(15px,2vw,21px);font-weight:500;border-color:var(--ac)}
.fcl{font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--mu)}
.fcbar{display:flex;justify-content:center;gap:8px;margin-top:14px;flex-wrap:wrap}
.btn.snd[hidden]{display:none}
.btn.snd svg{width:15px;height:15px;margin:0}
.gt .nb{position:absolute;top:8px;left:8px;z-index:3;padding:2px 7px;border-radius:7px;background:var(--ac);color:#0b0a10;font-size:10px;font-weight:800;letter-spacing:.06em;box-shadow:0 2px 8px rgba(0,0,0,.35)}
.grp .grpn{margin-left:8px;font-weight:550;text-transform:none;letter-spacing:0;opacity:.8}
.gload{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;background:var(--p1);transition:opacity .25s}
.gload.done{opacity:0;pointer-events:none}
.gload .gla{width:104px;flex:none;pointer-events:none;margin-bottom:4px;box-shadow:0 12px 30px rgba(0,0,0,.35)}
.gload .gla .gtitle{font-size:15px!important}
.gload .spin{margin:4px 0 0;width:26px;height:26px}
.gload .glt{font-size:17px;font-weight:700}
.gload .gls{max-width:430px;color:var(--mu);font-size:13px;line-height:1.5;white-space:normal}
.gload .gltime{font-size:12px;color:var(--mu);font-variant-numeric:tabular-nums;min-height:1em}
.gload .glb{display:flex;gap:8px;margin-top:2px}
.gload .glb[hidden]{display:none}
.gltab,.tabnote{display:flex;align-items:center;gap:14px;text-align:left;border-radius:14px;border:1px solid color-mix(in srgb,var(--ac) 45%,transparent)}
.gltab{margin-top:6px;padding:12px 12px 12px 16px;max-width:470px;background:color-mix(in srgb,var(--ac) 13%,var(--p2))}
.tabnote{position:absolute;top:12px;left:50%;z-index:3;transform:translateX(-50%);width:max-content;max-width:calc(100% - 24px);box-sizing:border-box;padding:9px 8px 9px 16px;background:color-mix(in srgb,var(--p1) 90%,transparent);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 14px 36px rgba(0,0,0,.45);animation:tabin .35s ease-out}
.tabnote.out{opacity:0;transform:translate(-50%,-8px);transition:opacity .3s,transform .3s}
@keyframes tabin{from{opacity:0;transform:translate(-50%,-10px)}}
.tpt{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.tpt b{font-size:14px;font-weight:700;color:var(--tx)}
.tpt span{font-size:12.5px;line-height:1.4;color:var(--mu)}
.gltab .btn,.tabnote .btn,.gload .glb .btn{display:inline-flex;align-items:center;gap:6px;flex:none}
.gltab .btn svg,.tabnote .btn svg,.gload .glb .btn svg{width:15px;height:15px;margin:0}
.tabnote .ib{width:30px;height:30px;flex:none;background:transparent}
.tabnote .ib svg{width:15px;height:15px}
@media (max-width:560px){.gltab,.tabnote{flex-wrap:wrap;gap:10px}.tpt{flex:1 1 100%}.tabnote{top:8px}}
.cupd[hidden]{display:none}
.atop{margin-bottom:12px}
.ahd{display:flex;align-items:center;gap:12px}
.ahd .logo{width:40px;height:40px;border-radius:11px;flex:none}
.atop .amsg{margin-top:10px;display:flex;align-items:center;gap:8px;font-size:13px}
.atop .amsg:empty{display:none}
.aspin{width:14px;height:14px;border:2px solid var(--p3);border-top-color:var(--ac);border-radius:50%;animation:sp .8s linear infinite;flex:none}
.atabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}
.atabs button{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:7px;padding:7px 12px;border-radius:10px;background:var(--p1);border:1px solid var(--ln);color:var(--mu);font-weight:600;font-size:13px}
.atabs button svg{width:15px;height:15px}
.atabs button:hover{color:var(--tx)}
.atabs button.on{background:var(--ac);border-color:var(--ac);color:#0b0a10}
.atabs .badge{margin-left:2px}
.stiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(158px,1fr));gap:10px;margin-bottom:16px}
.stile{padding:12px 14px;border-radius:14px;background:var(--p1);border:1px solid var(--ln);cursor:default}
.stile .stl{font-size:12px;color:var(--mu);font-weight:600}
.stile .sv{font-size:24px;font-weight:700;letter-spacing:-.02em;margin:2px 0 4px;font-variant-numeric:tabular-nums}
.stile .ss{display:flex;gap:6px;align-items:center;font-size:11.5px;color:var(--mu);min-height:16px;flex-wrap:wrap}
.sdel{display:inline-flex;align-items:center;gap:2px;font-weight:650}
.sdel svg{width:11px;height:11px}
.sdel.sup{color:var(--gd)}
.sdel.sdn{color:var(--bad)}
.sgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));column-gap:16px}
.sgrid.three{grid-template-columns:repeat(auto-fit,minmax(210px,1fr))}
.sgrid.three .sbr{grid-template-columns:minmax(0,1fr) auto auto;grid-template-areas:'n v p' 'b b b';row-gap:6px}
.sgrid.three .snm{grid-area:n}.sgrid.three .sbt{grid-area:b}.sgrid.three .sbr b{grid-area:v}.sgrid.three .spc{grid-area:p}
.sbr{display:grid;grid-template-columns:minmax(0,2fr) minmax(50px,1fr) auto auto;align-items:center;gap:10px;padding:7px 0;border-top:1px solid var(--ln);font-size:13px;cursor:default}
.adm h2+.sbr,.adm .arow+.sbr{border-top:0}
.snm{display:flex;flex-direction:column;min-width:0}
.snm .t,.snm .sub{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.snm .sub{font-size:11.5px}
.sbt{height:8px;border-radius:4px;background:var(--p2);overflow:hidden}
.sbt i{display:block;height:100%;border-radius:0 4px 4px 0;background:var(--ac)}
.sbr b{font-variant-numeric:tabular-nums;font-weight:650;text-align:right;min-width:34px}
.sbr .spc{font-size:11.5px;color:var(--mu);min-width:34px;text-align:right;font-variant-numeric:tabular-nums}
.sbr:hover .sbt i{filter:brightness(1.15)}
.sempty{padding:6px 0}
.snote{margin-top:10px;font-size:12px}
.scol{position:relative;padding-top:18px}
.smax{position:absolute;top:0;left:0;font-size:11px;color:var(--mu);font-variant-numeric:tabular-nums}
.sbars{display:flex;align-items:flex-end;gap:2px;height:var(--h);border-top:1px dashed var(--ln);border-bottom:1px solid var(--p3)}
.sbw{flex:1;height:100%;display:flex;align-items:flex-end;min-width:0;cursor:default}
.sbw i{display:block;width:100%;border-radius:4px 4px 0 0;background:var(--ac)}
.sbw:hover i{filter:brightness(1.2)}
.sxl{display:flex;justify-content:space-between;margin-top:6px;font-size:11px;color:var(--mu)}
.srate{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.srate span{display:inline-flex;gap:6px;align-items:center;padding:4px 10px;border-radius:9px;background:var(--p2);font-size:12px;font-variant-numeric:tabular-nums}
.srate b{color:var(--wn);font-weight:400;letter-spacing:-1px}
.sttip{position:fixed;z-index:90;pointer-events:none;padding:6px 9px;border-radius:8px;background:var(--p3);color:var(--tx);font-size:12px;line-height:1.35;box-shadow:0 6px 20px rgba(0,0,0,.35);max-width:320px;transform:translate(-50%,calc(-100% - 8px))}
@media (max-width:560px){.sbr{grid-template-columns:minmax(0,1.5fr) minmax(36px,1fr) auto}.sbr .spc{display:none}.stile .sv{font-size:21px}}
.adraft{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;margin-bottom:14px;background:color-mix(in srgb,var(--wn) 14%,transparent);border:1px solid color-mix(in srgb,var(--wn) 45%,transparent)}
.adrop{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:18px;margin-top:12px;border-radius:12px;border:2px dashed var(--p3);text-align:center;cursor:pointer;color:var(--mu)}
.adrop:hover{border-color:var(--ac)}
.adrop.pulse{border-color:var(--ac);box-shadow:0 0 0 4px color-mix(in srgb,var(--ac) 25%,transparent)}
.adm .adrop input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
.adrop b{color:var(--tx)}
.adrop svg{width:16px;height:16px;vertical-align:-3px;margin-right:4px}
.afiles{font-size:12px;color:var(--act);font-weight:600}
.acat{border-top:1px solid var(--ln);padding:12px 0 6px}
.acath{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.acath .ssi{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;color:#0b0a10;flex:none}
.acath .ssi svg{width:17px;height:17px}
.acat .ares{margin-left:42px;flex-wrap:wrap}
.acat .ares.akey{margin-left:74px;border-top-style:dashed}
.akey .chip{display:inline-flex;align-items:center;gap:4px}
.akey .chip svg,.btn.sm svg{width:13px;height:13px}
.adrop.akd{padding:12px;margin-top:8px;border-width:1px}
.aempty{padding:6px 0 4px 42px}
.btn.sm{padding:5px 10px;font-size:12px}
.btn.danger{background:var(--bad);color:#fff}
.btn svg{width:14px;height:14px;vertical-align:-2px;margin-right:4px}
.adm .ares select{height:28px;min-width:0;width:auto;font-size:12px;padding:0 6px}
.adm .ares input.grow:not([type=checkbox]):not([type=color]):not([type=file]),.adm .acath input.grow:not([type=checkbox]):not([type=color]):not([type=file]){flex:1 1 200px;height:30px}
.adm .arow>input:not([type=checkbox]):not([type=color]):not([type=file]):not([type=datetime-local]){flex:1 1 180px}
.adm .arow>input.wide:not([type=checkbox]):not([type=color]):not([type=file]){flex:3 1 280px}
.adm .arow>.abfield{display:flex;flex-direction:column;gap:5px;flex:1 1 180px;min-width:0}
.adm .arow>.abfield.wide{flex:3 1 280px}
.adm .abfield-head{display:flex;align-items:center;justify-content:space-between;gap:8px;color:var(--mu);font-size:12px}
.adm .abfield input{width:100%;flex:0 0 auto}
.adm .abcount{font-variant-numeric:tabular-nums;white-space:nowrap}
.adm .abcount[data-limit-state="full"]{color:var(--wn)}
.adm .abcount[data-limit-state="over"]{color:var(--bad)}
.adm .abfield input[aria-invalid="true"]{border-color:var(--bad)}

.ares.dim .t{opacity:.55}
.ares .grow .chip{flex:none}
a.ares:hover .t{color:var(--act)}
.gthumb{width:34px;height:34px;border-radius:9px;overflow:hidden;flex:none;display:grid;place-items:center;font-weight:800;color:#fff;font-size:14px}
.gthumb img{width:100%;height:100%;object-fit:cover}
.asteps{margin:10px 0 4px 20px;display:flex;flex-direction:column;gap:6px;font-size:13px}
.asteps a{color:var(--act);text-decoration:underline}
.bd.lib{background:var(--bg);backdrop-filter:none;animation:none}
.bd.lib .win{width:calc(100vw / var(--z,1));height:calc(100vh / var(--z,1));border:0;border-radius:0;box-shadow:none;animation:none}
.bd.lib [data-act="close"],.bd.lib [data-act="checkupd"],.bd.lib .ver,.bd.lib .qsw,.bd.lib .sched{display:none}
.sbl{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:10px}
.sbl .cupd{margin-top:0;gap:5px}
.cupd.on{color:var(--tx)}
.ib.sset{display:none}
.bd.cd-full .win{width:calc(100vw / var(--z,1));height:calc(100vh / var(--z,1));border:0;border-radius:0}
.bd.th-light{--bg:#f6f4fa;--p1:#fff;--p2:#f0edf6;--p3:#e4dfee;--ln:#e0dbe9;--tx:#17141f;--mu:#625b70;--gd:#16955a;--wn:#c47f0a;--bad:#d63f5a;--act:color-mix(in srgb,var(--ac) 58%,#000)}
.bd.th-light .win{box-shadow:0 30px 80px rgba(0,0,0,.28)}
.bd.th-light .adm select,.bd.th-light .adm input[type=datetime-local]{color-scheme:light}
.bd.th-mid{--bg:#000;--p1:#0b0a0f;--p2:#131119;--p3:#1d1a24;--ln:#1b1922}
.bd.cd-still,.bd.cd-still *{animation:none!important;transition:none!important}
.bd.cd-blur .gr,.bd.cd-blur .gtile .v,.bd.cd-blur .cg,.bd.cd-blur .row .bar,.bd.cd-blur .cc .bar,.bd.cd-blur .pts{filter:blur(7px);transition:filter .15s}
.bd.cd-blur .gr:hover,.bd.cd-blur .gtile:hover .v,.bd.cd-blur .cg:hover,.bd.cd-blur .row:hover .bar,.bd.cd-blur .cc:hover .bar,.bd.cd-blur .pts:hover{filter:none}
.bd.tl-s .tgrid{grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:10px}
.bd.tl-l .tgrid{grid-template-columns:repeat(auto-fill,minmax(176px,1fr));gap:16px}
.sset-c{margin-bottom:16px}
.srow,.stog{display:flex;align-items:center;gap:16px;padding:12px 0;border-top:1px solid var(--ln)}
.card h2+.srow,.card h2+.stog{border-top:0;padding-top:4px}
.srow>.grow .sub,.stog>.grow .sub{display:block;margin-top:1px}
.stog{cursor:pointer}
.stog input{position:absolute;opacity:0;width:1px;height:1px}
.stog i{position:relative;flex:none;width:40px;height:23px;border-radius:12px;background:var(--p3);transition:background .15s}
.stog i::after{content:'';position:absolute;top:3px;left:3px;width:17px;height:17px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .15s}
.stog input:checked+i{background:var(--ac)}
.stog input:checked+i::after{transform:translateX(17px)}
.stog input:focus-visible+i{outline:2px solid var(--ac);outline-offset:2px}
.srow .seg.mini{flex-wrap:wrap;justify-content:flex-end}
.srow .sws{justify-content:flex-end}
.thms{display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end}
.thc{all:unset;box-sizing:border-box;cursor:pointer;width:92px;border-radius:12px;border:2px solid var(--ln);overflow:hidden;font-size:12px;font-weight:650;text-align:center;color:var(--tx)}
.thc.on{border-color:var(--ac)}
.thc .pv{display:flex;gap:4px;height:44px;padding:6px}
.thc .pv i{flex:1;border-radius:5px}
.thc .pv i:first-child{flex:.45}
.thc span{display:block;padding:5px 0 6px}
.sacts{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
@media (max-width:780px){
.ib.sset{display:grid}
.upd,.sset-c h2 span{display:none}
.srow{flex-wrap:wrap}
.win{grid-template-columns:1fr;grid-template-rows:auto 1fr;width:calc(100vw / var(--z,1));height:calc(100vh / var(--z,1));border-radius:0}
.sb{flex-direction:row;padding:8px;border-right:0;border-bottom:1px solid var(--ln);overflow-x:auto}
.brand,.sbf{display:none}.nav{flex-direction:row}
.tiles{grid-template-columns:repeat(2,minmax(0,1fr))}.cols{grid-template-columns:minmax(0,1fr)}
.calh{display:none}.cal{grid-template-columns:repeat(2,minmax(0,1fr))}
.hd h1,.omni>.kbd{display:none}
.sb .omni{flex:1 0 150px;margin:0 6px 0 0;height:34px}
.due{min-width:0}.ct{padding:16px}
}
.win{position:relative}
.upd-ov{position:absolute;inset:0;z-index:40;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:24px;box-sizing:border-box;text-align:center;overflow:auto;background:var(--bg);color:var(--tx);animation:cdfade .22s ease both}
.upd-ov.out{animation:cdfade .2s ease reverse both}
@keyframes cdfade{from{opacity:0}to{opacity:1}}
.upd-ov{background:var(--p1);gap:12px}
.upd-logo{width:88px;height:88px;border-radius:22px;display:grid;place-items:center;color:#0b0a10;background:linear-gradient(135deg,var(--ac),color-mix(in srgb,var(--ac) 35%,#e2559b));box-shadow:0 12px 30px rgba(0,0,0,.35);margin-bottom:4px}
.upd-logo svg{width:42px;height:42px}
.upd-t{font-size:17px;font-weight:700}
.upd-new{max-width:430px;margin:0;color:var(--mu);font-size:13px;line-height:1.5}
.upd-bar{width:min(320px,80%);height:8px;border-radius:999px;background:var(--p3);overflow:hidden;margin-top:4px}
.upd-fill{height:100%;width:0;border-radius:inherit;background:var(--ac);transition:width .25s ease}
.upd-ov.err .upd-fill{background:var(--bad)}
.upd-row{font-size:12px;color:var(--mu);font-variant-numeric:tabular-nums;min-height:1em}
.bd.updating .sb{pointer-events:none;opacity:.55}
.cd-toast{position:absolute;left:50%;bottom:22px;transform:translateX(-50%);z-index:70;max-width:min(560px,92vw);display:flex;gap:12px;align-items:center;padding:12px 16px;border-radius:14px;background:linear-gradient(135deg,rgba(124,92,255,.95),rgba(232,121,249,.92));color:#fff;font-size:14px;line-height:1.4;box-shadow:0 18px 50px rgba(124,92,255,.45);animation:cdtoast 5.6s ease both}
.cd-toast b{display:block;font-size:15px}
.alr-ov{--alc:var(--ac);position:absolute;inset:0;z-index:60;display:grid;place-items:center;padding:24px;box-sizing:border-box;overflow:auto;background:color-mix(in srgb,var(--bg) 62%,transparent);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);animation:cdfade .2s ease both}
.alr-ov.crit{--alc:var(--bad);background:radial-gradient(60% 55% at 50% 45%,color-mix(in srgb,var(--bad) 16%,transparent),transparent 75%),color-mix(in srgb,var(--bg) 84%,transparent)}
.alr-ov.out{animation:cdfade .18s ease reverse both}
.alr{position:relative;width:min(440px,100%);padding:22px 22px 18px;border-radius:18px;background:var(--p1);border:1px solid var(--ln);box-shadow:0 24px 70px rgba(0,0,0,.45);text-align:left;outline:none;animation:alrin .32s cubic-bezier(.2,1.2,.4,1) both}
.alr-ov.crit .alr{border-color:color-mix(in srgb,var(--bad) 55%,var(--ln));box-shadow:0 0 0 4px color-mix(in srgb,var(--bad) 12%,transparent),0 24px 70px rgba(0,0,0,.55)}
.alr-ov.crit .alr::before{content:"";position:absolute;left:22px;right:22px;top:-1px;height:3px;border-radius:0 0 3px 3px;background:var(--bad)}
.alr-ov.out .alr{animation:none}
.alr.nudge{animation:alrnudge .38s ease}
@keyframes alrin{from{opacity:0;transform:translateY(14px) scale(.97)}}
@keyframes alrnudge{20%{transform:translateX(-7px)}45%{transform:translateX(6px)}70%{transform:translateX(-3px)}}
.alr-hd{display:flex;align-items:center;gap:10px;margin-bottom:14px;padding-right:34px}
.alr-ic{width:36px;height:36px;border-radius:11px;display:grid;place-items:center;flex:none;color:var(--alc);background:color-mix(in srgb,var(--alc) 16%,transparent)}
.alr-ov.crit .alr-ic{color:#fff;background:var(--bad)}
.alr-k{font-size:12px;font-weight:650;color:var(--mu)}
.alr-ov.crit .alr-k{color:var(--bad);text-transform:uppercase;letter-spacing:.09em;font-size:11.5px;font-weight:750}
.alr-x{all:unset;cursor:pointer;position:absolute;top:14px;right:14px;width:32px;height:32px;border-radius:9px;display:grid;place-items:center;color:var(--mu)}
.alr-x:hover{color:var(--tx);background:var(--p2)}
.alr-x:focus-visible{outline:2px solid var(--ac)}
.alr-t{margin:0 0 6px;font-size:19px;line-height:1.3;font-weight:700;letter-spacing:-.01em;overflow-wrap:anywhere}
.alr-m{margin:0;font-size:14.5px;line-height:1.55;color:color-mix(in srgb,var(--tx) 82%,var(--mu));white-space:pre-line;overflow-wrap:anywhere;max-height:min(46vh,340px);overflow:auto}
.alr-cta{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:8px;margin-top:20px}
.alr-cta .btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:38px;box-sizing:border-box;padding:0 16px}
.alr-cta .btn svg{width:15px;height:15px}
.alr-cta .btn:focus-visible{outline:2px solid var(--tx);outline-offset:2px}
.alr-ov.crit .alr-ok{background:var(--bad);color:#fff;position:relative;overflow:hidden;min-width:136px}
.alr-ok[disabled]{cursor:default}
.alr-ov.crit .alr-ok[disabled]{background:color-mix(in srgb,var(--bad) 35%,var(--p2));color:color-mix(in srgb,#fff 70%,var(--mu))}
.alr-ok .alr-fill{position:absolute;inset:0;background:var(--bad);transform-origin:left;transform:scaleX(0);animation:alrfill var(--wait,1.6s) linear forwards}
.alr-ok span{position:relative}
@keyframes alrfill{to{transform:scaleX(1)}}
.cin-ov{position:absolute;inset:0;z-index:90;display:grid;place-items:center;padding:24px;box-sizing:border-box;overflow:auto;border-radius:inherit;background:radial-gradient(70% 60% at 50% 42%,color-mix(in srgb,var(--ac) 9%,transparent),transparent 72%),var(--solid,var(--bg))}
.cin-wait{display:flex;flex-direction:column;align-items:center;gap:14px;color:var(--mu);font-size:13px;animation:cdfade .3s ease .3s both}
.cin-wait .cin-lg{width:46px;height:46px;border-radius:14px;color:#fff;animation:cinb 1.6s ease-in-out infinite}
.cin-wait .cin-lg svg{width:24px;height:24px}
@keyframes cinb{50%{opacity:.55;transform:scale(.94)}}
.cin{animation:alrin .32s cubic-bezier(.2,1.2,.4,1) both}
.cin .alr-ic{color:var(--bad);background:color-mix(in srgb,var(--bad) 14%,transparent)}
.cin .alr-t{font-size:20px}
.cin-code{margin:14px 0 0;font-size:12.5px;color:var(--mu);font-variant-numeric:tabular-nums}
.cin-code b{color:var(--tx);font:650 13px/1 ui-monospace,Menlo,monospace;letter-spacing:.06em;margin-left:4px}
.tch{max-width:760px}
.tch h3{margin:22px 0 4px;font-size:15.5px}
.tch p{margin:6px 0;line-height:1.55}
.tch-addr{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:10px 0 6px;padding:11px 12px 11px 14px;border:1px solid var(--ln);border-radius:12px;background:var(--p2)}
.tch-addr code{flex:1 1 220px;font:600 15px/1.35 ui-monospace,Menlo,monospace;color:var(--act,var(--ac));overflow-wrap:anywhere}
.tch-addr .btn,.tch .arow .btn{display:inline-flex;align-items:center;gap:6px}
.tch-addr .btn svg,.tch .arow .btn svg{width:14px;height:14px}
.gmoff .btn{display:inline-flex;align-items:center;gap:7px;margin-top:6px}
.gmoff .btn svg{width:15px;height:15px}
.cd-still .cin-wait,.cd-still .cin-wait .cin-lg,.cd-still .cin{animation:none}
@media (max-width:560px){.cin-ov{padding:16px}}
.alr-pv{margin:12px 0 0;font-size:11.5px;color:var(--mu);text-align:center}
.cd-still .alr,.cd-still .alr.nudge,.cd-still .alr-ov{animation:none}
@media (max-width:560px){.alr-ov{padding:16px;align-items:end}.alr{padding:20px 18px 16px}.alr-cta .btn{flex:1 1 auto}}
.akind{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px}
.akind button{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:auto 1fr;column-gap:10px;row-gap:2px;align-items:center;padding:12px;border-radius:12px;background:var(--bg);border:1px solid var(--ln);color:var(--tx)}
.akind button:hover{border-color:var(--p3)}
.akind button.on{border-color:var(--ac);background:color-mix(in srgb,var(--ac) 9%,var(--bg))}
.akind button.crit.on{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 9%,var(--bg))}
.akind button:focus-visible{outline:2px solid var(--ac);outline-offset:2px}
.akind .ak-ic{grid-row:span 2;width:32px;height:32px;border-radius:10px;display:grid;place-items:center;color:var(--ac);background:color-mix(in srgb,var(--ac) 15%,transparent)}
.akind .crit .ak-ic{color:var(--bad);background:color-mix(in srgb,var(--bad) 15%,transparent)}
.akind b{font-size:13.5px}
.akind small{font-size:12px;line-height:1.4;color:var(--mu)}
.adm textarea.amsgbox{height:110px;font:13px/1.5 Geist,system-ui,sans-serif;white-space:pre-wrap;resize:vertical}
.bd.th-light .alr-ov{background:color-mix(in srgb,var(--bg) 55%,transparent)}
.bd.th-light .alr{box-shadow:0 24px 70px rgba(30,20,60,.2)}
@keyframes cdtoast{0%{opacity:0;transform:translate(-50%,20px)}8%,88%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,10px)}}
.asgtop .grow{flex:1}
.ctabs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;max-width:100%;margin:2px 0 14px}
.ctabs::-webkit-scrollbar{display:none}
.ctabs button{white-space:nowrap;flex:none}
.ctools{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:-4px 0 14px}
.btn.sm{padding:5px 11px;font-size:12px}
.mod{margin-bottom:14px}
.mhd{display:flex;align-items:center;gap:10px;margin:-2px 0 6px}
.mhd .t{font-weight:700;font-size:15px;white-space:normal}
.msub{padding:12px 8px 4px;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--mu)}
.mic{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;flex:none;background:var(--p2);color:var(--act)}
.mic svg{width:16px;height:16px}
.mck{width:20px;height:20px;border-radius:50%;flex:none;border:2px solid var(--ln);display:grid;place-items:center;box-sizing:border-box}
.mck.on{background:var(--gd);border-color:var(--gd);color:#0b0a10}
.mck svg{width:12px;height:12px}
.row .t .gnew{display:inline-block;margin:0 7px 1px 0;vertical-align:middle}
.dents{display:flex;flex-direction:column}
.dents>.dent+.dent{border-top:1px solid var(--ln);margin-top:4px;padding-top:4px}
.dent .dent{margin:2px 0 0 18px;padding-left:14px;border-left:2px solid var(--ln)}
.dent .dent.flat{margin-left:0;padding-left:0;border-left:0}
.dent .cmt{border-top:0}
.dreply{margin-top:14px}
.afiles{margin-top:10px}
.fprev{height:min(72vh,720px);border-radius:16px;overflow:hidden;border:1px solid var(--ln);background:#fff}
.fprev iframe{width:100%;height:100%;border:0;display:block}
.fprev.fview{background:#e9ebef}.fprev .fpnone{height:100%;display:grid;place-items:center;background:var(--p1)}
.fprev.fimg{height:auto;background:var(--p1);display:grid;place-items:center;padding:12px}
.fprev.fimg img{max-width:100%;max-height:72vh;border-radius:10px;display:block}
.fprev.fmed{height:auto;background:#000}
.fprev.fmed video{width:100%;max-height:72vh;display:block}
.fgo{display:grid;color:var(--mu);transform:rotate(-90deg)}
.fgo svg{width:16px;height:16px}
.fpath{display:flex;align-items:center;gap:10px;margin:0 0 10px;font-weight:600}
.ppl{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px}
.pp{display:flex;align-items:center;gap:10px;padding:8px;border-radius:12px;background:var(--p2);min-width:0}
.pp .t{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bd.glass .fprev{border-color:var(--gb);border-radius:22px;box-shadow:var(--sh)}
.bd.glass .pp{border-radius:14px}
.bd.glass .mic{border-radius:10px}
.bd.glass{--glint:rgba(255,255,255,.17)}
.bd.glass.th-light{--glint:rgba(255,255,255,.95)}
.bd.glass .lensed{position:relative;isolation:isolate}
.bd.glass cb-lens{position:absolute;left:0;top:0;z-index:-1;display:block;pointer-events:none;border-radius:12px;transform-origin:50% 50%}
.bd.glass .seg>cb-lens{border-radius:999px}
.bd.glass .lhov{opacity:0;background:radial-gradient(150px circle at var(--mx,50%) var(--my,50%),color-mix(in srgb,var(--tx) 9%,transparent),transparent 75%),color-mix(in srgb,var(--tx) 6%,transparent);transition:opacity .28s ease}
.bd.glass .lhov.show{opacity:1}
.bd.glass .lsel{background:var(--sel);box-shadow:inset 0 1px 0 var(--hi),inset 0 0 0 1px var(--gb),0 4px 14px -6px rgba(0,0,0,.35);transition:scale .5s cubic-bezier(.34,1.56,.64,1),opacity .25s,background .3s,box-shadow .3s}
.bd.glass .lsel::after{content:'';position:absolute;inset:0;border-radius:inherit;background:radial-gradient(90px circle at var(--mx,50%) var(--my,0%),var(--glint),transparent 70%);opacity:0;transition:opacity .3s}
.bd.glass .lsel.glow::after,.bd.glass .lsel.lift::after{opacity:1}
.bd.glass .lsel.off{opacity:0}
.bd.glass .lsel.lift{scale:1.05 1.16;background:color-mix(in srgb,var(--sel) 60%,transparent);box-shadow:inset 0 0 0 1px rgba(255,255,255,.34),inset 0 1.5px 1px -.5px rgba(255,255,255,.75),inset 0 -1.5px 1px -.5px rgba(255,255,255,.3),inset 7px 0 12px -9px rgba(255,255,255,.45),inset -7px 0 12px -9px rgba(255,255,255,.45),0 14px 34px -10px rgba(0,0,0,.5)}
.bd.glass .seg>.lsel.lift{scale:1.08}
.bd.glass .nav>.lsel.lift{scale:1.03 1.07}
.bd.glass .nav.lensed>button,.bd.glass .seg.lensed>button{background:transparent!important;box-shadow:none!important;transition:color .25s}
.bd.glass .nav.lensed>button.lit,.bd.glass .seg.lensed>button.lit{color:var(--tx)}
.bd.glass .card.lensed a.row:hover,.bd.glass .card.lensed .row.click:hover{background:transparent}
.bd.glass:not(.cd-still) :is(.btn,.ib,a.row,.row.click,.cc,.ccard,.oit,.atabs button,.sbar button){transition:transform .6s cubic-bezier(.34,1.56,.64,1),background .25s,box-shadow .25s,border-color .25s,color .25s,filter .25s}
.bd.glass:not(.cd-still) .prs{transform:translate(var(--dx,0px),var(--dy,0px)) scale(var(--ps,.95))!important;transition:transform .18s cubic-bezier(.2,.9,.3,1),background .25s,box-shadow .25s!important}
.bd.glass .prs:is(a.row,.row.click,.oit){--ps:.985}
.bd.glass .prs:is(.cc,.gt,.ccard){--ps:.975}
.bd.glass :is(.btn,.ib,.cc,.ccard){position:relative;--gr:70px}
.bd.glass :is(.cc,.ccard){--gr:240px}
.bd.glass:not(.cd-still) :is(.btn,.ib,.cc,.ccard)::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:radial-gradient(var(--gr) circle at var(--mx,50%) var(--my,0%),var(--glint),transparent 72%);opacity:0;transition:opacity .3s}
.bd.glass:not(.cd-still) :is(.btn,.ib,.cc,.ccard):hover::after{opacity:1}
.bd.glass .stog i{transition:background .3s}
.bd.glass .stog i::after{transition:transform .5s cubic-bezier(.34,1.56,.64,1),width .35s cubic-bezier(.34,1.56,.64,1)}
.bd.glass:not(.cd-still) .stog:active i::after{width:25px}
.bd.glass:not(.cd-still) .stog:active input:checked+i::after{transform:translateX(9px)}
@media (max-width:780px){.fprev{height:62vh}}
.tin{display:grid;gap:10px;margin-top:12px}
.tin .seg{margin:0}
.tfield{display:grid;gap:10px;align-content:start}
.tfield.fill{min-height:190px}
.tinp{box-sizing:border-box;width:100%;margin:0;font:inherit;font-size:14px;line-height:1.5;color:var(--tx);background:var(--p2);border:1px solid var(--ln);border-radius:12px;padding:10px 12px;outline:none;resize:vertical;transition:border-color .18s,box-shadow .18s,background .18s}
.tinp::placeholder{color:var(--mu)}
.tinp:focus{border-color:color-mix(in srgb,var(--ac) 60%,var(--ln));box-shadow:0 0 0 4px color-mix(in srgb,var(--ac) 16%,transparent)}
.tinp:disabled{opacity:.6}
textarea.tinp{min-height:150px}
.dbox textarea.tinp{min-height:88px}
.tinp.sm{font-size:13px;padding:8px 12px}
.tmeta{text-align:right;margin-top:-6px}
.tdrop{position:relative;display:grid;justify-items:center;align-content:center;gap:4px;min-height:150px;box-sizing:border-box;padding:20px 14px;border:1.5px dashed color-mix(in srgb,var(--mu) 45%,transparent);border-radius:14px;color:var(--mu);font-size:13px;text-align:center;cursor:pointer;transition:border-color .18s,background .18s,transform .3s cubic-bezier(.34,1.56,.64,1)}
.tdrop svg{width:20px;height:20px;color:var(--act)}
.tdrop b{color:var(--tx);font-weight:650}
.tdrop u{color:var(--act);text-underline-offset:2px}
.tdrop:hover,.tdrop:focus-within{border-color:var(--act);background:color-mix(in srgb,var(--ac) 7%,transparent)}
.tdrop.over{border-color:var(--act);background:color-mix(in srgb,var(--ac) 14%,transparent);transform:scale(1.015)}
.tdrop.off{pointer-events:none;opacity:.55}
.tdrop.has{min-height:0;padding:11px 14px;grid-auto-flow:column;justify-content:center;gap:8px}
.tdrop.has svg{width:16px;height:16px}
.tdrop input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
.tfile{display:flex;align-items:center;gap:10px;padding:7px 7px 7px 11px;border-radius:11px;background:var(--p2);animation:tpop .35s cubic-bezier(.34,1.56,.64,1)}
.tfile>svg{width:16px;height:16px;color:var(--mu);flex:none}
.tfile .ib{width:28px;height:28px;background:transparent}
.tfile .ib svg{width:14px;height:14px}
.tbtns{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap}
.tbtns .btn,.btn.tagain{display:inline-flex;align-items:center;gap:7px}
.tbtns .btn svg,.btn.tagain svg{width:14px;height:14px}
.tconf{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:12px 12px 12px 14px;border-radius:14px;background:color-mix(in srgb,var(--ac) 12%,var(--p2));border:1px solid color-mix(in srgb,var(--ac) 35%,transparent);animation:tpop .4s cubic-bezier(.34,1.56,.64,1)}
.tconf b{font-size:14px}
.tconf .grow{min-width:180px}
.tconf .tbtns{margin-left:auto}
.tsend{display:grid;gap:7px}
.tbar{height:6px;border-radius:99px;background:var(--p3);overflow:hidden}
.tbar i{display:block;height:100%;width:0;border-radius:inherit;background:var(--ac);transition:width .3s ease}
.tbar.run i{width:40%;animation:trun 1.1s ease-in-out infinite}
.terr{font-size:13px;line-height:1.45;color:var(--bad);padding:8px 11px;border-radius:10px;background:color-mix(in srgb,var(--bad) 12%,transparent)}
.tok{display:flex;align-items:center;gap:8px;padding:9px 12px;margin-bottom:10px;border-radius:11px;background:color-mix(in srgb,var(--gd) 14%,transparent);color:var(--gd);font-weight:600;font-size:13px;animation:tpop .4s cubic-bezier(.34,1.56,.64,1)}
.tnote{margin-top:2px}
.tnote a{color:var(--act);text-decoration:underline;text-underline-offset:2px}
.dact{margin-top:4px;display:flex;flex-wrap:wrap;gap:4px 16px}
.lnk{all:unset;cursor:pointer;font-size:12px;font-weight:650;color:var(--mu);padding:2px 0;transition:color .15s}
.dbox.ed{margin-top:6px}
.dent .tconf{margin-top:8px}
.dtools{display:flex;align-items:center;flex-wrap:wrap;gap:8px 14px;margin:0 0 12px}
.dsrch{position:relative;flex:1 1 220px;min-width:170px;display:flex;align-items:center}
.dsrch>svg{position:absolute;left:11px;width:14px;height:14px;color:var(--mu);pointer-events:none}
.dsrch .tinp{padding-left:32px;padding-right:36px}
.dsrch .ib{position:absolute;right:4px}
.dtools .seg{margin:0}
.dnewall{display:inline-flex;align-items:center;gap:10px}
.dlike{display:inline-flex;align-items:center;gap:5px}
.dlike svg{width:13px;height:13px;transition:transform .2s cubic-bezier(.34,1.56,.64,1)}
.dlike.on{color:var(--bad)}
.dlike.on svg{fill:currentColor;transform:scale(1.12)}
.dlike.ro{font-size:12px;font-weight:650;color:var(--mu)}
.cmt .t .chip{margin-left:6px;vertical-align:1px;font-size:10.5px;padding:1px 7px}
.dnew{transition:opacity .8s}
.dnew.gone{opacity:0}
.ddel{padding:10px 0}
.ddel .lnk{margin-left:6px}
.dqn{margin:0 0 4px}
.derr{margin-bottom:10px}
.btn.dbad{background:var(--bad);color:#fff}
.btn.dsub.on{color:var(--act)}
.btn.datt{position:relative;overflow:hidden;display:inline-flex;align-items:center;gap:7px;margin-right:auto}
.btn.datt svg{margin:0}
.btn.datt input{position:absolute;inset:0;opacity:0;cursor:pointer;font-size:0}
.lnk:hover,.lnk:focus-visible{color:var(--act)}
.dbox{display:grid;gap:8px}
.dbox.inl{margin:2px 0 12px 42px}
.dent.fresh>.cmt{border-radius:12px;animation:tfresh 3s ease}
@keyframes tpop{0%{opacity:0;transform:translateY(4px) scale(.98)}100%{opacity:1;transform:none}}
@keyframes trun{0%{transform:translateX(-100%)}100%{transform:translateX(260%)}}
@keyframes tfresh{0%,45%{background:color-mix(in srgb,var(--ac) 16%,transparent)}100%{background:transparent}}
.bd.cd-still .tfile,.bd.cd-still .tconf,.bd.cd-still .tok,.bd.cd-still .dent.fresh>.cmt{animation:none}
@media (max-width:780px){.dbox.inl{margin-left:0}}
@media (min-width:781px) and (max-width:1020px){.cols{grid-template-columns:minmax(0,1fr)}.tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}
.bd.glass{--g1:rgba(255,255,255,.095);--g2:rgba(255,255,255,.045);--gb:rgba(255,255,255,.11);--hi:rgba(255,255,255,.16);--sel:rgba(255,255,255,.13);--pop:rgba(28,26,38,.74);--solid:#15131d;--sh:0 12px 32px -14px rgba(0,0,0,.6);
--bg:rgba(255,255,255,.04);--p1:rgba(255,255,255,.065);--p2:rgba(255,255,255,.085);--p3:rgba(255,255,255,.15);--ln:rgba(255,255,255,.09);--tx:#f5f5f7;--mu:rgba(235,235,245,.6);--gd:#30d158;--wn:#ff9f0a;--bad:#ff453a;
--wall:radial-gradient(62% 58% at 8% 4%,color-mix(in srgb,var(--ac) 55%,transparent),transparent 66%),radial-gradient(50% 54% at 96% 10%,rgba(64,140,255,.4),transparent 66%),radial-gradient(60% 64% at 86% 100%,rgba(255,84,160,.36),transparent 66%),radial-gradient(46% 50% at 12% 104%,rgba(255,168,84,.24),transparent 66%),radial-gradient(40% 40% at 50% 55%,rgba(90,200,250,.08),transparent 70%),linear-gradient(160deg,#151223,#0b0a12 55%,#110e19);
background:radial-gradient(50% 45% at 20% 15%,color-mix(in srgb,var(--ac) 14%,transparent),transparent 70%),rgba(6,5,10,.38);backdrop-filter:blur(22px) saturate(1.4);
font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","SF Pro Display",Inter,"Segoe UI Variable",system-ui,sans-serif;letter-spacing:-.005em}
.bd.glass.th-light{--g1:rgba(255,255,255,.82);--g2:rgba(255,255,255,.56);--gb:rgba(255,255,255,.7);--hi:rgba(255,255,255,.95);--sel:rgba(255,255,255,.92);--pop:rgba(250,250,253,.8);--solid:#f6f5fa;--sh:0 10px 30px -14px rgba(40,30,80,.28);
--bg:rgba(255,255,255,.55);--p1:rgba(255,255,255,.6);--p2:rgba(118,118,128,.1);--p3:rgba(118,118,128,.18);--ln:rgba(60,60,67,.12);--tx:#1d1d1f;--mu:rgba(60,60,67,.68);--gd:#248a3d;--wn:#b25000;--bad:#d70015;
--wall:radial-gradient(62% 58% at 8% 4%,color-mix(in srgb,var(--ac) 34%,transparent),transparent 66%),radial-gradient(48% 52% at 96% 12%,rgba(110,180,255,.42),transparent 66%),radial-gradient(58% 62% at 84% 100%,rgba(255,160,200,.45),transparent 66%),radial-gradient(44% 48% at 14% 102%,rgba(255,206,140,.42),transparent 66%),linear-gradient(160deg,#f3f1fa,#eceff7);
background:radial-gradient(50% 45% at 20% 15%,color-mix(in srgb,var(--ac) 12%,transparent),transparent 70%),rgba(235,235,242,.32)}
.bd.glass.th-mid{--g1:rgba(255,255,255,.07);--g2:rgba(255,255,255,.03);--gb:rgba(255,255,255,.09);--p1:rgba(255,255,255,.05);--p2:rgba(255,255,255,.07);--p3:rgba(255,255,255,.13);--pop:rgba(16,15,22,.8);--solid:#0b0a10;
--wall:radial-gradient(60% 55% at 8% 4%,color-mix(in srgb,var(--ac) 26%,transparent),transparent 66%),radial-gradient(46% 50% at 96% 12%,rgba(64,140,255,.16),transparent 66%),radial-gradient(56% 60% at 84% 100%,rgba(255,84,160,.14),transparent 66%),#050507}
.bd.glass .win{background:var(--wall);border:1px solid var(--gb);border-radius:28px;box-shadow:0 50px 120px -30px rgba(0,0,0,.65),inset 0 1px 0 var(--hi)}
.bd.glass.th-light .win{box-shadow:0 40px 100px -30px rgba(40,30,80,.38),inset 0 1px 0 var(--hi)}
.bd.glass.cd-full .win,.bd.glass.lib .win{border-radius:0;border:0;box-shadow:none}
.bd.glass.lib{background:var(--solid);backdrop-filter:none}
.bd.glass .sb{margin:10px 0 10px 10px;border-radius:22px;background:linear-gradient(180deg,var(--g1),var(--g2));border:1px solid var(--gb);box-shadow:inset 0 1px 0 var(--hi),var(--sh);padding:14px 10px;min-height:0;overflow:auto;scrollbar-width:none}
.bd.glass .sb::-webkit-scrollbar{display:none}
.bd.glass .logo,.bd.glass .upd-logo{box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 4px 12px -4px color-mix(in srgb,var(--ac) 70%,transparent)}
.bd.glass .nav button{border-radius:12px;padding:8px 11px;color:var(--tx);font-weight:500}
.bd.glass .nav button svg{color:var(--act);opacity:.9}
.bd.glass .nav button:hover{background:var(--p2)}
.bd.glass .nav button.on{background:var(--sel);font-weight:600;box-shadow:inset 0 1px 0 var(--hi),0 1px 3px rgba(0,0,0,.12)}
.bd.glass .badge{border-radius:999px}
.bd.glass .sched{border-radius:14px;background:var(--p2)}
.bd.glass .hd{border-bottom:0;padding:16px 22px 8px 24px}
.bd.glass .hd h1{font-size:22px;font-weight:700;letter-spacing:-.02em}
.bd.glass .ib{width:36px;height:36px;border-radius:50%;color:var(--tx);background:linear-gradient(180deg,var(--g1),var(--g2));box-shadow:inset 0 0 0 1px var(--gb),inset 0 1px 0 var(--hi),0 4px 12px -6px rgba(0,0,0,.4)}
.bd.glass .ib:hover{background:var(--p3)}
.bd.glass .ib.bx,.bd.glass .ib.rx{background:transparent;box-shadow:none}
.bd.glass .omni{border-radius:999px;background:var(--p2);border-color:transparent}
.bd.glass .omni:focus-within{background:var(--p3);border-color:color-mix(in srgb,var(--ac) 60%,transparent)}
.bd.glass .gmenu,.bd.glass .sttip{background:var(--pop);-webkit-backdrop-filter:blur(30px) saturate(1.8);backdrop-filter:blur(30px) saturate(1.8);border:1px solid var(--gb);border-radius:18px;box-shadow:inset 0 1px 0 var(--hi),0 24px 60px -12px rgba(0,0,0,.45)}
.bd.glass .oit{border-radius:11px}
.bd.glass .ct{padding:14px 22px 24px 24px}
.bd.glass .card,.bd.glass .cpan,.bd.glass .day,.bd.glass .req,.bd.glass .fcslim,.bd.glass .rep,.bd.glass .tdadd,.bd.glass .stile,.bd.glass .ccard,.bd.glass .alr,.bd.glass .fcf,.bd.glass .fcb{background:linear-gradient(180deg,var(--g1),var(--g2));border:1px solid var(--gb);box-shadow:inset 0 1px 0 var(--hi),var(--sh)}
.bd.glass .card,.bd.glass .cpan{border-radius:22px}
.bd.glass .card{padding:17px 19px}
.bd.glass .card.ch{border-left:1px solid var(--gb);background:radial-gradient(110% 150% at 0% 0%,color-mix(in srgb,var(--cc,var(--ac)) 26%,transparent),transparent 62%),linear-gradient(180deg,var(--g1),var(--g2))}
.bd.glass .day{border-radius:16px}
.bd.glass .day.today{border-color:color-mix(in srgb,var(--ac) 70%,transparent);box-shadow:inset 0 1px 0 var(--hi),0 0 0 1px color-mix(in srgb,var(--ac) 50%,transparent),var(--sh)}
.bd.glass .ev{border-radius:8px}
.bd.glass .req,.bd.glass .fcslim,.bd.glass .rep,.bd.glass .tdadd,.bd.glass .stile,.bd.glass .ccard{border-radius:18px}
.bd.glass .card h2{font-size:12px;letter-spacing:.06em}
.bd.glass .tile .v{font-weight:700;letter-spacing:-.03em}
.bd.glass .row{border-top-color:var(--ln)}
.bd.glass .btn{border-radius:999px;background:linear-gradient(180deg,var(--g1),var(--g2));box-shadow:inset 0 0 0 1px var(--gb),inset 0 1px 0 var(--hi),0 4px 12px -8px rgba(0,0,0,.45);font-weight:600}
.bd.glass .btn:hover{background:var(--p3)}
.bd.glass .btn.pri{background:linear-gradient(180deg,color-mix(in srgb,var(--ac) 78%,#fff),var(--ac));color:#0b0a10;box-shadow:inset 0 1px 0 rgba(255,255,255,.5),inset 0 0 0 1px color-mix(in srgb,var(--ac) 60%,#fff),0 6px 18px -8px color-mix(in srgb,var(--ac) 80%,transparent)}
.bd.glass .btn.pri:hover{filter:brightness(1.06)}
.bd.glass .seg{display:inline-flex;gap:2px;padding:3px;border-radius:20px;background:var(--p2);box-shadow:inset 0 1px 2px rgba(0,0,0,.12)}
.bd.glass .seg button{background:transparent;border-radius:999px;padding:6px 13px;color:var(--mu);font-weight:550;transition:background .18s,color .18s,box-shadow .18s}
.bd.glass .seg button:hover{color:var(--tx)}
.bd.glass .seg button.on{background:var(--sel);color:var(--tx);box-shadow:inset 0 1px 0 var(--hi),0 2px 8px -2px rgba(0,0,0,.3)}
.bd.glass .seg button.on b{color:var(--act);opacity:1}
.bd.glass .seg.mini button{padding:4px 11px}
.bd.glass .chip{border-radius:999px}
.bd.glass .bar{background:var(--p2)}
.bd.glass .ubar{border-radius:18px;background:linear-gradient(180deg,color-mix(in srgb,var(--ac) 20%,var(--g1)),color-mix(in srgb,var(--ac) 10%,var(--g2)));border:1px solid color-mix(in srgb,var(--ac) 30%,var(--gb));box-shadow:inset 0 1px 0 var(--hi),var(--sh)}
.bd.glass .ubar .uic{border-radius:50%}
.bd.glass .gt{border-radius:22px;box-shadow:0 0 0 1px var(--gb),0 10px 24px -12px rgba(0,0,0,.5)}
.bd.glass .gt:hover,.bd.glass .gt:focus-visible{box-shadow:0 0 0 2px var(--ac),0 18px 36px -12px rgba(0,0,0,.55)}
.bd.glass .gsearch{border-radius:999px;background:var(--p2);border-color:transparent}
.bd.glass .gload,.bd.glass .lic{background:var(--solid)}
.bd.glass .frame{border-radius:20px;border-color:var(--gb)}
.bd.glass .upd-ov{background:var(--pop);-webkit-backdrop-filter:blur(40px) saturate(1.6);backdrop-filter:blur(40px) saturate(1.6)}
.bd.glass .alr-ov{background:color-mix(in srgb,var(--solid) 40%,transparent);-webkit-backdrop-filter:blur(18px) saturate(1.4);backdrop-filter:blur(18px) saturate(1.4)}
.bd.glass .alr{background:var(--pop);-webkit-backdrop-filter:blur(30px) saturate(1.8);backdrop-filter:blur(30px) saturate(1.8);border-radius:26px}
.bd.glass .tabnote{background:var(--pop);-webkit-backdrop-filter:blur(24px) saturate(1.6);backdrop-filter:blur(24px) saturate(1.6);border-radius:999px}
.bd.glass .atabs button,.bd.glass .sbar button{border-radius:999px;background:var(--p2);border-color:transparent}
.bd.glass .atabs button.on{background:var(--ac);color:#0b0a10}
.bd.glass .thc{border-radius:16px}
.bd.glass .stog i{background:var(--p3);box-shadow:inset 0 1px 2px rgba(0,0,0,.15)}
.bd.glass .stog input:checked+i{background:var(--gd)}
.bd.glass .adm input:not([type=checkbox]):not([type=color]):not([type=file]),.bd.glass .adm textarea,.bd.glass .adm select,.bd.glass .fcimp input,.bd.glass .rate input{border-radius:12px;background:var(--p2);border-color:transparent}
.bd.glass .tdadd input[type=date]{border-radius:999px;background:var(--p2);border-color:transparent}
.bd.glass .afile{border-radius:14px}
.bd.glass .rrt,.bd.glass .rcm{border-radius:12px}
.bd.glass ::-webkit-scrollbar{width:10px;height:10px}
.bd.glass ::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--tx) 22%,transparent);border-radius:10px;border:3px solid transparent;background-clip:padding-box}
.bd.glass ::-webkit-scrollbar-track{background:transparent}
@media (max-width:780px){
.bd.glass .win{border-radius:0;border:0}
.bd.glass .sb{margin:8px 8px 0;border-radius:20px;padding:6px;overflow-x:auto;overflow-y:hidden}
.bd.glass .hd{padding:10px 14px 4px}
.bd.glass .ct{padding:12px 14px 18px}
}
.bd .spot{position:absolute;inset:0;z-index:70;display:flex;justify-content:center;align-items:flex-start;padding:clamp(64px,22vh,230px) 20px 20px;box-sizing:border-box;background:rgba(4,3,8,.3);animation:spfade .16s ease}
.bd .spot[hidden]{display:none}
.bd .spw{position:relative;width:min(680px,100%);max-height:100%;display:flex;flex-direction:column;border-radius:32px;overflow:hidden;color:#f4f3f8;background:linear-gradient(180deg,rgba(62,60,74,.52),rgba(26,25,33,.6));-webkit-backdrop-filter:blur(40px) saturate(2) brightness(1.08);backdrop-filter:blur(40px) saturate(2) brightness(1.08);border:1px solid rgba(255,255,255,.2);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),inset 0 -1px 0 rgba(255,255,255,.06),0 40px 100px -26px rgba(0,0,0,.8),0 0 0 .5px rgba(0,0,0,.55);animation:spgrow .3s cubic-bezier(.2,.9,.25,1.12);transition:border-radius .2s ease}
.bd .spw::before{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:radial-gradient(90% 120px at 18% 0,rgba(255,255,255,.13),transparent 70%),radial-gradient(60% 90px at 100% 100%,rgba(255,255,255,.05),transparent 70%)}
.bd .spw.has{border-radius:26px}
.bd .spbar{position:relative;display:flex;align-items:center;gap:14px;height:64px;padding:0 20px 0 23px;flex:none;cursor:text}
.bd .spbar .spi{display:grid;color:rgba(255,255,255,.5)}
.bd .spbar .spi svg{width:21px;height:21px}
.bd .spbar input{all:unset;flex:1;min-width:0;font-size:22px;line-height:1.2;letter-spacing:-.012em;color:#f6f5fa;caret-color:var(--act)}
.bd .spbar input::placeholder{color:rgba(255,255,255,.4)}
.bd .spot .kbd{background:rgba(255,255,255,.09);color:rgba(255,255,255,.5);font-size:11px;padding:2px 7px;flex:none}
.bd .spres{position:relative;flex:1 1 auto;min-height:0;max-height:min(470px,58vh);overflow:auto;padding:4px 8px 8px;border-top:1px solid rgba(255,255,255,.09);overscroll-behavior:contain}
.bd .spres:empty{display:none}
.bd .spot .ohd{padding:11px 12px 4px;font-size:11.5px;font-weight:650;letter-spacing:.02em;color:rgba(255,255,255,.44)}
.bd .spot .oit{display:flex;align-items:center;gap:11px;padding:7px 10px;border-radius:13px;color:#f4f3f8;transform:none}
.bd .spot .oit.on{background:color-mix(in srgb,var(--ac) 58%,rgba(255,255,255,.06));box-shadow:inset 0 1px 0 rgba(255,255,255,.16)}
.bd .spot .oit .t{font-size:14px;font-weight:550;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bd .spot .oit .sub{color:rgba(255,255,255,.55);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bd .spot .oit.on .sub{color:rgba(255,255,255,.8)}
.bd .spot .oit .oic{width:32px;height:32px;border-radius:9px;background:rgba(255,255,255,.1);color:#f4f3f8;box-shadow:inset 0 1px 0 rgba(255,255,255,.12)}
.bd .spot .oit .oic svg{width:16px;height:16px}
.bd .spot .oit.top{padding:9px 10px}
.bd .spot .oit.top .oic{width:44px;height:44px;border-radius:12px}
.bd .spot .oit.top .oic svg{width:21px;height:21px}
.bd .spot .oit.top .t{font-size:16px;font-weight:600}
.bd .spot .oit .addr{color:rgba(255,255,255,.38)}
.bd .spot .oit.on .addr{color:rgba(255,255,255,.75)}
.bd .spot .oit .kbd{background:rgba(255,255,255,.14);color:rgba(255,255,255,.8)}
.bd .spot .ohint{padding:14px 12px;color:rgba(255,255,255,.52);font-size:13px}
.bd .spot .ohint.sload{display:flex;align-items:center;gap:8px;padding:10px 12px 6px;font-size:12px}
.bd .spot .sload .aspin{width:11px;height:11px}
.sflash{border-radius:12px;animation:tfresh 2.2s ease}
.bd.th-light .spot{background:rgba(255,255,255,.12)}
.bd.th-light .spw{color:#16141d;background:linear-gradient(180deg,rgba(255,255,255,.74),rgba(244,243,249,.66));border-color:rgba(255,255,255,.85);box-shadow:inset 0 1px 0 #fff,0 34px 90px -26px rgba(40,30,80,.38),0 0 0 .5px rgba(20,10,40,.14)}
.bd.th-light .spbar .spi,.bd.th-light .spot .ohd{color:rgba(20,16,30,.45)}
.bd.th-light .spbar input{color:#16141d}
.bd.th-light .spbar input::placeholder{color:rgba(20,16,30,.38)}
.bd.th-light .spres{border-top-color:rgba(20,16,30,.08)}
.bd.th-light .spot .oit{color:#16141d}
.bd.th-light .spot .oit .sub,.bd.th-light .spot .oit .addr,.bd.th-light .spot .ohint{color:rgba(20,16,30,.55)}
.bd.th-light .spot .oit .oic{background:rgba(20,16,30,.06);color:#16141d}
.bd.th-light .spot .oit.on{background:color-mix(in srgb,var(--ac) 30%,rgba(255,255,255,.5))}
.bd.th-light .spot .oit.on .sub{color:rgba(20,16,30,.7)}
.bd.th-light .spot .kbd{background:rgba(20,16,30,.07);color:rgba(20,16,30,.5)}
@keyframes spfade{from{background-color:transparent}}
@keyframes spgrow{from{transform:translateY(-10px) scale(.965)}to{transform:none}}
@media (max-width:720px){.bd .spot{padding:14px 10px}.bd .spbar{height:54px;padding:0 16px}.bd .spbar input{font-size:18px}.bd .spw{border-radius:27px}.bd .spw.has{border-radius:22px}}
.ct.aict{padding:0;overflow:hidden;display:flex;flex-direction:column}
.aiw{flex:1;min-height:0;display:flex;flex-direction:column;position:relative}
.aitop{flex:none;display:flex;align-items:center;gap:10px;padding:14px 20px 8px}
.aitop .btn{display:inline-flex;align-items:center;gap:6px}
.aitop .btn svg{margin:0}
.aitt{flex:1;min-width:0;text-align:center;font-weight:600;font-size:13px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.aimsgs{flex:1;min-height:0;overflow:auto;padding:10px 20px 18px}
.aicol{max-width:780px;margin:0 auto;display:flex;flex-direction:column;gap:20px}
.aim.u{align-self:flex-end;max-width:min(85%,620px);display:flex;flex-direction:column;align-items:flex-end;gap:6px}
.aim.u .aib{background:color-mix(in srgb,var(--ac) 20%,var(--p2));border:1px solid color-mix(in srgb,var(--ac) 28%,var(--ln));padding:9px 14px;border-radius:18px 18px 6px 18px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:14.5px;line-height:1.5}
.aim.a{display:flex;gap:12px;align-items:flex-start}
.aiav{flex:none;width:28px;height:28px;border-radius:9px;display:grid;place-items:center;background:linear-gradient(135deg,var(--ac),color-mix(in srgb,var(--ac) 35%,#e2559b));color:#0b0a10}
.aiav svg{width:16px;height:16px}
.aibody{flex:1;min-width:0;padding-top:3px}
.aimd{font-size:14.5px;line-height:1.62;overflow-wrap:anywhere}
.aimd p,.aimd ul,.aimd ol,.aimd pre,.aimd table,.aimd blockquote,.aimd h1,.aimd h2,.aimd h3,.aimd h4,.aimd h5,.aimd h6{margin:0 0 .75em}
.aimd>:last-child{margin-bottom:0}
.aimd h1,.aimd h2,.aimd h3,.aimd h4,.aimd h5,.aimd h6{font-size:15.5px;font-weight:700;margin-top:1.1em;color:var(--tx);text-transform:none;letter-spacing:0}
.aimd h1{font-size:18px}.aimd h2{font-size:16.5px}
.aimd>h1:first-child,.aimd>h2:first-child,.aimd>h3:first-child{margin-top:0}
.aimd ul,.aimd ol{padding-left:1.45em}
.aimd li{margin:.25em 0}
.aimd li::marker{color:var(--mu)}
.aimd strong{font-weight:700}
.aimd a{color:var(--act);text-decoration:underline;text-underline-offset:2px}
.aimd code{font:13px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;background:var(--p2);border:1px solid var(--ln);border-radius:6px;padding:.08em .38em}
.aimd pre{background:var(--p2);border:1px solid var(--ln);border-radius:12px;padding:12px 14px;overflow:auto}
.aimd pre code{background:none;border:0;padding:0;white-space:pre;font-size:12.5px;line-height:1.55}
.aimd table{border-collapse:collapse;display:block;overflow:auto;max-width:100%;font-size:13.5px}
.aimd th,.aimd td{border:1px solid var(--ln);padding:6px 10px;text-align:left;vertical-align:top}
.aimd th{background:var(--p2);font-weight:650}
.aimd blockquote{border-left:3px solid color-mix(in srgb,var(--ac) 60%,transparent);padding:2px 0 2px 12px;color:var(--mu)}
.aimd hr{border:0;border-top:1px solid var(--ln);margin:1em 0}
.aitools{display:flex;gap:16px;margin-top:8px;opacity:0;transition:opacity .15s}
.aim.a:hover .aitools,.aim.a.last .aitools,.aitools:focus-within{opacity:1}
.aitools .lnk,.aiimg .lnk{display:inline-flex;align-items:center;gap:5px}
.aitools svg,.aiimg .lnk svg{width:13px;height:13px}
.aiwait{display:flex;align-items:center;gap:10px;color:var(--mu);font-size:13.5px;min-height:24px}
.aidots{display:inline-flex;gap:4px}
.aidots i{width:6px;height:6px;border-radius:50%;background:var(--ac);animation:aidot 1.2s infinite ease-in-out}
.aidots i:nth-child(2){animation-delay:.15s}.aidots i:nth-child(3){animation-delay:.3s}
@keyframes aidot{0%,80%,100%{opacity:.25;transform:scale(.75)}40%{opacity:1;transform:scale(1)}}
.aierr{margin-top:8px;padding:10px 12px;border-radius:12px;background:rgba(242,99,122,.1);border:1px solid rgba(242,99,122,.25);font-size:13.5px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.aierr .grow{flex:1;min-width:180px}
.aierr.soft{background:var(--p2);border-color:var(--ln);color:var(--mu)}
.aistopped{margin-top:6px;font-size:12.5px;color:var(--mu);font-style:italic}
.aiimg{margin:0;max-width:min(100%,480px)}
.aiimg img{display:block;width:100%;aspect-ratio:auto 1/1;border-radius:16px;border:1px solid var(--ln);background:var(--p2);cursor:zoom-in}
.aiimg figcaption{margin-top:8px;display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.aiuatt{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}
.aiuatt img{width:116px;height:116px;object-fit:cover;border-radius:14px;border:1px solid var(--ln);cursor:zoom-in;background:#fff}
.aidoc{display:flex;align-items:center;gap:10px;padding:9px 13px;border-radius:14px;background:var(--p2);border:1px solid var(--ln);max-width:300px;font-size:13px;text-align:left}
.aidoc svg{flex:none;color:var(--act)}
.aifc{margin:10px 0;border:1px solid var(--ln);border-radius:14px;background:var(--p2);padding:12px 14px}
.aifch{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.aifch .grow{min-width:140px}
.aifch b{display:block;font-size:14px}
.aifch .sub{font-size:12px}
.aifcok{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;color:var(--gd)}
.aifcl{display:grid;gap:6px;margin-top:10px}
.aifcr{display:grid;grid-template-columns:minmax(90px,34%) 1fr;gap:10px;padding:7px 10px;border-radius:9px;background:var(--p1,rgba(127,127,127,.06));font-size:13px;line-height:1.4}
.aifcr b{font-weight:600}
.aifcr span{color:var(--mu)}
@media (max-width:640px){.aifcr{grid-template-columns:1fr;gap:2px}}
.aidoc .grow,.aiac .grow{min-width:0}
.aidoc b,.aiac b{display:block;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.aiempty{max-width:620px;margin:0 auto;padding:5vh 0 8px;text-align:center}
.aiempty .logo{width:54px;height:54px;border-radius:17px;margin:0 auto 16px;box-shadow:0 14px 40px -12px color-mix(in srgb,var(--ac) 70%,transparent)}
.aiempty .logo svg{width:28px;height:28px}
.aiempty h3{font-size:23px;font-weight:700;margin-bottom:6px;letter-spacing:-.01em}
.aiempty>p{color:var(--mu);margin-bottom:24px}
.aisug{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;text-align:left}
.aisug button{all:unset;box-sizing:border-box;cursor:pointer;padding:13px 14px;border-radius:16px;background:var(--p1);border:1px solid var(--ln);display:flex;gap:11px;align-items:flex-start;transition:background .15s,border-color .15s,transform .15s}
.aisug button:hover{background:var(--p2);border-color:color-mix(in srgb,var(--ac) 40%,var(--ln))}
.aisug button:active{transform:scale(.985)}
.aisug svg{flex:none;color:var(--act);margin-top:1px;width:17px;height:17px}
.aisug b{display:block;font-weight:650;font-size:13.5px;margin-bottom:1px}
.aisug span span{font-size:12.5px;color:var(--mu)}
.aiterms{margin-top:18px;font-size:11.5px;line-height:1.5}
.aicomp{flex:none;padding:4px 20px 12px}
.aibox{max-width:780px;margin:0 auto;background:var(--p1);border:1px solid var(--ln);border-radius:24px;padding:8px 8px 8px 10px;transition:border-color .18s,box-shadow .18s}
.aibox:focus-within{border-color:color-mix(in srgb,var(--ac) 55%,var(--ln));box-shadow:0 0 0 3px color-mix(in srgb,var(--ac) 13%,transparent)}
.aibox.pic{border-color:color-mix(in srgb,var(--ac) 45%,var(--ln))}
.aibox.drag{border-style:dashed;border-color:var(--ac);background:color-mix(in srgb,var(--ac) 8%,var(--p1))}
.aiatts{display:flex;flex-wrap:wrap;gap:8px;padding:4px 2px 8px}
.aiatts:empty{display:none}
.aiac{position:relative;flex:none}
.aiac.img img{width:58px;height:58px;object-fit:cover;border-radius:13px;border:1px solid var(--ln);display:block;background:#fff}
.aiac.doc{display:flex;align-items:center;gap:9px;padding:7px 34px 7px 11px;border-radius:13px;background:var(--p2);border:1px solid var(--ln);max-width:250px;min-height:58px;font-size:12.5px}
.aiac.doc svg{flex:none;color:var(--act)}
.aiac .x{all:unset;cursor:pointer;position:absolute;top:-7px;right:-7px;width:20px;height:20px;border-radius:50%;background:var(--p3);color:var(--tx);display:grid;place-items:center;font-size:14px;line-height:1;border:1px solid var(--ln)}
.aiac.doc .x{top:50%;right:7px;transform:translateY(-50%)}
.aiac .x:hover{background:var(--bad);color:#fff}
.aispin{flex:none;width:16px;height:16px;border:2px solid var(--p3);border-top-color:var(--ac);border-radius:50%;animation:sp .8s linear infinite}
.aiaerr{font-size:12.5px;color:var(--wn);padding:0 6px 6px}
.aiin{display:block;width:100%;border:0;outline:none;background:transparent;color:var(--tx);font:inherit;font-size:15px;line-height:1.45;resize:none;padding:6px 6px 4px;max-height:220px;min-height:30px}
.aiin::placeholder{color:var(--mu)}
.aibar{display:flex;align-items:center;gap:6px;margin-top:4px}
.aibar .grow{flex:1}
.aiic,.aitg{all:unset;box-sizing:border-box;cursor:pointer;height:32px;display:inline-flex;align-items:center;justify-content:center;gap:6px;border-radius:999px;color:var(--mu);font-size:12.5px;font-weight:600;white-space:nowrap;transition:background .15s,color .15s,border-color .15s}
.aiic{width:32px}
.aitg{padding:0 11px;border:1px solid var(--ln)}
.aiic svg,.aitg svg{width:16px;height:16px}
.aiic:hover,.aitg:hover{background:var(--p2);color:var(--tx)}
.aitg.on{background:color-mix(in srgb,var(--ac) 17%,transparent);border-color:color-mix(in srgb,var(--ac) 45%,transparent);color:var(--act)}
.aisend{all:unset;cursor:pointer;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--ac);color:#0b0a10;flex:none;transition:transform .12s,filter .15s}
.aisend:hover{filter:brightness(1.08)}
.aisend:active{transform:scale(.92)}
.aisend svg{width:17px;height:17px;stroke-width:2.5}
.aisend.stop{background:var(--tx);color:#0b0a10}
.bd.th-light .aisend.stop{color:#fff}
.ainote{max-width:780px;margin:7px auto 0;text-align:center;font-size:11.5px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.aihbg{position:absolute;inset:0;z-index:4}
.aibox{position:relative}.aibox.useon{z-index:6}
.aiuse{all:unset;box-sizing:border-box;cursor:pointer;width:32px;height:32px;display:grid;place-items:center;border-radius:50%;flex:none;transition:background .15s}
.aiuse:hover,.aiuse.on{background:var(--p2)}.aiuse:focus-visible{outline:2px solid var(--ac);outline-offset:1px}
.aiusep{position:absolute;right:0;bottom:calc(100% + 10px);width:min(320px,100%);background:var(--p1);border:1px solid var(--ln);border-radius:16px;padding:14px 16px 2px;box-shadow:0 22px 50px -14px rgba(0,0,0,.6);animation:pop .2s ease;cursor:default}
.aiuh{display:flex;justify-content:space-between;gap:12px;font-size:12.5px;color:var(--mu);margin-bottom:14px;white-space:nowrap}
.aiur{margin-bottom:14px}
.aiul{display:flex;align-items:baseline;justify-content:space-between;gap:12px;font-size:14px;color:var(--tx)}
.aiul .sub{font-size:13px;white-space:nowrap}
.aiul b{font-weight:500;color:var(--tx);margin-left:12px;display:inline-block;min-width:36px;text-align:right}
.aiub{height:7px;border-radius:99px;background:var(--p3);margin-top:8px;overflow:hidden}
.aiub i{display:block;height:100%;border-radius:99px;transition:width .4s ease}
.aiun{font-size:11.5px;line-height:1.45;color:var(--mu);margin:0 0 12px}
.aihist{position:absolute;top:50px;left:16px;z-index:5;width:min(340px,calc(100% - 32px));max-height:min(460px,72%);overflow:auto;background:var(--p1);border:1px solid var(--ln);border-radius:16px;padding:6px;box-shadow:0 22px 50px -14px rgba(0,0,0,.6);animation:pop .2s ease}
.aihr{display:flex;align-items:center;gap:2px;border-radius:11px}
.aihr:hover,.aihr.on{background:var(--p2)}
.aihr button{all:unset;box-sizing:border-box;cursor:pointer}
.aihr .go{flex:1;min-width:0;padding:8px 10px}
.aihr .go b{display:block;font-weight:600;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.aihr .del{flex:none;height:28px;min-width:28px;padding:0 8px;margin-right:4px;border-radius:8px;color:var(--mu);font-size:12px;font-weight:650;display:grid;place-items:center}
.aihr .del svg{width:14px;height:14px}
.aihr .del:hover{color:var(--bad)}
.aihr .del.arm{color:#fff;background:var(--bad)}
.ailb{position:absolute;inset:0;z-index:66;background:rgba(5,4,9,.84);display:grid;place-items:center;padding:28px;cursor:zoom-out;animation:fd .2s ease}
.ailb img{max-width:100%;max-height:100%;border-radius:14px;box-shadow:0 30px 80px rgba(0,0,0,.6);background:#fff}
.asgtop .btn[data-act=aiasg],.asgtop .btn[data-act=aigrade]{display:inline-flex;align-items:center;gap:6px}
.asgtop .btn[data-act=aiasg] svg,.asgtop .btn[data-act=aigrade] svg{margin:0;color:var(--act)}
.bd.th-light .aim.u .aib{background:color-mix(in srgb,var(--ac) 14%,#fff)}
.bd.glass .aibox,.bd.glass .aisug button{background:linear-gradient(180deg,var(--g1),var(--g2));border-color:transparent;box-shadow:inset 0 0 0 1px var(--gb),inset 0 1px 0 var(--hi),var(--sh)}
.bd.glass .aibox:focus-within{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ac) 55%,transparent),inset 0 1px 0 var(--hi),0 0 0 3px color-mix(in srgb,var(--ac) 13%,transparent),var(--sh)}
.bd.glass .aisug button:hover{background:var(--p3)}
.bd.glass .aihist,.bd.glass .aiusep{background:var(--pop);border-color:var(--gb);-webkit-backdrop-filter:blur(26px) saturate(1.7);backdrop-filter:blur(26px) saturate(1.7)}
.bd.glass .aidoc,.bd.glass .aiac.doc{background:linear-gradient(180deg,var(--g1),var(--g2));border-color:var(--gb)}
@media (max-width:640px){.aitg span{display:none}.aitg{width:32px;padding:0}.aisug{grid-template-columns:minmax(0,1fr)}.aimsgs{padding:8px 12px 14px}.aicomp{padding:4px 10px 10px}.aitop{padding:10px 12px 6px}.aim.u{max-width:92%}.aiuatt img{width:92px;height:92px}.ainote{white-space:normal}}
.aihero{position:relative;overflow:hidden;isolation:isolate;display:flex;flex-wrap:wrap;align-items:center;gap:16px 28px;margin:0 0 16px;padding:20px 22px;border-radius:18px;background:var(--p1);border:1px solid var(--ln)}
.aihero::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(55% 130% at 0% 0%,rgba(167,139,250,.24),transparent 70%),radial-gradient(45% 120% at 100% 110%,rgba(226,85,155,.17),transparent 72%)}
.aihero::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background-image:radial-gradient(rgba(255,255,255,.07) 1px,transparent 1.2px);background-size:22px 22px;-webkit-mask-image:radial-gradient(70% 90% at 0% 0%,#000,transparent 75%);mask-image:radial-gradient(70% 90% at 0% 0%,#000,transparent 75%)}
.aihl{flex:1 1 270px;min-width:0}
.aik{display:inline-flex;align-items:center;gap:6px;padding:4px 10px 4px 7px;border-radius:999px;font-size:11px;font-weight:650;letter-spacing:.04em;color:#d9ccff;background:rgba(167,139,250,.14);box-shadow:inset 0 0 0 1px rgba(167,139,250,.3)}
.aik svg{width:13px;height:13px}
.aihero h3{margin:10px 0 6px;font-size:25px;line-height:1.12;font-weight:700;letter-spacing:-.025em;color:var(--tx)}
.aihero h3 em{font-family:Newsreader,"Iowan Old Style",Georgia,serif;font-style:italic;font-weight:400;font-size:1.2em;letter-spacing:-.02em;white-space:nowrap;padding-right:.08em;background:linear-gradient(105deg,#c4b2ff 0%,#a78bfa 30%,#e2559b 62%,#c4b2ff 100%);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:aisheen 7s ease-in-out infinite}
@keyframes aisheen{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
.bd.cd-still .aihero h3 em{animation:none}
@media (prefers-reduced-motion:reduce){.aihero h3 em{animation:none}}
.aihero p{color:var(--mu);font-size:13.5px;line-height:1.5;max-width:46ch}
.aihr2{flex:1.25 1 330px;min-width:0}
.aiask{display:flex;align-items:center;gap:4px;padding:5px 5px 5px 6px;border-radius:999px;background:rgba(0,0,0,.22);border:1px solid var(--ln);transition:border-color .18s,box-shadow .18s}
.aiask:focus-within{border-color:rgba(167,139,250,.6);box-shadow:0 0 0 3px rgba(167,139,250,.14)}
.aiask input{flex:1;min-width:0;border:0;outline:0;background:transparent;color:var(--tx);font:inherit;font-size:14.5px;padding:7px 4px}
.aiask input::placeholder{color:var(--mu)}
.aiask .aisend{background:linear-gradient(135deg,#b39bff,#e2559b);color:#0b0910}
.aichips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.aichips button{all:unset;box-sizing:border-box;cursor:pointer;height:30px;display:inline-flex;align-items:center;gap:6px;padding:0 11px;border-radius:999px;font-size:12.5px;font-weight:600;color:var(--tx);background:rgba(255,255,255,.05);box-shadow:inset 0 0 0 1px var(--ln);transition:background .15s,box-shadow .15s,transform .12s}
.aichips button svg{width:14px;height:14px;color:#c4b2ff}
.aichips button:hover{background:rgba(167,139,250,.14);box-shadow:inset 0 0 0 1px rgba(167,139,250,.45)}
.aichips button:active{transform:scale(.97)}
.aichips .go{color:#d9ccff;background:transparent;box-shadow:none}
.aichips .go b{font-weight:600;transition:transform .15s}
.aichips .go:hover{background:transparent;box-shadow:none;color:#fff}
.aichips .go:hover b{transform:translateX(3px)}
.bd.glass .aihero{border-radius:22px;background:linear-gradient(180deg,var(--g1),var(--g2));border-color:var(--gb);box-shadow:inset 0 1px 0 var(--hi),var(--sh)}
.bd.glass .aiask{background:rgba(0,0,0,.2);border-color:var(--gb)}
.bd.th-light .aihero::before{background:radial-gradient(55% 130% at 0% 0%,rgba(124,92,255,.16),transparent 70%),radial-gradient(45% 120% at 100% 110%,rgba(214,63,140,.12),transparent 72%)}
.bd.th-light .aihero::after{background-image:radial-gradient(rgba(60,40,120,.1) 1px,transparent 1.2px)}
.bd.th-light .aihero h3 em{background-image:linear-gradient(105deg,#8f73ff 0%,#6d4cff 30%,#d63f8c 62%,#8f73ff 100%)}
.bd.th-light .aik{color:#5b3fd6;background:rgba(124,92,255,.1);box-shadow:inset 0 0 0 1px rgba(124,92,255,.25)}
.bd.th-light .aiask,.bd.glass.th-light .aiask{background:rgba(255,255,255,.7)}
.bd.th-light .aichips button{background:rgba(255,255,255,.6)}
.bd.th-light .aichips button svg,.bd.th-light .aichips .go{color:#6d4cff}
.bd.th-light .aichips .go:hover{color:#4a2bd6}
.bd.th-light .aichips .go,.bd.th-light .aichips .go:hover{background:transparent}
@media (max-width:640px){.aihero{padding:16px}.aihero h3{font-size:22px}.aichips .go{display:none}}
.cmp{margin-bottom:16px}
.cmp>.fch{margin-bottom:12px;flex-wrap:wrap}
.cmp>.fch .grow{flex:1 1 220px;min-width:0}
.cmp>.fch .sub{white-space:normal}
.cmp .sbar{margin-bottom:8px}
.cmlist{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:2px 10px}
.cmp .rr{border-top:none;border-radius:11px;padding:8px 10px}
.cmp .rr .grow{min-width:0}
.cmp .rr .chip{flex:none;font-size:10.5px;padding:1px 8px}
.cmp .rr .sub{flex-wrap:wrap;white-space:normal}
.cmmsg{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:13px;color:var(--mu);padding:4px 0}
.cmnone{font-size:12.5px;color:var(--mu);padding:6px 2px}
.cmnone[hidden],.cmmore[hidden]{display:none}
.cmmore{margin-top:8px}
@media (max-width:640px){.cmlist{grid-template-columns:1fr}}
.qzhd{margin-bottom:14px;flex-wrap:wrap}
.qzhd .grow{flex:1 1 200px;min-width:0}
.qzhd .t{white-space:normal}
.qzhd .sub{white-space:normal}
.qzq,.qzres,.qzfc,.qzrep,.qzmiss,.qzres~.grp{max-width:760px;margin-left:auto;margin-right:auto}
.qzq,.qzres,.qzfc,.qzrep{margin-bottom:14px}
.qzmiss{margin-bottom:10px}
.qzpro{display:flex;justify-content:space-between;font-size:12.5px;color:var(--mu);font-weight:600}
.qzbar{height:6px;border-radius:6px;background:var(--p3);overflow:hidden;margin:8px 0 16px}
.qzbar i{display:block;height:100%;background:var(--ac);border-radius:6px;transition:width .35s}
.qzt{font-size:17px;font-weight:600;line-height:1.45;margin-bottom:14px;overflow-wrap:anywhere}
.qzmiss .qzt{font-size:14.5px;margin-bottom:8px}
.qzopts{display:grid;gap:8px}
.qzo{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:12px;padding:11px 14px;border-radius:13px;background:var(--p2);border:1px solid var(--ln);font-size:14.5px;line-height:1.4;transition:background .15s,border-color .15s,transform .1s;overflow-wrap:anywhere}
.qzo:hover:not([disabled]){border-color:color-mix(in srgb,var(--ac) 55%,var(--ln));background:color-mix(in srgb,var(--ac) 8%,var(--p2))}
.qzo:active:not([disabled]){transform:scale(.99)}
.qzo:focus-visible{outline:2px solid var(--ac);outline-offset:2px}
.qzo[disabled]{cursor:default}
.qzo b{flex:none;width:26px;height:26px;border-radius:8px;display:grid;place-items:center;background:var(--p3);font-size:12.5px}
.qzo span{flex:1;min-width:0}
.qzo svg{flex:none;width:18px;height:18px}
.qzo.ok{border-color:var(--gd);background:color-mix(in srgb,var(--gd) 14%,var(--p2))}
.qzo.ok b{background:var(--gd);color:#0b0a10}
.qzo.ok svg{color:var(--gd)}
.qzo.no{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 13%,var(--p2))}
.qzo.no b{background:var(--bad);color:#fff}
.qzo.no svg{color:var(--bad)}
.qzo.dim{opacity:.55}
.qzfb{margin-top:14px;padding:11px 14px;border-radius:12px;font-size:14px;line-height:1.5;background:var(--p2);border-left:3px solid var(--gd)}
.qzfb.no{border-left-color:var(--bad)}
.qzfb b{color:var(--gd)}
.qzfb.no b{color:var(--bad)}
.qzq .arow{justify-content:flex-end}
@media (pointer:coarse){.qzkeys{display:none}}
.qzres{text-align:center;padding:26px 18px}
.qzpct{font-size:52px;font-weight:800;letter-spacing:-.03em;line-height:1}
.qzres h3{font-size:18px;margin:8px 0 4px}
.qzres .sub{white-space:normal}
.qzres .arow{justify-content:center;margin-top:16px}
.qzans{display:flex;gap:8px;align-items:flex-start;font-size:13.5px;line-height:1.45;margin-top:4px}
.qzans svg{flex:none;width:16px;height:16px;margin-top:2px}
.qzans.no svg{color:var(--bad)}
.qzans.ok svg{color:var(--gd)}
.qzwhy{margin-top:8px;font-size:13px;line-height:1.5}
.qzrep .sub{white-space:normal;margin-top:2px}
.qzrep .sbar{margin:12px 0 10px}
.qzfc .fch{margin-bottom:12px}
.qzfc .fch .sub{white-space:normal}
.aiqzr{display:flex;gap:10px;padding:7px 10px;border-radius:9px;background:var(--p1,rgba(127,127,127,.06));font-size:13px;line-height:1.4}
.aiqzr span:first-child{flex:none;color:var(--mu);font-weight:650;min-width:14px}
.aishare{margin-top:12px;padding-top:12px;border-top:1px solid var(--ln)}
.aishare>.t{font-size:13.5px}
.aishare>.sub{margin:2px 0 10px;white-space:normal;line-height:1.45}
.aishf{display:grid;grid-template-columns:1fr minmax(140px,.6fr);gap:8px}
.aishy{display:flex;align-items:center;flex-wrap:wrap;gap:4px 10px;margin-top:8px;font-size:11.5px;color:var(--mu);font-weight:600}
.aishy .aishs{margin:0}
.aishf label{display:grid;gap:4px;font-size:11.5px;color:var(--mu);font-weight:600}
.aishf input{all:unset;box-sizing:border-box;height:34px;padding:0 10px;border-radius:9px;background:var(--p1);border:1px solid var(--ln);color:var(--tx);font-size:13px;font-weight:400}
.aishf input:focus{border-color:var(--ac)}
.aishs{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 2px}
.aishs button{all:unset;cursor:pointer;padding:3px 10px;border-radius:20px;background:var(--p1);border:1px solid var(--ln);font-size:12px;color:var(--mu)}
.aishs button:hover{color:var(--tx)}
.aishs button.on{background:var(--ac);border-color:var(--ac);color:#0b0a10}
.aishare .sacts{margin-top:10px}
.aishare .amsg{margin:0;min-height:0}
@media (max-width:640px){.aishf{grid-template-columns:1fr}}
.cmarow{display:flex;align-items:center;gap:8px 10px;flex-wrap:wrap;padding:10px 0;border-top:1px solid var(--ln)}
.cmarow .grow{min-width:200px;flex:1}
.cmarow .sub{white-space:normal}
.bd.glass .cmp .rr:hover,.bd.glass .cmp .rr:focus-visible{background:var(--sel)}
.bd{--sn1:#f4fcff;--sn2:#c6ecf8}
.bd.th-light{--sn1:#d2eef9;--sn2:#93cde5}
.snowfx{position:absolute;inset:0;width:100%;height:100%;z-index:30;pointer-events:none;opacity:0;transition:opacity .8s ease}
.snowfx.on{opacity:1}
.bd.snow .sb{position:relative;z-index:2}
.bd.snow :is(.tiles>.card,.ghero,.card.schnow){position:relative}
.bd.snow :where(.sb,.tiles>.card,.ghero,.card.schnow)::before{content:'';position:absolute;top:-5px;left:-3px;right:-3px;height:20px;z-index:3;pointer-events:none;background:linear-gradient(180deg,var(--sn1) 30%,var(--sn2));-webkit-mask:var(--cap) 0 0/100% 100% no-repeat;mask:var(--cap) 0 0/100% 100% no-repeat}
.bd.snow .sb::before{top:0;left:0;right:0}
.bd.snow.snow-v .win::after{content:'';position:absolute;left:0;right:0;bottom:0;height:30px;z-index:1;pointer-events:none;background:linear-gradient(180deg,var(--sn1),var(--sn2));-webkit-mask:var(--drift) 0 100%/100% 100% no-repeat;mask:var(--drift) 0 100%/100% 100% no-repeat}
.bd.snow.snow-v .ct{padding-bottom:44px}
@media (max-width:780px){.bd.snow .sb::before{display:none}}
`;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plain = html => { try { return new DOMParser().parseFromString(html || '', 'text/html').body.textContent.replace(/\s+/g, ' ').trim(); } catch (e) { return ''; } };
const sod = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const fmtTime = (d, sec) => d.toLocaleTimeString([], Object.assign({ hour: 'numeric', minute: '2-digit', hour12: !P.clock24 }, sec ? { second: '2-digit' } : {}));
const fmtNum = n => Math.round(n * 100) / 100;
const fmtDue = (iso, noTime) => {
if (!iso) return 'No due date';
const d = new Date(iso), diff = Math.round((sod(d) - sod(new Date())) / DAY);
const day = diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : diff === -1 ? 'Yesterday'
: diff > 1 && diff < 7 ? d.toLocaleDateString([], { weekday: 'long' }) : d.toLocaleDateString([], { month: 'short', day: 'numeric' });
return noTime ? day : day + ', ' + fmtTime(d);
};
const rel = iso => {
if (!iso) return '';
const ms = new Date(iso) - Date.now(), a = Math.abs(ms), h = a / 36e5;
const s = h < 1 ? Math.max(1, Math.round(a / 6e4)) + 'm' : h < 48 ? Math.round(h) + 'h' : Math.round(h / 24) + 'd';
return ms < 0 ? s + ' ago' : 'in ' + s;
};
const link = (url, cls, inner, extra = '') => url ? `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener"${extra}>${inner}</a>` : `<div class="${cls}"${extra}>${inner}</div>`;
const asgAt = (cid, aid) => cid && aid ? ` data-asg="${Number(cid)}:${Number(aid)}"` : '';
const itemAt = x => x.type === 'planner_note' && x.pid ? ` data-cv="note::${Number(x.pid)}"` : !x.course ? '' : x.type === 'quiz' && x.pid ? ` data-cv="quiz:${x.course.id}:${Number(x.pid)}"` : asgAt(x.course.id, x.aid);
const empty = t => `<div class="empty">${t}</div>`;
const LETTERS = [[93, 'A', 4], [90, 'A-', 3.7], [87, 'B+', 3.3], [83, 'B', 3], [80, 'B-', 2.7], [77, 'C+', 2.3], [73, 'C', 2], [70, 'C-', 1.7], [67, 'D+', 1.3], [63, 'D', 1], [60, 'D-', 0.7], [-1e9, 'F', 0]];
const letterOf = s => LETTERS.find(l => s >= l[0]);
const scoreColor = s => s == null ? 'var(--mu)' : s >= 90 ? 'var(--gd)' : s >= 80 ? 'var(--ac)' : s >= 70 ? 'var(--wn)' : 'var(--bad)';
const PAL = ['#a78bfa', '#3ecf8e', '#f5b546', '#f2637a', '#7c9cff', '#4cc9f0', '#ff8f5a', '#e46fd0'];
const PAGEV = ['asg', 'cpage', 'course'];
const CTABS = [['home', 'Overview'], ['modules', 'Modules'], ['announcements', 'Announcements'], ['discussions', 'Discussions'], ['pages', 'Pages'], ['quizzes', 'Quizzes'], ['files', 'Files'], ['syllabus', 'Syllabus'], ['people', 'People']];
const TYPE = { assignment: 'Assignment', quiz: 'Quiz', discussion_topic: 'Discussion', wiki_page: 'Page', planner_note: 'Note', mine: 'Personal' };
const byId = id => S.courses.find(c => c.id === Number(id));
const sortWork = l => l.slice().sort((a, b) => (a.due ? +new Date(a.due) : 9e15) - (b.due ? +new Date(b.due) : 9e15));
async function api(path, pages = 10) {
let url = path, out = null;
for (let i = 0; i < pages && url; i++) {
const r = await fetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json' } });
if (!r.ok) throw new Error(r.status === 401 ? 'You need to be logged in to Canvas.' : 'Canvas returned an error (' + r.status + ').');
const data = JSON.parse((await r.text()).replace(/^while\(1\);/, ''));
if (!Array.isArray(data)) return data;
out = (out || []).concat(data);
const m = (r.headers.get('Link') || '').match(/<([^>]+)>;\s*rel="next"/);
url = m ? m[1] : null;
}
return out || [];
}
// Sending to Canvas (turning work in, posting replies) with the student's own Canvas login.
const csrfTok = () => { const m = document.cookie.match(/(?:^|;\s*)_csrf_token=([^;]+)/); if (!m) return ''; try { return decodeURIComponent(m[1]); } catch (e) { return m[1]; } };
const canvasSaid = d => {
if (!d) return '';
if (typeof d.message === 'string') return d.message.slice(0, 200);
const out = [], walk = x => { if (!x) return; if (typeof x === 'string') out.push(x); else if (Array.isArray(x)) x.forEach(walk); else if (typeof x.message === 'string') out.push(x.message); else if (typeof x === 'object') Object.values(x).forEach(walk); };
walk(d.errors);
return out.slice(0, 2).join(' ').slice(0, 200);
};
async function apiSend(path, body, method) {
let r;
const form = typeof FormData === 'function' && body instanceof FormData;
try { r = await fetch(path, { method: method || 'POST', credentials: 'same-origin', headers: Object.assign(form ? {} : { 'Content-Type': 'application/json' }, { Accept: 'application/json', 'X-CSRF-Token': csrfTok(), 'X-Requested-With': 'XMLHttpRequest' }), body: form ? body : JSON.stringify(body) }); }
catch (e) { throw new Error('Couldn’t reach Canvas. Check your internet and try again.'); }
let data = null;
try { const txt = (await r.text()).replace(/^while\(1\);/, ''); data = txt ? JSON.parse(txt) : null; } catch (e) {}
if (r.ok) return data;
const said = canvasSaid(data), denied = r.status === 403 || (r.status === 401 && !!data && data.status === 'unauthorized');
const err = new Error(denied ? 'Canvas didn’t allow this' + (said ? ': ' + said : '. It may be locked or closed.') : r.status === 401 ? 'Canvas logged you out. Log back in to Canvas, then try again.' : said ? 'Canvas said: ' + said : 'Canvas returned an error (' + r.status + '). Try again in a minute.');
err.status = r.status; err.denied = denied;
throw err;
}
function upFile(url, params, field, file, onp) {
return new Promise((ok, bad) => {
const fd = new FormData();
Object.keys(params || {}).forEach(k => fd.append(k, params[k]));
fd.append(field || 'file', file, file.name);
const x = new XMLHttpRequest();
x.open('POST', url);
x.upload.onprogress = e => { if (e.lengthComputable && onp) onp(e.loaded / e.total); };
x.onload = () => {
let j = null;
try { j = JSON.parse((x.responseText || '').replace(/^while\(1\);/, '')); } catch (e) {}
if (x.status >= 200 && x.status < 400) ok({ j: j || {}, at: x.responseURL || '' });
else bad(new Error('Canvas didn’t take “' + file.name + '”' + (canvasSaid(j) ? ': ' + canvasSaid(j) : ' (' + x.status + ').')));
};
x.onerror = () => bad(new Error('The upload stopped. Check your internet and try again.'));
x.send(fd);
});
}
async function fileIdFrom(r, url) {
const j = r.j || {}, num = u => Number((/\/files\/(\d+)/.exec(u || '') || [])[1]) || 0;
if (j.id != null && /^\d+$/.test(String(j.id))) return Number(j.id);
let id = num(j.location) || (r.at && r.at !== url ? num(r.at) : 0);
if (!id && j.location) { try { const f = await api(j.location, 1); id = f && Number(f.id); } catch (e) {} }
if (!id) throw new Error('Canvas didn’t confirm the upload. Try again.');
return id;
}
const cssq = v => String(v).replace(/["\\]/g, '\\$&');
const textHtml = t => String(t || '').trim().split(/\n\s*\n/).map(x => '<p>' + esc(x.trim()).replace(/\n/g, '<br>') + '</p>').join('');
// Editing a reply: links typed as web addresses stay clickable
const linkText = s => { let o = '', i = 0; s.replace(/https?:\/\/[^\s<>"']*[^\s<>"'.,;:!?)\]}]/g, (u, at) => { o += esc(s.slice(i, at)) + '<a href="' + esc(u) + '">' + esc(u) + '</a>'; i = at + u.length; return u; }); return o + esc(s.slice(i)); };
const editHtml = t => String(t || '').trim().split(/\n\s*\n/).map(x => '<p>' + linkText(x.trim()).replace(/\n/g, '<br>') + '</p>').join('');
// A reply as plain text for the edit box, or null if it has things a plain box would lose (pictures, lists, bold, named links…)
function htmlText(html) {
let box;
try { box = new DOMParser().parseFromString(String(html || ''), 'text/html').body; } catch (e) { return null; }
if (!box) return '';
let out = '', rich = false;
const walk = n => {
for (const c of n.childNodes) {
if (rich) return;
if (c.nodeType === 3) { out += c.nodeValue.replace(/[\s ]+/g, ' '); continue; }
if (c.nodeType !== 1) continue;
const tg = c.tagName, href = (c.getAttribute('href') || '').trim();
if (tg === 'BR') out += '\n';
else if (tg === 'P' || tg === 'DIV') { const gap = tg === 'P' ? '\n\n' : '\n'; out += gap; walk(c); out += gap; }
else if (tg === 'SPAN' && /font-weight\s*:\s*(bold|[6-9]00)|font-style\s*:\s*italic|text-decoration[^;]*(underline|line-through)/i.test(c.getAttribute('style') || '')) rich = true;
else if (tg === 'SPAN' || (tg === 'B' && /^docs-internal-guid/.test(c.id))) walk(c);
else if (tg === 'A' && href && !c.children.length && c.textContent.trim() === href) out += href;
else rich = true;
}
};
walk(box);
return rich ? null : out.split('\n').map(l => l.trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
const wordCount = t => { const n = (String(t || '').trim().match(/\S+/g) || []).length; return n === 1 ? '1 word' : n + ' words'; };
function sayToast(title, text) {
const w = root.querySelector('.win');
if (!w) return;
const t = document.createElement('div'); t.className = 'cd-toast'; t.setAttribute('role', 'status');
t.innerHTML = `<span>${I.tick}</span><span><b>${esc(title)}</b>${text ? esc(text) : ''}</span>`;
w.appendChild(t); setTimeout(() => t.remove(), 5800);
}
let draftTimer = 0;
const draftPend = {};
const draftsAll = () => { const d = store.get('drafts', {}); return d && typeof d === 'object' && !Array.isArray(d) ? d : {}; };
function draftKeep(k, v) {
draftPend[k] = v;
clearTimeout(draftTimer);
draftTimer = setTimeout(() => {
const d = draftsAll();
Object.keys(draftPend).forEach(x => { const o = draftPend[x]; if (o && (o.text || o.url || o.comment)) d[x] = { text: o.text || '', url: o.url || '', comment: o.comment || '', at: Date.now() }; else delete d[x]; delete draftPend[x]; });
Object.keys(d).sort((a, b) => (d[b].at || 0) - (d[a].at || 0)).slice(40).forEach(x => delete d[x]);
store.set('drafts', d);
}, 350);
}
// Quick switch: jump to a random current Canvas assignment (button at the top, or the shortcut in Settings)
function assignPool() {
const now = Date.now(), abs = u => { try { return new URL(u, location.origin).href; } catch (e) { return null; } };
const ok = x => x.url && (x.type === 'assignment' || x.type === 'quiz' || x.type === 'discussion_topic');
let l = S.work.filter(x => ok(x) && x.open && (!x.due || (+new Date(x.due) > now - 7 * DAY && +new Date(x.due) < now + 21 * DAY)));
if (!l.length) l = S.work.filter(x => ok(x) && x.open);
if (!l.length) l = S.work.filter(ok);
return l.map(x => ({ t: x.title, u: abs(x.url) })).filter(x => x.u).slice(0, 40);
}
const keyOf = e => ({ code: e.code, alt: e.altKey, ctrl: e.ctrlKey, shift: e.shiftKey, meta: e.metaKey });
const keyMatch = (a, k) => !!k && !!a && a.code === k.code && !!a.alt === !!k.alt && !!a.ctrl === !!k.ctrl && !!a.shift === !!k.shift && !!a.meta === !!k.meta;
const KEYNAMES = { Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Space: 'Space', Escape: 'Esc', Enter: 'Enter', Tab: 'Tab', ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right' };
const keyLabel = k => !k ? 'Not set' : [k.ctrl && 'Ctrl', k.alt && 'Alt', k.shift && 'Shift', k.meta && 'Cmd'].filter(Boolean).concat(KEYNAMES[k.code] || String(k.code).replace(/^(Key|Digit|Numpad)/, '')).join(' + ');
function quickSwitch() {
stat('qswitch');
const pool = isCanvas && !LIB && S.loadedAt ? assignPool() : store.get('assignPool', []);
const url = pool.length ? pool[Math.floor(Math.random() * pool.length)].u : isCanvas && !LIB ? location.origin + '/' : store.get('canvasHome', '');
if (!LIB) close();
if (/^https:\/\//i.test(url || '')) location.href = url;
}
function decorate(c, colors) {
const es = c.enrollments || [];
const e = es.find(x => /student/i.test(x.type || '')) || es[0] || {};
let score = e.computed_current_score;
if (score == null) score = e.current_period_computed_current_score;
const grade = e.computed_current_grade || e.current_period_computed_current_grade || (score != null ? letterOf(score)[1] : null);
return {
id: Number(c.id), name: c.name, code: c.course_code, term: c.term && c.term.name && !/default/i.test(c.term.name) ? c.term.name : '',
teachers: (c.teachers || []).map(t => t.display_name), score: score == null ? null : fmtNum(score), grade,
color: colors['course_' + c.id] || PAL[Number(c.id) % PAL.length], hidden: !!c.hide_final_grades, weighted: !!c.apply_assignment_group_weights
};
}
function refreshOpen() {
S.work.forEach(x => {
x.local = x.mine ? !!x.doneAt : S.done.has(x.key);
x.done = x.cdone || x.local;
x.open = !x.submitted && !x.excused && !x.graded && !x.done;
});
}
// Your own to-dos (the box at the top of To-Do), saved as classdash_todos and listed with the Canvas work:
// {id, t: text, d: 'YYYY-MM-DD' or '', at: last change, x: when it was checked off}. Checked-off ones go after 14 days.
function readMine() {
const l = store.get('todos', []), by = {}, old = Date.now() - 14 * DAY;
(Array.isArray(l) ? l : []).forEach(m => { if (m && typeof m.id === 'string' && typeof m.t === 'string' && (!by[m.id] || (m.at || 0) > (by[m.id].at || 0))) by[m.id] = m; });
return Object.values(by).filter(m => !(m.x && m.x < old));
}
const dayEnd = s => { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? new Date(+m[1], m[2] - 1, +m[3], 23, 59, 59) : null; };
const mineItems = () => readMine().map(m => { const d = dayEnd(m.d); return { key: 'mine:' + m.id, mine: m.id, doneAt: m.x || 0, title: m.t, type: 'mine', due: d ? d.toISOString() : null, url: null, course: null, courseName: 'Your to-do' }; });
function saveMine(l) {
if (l.length > 200) l = l.sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 200);
store.set('todos', l);
S.work = S.work.filter(x => !x.mine).concat(mineItems());
refreshOpen();
renderMain(true);
}
function addMine() {
const t = (S.tdDraft || '').replace(/\s+/g, ' ').trim().slice(0, 120);
if (!t) { const box = root.querySelector('[data-tdin]'); if (box) box.focus(); return; }
const now = Date.now(), l = readMine();
l.push({ id: now.toString(36) + Math.random().toString(36).slice(2, 6), t, d: /^\d{4}-\d{2}-\d{2}$/.test(S.tdDate || '') ? S.tdDate : '', at: now });
S.tdDraft = ''; S.tdDate = '';
saveMine(l);
const box = root.querySelector('[data-tdin]');
if (box) box.focus();
}
function toggleMine(id) { const l = readMine(), m = l.find(x => x.id === id); if (!m) return; m.x = m.x ? 0 : Date.now(); m.at = Date.now(); saveMine(l); }
function delMine(id) { saveMine(readMine().filter(x => x.id !== id)); }
async function load() {
if (!isCanvas || S.loading) return;
S.loading = true; S.error = null; paintChrome();
if (!S.loadedAt) renderMain();
try {
const now = Date.now(), iso = d => new Date(now + d * DAY).toISOString();
const [me, courses, colors] = await Promise.all([
api('/api/v1/users/self/profile'),
api('/api/v1/courses?enrollment_state=active&include[]=total_scores&include[]=current_grading_period_scores&include[]=term&include[]=teachers&per_page=100'),
api('/api/v1/users/self/colors').catch(() => ({}))
]);
S.me = me;
S.courses = courses.filter(c => c.name && !c.access_restricted_by_date).map(c => decorate(c, (colors && colors.custom_colors) || {}));
store.set('myCourses', S.courses.map(c => c.name));
const codes = S.courses.map(c => 'context_codes[]=course_' + c.id).join('&');
const [planner, missing, stream, ann] = await Promise.all([
api('/api/v1/planner/items?start_date=' + iso(-14) + '&end_date=' + iso(42) + '&per_page=100').catch(() => []),
api('/api/v1/users/self/missing_submissions?filter[]=submittable&per_page=100').catch(() => []),
api('/api/v1/users/self/activity_stream?only_active_courses=true&per_page=80', 1).catch(() => []),
codes ? api('/api/v1/announcements?' + codes + '&start_date=' + iso(-21) + '&end_date=' + iso(1) + '&per_page=40', 2).catch(() => []) : []
]);
const work = new Map();
planner.forEach(p => {
if (!TYPE[p.plannable_type]) return;
const pl = p.plannable || {}, sb = p.submissions || {};
if ((p.plannable_type === 'discussion_topic' || p.plannable_type === 'wiki_page') && !pl.due_at && !pl.todo_date) return;
const c = byId(p.course_id);
work.set(p.plannable_type + ':' + p.plannable_id, {
key: p.plannable_type + ':' + p.plannable_id, title: pl.title || pl.name || 'Untitled', type: p.plannable_type,
due: pl.due_at || pl.todo_date || p.plannable_date, url: p.html_url, course: c, courseName: c ? c.name : (p.context_name || 'Personal'),
points: pl.points_possible, submitted: !!sb.submitted, graded: !!sb.graded, missing: !!sb.missing, late: !!sb.late, excused: !!sb.excused,
cdone: !!(p.planner_override && p.planner_override.marked_complete),
aid: p.plannable_type === 'assignment' ? p.plannable_id : pl.assignment_id || null, pid: p.plannable_id, details: pl.details || ''
});
});
missing.forEach(a => {
const k = 'assignment:' + a.id;
const same = work.get(k) || [...work.values()].find(w => w.title === a.name && w.course && w.course.id === Number(a.course_id));
if (same) { same.missing = true; return; }
const c = byId(a.course_id);
if (c) work.set(k, { key: k, title: a.name, type: 'assignment', due: a.due_at, url: a.html_url, course: c, courseName: c.name, points: a.points_possible, missing: true, aid: a.id });
});
S.work = [...work.values()].concat(mineItems());
refreshOpen();
S.grades = stream.filter(s => s.type === 'Submission' && s.score != null && byId(s.course_id)).map(s => ({
title: (s.assignment && s.assignment.name) || s.title, course: byId(s.course_id), score: s.score,
points: s.assignment && s.assignment.points_possible, grade: s.grade, url: s.html_url, at: s.graded_at || s.updated_at,
aid: s.assignment_id || (s.assignment && s.assignment.id) || null
})).sort((a, b) => new Date(b.at) - new Date(a.at));
if (S.gradeSince == null) S.gradeSince = store.get('gradeSeen', 0) || Date.now() - 2 * DAY;
S.grades.forEach(g => { g.isNew = +new Date(g.at) > S.gradeSince; });
S.ann = ann.map(a => ({
id: a.id, title: a.title, text: snip(a.message).slice(0, 220), at: a.posted_at, url: a.html_url,
author: a.author && a.author.display_name, course: byId((a.context_code || '').replace('course_', ''))
})).sort((a, b) => new Date(b.at) - new Date(a.at));
S.loadedAt = new Date();
if (!LIB) { store.set('assignPool', assignPool()); store.set('canvasHome', location.origin + '/'); }
} catch (e) {
S.error = e.message || String(e);
}
S.loading = false;
paintChrome();
if (!['games', 'play', 'read', 'settings', 'ai'].includes(S.view)) renderMain(true);
else if (S.view === 'ai') aiPaintComp();
}
function loadCourse(id) {
S.courseCache[id] = { loading: true };
api('/api/v1/courses/' + id + '/assignments?include[]=submission&order_by=due_at&per_page=100')
.then(list => { S.courseCache[id] = { list }; })
.catch(e => { S.courseCache[id] = { error: e.message }; })
.then(() => { if (S.view === 'course' && S.courseId === id) renderMain(true); });
}
const host = document.createElement('div');
host.id = ID;
host.style.cssText = 'position:fixed;inset:0;z-index:2147483647';
const root = host.attachShadow({ mode: 'open' });
const MODK = /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent || '') ? '⌘' : 'Ctrl ';
root.innerHTML = `<style>${CSS}</style><div class="bd${LIB ? ' lib' : ''}"><div class="win">
<aside class="sb"><div class="brand"><span class="logo">${I.board}</span><span class="bname">Classboard</span></div><nav class="nav"></nav><div class="sbf"><div class="clock"></div><div class="date"></div><div class="sched" data-go="schedule" title="Open the bell schedule"></div><div class="sbl"><button class="cupd" data-act="settings" title="Settings (saved in this browser)">${I.gear.replace('width="18" height="18"', 'width="13" height="13"')}Settings</button><button class="cupd" data-act="checkupd">${I.refresh.replace('width="18" height="18"', 'width="13" height="13"')}<span class="cul">Check for updates</span></button><button class="cupd" data-act="changelog" title="Every Classboard update">${I.hist.replace('width="18" height="18"', 'width="13" height="13"')}Changelog</button><button class="cupd" data-act="teachers" title="How teachers can turn off Classboard">${I.cap.replace('width="18" height="18"', 'width="13" height="13"')}For teachers</button><button class="cupd" data-act="admin" hidden title="Admin (only shows on your computers)">${I.key.replace('width="18" height="18"', 'width="13" height="13"')}Admin</button></div><div class="ver"></div></div></aside>
<main class="mn"><header class="hd"><h1></h1>
<button type="button" class="omni" aria-label="Search Classboard"><span class="oi">${I.search}</span><span class="oph">Search</span><span class="kbd">${MODK}K</span></button><span class="upd"></span>
<button class="ib qsw" data-act="qswitch" title="Jump to a Canvas assignment">${I.brief}</button><button class="ib" data-act="refresh" title="Refresh">${I.refresh}</button><button class="ib sset" data-act="teachers" title="For teachers">${I.cap}</button><button class="ib sset" data-act="settings" title="Settings">${I.gear}</button><button class="ib" data-act="close" title="Close (Esc)">${I.x}</button></header>
<div class="bnrs"></div>
<div class="ubar zbar" hidden><span class="uic">${I.refresh}</span><div class="grow"><div class="t">Sync with the Classboard website</div><div class="sub">Your game saves, study progress and settings, the same here and on the site.</div></div>
<button class="btn" data-act="zlater">Later</button><button class="btn pri" data-act="zconnect">Connect</button></div>
<div class="ct"></div></main>
<div class="spot" hidden><div class="spw" role="dialog" aria-label="Search Classboard"><label class="spbar"><span class="spi">${I.search}</span><input data-omni placeholder="Search Classboard" autocomplete="off" spellcheck="false" aria-label="Search Classboard"><span class="kbd">esc</span></label><div class="spres" role="listbox"></div></div></div></div></div>`;
document.body.appendChild(host);
if (!document.getElementById('classboard-font')) { const fl = document.createElement('link'); fl.id = 'classboard-font'; fl.rel = 'stylesheet'; fl.href = 'https://fonts.googleapis.com/css2?family=Geist:wght@400..700&family=Inter:wght@400..700&display=swap'; (document.head || document.documentElement).appendChild(fl); }
if (!document.getElementById('classboard-serif')) { const fl = document.createElement('link'); fl.id = 'classboard-serif'; fl.rel = 'stylesheet'; fl.href = 'https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@1,6..72,400&display=swap'; (document.head || document.documentElement).appendChild(fl); }
const $ = s => root.querySelector(s);
// ---- Check-in screen (see "Teacher and district blocks") ----
// Classboard stays covered until the first check-in gets through. While it's open it checks again every 5 minutes
// (and when you come back to the tab), and a check that fails covers it again. Refresh checks again; X closes Classboard.
const GATE_TEXT = {
blocked: ['Classboard has been turned off by your current class or the district', 'Refresh to check again.'],
offline: ['You’re offline', 'Classboard needs the internet to check in. Refresh to check again.'],
page: ['Classboard can’t open on this page', 'This page doesn’t let Classboard check in. Open it on Canvas or another tab, or refresh to check again.']
};
let gateOv = null, gateAt = 0, gateBusy = false;
function gateShow(r) {
if (lkShown) return;
if (gateOv && !gateOv.isConnected) gateOv = null;
if (!gateOv) {
gateOv = document.createElement('div');
gateOv.className = 'cin-ov';
gateOv.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-cin]'); if (!b || b.disabled) return; if (b.dataset.cin === 'x') close(); else gateRetry(); });
$('.win').appendChild(gateOv);
}
if (!r) { gateOv.classList.remove('off'); gateOv.innerHTML = `<div class="cin-wait" role="status"><span class="logo cin-lg">${I.board}</span><span>Opening Classboard…</span></div>`; return; }
const [t, m] = GATE_TEXT[r.why] || GATE_TEXT.blocked;
gateOv.classList.add('off');
gateOv.innerHTML = `<div class="alr cin" role="alertdialog" aria-modal="true" aria-labelledby="cin-t" aria-describedby="cin-m">
<button class="alr-x" data-cin="x" title="Close Classboard" aria-label="Close Classboard">${I.x}</button>
<div class="alr-hd"><span class="alr-ic">${I.lock}</span><span class="alr-k">Classboard</span></div>
<h2 class="alr-t" id="cin-t">${t}</h2><p class="alr-m" id="cin-m">${m}</p>
<div class="alr-cta"><button class="btn pri" data-cin="re">${I.refresh}<span>Refresh</span></button></div></div>`;
setTimeout(() => { const b = gateOv && gateOv.querySelector('[data-cin="re"]'); if (b) b.focus({ preventScroll: true }); }, 30);
}
function gateDone(r) {
gateAt = Date.now();
if (!host.isConnected || lkShown) return;
if (r.ok) {
if (gateOv) { const o = gateOv; gateOv = null; o.remove(); maybeAlert(); }
const was = !!S.gamesOff;
S.gamesOff = r.games === false;
if (was !== S.gamesOff) { if (S.gamesOff) stat('gate.games'); if (S.gamesOff && S.view === 'play') go('games'); else if (S.view === 'games' || S.view === 'play') renderMain(true); }
return;
}
if (!gateOv || !gateOv.classList.contains('off')) stat('gate.' + r.why);
gateShow(r);
}
async function gateRetry() {
if (gateBusy || !gateOv || lkShown) return;
const b = gateOv.querySelector('[data-cin="re"]');
gateBusy = true;
if (b) { b.disabled = true; b.querySelector('span').textContent = 'Checking…'; }
const [r] = await Promise.all([gateCheck(false), new Promise(z => setTimeout(z, 700))]);
gateBusy = false;
gateDone(r);
const nb = !r.ok && gateOv && gateOv.querySelector('[data-cin="re"]');
if (!nb) return;
nb.disabled = true; nb.querySelector('span').textContent = r.why === 'blocked' ? 'Still turned off' : 'Still can’t check in';
setTimeout(() => { if (nb.isConnected) { nb.disabled = false; nb.querySelector('span').textContent = 'Refresh'; } }, 2200);
}
// the check while Classboard is open: a quick check that fails is done again in full before anything is covered
const gateDue = () => !gateBusy && !gateOv && Date.now() - gateAt >= 5 * 60000;
async function gateAgain() {
gateBusy = true; gateAt = Date.now();
let r = await gateCheck(true);
if (!r.ok) r = await gateCheck(false);
gateBusy = false;
gateDone(r);
}

// ---- Locked screen (see "Tamper lock") ----
let lkShown = null, lkBusy = false, lkSkip = false;
function lockNow(lk) {
lkShown = lk;
S.gamesOff = false;
// always a new screen, so nothing done to the old one (hidden, restyled, moved) carries over
if (gateOv) { const o = gateOv; gateOv = null; o.remove(); }
gateOv = document.createElement('div');
gateOv.className = 'cin-ov off lk';
gateOv.style.cssText = 'display:grid!important;visibility:visible!important;opacity:1!important;position:absolute!important;inset:0!important;z-index:2147483647!important;pointer-events:auto!important;transform:none!important;clip-path:none!important;filter:none!important;width:auto!important;height:auto!important';
gateOv.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-cin]'); if (b && b.dataset.cin === 'x') close(); });
$('.win').appendChild(gateOv);
gateOv.innerHTML = `<div class="alr cin" role="alertdialog" aria-modal="true" aria-labelledby="cin-t" aria-describedby="cin-m">
<button class="alr-x" data-cin="x" title="Close Classboard" aria-label="Close Classboard">${I.x}</button>
<div class="alr-hd"><span class="alr-ic">${I.lock}</span><span class="alr-k">Classboard</span></div>
<h2 class="alr-t" id="cin-t">Classboard is locked on this computer</h2>
<p class="alr-m" id="cin-m">Someone tried to change how Classboard works here, so it won’t open on this computer anymore.</p>
<p class="cin-code">Lock code <b>${esc(lk.c)}</b></p></div>`;
setTimeout(() => { const b = gateOv && gateOv.querySelector('[data-cin="x"]'); if (b) b.focus({ preventScroll: true }); }, 30);
}
// Lock this computer (see "Tamper lock"). why: screen | admin | community | sync
async function tamper(why) {
const had = store.get('lk', null);
if (had && LK_CODE.test(had.c)) return lockNow(had);
if (lkBusy || lkSkip) return;
lkBusy = true;
const key = store.get('admintoken', '');
if (key && (adminChecked() || await ghKeyOk(key) === true)) { lkBusy = false; lkSkip = true; console.warn('Classboard tamper check: ' + why + ' (not locked, this browser has a working Admin key)'); return; }
const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = [...crypto.getRandomValues(new Uint8Array(8))].map(x => abc[x % abc.length]).join('');
const lk = { c: s.slice(0, 4) + '-' + s.slice(4), at: Date.now(), why };
store.set('lk', lk);
stat('lock.' + why);
const ids = lkIds();
lkPost({ o: 'lk', i: ids.i, v: ids.v, c: lk.c, why, m: lkMode() });
if (lkOnCanvas()) lkCanvas('PUT', lk);
lkBusy = false;
lockNow(lk);
}
// The turned-off and locked screens can't be hidden: taking one away, hiding it or putting something over it locks Classboard.
let gateWatch = 0;
const gateMo = new MutationObserver(list => {
if (!gateOv || !host.isConnected || lkSkip) return;
if (list.some(m => [...m.removedNodes].includes(gateOv))) tamper('screen');
});
gateMo.observe($('.win'), { childList: true });
function gateGuard() {
clearInterval(gateWatch);
let odd = 0;
gateWatch = setInterval(() => {
if (!host.isConnected || lkSkip) return clearInterval(gateWatch);
if (!gateOv) { odd = 0; return; }
if (!gateOv.isConnected) return tamper('screen');
const cs = getComputedStyle(gateOv), w = $('.win').getBoundingClientRect(), r = gateOv.getBoundingClientRect();
let bad = cs.display === 'none' || cs.visibility !== 'visible' || Number(cs.opacity) < 0.9 || r.width < w.width * 0.9 || r.height < w.height * 0.9;
if (!bad && w.width > 40 && w.height > 40) {
const el = root.elementFromPoint(w.left + w.width / 2, w.top + w.height / 2);
bad = !!el && root.contains(el) && !gateOv.contains(el);
}
odd = bad ? odd + 1 : 0;
if (odd >= 2) tamper('screen');
}, 1500);
}
// Wrong Admin keys: 5 in a day locks the computer (a right key is remembered for this session)
function adminKeyWrong() {
const now = Date.now(), list = store.get('akf', []).filter(t => now - t < DAY).concat(now).slice(-10);
store.set('akf', list);
if (list.length >= 5) tamper('admin');
}
let admOk = null;
function adminVerify() {
const key = store.get('admintoken', '');
if (!key) { admOk = null; return Promise.resolve(false); }
if (admOk && admOk.key === key) return admOk.p;
const p = ghKeyOk(key).then(ok => {
if (ok === false && store.get('admintoken', '') === key) { store.set('admintoken', ''); adminKeyWrong(); }
return ok;
});
admOk = { key, p, done: false, res: null };
p.then(res => { if (admOk && admOk.key === key) { admOk.done = true; admOk.res = res; } if (host.isConnected && (S.view === 'admin' || S.downShown)) renderMain(true); });
return p;
}
const adminChecked = () => !!(admOk && admOk.done && admOk.res === true && admOk.key === store.get('admintoken', ''));
// GitHub couldn't be asked (offline, or GitHub is blocked here)
const adminUnsure = () => !!(admOk && admOk.done && admOk.res === null && admOk.key === store.get('admintoken', ''));
// ---- Games turned off (a teacher or the district blocks the games address only) ----
function vGamesOff() {
return `<div class="card nc gmoff"><div class="logo" style="background:var(--bad)">${I.lock}</div><h3>Games have been turned off by your current class or the district</h3>
<p class="sub wrap">Refresh to check again. The rest of Classboard still works.</p><button class="btn pri" data-act="gamesre">${I.refresh}<span>Refresh</span></button></div>`;
}
async function gamesRetry() {
const b = $('[data-act="gamesre"]');
if (!b || b.disabled || gateBusy) return;
b.disabled = true; b.querySelector('span').textContent = 'Checking…';
gateBusy = true;
const [r] = await Promise.all([gateCheck(false), new Promise(z => setTimeout(z, 700))]);
gateBusy = false;
gateDone(r);
const nb = S.gamesOff && $('[data-act="gamesre"]');
if (!nb) return;
nb.disabled = true; nb.querySelector('span').textContent = 'Still turned off';
setTimeout(() => { if (nb.isConnected) { nb.disabled = false; nb.querySelector('span').textContent = 'Refresh'; } }, 2200);
}
// ---- For teachers (the button next to Settings) ----
const TEACH_ALL = 'classboard-check.vercel.app', TEACH_GAMES = 'classboard-games-check.vercel.app';
function vTeachers() {
const box = a => `<div class="tch-addr"><code>${a}</code><button class="btn sm" data-act="tcopy" data-t="${a}">${I.copy}<span>Copy</span></button></div>`;
return `<div class="card tch"><h2>Turn off Classboard in your class<span>for teachers</span></h2>
<p class="wrap">Classboard is a free study helper that students open from a bookmark, on Canvas or any other page. If you don’t want it in your class, you can turn it off with your school’s web filter, like Securly.</p>
<h3>Turn off only the games</h3>
<p class="wrap">Add this address to the blocking plan for your class in Securly Classroom:</p>${box(TEACH_GAMES)}
<p class="sub wrap">While your class session is on, students see “Games have been turned off by your current class or the district”, and everything else keeps working.</p>
<h3>Turn off all of Classboard</h3>
<p class="wrap">Add this address to the blocking plan instead, or start your session with Site Lock on:</p>${box(TEACH_ALL)}
<p class="sub wrap">While your class session is on, Classboard won’t open on any tab. Students see “Classboard has been turned off by your current class or the district”.</p>
<h3>For the whole district</h3>
<p class="wrap">Add the games address to the block list in Securly Filter, or any other school web filter, to turn off the games. Add the other one to turn off all of Classboard.</p>
<p class="sub wrap">Classboard checks when it opens and every 5 minutes while it’s open, so it closes within 5 minutes if a student already had it open. When your class session ends, it works again.</p>
<div class="arow"><button class="btn" data-act="tfull">${I.link}<span>Open the teachers page</span></button></div></div>`;
}
// copies the same way as Links > Copy (the plain copy command works inside the website's frame, where the clipboard API is often blocked)
async function teachCopy(b) {
const u = b.dataset.t, s = b.querySelector('span'), t = document.createElement('textarea');
t.value = u; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; root.appendChild(t); t.select();
let ok = false;
try { ok = document.execCommand('copy'); } catch (e) {}
t.remove();
if (!ok && navigator.clipboard) { try { await Promise.race([navigator.clipboard.writeText(u), new Promise((y, n) => setTimeout(n, 1500))]); ok = true; } catch (e) {} }
b.focus({ preventScroll: true });
s.textContent = ok ? 'Copied' : 'Couldn’t copy'; setTimeout(() => { if (s.isConnected) s.textContent = 'Copy'; }, 1600);
}
gateShow(null);
gateGuard();
Promise.all([gateFirst, lockFirst]).then(([g, l]) => { if (l) lockNow(l); else gateDone(g); });
if (store.get('admintoken', '')) adminVerify();
$('.sb').insertBefore($('.omni'), $('.nav'));
const NAV = [['home', 'Overview', I.home], ['todo', 'To-Do', I.check], ['grades', 'Grades', I.chart], ['classes', 'Classes', I.book], ['calendar', 'Calendar', I.cal], ['schedule', 'Schedule', I.clock], ['hallpass', 'Hall Pass', I.pass], ['study', 'Study', I.study], ['ai', 'AI', I.ai], ['games', 'Games', I.game], ['links', 'Links', I.link], ['browser', 'Browser', I.globe]];
const navOf = v => PAGEV.includes(v) ? (PAGEV.includes(S.navFrom) || !S.navFrom ? 'home' : navOf(S.navFrom)) : v === 'play' ? 'games' : v === 'read' || v === 'cards' ? 'study' : v === 'quiz' ? (S.qz && S.qz.back === 'ai' ? 'ai' : 'study') : v;
const usesLib = v => v === 'games' || v === 'study';
// Snow, December to February: flakes drift down over Classboard, snow sits on the sidebar and the big cards, a drift lies
// along the bottom and ice crackles on the sidebar tab you're on now and then. Settings > Snow turns it all off; with
// Animations off only the still snow stays. Games, study guides, the AI chat and the browser never get any.
const WINTER = (m => m === 11 || m < 2)(new Date().getMonth());
const SNOW_VIEWS = ['home', 'todo', 'grades', 'classes', 'calendar', 'schedule', 'hallpass', 'study', 'games', 'links', 'settings', 'changelog', 'asg', 'cpage', 'course'];
const snowOn = () => WINTER && P.snow !== false;
const SN = { cv: null, ro: null, raf: 0, last: 0, offAt: 0, w: 0, h: 0, k: 0, flakes: [], sprites: null, light: null, spark: null, nextSpark: 0, shapes: new Map() };
function snowRand(seed) { let s = (seed >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
function snowSvg(w, h, d) { return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><path d="${d}"/></svg>`)}")`; }
// the snow on top of a card: a soft pile with rounded ends that slide over the corners and drips hanging down the front
function snowCapPath(w) {
const r = snowRand(w * 7919 + 17), f = n => n.toFixed(1), e = 12 + r() * 3, base = 8.6;
let d = `M0 ${f(e)}C0 ${f(e - 7)} 3 2 10 2`, x = 10;
while (x < w - 10) { const nx = Math.min(w - 10, x + 34 + r() * 60); d += `Q${f((x + nx) / 2)} ${f(r() * 1.4)} ${f(nx)} ${f(1.5 + r() * 1.1)}`; x = nx; }
const e2 = 12 + r() * 3;
d += `C${w - 3} 2 ${w} ${f(e2 - 7)} ${w} ${f(e2)}C${w} ${f(e2 + 3)} ${w - 4} ${f(base + 1)} ${w - 12} ${f(base)}`;
x = w - 12;
while (x > 26) {
x -= 10 + r() * 34;
if (x < 26) break;
d += `L${f(x)} ${f(base + (r() - 0.5) * 1.2)}`;
if (r() < 0.62) { const dw = Math.min(x - 14, 7 + r() * 16), dd = 3 + r() * (r() < 0.25 ? 8 : 4); d += `C${f(x - dw * 0.05)} ${f(base + dd * 1.25)} ${f(x - dw * 0.95)} ${f(base + dd * 1.25)} ${f(x - dw)} ${f(base)}`; x -= dw; }
}
return d + `L12 ${f(base)}C4 ${f(base + 1)} 0 ${f(e + 3)} 0 ${f(e)}Z`;
}
// the drift along the bottom: a few low, wide hills
function snowDriftPath(w, h) {
const r = snowRand(w * 104729 + 5), f = n => n.toFixed(1), pts = [[0, 9 + r() * 6]];
for (let x = 0; x < w;) { x = Math.min(w, x + 150 + r() * 210); pts.push([x, 4 + r() * 15]); }
let d = `M0 ${h}L${f(pts[0][0])} ${f(pts[0][1])}`;
for (let i = 1; i < pts.length - 1; i++) d += `Q${f(pts[i][0])} ${f(pts[i][1])} ${f((pts[i][0] + pts[i + 1][0]) / 2)} ${f((pts[i][1] + pts[i + 1][1]) / 2)}`;
const L = pts[pts.length - 1];
return d + `L${f(L[0])} ${f(L[1])}L${w} ${h}Z`;
}
function snowShape(t) {
const isWin = t.classList.contains('win'), w = Math.round(t.offsetWidth) + (isWin || t.classList.contains('sb') ? 0 : 6);
if (!w || t._snw === w) return;
t._snw = w;
const key = (isWin ? 'd' : 'c') + w;
let v = SN.shapes.get(key);
if (!v) { if (SN.shapes.size > 80) SN.shapes.clear(); v = isWin ? snowSvg(w, 30, snowDriftPath(w, 30)) : snowSvg(w, 20, snowCapPath(w)); SN.shapes.set(key, v); }
t.style.setProperty(isWin ? '--drift' : '--cap', v);
}
function snowScan() {
if (!SN.ro) return;
SN.ro.disconnect();
if (snowOn()) root.querySelectorAll('.win,.sb,.tiles>.card,.ghero,.card.schnow').forEach(t => SN.ro.observe(t));
}
function snowSprites(light) {
const col = light ? '110,178,214' : '216,246,255', mk = draw => { const c = document.createElement('canvas'); c.width = c.height = 32; draw(c.getContext('2d')); return c; };
return {
dot: mk(g => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, `rgba(${col},1)`); gr.addColorStop(0.5, `rgba(${col},.9)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); }),
star: mk(g => { g.translate(16, 16); g.strokeStyle = `rgb(${col})`; g.lineCap = 'round'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -13); g.moveTo(0, -8); g.lineTo(-3.6, -11.5); g.moveTo(0, -8); g.lineTo(3.6, -11.5); g.stroke(); } })
};
}
function snowFill() {
const n = Math.max(16, Math.min(85, Math.round(SN.w * SN.h / 15000)));
while (SN.flakes.length < n) {
const z = 0.4 + Math.random() * 0.8, star = Math.random() < 0.15;
SN.flakes.push({ x: Math.random() * SN.w, y: Math.random() * SN.h, z, star, r: star ? 3 + z * 2.6 : 0.9 + z * 1.8, vy: 11 + z * 24, sw: 4 + Math.random() * 12, fq: 0.4 + Math.random() * 0.9, ph: Math.random() * 6.3, o: star ? 0.5 + z * 0.3 : 0.3 + z * 0.45, a: Math.random() * 6.3, spin: (Math.random() - 0.5) * 1.2 });
}
SN.flakes.length = n;
}
// now and then a little ice spark crackles across the sidebar tab you're on
function snowSpark(g, now) {
if (!SN.nextSpark) SN.nextSpark = now + 2500;
if (!SN.spark && now >= SN.nextSpark) {
SN.nextSpark = now + 4000 + Math.random() * 4000;
const b = root.querySelector('.nav > button.on'), cr = SN.cv.getBoundingClientRect(), r = b && b.getBoundingClientRect();
if (r && r.width > 24 && cr.width) {
const sx = SN.w / cr.width, sy = SN.h / cr.height, x0 = (r.left - cr.left) * sx, y0 = (r.top - cr.top) * sy, bw = r.width * sx, bh = r.height * sy;
const n = 4 + Math.floor(Math.random() * 3), span = bw * (0.3 + Math.random() * 0.3), step = span / (n - 1), sx0 = x0 + bw * 0.1 + Math.random() * (bw * 0.8 - span), up = Math.random() < 0.5;
const pts = [];
for (let i = 0; i < n; i++) pts.push([sx0 + i * step + (Math.random() - 0.5) * step * 0.5, y0 + bh * ((i % 2) === (up ? 1 : 0) ? 0.3 + Math.random() * 0.12 : 0.62 + Math.random() * 0.12)]);
SN.spark = { pts, t0: now };
}
}
const s = SN.spark;
if (!s) return;
const p = (now - s.t0) / 700;
if (p >= 1) { SN.spark = null; return; }
const lens = s.pts.slice(1).map((q, i) => Math.hypot(q[0] - s.pts[i][0], q[1] - s.pts[i][1])), total = lens.reduce((a, b) => a + b, 0);
let left = total * Math.min(1, p / 0.35);
g.save();
g.globalAlpha = (p < 0.55 ? 1 : 1 - (p - 0.55) / 0.45) * 0.85;
g.strokeStyle = SN.light ? '#4fb0d8' : '#bdf4ff'; g.lineWidth = 1.75; g.lineCap = g.lineJoin = 'round';
g.shadowColor = SN.light ? 'rgba(79,176,216,.6)' : 'rgba(150,235,255,.85)'; g.shadowBlur = 6;
g.beginPath(); g.moveTo(s.pts[0][0], s.pts[0][1]);
for (let i = 0; i < lens.length && left > 0; i++) {
const a = s.pts[i], b = s.pts[i + 1], u = Math.min(1, left / (lens[i] || 1));
g.lineTo(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u);
left -= lens[i];
}
g.stroke();
g.restore();
}
function snowTick(now) {
SN.raf = 0;
const cv = SN.cv;
if (!cv || !host.isConnected) return;
const g = cv.getContext('2d');
if (!cv.classList.contains('on')) {
if (!SN.offAt) SN.offAt = now;
if (now - SN.offAt > 900) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); SN.offAt = 0; SN.last = 0; SN.spark = null; return; }
} else SN.offAt = 0;
const dt = SN.last ? Math.min(0.05, (now - SN.last) / 1000) : 0;
SN.last = now;
const w = cv.clientWidth, h = cv.clientHeight, k = Math.min(2, window.devicePixelRatio || 1);
if (w && h) {
if (w !== SN.w || h !== SN.h || k !== SN.k) { SN.w = w; SN.h = h; SN.k = k; cv.width = Math.round(w * k); cv.height = Math.round(h * k); snowFill(); }
const light = $('.bd').classList.contains('th-light');
if (light !== SN.light || !SN.sprites) { SN.light = light; SN.sprites = snowSprites(light); }
g.setTransform(k, 0, 0, k, 0, 0);
g.clearRect(0, 0, w, h);
const t = now / 1000, wind = Math.sin(t * 0.11) * 7 + Math.sin(t * 0.037) * 5;
for (const f of SN.flakes) {
f.y += f.vy * dt; f.x += (wind * f.z + Math.cos(t * f.fq + f.ph) * f.sw) * dt; f.a += f.spin * dt;
if (f.y > h + 8) { f.y = -8 - Math.random() * 40; f.x = Math.random() * w; }
if (f.x < -12) f.x += w + 24; else if (f.x > w + 12) f.x -= w + 24;
const fade = Math.min(1, (h - f.y) / 44);
if (fade <= 0) continue;
g.globalAlpha = f.o * fade;
const d = f.r * 2;
if (f.star) { g.save(); g.translate(f.x, f.y); g.rotate(f.a); g.drawImage(SN.sprites.star, -f.r, -f.r, d, d); g.restore(); }
else g.drawImage(SN.sprites.dot, f.x - f.r, f.y - f.r, d, d);
}
g.globalAlpha = 1;
snowSpark(g, now);
}
SN.raf = requestAnimationFrame(snowTick);
}
function snowSync() {
const bd = $('.bd');
if (!bd || !SN.cv) return;
const on = snowOn(), here = on && SNOW_VIEWS.includes(S.view);
if (bd.classList.contains('snow') !== on) { bd.classList.toggle('snow', on); snowScan(); }
bd.classList.toggle('snow-v', here);
const move = here && !!P.motion && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
SN.cv.classList.toggle('on', move);
if (move && !SN.raf) SN.raf = requestAnimationFrame(snowTick);
}
function snowInit() {
const cv = document.createElement('canvas');
cv.className = 'snowfx';
cv.setAttribute('aria-hidden', 'true');
$('.win').appendChild(cv);
SN.cv = cv;
SN.ro = new ResizeObserver(es => es.forEach(en => snowShape(en.target)));
new MutationObserver(() => { if (snowOn()) snowScan(); }).observe($('.ct'), { childList: true });
snowSync();
snowScan();
}
// Liquid Glass motion: a glass pill slides on a spring to whatever you hover or pick in the sidebar, tab bars and lists,
// stretches as it moves, follows the pointer when you drag across a tab bar, and buttons squish and lean toward the pointer.
function glassKick() { if (glassKick.fn) glassKick.fn(); }
function glassFx() {
const PRESS = '.btn,.ib,a.row,.row.click,.cc,.ccard,.oit,.gt,.atabs button,.sbar button';
const mem = {};
let hovBox = null, last = null, pr = null, dr = null, eat = 0, queued = false, reh = false;
const live = () => { const bd = $('.bd'); return !!bd && bd.classList.contains('glass') && !bd.classList.contains('cd-still'); };
const clickRow = r => r.matches('a.row,.row.click') || !!r.querySelector(':scope > a[href], :scope > [data-asg], :scope > [data-cv]');
const itemOf = (box, el) => {
if (!el || !el.closest) return null;
if (box._pick) { const b = el.closest('button'); return b && b.parentElement === box ? b : null; }
const r = el.closest('.row');
return r && r.closest('.card') === box && clickRow(r) ? r : null;
};
const rectIn = (box, el) => {
let x = 0, y = 0, n = el;
while (n && n !== box) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
return n === box ? { x, y, w: el.offsetWidth, h: el.offsetHeight } : null;
};
const okRect = r => !!r && [r.x, r.y, r.w, r.h].every(Number.isFinite);
const same = (a, b) => !!a && !!b && Math.abs(a.x - b.x) < .5 && Math.abs(a.y - b.y) < .5 && Math.abs(a.w - b.w) < .5 && Math.abs(a.h - b.h) < .5;
const zoomOf = box => { const br = box.getBoundingClientRect(); return { br, z: br.width / (box.offsetWidth || 1) || 1 }; };
function place(el, r, sx, sy) {
el._r = r;
el.style.translate = `${r.x}px ${r.y}px`;
el.style.transform = sx ? `scale(${sx},${sy})` : '';
el.style.width = r.w + 'px'; el.style.height = r.h + 'px';
if (el._key) mem[el._key] = { r, el };
}
function animRect(a) {
try {
const kf = a.effect.getKeyframes(), f = Math.max(0, Math.min(1, a.currentTime / a.effect.getTiming().duration)) * (kf.length - 1), i = Math.floor(f), j = Math.min(kf.length - 1, i + 1), u = f - i;
const at = k => { const t = kf[k].translate.split(' ').map(parseFloat); return { x: t[0], y: t[1], w: parseFloat(kf[k].width), h: parseFloat(kf[k].height) }; };
const A = at(i), B = at(j), r = { x: A.x + (B.x - A.x) * u, y: A.y + (B.y - A.y) * u, w: A.w + (B.w - A.w) * u, h: A.h + (B.h - A.h) * u };
return okRect(r) ? r : null;
} catch (e) { return null; }
}
function nowRect(el) {
if (!el._anim || el._anim.playState !== 'running') return el._r;
if (!el.isConnected) return animRect(el._anim) || el._r;
const cs = getComputedStyle(el), t = cs.translate === 'none' ? [0, 0] : cs.translate.split(' ').map(parseFloat);
const r = { x: t[0] || 0, y: t[1] || 0, w: parseFloat(cs.width), h: parseFloat(cs.height) };
return okRect(r) ? r : el._r;
}
// a damped spring (slight overshoot), squashed along the way it moves while it's fast
function spring(el, from, to, quick) {
if (!okRect(to)) return;
if (el._anim && el._anim.playState === 'running' && same(el._r, to)) return;
if (el._anim) { el._anim.cancel(); el._anim = null; }
place(el, to);
if (!okRect(from) || same(from, to)) return;
const n = 32, w0 = quick ? 21 : 16, z = quick ? .7 : .62, wd = w0 * Math.sqrt(1 - z * z), T = quick ? .46 : .62, fr = [];
const dx = to.x - from.x, dy = to.y - from.y, dist = Math.hypot(dx, dy), across = Math.abs(dx) >= Math.abs(dy);
for (let i = 0; i <= n; i++) {
const t = i / n * T, e = Math.exp(-z * w0 * t), p = i === n ? 1 : 1 - e * (Math.cos(wd * t) + z * w0 / wd * Math.sin(wd * t));
const k = i === n ? 0 : Math.min(.16, Math.abs(w0 / Math.sqrt(1 - z * z) * e * Math.sin(wd * t)) * dist / 5200);
fr.push({ translate: `${from.x + dx * p}px ${from.y + dy * p}px`, transform: `scale(${across ? 1 + k : 1 - k * .45},${across ? 1 - k * .45 : 1 + k})`, width: from.w + (to.w - from.w) * p + 'px', height: from.h + (to.h - from.h) * p + 'px' });
}
el._anim = el.animate(fr, { duration: T * 1000, easing: 'linear' });
}
function mount(box, key) {
box._pick = !box.matches('.card');
box.classList.add('lensed');
const mk = c => { const i = document.createElement('cb-lens'); i.className = c; box.insertBefore(i, box.firstChild); return i; };
box._hov = mk('lhov');
if (box._pick) { box._sel = mk('lsel'); box._sel._key = key; sync(box, true); }
}
function unmount(box) {
box.querySelectorAll(':scope > cb-lens').forEach(x => x.remove());
box.classList.remove('lensed');
box._sel = box._hov = box._hi = null; box._in = false;
}
function sync(box, fresh) {
const s = box._sel;
if (!s || box._drag) return;
const cur = [...box.children].find(x => x.tagName === 'BUTTON' && x.classList.contains('on')), r = cur && rectIn(box, cur);
if (!r || !r.w) { s.classList.add('off'); return; }
const was = s.classList.contains('off');
s.classList.remove('off');
if (fresh) { const m = mem[s._key], from = m && (m.el !== s && nowRect(m.el) || m.r); place(s, from || r); if (from) spring(s, from, r); }
else if (was || !s._r) place(s, r);
else if (!same(s._r, r)) spring(s, nowRect(s), r);
}
function scan() {
queued = false;
if (!live()) { root.querySelectorAll('.lensed').forEach(unmount); return; }
const segs = [...root.querySelectorAll('.ct .seg')];
root.querySelectorAll('.nav, .seg, .card').forEach(box => {
if (box.classList.contains('lensed')) { if (box._hov && box._hov.parentNode === box) { if (box._pick) sync(box); return; } unmount(box); }
if (box.matches('.card') && ![...box.querySelectorAll('.row')].some(r => r.closest('.card') === box && clickRow(r))) return;
mount(box, box.matches('.nav') ? 'nav' : box.matches('.ctabs') ? 'ctabs:' + S.courseId : S.view + ':' + (S.view === 'course' ? S.courseId : '') + ':' + segs.indexOf(box));
});
if (hovBox && !hovBox.isConnected) hovBox = null;
if (last && !last.touch) hoverAt(true);
}
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(scan); } };
glassKick.fn = queue;
function hoverAt(quiet) {
reh = false;
if (!last) return;
const el = root.elementFromPoint(last.x, last.y);
if (el) hoverEl(el, last.x, last.y, quiet);
}
function hoverEl(el, x, y, quiet) {
let box = el.closest ? el.closest('.lensed') : null, it = null;
while (box && !(it = itemOf(box, el))) box = box.parentElement ? box.parentElement.closest('.lensed') : null;
if (hovBox && hovBox !== box) { hovBox._in = false; hovBox._hi = null; if (hovBox._hov) hovBox._hov.classList.remove('show'); if (hovBox._sel) hovBox._sel.classList.remove('glow'); }
hovBox = box;
if (!box || !it || !box._hov) return;
const h = box._hov, r = rectIn(box, it);
if (!r) return;
const onSel = !!box._sel && it.classList.contains('on');
if (box._hi !== it) {
if (!box._in || !h._r) { if (quiet) h.style.transition = 'none'; place(h, r); } else spring(h, nowRect(h), r);
box._hi = it;
}
box._in = true;
h.classList.toggle('show', !onSel && !box._drag);
if (quiet && h.style.transition) { void h.offsetWidth; h.style.transition = ''; }
const { br, z } = zoomOf(box), px = (x - br.left) / z - box.clientLeft + box.scrollLeft - r.x, py = (y - br.top) / z - box.clientTop + box.scrollTop - r.y;
const tg = onSel ? box._sel : h;
tg.style.setProperty('--mx', px + 'px'); tg.style.setProperty('--my', py + 'px');
if (box._sel) box._sel.classList.toggle('glow', onSel);
}
const nearest = (box, px, py) => {
let best = null, bd = 1e9;
box.querySelectorAll(':scope > button').forEach(b => {
const r = rectIn(box, b);
if (!r || !r.w) return;
const d = Math.hypot(Math.max(r.x - px, 0, px - r.x - r.w), Math.max(r.y - py, 0, py - r.y - r.h));
if (d < bd) { bd = d; best = b; }
});
return best;
};
function dragMove(e) {
const box = dr.box, s = box._sel;
if (!dr.moving) {
if (Math.hypot(e.clientX - dr.x0, e.clientY - dr.y0) < 6 || (dr.touch && box.matches('.nav'))) return;
dr.moving = true;
try { box.setPointerCapture(e.pointerId); } catch (err) {}
s.classList.add('drag');
}
const { br, z } = zoomOf(box), px = (e.clientX - br.left) / z - box.clientLeft + box.scrollLeft, py = (e.clientY - br.top) / z - box.clientTop + box.scrollTop;
const it = nearest(box, px, py), r = it && rectIn(box, it);
if (!r || dr.to === it) return;
dr.to = it;
spring(s, nowRect(s), r, true);
box.querySelectorAll(':scope > button').forEach(b => b.classList.toggle('lit', b === it));
}
function up(e) {
if (pr) { pr.el.classList.remove('prs'); pr.el.style.removeProperty('--dx'); pr.el.style.removeProperty('--dy'); pr = null; }
if (!dr || (e && e.pointerId !== dr.id)) return;
const { box, it, moving } = dr, s = box._sel, to = moving ? dr.to || it : it;
dr = null; box._drag = false;
s.classList.remove('lift', 'drag');
box.querySelectorAll(':scope > .lit').forEach(b => b.classList.remove('lit'));
const r = to && rectIn(box, to);
if (r) spring(s, nowRect(s), r);
if (moving && e && e.type === 'pointerup' && to) { to.click(); eat = performance.now(); }
setTimeout(() => { if (box.isConnected) sync(box); }, 40);
}
root.addEventListener('pointerdown', e => {
if (!live() || e.button !== 0) return;
last = { x: e.clientX, y: e.clientY, touch: e.pointerType === 'touch' };
const box = e.target.closest && e.target.closest('.lensed'), it = box && box._pick && itemOf(box, e.target);
if (it && box._sel) {
dr = { box, it, x0: e.clientX, y0: e.clientY, lx: e.clientX, ly: e.clientY, lt: e.timeStamp, id: e.pointerId, moving: false, touch: e.pointerType === 'touch' };
box._drag = true;
const s = box._sel, r = rectIn(box, it);
s.classList.remove('off'); s.classList.add('lift');
if (box._hov) box._hov.classList.remove('show');
if (r) spring(s, nowRect(s), r);
return;
}
const el = e.target.closest && e.target.closest(PRESS);
if (el) { pr = { el, x: e.clientX, y: e.clientY }; el.classList.add('prs'); }
});
root.addEventListener('pointermove', e => {
if (!live()) return;
last = { x: e.clientX, y: e.clientY, touch: e.pointerType === 'touch' };
if (dr && e.pointerId === dr.id) { dragMove(e); return; }
if (pr) { const k = pr.el.matches('.btn,.ib') ? .14 : .05, cl = n => Math.max(-6, Math.min(6, n)); pr.el.style.setProperty('--dx', cl((e.clientX - pr.x) * k) + 'px'); pr.el.style.setProperty('--dy', cl((e.clientY - pr.y) * k) + 'px'); }
if (e.pointerType === 'touch') return;
const g = e.target.closest && e.target.closest('.btn,.ib,.cc,.ccard');
if (g) { const { br, z } = zoomOf(g); g.style.setProperty('--mx', (e.clientX - br.left) / z + 'px'); g.style.setProperty('--my', (e.clientY - br.top) / z + 'px'); }
hoverEl(e.target, e.clientX, e.clientY);
}, { passive: true });
root.addEventListener('pointerout', e => { if (!e.relatedTarget && hovBox) { hoverEl(root.host || $('.bd'), -1, -1); last = null; } });
root.addEventListener('scroll', () => { if (last && !reh) { reh = true; requestAnimationFrame(() => hoverAt()); } }, true);
root.addEventListener('click', e => { if (eat && performance.now() - eat < 500) { eat = 0; e.stopPropagation(); e.preventDefault(); } }, true);
window.addEventListener('pointerup', up, true);
window.addEventListener('pointercancel', up, true);
window.addEventListener('resize', () => { root.querySelectorAll('.lensed').forEach(b => { if (b._sel) b._sel._r = null; }); queue(); });
const mo = new MutationObserver(() => { if (live() && root.querySelector('.nav:not(.lensed), .seg:not(.lensed)')) scan(); else queue(); });
mo.observe(root, { childList: true, subtree: true });
if ($('.bd')) mo.observe($('.bd'), { attributes: true, attributeFilter: ['class'] });
queue();
}
function paintChrome() {
const overdue = S.work.filter(x => x.open && x.due && new Date(x.due) < Date.now()).length;
const nav = $('.nav'), items = shownNav(), here = navOf(S.view), sig = items.map(n => n[0] + '\u0001' + n[1]).join('\u0002');
if (nav._sig !== sig) { nav._sig = sig; nav.innerHTML = items.map(([v, label, icon]) => `<button data-go="${v}">${icon}${label}</button>`).join(''); }
nav.querySelectorAll(':scope > button').forEach(b => {
b.classList.toggle('on', b.dataset.go === here);
if (b.dataset.go !== 'todo') return;
let bg = b.querySelector('.badge');
if (!overdue) { if (bg) bg.remove(); return; }
if (!bg) { bg = document.createElement('span'); bg.className = 'badge'; b.appendChild(bg); }
if (bg.textContent !== String(overdue)) bg.textContent = overdue;
});
glassKick();
snowSync();
const c = (S.view === 'course' && byId(S.courseId)) || (S.view === 'asg' && byId(String(S.asg).split(':')[0])) || (S.view === 'cpage' && (byId(cvParts(S.cv)[1]) || ((S.work.find(w => S.cv === 'note::' + w.pid) || {}).course))), g = S.view === 'play' && PACK.find(x => x.id === S.game), dc = S.view === 'read' && DOCS.find(x => x.id === S.doc);
$('.hd h1').textContent = c ? c.name : g ? g.name : dc ? dc.name : S.view === 'admin' ? 'Admin' : S.view === 'settings' ? 'Settings' : S.view === 'teachers' ? 'For teachers' : S.view === 'changelog' ? 'Changelog' : S.view === 'cards' ? ((fcFind(S.fc.id) || {}).title || 'Flashcards') : S.view === 'quiz' ? ((S.qz && S.qz.src && S.qz.src.t) || 'Practice quiz') : S.view === 'asg' ? 'Assignment' : S.view === 'cpage' ? 'Canvas' : (NAV.find(n => n[0] === S.view) || [, ''])[1];
root.querySelectorAll('[data-act="settings"]').forEach(b => b.classList.toggle('on', S.view === 'settings'));
root.querySelectorAll('[data-act="teachers"]').forEach(b => b.classList.toggle('on', S.view === 'teachers'));
root.querySelectorAll('[data-act="changelog"]').forEach(b => b.classList.toggle('on', S.view === 'changelog'));
root.querySelectorAll('[data-act="admin"]').forEach(b => b.classList.toggle('on', S.view === 'admin'));
$('.qsw').title = 'Jump to a Canvas assignment' + (P.qsKey ? ' (' + keyLabel(P.qsKey) + ')' : '');
$('.upd').textContent = usesLib(S.view) ? (S.libLoading ? 'Checking GitHub…' : S.lib ? 'Updated ' + fmtTime(new Date(S.lib.at)) : '')
: S.loading && S.loadedAt ? 'Refreshing…' : S.loadedAt && isCanvas && S.view !== 'play' && S.view !== 'read' ? 'Updated ' + fmtTime(S.loadedAt) : '';
const rb = $('[data-act="refresh"]');
rb.style.display = isCanvas || usesLib(S.view) ? '' : 'none';
rb.classList.toggle('spinning', usesLib(S.view) ? S.libLoading : S.loading);
paintOmni();
}
function renderMain(keepScroll) {
const ct = $('.ct'), top = ct.scrollTop, v = S.view, segAt = v + ':' + (S.courseId || ''), segX = ct._segAt === segAt ? [...ct.querySelectorAll('.seg')].map(x => x.scrollLeft) : [];
const ae = root.activeElement, tdKeep = ae && ae.matches && ae.matches('[data-tdin],[data-tddate]') ? (ae.matches('[data-tdin]') ? '[data-tdin]' : '[data-tddate]') : null;
let kp = null;
if (ae && ae.dataset && ae.dataset.keep) { kp = { k: ae.dataset.keep, y: ae.scrollTop }; try { kp.s = ae.selectionStart; kp.e = ae.selectionEnd; } catch (e) {} }
paintChrome();
if (v === 'admin') S.downPv = false;
const dn = downFor(v);
S.downShown = !!dn;
ct.classList.toggle('aict', v === 'ai' && !dn);
if (dn) { ct.innerHTML = vDown(dn); ct.scrollTop = 0; ct._segAt = segAt; return; }
if (S.gamesOff && (v === 'games' || v === 'play')) { ct.innerHTML = vGamesOff(); ct.scrollTop = 0; ct._segAt = segAt; return; }
if (v === 'games' || v === 'study') {
// keep the cursor in the search box or a request box when the list re-renders
const a = root.activeElement, keep = a && a.matches('[data-search],[data-req]') ? (a.matches('[data-search]') ? '[data-search]' : `[data-req="${a.dataset.req}"]`) : null;
ct.innerHTML = v === 'games' ? vGames() : vStudy();
if (v === 'games') filterGames(); else filterStudy();
const box = keep && $(keep);
if (box) { box.focus(); if (box.setSelectionRange) box.setSelectionRange(box.value.length, box.value.length); }
loadLib();
if (v === 'study') cmLoad();
}
else if (v === 'ai') { const ob = ct.querySelector('.aimsgs'), y = ob && keepScroll && ob.scrollHeight - ob.scrollTop - ob.clientHeight > 80 ? ob.scrollTop : null; if (aiS().canvas) aiAsgLoad(); ct.innerHTML = vAi(); ct.scrollTop = 0; ct._segAt = segAt; aiAfter(y); if (!kp && !keepScroll && !aiS().hist && matchMedia('(pointer:fine)').matches) aiFocus(); if (kp) { const el = $(`[data-keep="${cssq(kp.k)}"]`); if (el) { el.focus({ preventScroll: true }); try { if (kp.s != null) el.setSelectionRange(kp.s, kp.e); } catch (e) {} } } return; }
else if (v === 'browser') ct.innerHTML = vBrowser();
else if (v === 'hallpass') ct.innerHTML = vHallPass();
else if (v === 'links') ct.innerHTML = vLinks();
else if (v === 'admin') ct.innerHTML = S.draft ? vAdmin() : empty('Nothing here.');
else if (v === 'settings') ct.innerHTML = vSettings();
else if (v === 'teachers') ct.innerHTML = vTeachers();
else if (v === 'changelog') ct.innerHTML = vChangelog();
else if (v === 'cards') ct.innerHTML = vCards();
else if (v === 'quiz') ct.innerHTML = vPracQuiz();
else if (v === 'play') { ct.innerHTML = vPlay(); startPack(ct); }
else if (v === 'read') { ct.innerHTML = vRead(); startDoc(ct, S.doc); }
else if (v === 'schedule') ct.innerHTML = vSchedule();
else if (!isCanvas) ct.innerHTML = vNoCanvas();
else if (!S.loadedAt) ct.innerHTML = S.error ? vError() : '<div class="spin"></div>';
else ct.innerHTML = { home: vHome, todo: vTodo, grades: vGrades, classes: vClasses, calendar: vCal, course: vCourse, asg: vAsg, cpage: vCpage }[v]();
ct.scrollTop = keepScroll ? top : 0;
ct._segAt = segAt;
ct.querySelectorAll('.seg').forEach((sg, i) => {
if (sg.scrollWidth <= sg.clientWidth) return;
if (segX[i]) sg.scrollLeft = segX[i];
const on = sg.querySelector(':scope > button.on');
if (!on) return;
const a = sg.getBoundingClientRect(), b = on.getBoundingClientRect(), z = a.width / (sg.offsetWidth || 1) || 1;
if (b.left < a.left + 6) sg.scrollLeft -= (a.left + 6 - b.left) / z;
else if (b.right > a.right - 6) sg.scrollLeft += (b.right - a.right + 6) / z;
});
if (tdKeep) { const el = $(tdKeep); if (el) el.focus(); }
if (kp) { const el = $(`[data-keep="${cssq(kp.k)}"]`); if (el && !el.disabled) { el.focus({ preventScroll: true }); try { if (kp.s != null) el.setSelectionRange(kp.s, kp.e); } catch (e) {} el.scrollTop = kp.y; } }
if ((v === 'home' || v === 'grades') && S.loadedAt && S.grades.length) { const at = +new Date(S.grades[0].at) || 0; if (at > store.get('gradeSeen', 0)) store.set('gradeSeen', at); }
}
const BROWSER_URL = 'https://invisiproxyltsl.onrender.com/mycs?cache=943449902';
const vBrowser = () => `<div class="browser-page"><div class="browser-bar"><span class="sub">InvisiProxy</span><a href="${BROWSER_URL}" target="_blank" rel="noopener noreferrer">${I.ext} Open in new tab</a></div><iframe class="browser-frame" title="InvisiProxy Browser" src="${BROWSER_URL}" allow="fullscreen; clipboard-read; clipboard-write" referrerpolicy="no-referrer"></iframe></div>`;
const go = v => { if (LIB && !STUDY_VIEWS.has(v)) v = 'study'; if (S.view === 'play') flushPlay(); if (v !== S.view && v !== 'play' && v !== 'read') stat('v.' + v); S.view = v; if (VIEWS.includes(v)) store.set('lastView', v); renderMain(); };
const tile = (k, v, s, color, g) => `<div class="card tile${g ? ' gtile' : ''}"><div class="k">${k}</div><div class="v" style="color:${color || 'var(--tx)'}">${v}</div><div class="sub">${s}</div></div>`;
function status(x) {
const now = Date.now(), d = x.due ? new Date(x.due) : null;
if (x.done) return ['gd', 'Done'];
if (x.excused) return ['', 'Excused'];
if (x.graded) return ['gd', 'Graded'];
if (x.submitted) return x.late ? ['wn', 'Late'] : ['ac', 'Submitted'];
if (x.missing) return ['bad', 'Missing'];
if (d && d < now) return ['bad', 'Overdue'];
if (d && d - now < DAY) return ['wn', 'Due soon'];
return ['', TYPE[x.type] || 'Assignment'];
}
function workRow(x, check) {
const st = status(x), canCheck = check && !x.submitted && !x.graded && !x.excused && !x.cdone;
const box = !check ? '' : canCheck ? `<button class="cb ${x.local ? 'on' : ''}" data-done="${esc(x.key)}" title="${x.local ? 'Mark as not done' : 'Mark as done'}">${x.local ? I.tick : ''}</button>` : '<span class="cbx"></span>';
const del = check && x.mine ? `<button type="button" class="tdx" data-tddel="${esc(x.mine)}" title="Delete this to-do" aria-label="Delete this to-do">${I.x}</button>` : '';
return `<div class="row">${box}<span class="dot" style="background:${x.course ? esc(x.course.color) : x.mine ? 'var(--ac)' : 'var(--mu)'}"></span>
${link(x.url, 'grow', `<div class="t">${esc(x.title)}</div><div class="sub">${esc(x.courseName)}${x.points ? ' · ' + fmtNum(x.points) + ' pts' : ''}</div>`, itemAt(x))}
${del}<span class="chip ${st[0]}">${st[1]}</span><div class="due">${fmtDue(x.due, x.mine)}<div class="sub">${x.mine ? '' : rel(x.due)}</div></div></div>`;
}
const gradeRow = g => {
const pct = g.points ? g.score / g.points * 100 : null;
return link(g.url, 'row', `<span class="dot" style="background:${esc(g.course.color)}"></span><div class="grow"><div class="t">${esc(g.title)}</div><div class="sub">${esc(g.course.name)} · ${rel(g.at)}</div></div>${g.isNew ? '<span class="gnew" title="New since your last visit"></span>' : ''}
<div class="gr"><div class="t" style="color:${scoreColor(pct)}">${fmtNum(g.score)}${g.points ? '/' + fmtNum(g.points) : ''}</div><div class="sub">${pct == null ? esc(g.grade || '') : Math.round(pct) + '%'}</div></div>`, asgAt(g.course.id, g.aid));
};
const annRow = a => link(a.url, 'row ann', `<span class="dot" style="background:${a.course ? esc(a.course.color) : 'var(--mu)'}"></span><div class="grow"><div class="t">${esc(a.title)}</div><div class="sub">${esc(a.course ? a.course.name : '')}${a.author ? ' · ' + esc(a.author) : ''} · ${rel(a.at)}</div><div class="sub" style="margin-top:2px">${esc(a.text)}</div></div>`, a.course && a.id ? ` data-cv="ann:${a.course.id}:${Number(a.id)}"` : '');
// Weighted GPA: +1 for AP and Honors classes (not Pre-AP), going by the class name
const WEIGHTED = /(^|[^a-z-])(ap|apush|honors?|hon)(?![a-z])|advanced placement/i;
const isWeighted = c => WEIGHTED.test(c.name || '');
const gpaTile = s => {
const v = P.gpaW ? s.gpaW : s.gpa, tip = s.boosted.length ? '+1 for ' + s.boosted.map(c => c.name).join(', ') : 'No graded AP or Honors classes found';
return tile(P.gpaW ? 'Weighted GPA' : 'Estimated GPA', v == null ? '—' : v.toFixed(2), `<button type="button" class="gpsw${P.gpaW ? ' on' : ''}" data-pref="gpaW" data-val="${!P.gpaW}" role="switch" aria-checked="${P.gpaW}" title="${esc(P.gpaW ? tip : 'Turn on to add +1 for AP and Honors classes')}"><i></i>Weighted</button>${P.gpaW ? ` · ${s.boosted.length} AP/Honors` : ''}`, '', 1);
};
const newGrades = n => { const k = S.grades.slice(0, n).filter(g => g.isNew).length; return k ? `<span class="gnc">${k} new</span>` : ''; };
function stats() {
const now = Date.now(), open = S.work.filter(x => x.open);
const overdue = open.filter(x => x.due && new Date(x.due) < now);
const week = open.filter(x => x.due && new Date(x.due) >= now && new Date(x.due) - now < 7 * DAY);
const today = open.filter(x => x.due && new Date(x.due) >= now && sod(x.due).getTime() === sod(now).getTime());
const graded = S.courses.filter(c => c.score != null);
const avg = graded.length ? graded.reduce((a, c) => a + c.score, 0) / graded.length : null;
const pts = c => letterOf(c.score)[2], plus = c => isWeighted(c) && pts(c) > 0 ? 1 : 0;
const gpa = graded.length ? graded.reduce((a, c) => a + pts(c), 0) / graded.length : null;
const gpaW = graded.length ? graded.reduce((a, c) => a + pts(c) + plus(c), 0) / graded.length : null;
return { open, overdue, week, today, graded, avg, gpa, gpaW, boosted: graded.filter(plus) };
}
function vHome() {
const s = stats(), hr = new Date().getHours();
const hi = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
const name = S.me ? (S.me.short_name || S.me.name || '').split(' ')[0] : '';
const line = s.overdue.length ? `${s.overdue.length} overdue · ${s.today.length} due today` : s.today.length ? `${s.today.length} thing${s.today.length > 1 ? 's' : ''} due today` : s.week.length ? 'Nothing due today' : "You're all caught up";
const next = sortWork(s.open).slice(0, 7);
const classes = S.courses.map(c => `<div class="row click" data-course="${c.id}"><span class="dot" style="background:${esc(c.color)}"></span><div class="grow"><div class="t">${esc(c.name)}</div><div class="bar" style="margin-top:6px"><i style="width:${c.score == null ? 0 : Math.min(100, c.score)}%;background:${scoreColor(c.score)}"></i></div></div><div class="gr"><div class="t" style="color:${scoreColor(c.score)}">${c.score == null ? '—' : esc(c.grade || '')}</div><div class="sub">${c.score == null ? '' : c.score + '%'}</div></div></div>`).join('');
return `<div class="hello"><div class="h">${hi}${name ? ', ' + esc(name) : ''}</div><div class="sub">${new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })} · ${line}</div></div>
${aiHero()}
<div class="tiles">
${tile('Average grade', s.avg == null ? '—' : s.avg.toFixed(1) + '%', s.graded.length + ' of ' + S.courses.length + ' classes graded', scoreColor(s.avg), 1)}
${gpaTile(s)}
${tile('Due this week', s.week.length, s.week.length ? 'next: ' + esc(sortWork(s.week)[0].title) : 'nothing due', s.week.length ? 'var(--wn)' : 'var(--tx)')}
${tile('Overdue', s.overdue.length, s.overdue.length ? 'needs your attention' : 'all caught up', s.overdue.length ? 'var(--bad)' : 'var(--gd)')}
</div>
<div class="cols"><div class="stack">
<div class="card"><h2>Up next <a data-go="todo">See all</a></h2>${next.map(x => workRow(x)).join('') || empty('Nothing to do. Nice!')}</div>
<div class="card"><h2>Announcements <span>last 3 weeks</span></h2>${S.ann.slice(0, 4).map(annRow).join('') || empty('No recent announcements')}</div>
</div><div class="stack">
<div class="card"><h2>Classes <a data-go="grades">Grades</a></h2>${classes || empty('No active classes')}</div>
<div class="card"><h2>Recent grades${newGrades(5)}</h2>${S.grades.slice(0, 5).map(gradeRow).join('') || empty('No recent grades')}</div>
</div></div>`;
}
function vTodo() {
const now = Date.now(), t0 = sod(now).getTime();
const open = sortWork(S.work.filter(x => x.open));
const due = x => x.due ? +new Date(x.due) : null;
const groups = {
overdue: ['Overdue', open.filter(x => due(x) != null && due(x) < now)],
today: ['Today', open.filter(x => due(x) >= now && due(x) < t0 + DAY)],
week: ['Next 7 days', open.filter(x => due(x) >= t0 + DAY && due(x) < t0 + 7 * DAY)],
later: ['Later', open.filter(x => due(x) >= t0 + 7 * DAY || due(x) == null)],
done: ['Done & submitted', sortWork(S.work.filter(x => !x.open)).reverse()]
};
const segs = [['all', 'All', open.length]].concat(Object.keys(groups).map(k => [k, groups[k][0], groups[k][1].length]));
const show = S.seg === 'all' ? ['overdue', 'today', 'week', 'later'] : [S.seg];
const body = show.filter(k => groups[k][1].length).map(k => `<div class="grp">${groups[k][0]}</div><div>${groups[k][1].map(x => workRow(x, true)).join('')}</div>`).join('');
const add = S.seg === 'done' ? '' : `<div class="tdadd"><span class="tdi">${I.plus}</span><input data-tdin maxlength="120" value="${esc(S.tdDraft)}" placeholder="Add your own to-do, like bring permission slip" autocomplete="off" aria-label="New to-do"><input type="date" data-tddate value="${esc(S.tdDate)}" title="Due date (optional)" aria-label="Due date (optional)"><button type="button" class="btn pri" data-act="tdadd">Add</button></div>`;
return `<div class="seg">${segs.map(([k, l, n]) => `<button data-seg="${k}" class="${S.seg === k ? 'on' : ''}">${l}<b>${n}</b></button>`).join('')}</div>
${add}<div class="card">${body || empty(S.seg === 'done' ? 'Nothing finished yet' : 'Nothing here. Enjoy the free time!')}</div>
<p class="note" style="margin-top:12px">Checking something off only hides it on this dashboard. It doesn't submit anything in Canvas.</p>`;
}
function vGrades() {
const s = stats();
const rows = S.courses.map(c => `<div class="row click" data-course="${c.id}"><span class="dot" style="background:${esc(c.color)}"></span><div class="grow"><div class="t">${esc(c.name)}</div><div class="sub">${esc(c.teachers.join(', ') || c.code || '')}</div><div class="bar" style="margin-top:8px"><i style="width:${c.score == null ? 0 : Math.min(100, c.score)}%;background:${scoreColor(c.score)}"></i></div></div>${P.gpaW && isWeighted(c) ? '<span class="chip ac" title="Counts +1 in your weighted GPA">+1 GPA</span>' : ''}
<div class="gr"><div class="big" style="color:${scoreColor(c.score)}">${c.score == null ? '—' : esc(c.grade || '')}</div><div class="sub">${c.score == null ? (c.hidden ? 'hidden' : 'no grade yet') : c.score + '%'}</div></div></div>`).join('');
return `<div class="tiles">
${tile('Average', s.avg == null ? '—' : s.avg.toFixed(1) + '%', 'across graded classes', scoreColor(s.avg), 1)}
${gpaTile(s)}
${tile('Highest', s.graded.length ? Math.max(...s.graded.map(c => c.score)) + '%' : '—', s.graded.length ? esc(s.graded.reduce((a, c) => c.score > a.score ? c : a).name) : '', 'var(--gd)', 1)}
${tile('Lowest', s.graded.length ? Math.min(...s.graded.map(c => c.score)) + '%' : '—', s.graded.length ? esc(s.graded.reduce((a, c) => c.score < a.score ? c : a).name) : '', s.graded.length ? scoreColor(Math.min(...s.graded.map(c => c.score))) : '', 1)}
</div>
<div class="cols"><div class="card"><h2>Current grades <span>click a class for details</span></h2>${rows || empty('No active classes')}</div>
<div class="card"><h2>Recently graded${newGrades(12)}</h2>${S.grades.slice(0, 12).map(gradeRow).join('') || empty('No recent grades')}</div></div>`;
}
function vClasses() {
const now = Date.now();
return `<div class="cgrid">${S.courses.map(c => {
const mine = S.work.filter(x => x.open && x.course === c);
const late = mine.filter(x => x.due && new Date(x.due) < now).length;
const soon = mine.filter(x => x.due && new Date(x.due) >= now && new Date(x.due) - now < 7 * DAY).length;
return `<div class="card cc" data-course="${c.id}"><div class="top" style="background:${esc(c.color)}"></div><div class="in">
<div class="t">${esc(c.name)}</div><div class="sub">${esc([c.code, c.term].filter(Boolean).join(' · '))}</div>
<div class="cg"><div class="big" style="color:${scoreColor(c.score)}">${c.score == null ? '—' : esc(c.grade || '')}</div><div class="sub">${c.score == null ? 'no grade yet' : c.score + '%'}</div></div>
<div class="bar"><i style="width:${c.score == null ? 0 : Math.min(100, c.score)}%;background:${scoreColor(c.score)}"></i></div>
<div class="meta">${c.teachers[0] ? `<span class="chip">${esc(c.teachers[0])}</span>` : ''}${soon ? `<span class="chip wn">${soon} due this week</span>` : ''}${late ? `<span class="chip bad">${late} overdue</span>` : ''}${!soon && !late ? '<span class="chip gd">caught up</span>' : ''}</div>
</div></div>`;
}).join('') || empty('No active classes')}</div>`;
}
function vCourse() {
const c = byId(S.courseId);
if (!c) return empty('Class not found');
const tl = S.ctCache[c.id + ':tabs'];
if (!tl) loadCtabs(c.id);
const vis = tl && tl.list ? tl.list.filter(x => !x.hidden && x.visibility !== 'admins' && x.visibility !== 'none') : null, ids = vis && new Set(vis.map(x => x.id));
const tabs = CTABS.filter(([k]) => k === 'home' || !ids || ids.has(k) || k === S.ctab), tab = tabs.some(([k]) => k === S.ctab) ? S.ctab : 'home';
const tools = (vis || []).filter(x => /^context_external_tool_/.test(x.id) && x.html_url);
const bar = `<div class="seg ctabs" role="tablist">${tabs.map(([k, l]) => `<button type="button" role="tab" data-ctab="${k}" class="${tab === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
const cache = S.courseCache[c.id];
if (!cache) loadCourse(c.id);
let list = '<div class="spin"></div>', extra = '';
if (cache && cache.error) list = empty(esc(cache.error));
else if (cache && cache.list) {
const now = Date.now(), A = cache.list.filter(a => a.published !== false);
const graded = A.filter(a => a.submission && a.submission.score != null && a.points_possible);
const earned = graded.reduce((t, a) => t + a.submission.score, 0), possible = graded.reduce((t, a) => t + a.points_possible, 0);
const offline = a => (a.submission_types || []).some(t => t === 'none' || t === 'on_paper' || t === 'not_graded');
const row = a => {
const s = a.submission || {}, pct = s.score != null && a.points_possible ? s.score / a.points_possible * 100 : null, d = a.due_at ? new Date(a.due_at) : null;
const st = s.excused ? ['', 'Excused'] : s.score != null && s.workflow_state === 'graded' ? ['gd', 'Graded'] : s.missing ? ['bad', 'Missing']
: s.submitted_at ? (s.late ? ['wn', 'Late'] : ['ac', 'Submitted']) : offline(a) ? ['', 'In class'] : d && d < now ? ['bad', 'Overdue'] : ['', 'To do'];
return `<div class="row">${link(a.html_url, 'grow', `<div class="t">${esc(a.name)}</div><div class="sub">${fmtDue(a.due_at)}${a.points_possible ? ' · ' + fmtNum(a.points_possible) + ' pts' : ''}</div>`, asgAt(c.id, a.id))}
<span class="chip ${st[0]}">${st[1]}</span><div class="gr"><div class="t" style="color:${scoreColor(pct)}">${s.score != null ? fmtNum(s.score) + (a.points_possible ? '/' + fmtNum(a.points_possible) : '') : '—'}</div><div class="sub">${pct == null ? '' : Math.round(pct) + '%'}</div></div></div>`;
};
const up = A.filter(a => !a.due_at || new Date(a.due_at) >= now).sort((a, b) => (a.due_at ? +new Date(a.due_at) : 9e15) - (b.due_at ? +new Date(b.due_at) : 9e15));
const past = A.filter(a => a.due_at && new Date(a.due_at) < now).sort((a, b) => new Date(b.due_at) - new Date(a.due_at));
list = (up.length ? `<div class="grp">Upcoming</div><div>${up.map(row).join('')}</div>` : '') + (past.length ? `<div class="grp">Past</div><div>${past.map(row).join('')}</div>` : '') || empty('No assignments posted');
extra = `<div class="sub">${graded.length} of ${A.length} assignments graded${possible ? ' · <span class="pts">' + fmtNum(earned) + ' / ' + fmtNum(possible) + ' points</span>' : ''}</div>`;
}
const ann = S.ann.filter(a => a.course === c).slice(0, 5);
const todo = sortWork(S.work.filter(x => x.open && x.course === c)).slice(0, 6);
return cvTop('/courses/' + c.id) + `<div class="card ch" style="border-left-color:${esc(c.color)};--cc:${esc(c.color)}"><div class="grow"><div class="t" style="font-size:20px">${esc(c.name)}</div>
<div class="sub">${esc([c.code, c.term, c.teachers.join(', ')].filter(Boolean).join(' · '))}</div>${extra}</div>
<div class="gr"><div class="big" style="font-size:38px;color:${scoreColor(c.score)}">${c.score == null ? '—' : esc(c.grade || '')}</div><div class="sub">${c.score == null ? 'no grade yet' : c.score + '%'}</div></div></div>
${bar}${tab !== 'home' ? vCtab(c, tab) : `${tools.length ? `<div class="ctools"><span class="sub">In Canvas:</span>${tools.map(x => `<a class="btn sm" data-ext href="${esc(x.html_url)}" target="_blank" rel="noopener">${esc(x.label)} ${I.ext}</a>`).join('')}</div>` : ''}<div class="cols"><div class="card"><h2>Assignments</h2>${list}</div><div class="stack">
<div class="card"><h2>Needs work</h2>${todo.map(x => workRow(x)).join('') || empty('Nothing due for this class')}</div>
<div class="card"><h2>Announcements</h2>${ann.map(annRow).join('') || empty('No recent announcements')}</div></div></div>`}`;
}
// Classboard's own assignment page: everything Canvas has on one assignment (instructions, your submission,
// score, rubric, teacher comments), opened from grades, to-dos, class pages and the calendar.
function openAsg(key, url) {
if (url) S.asgUrl[key] = url;
if (S.asgCache[key] && S.asgCache[key].error) delete S.asgCache[key];
openPage('asg', { asg: key });
}
function loadAsg(key, quiet) {
const [cid, aid] = key.split(':'), base = '/api/v1/courses/' + cid + '/assignments/' + aid;
if (!quiet) S.asgCache[key] = { loading: true };
Promise.all([
api(base + '?include[]=submission&include[]=score_statistics'),
api(base + '/submissions/self?include[]=submission_comments&include[]=rubric_assessment').catch(() => null)
]).then(([a, sub]) => { S.asgCache[key] = { a, s: sub || a.submission || {} }; })
.catch(e => { if (!quiet) S.asgCache[key] = { error: e.message || String(e) }; })
.then(() => { if (S.view === 'asg' && S.asg === key) renderMain(true); });
}
// teacher-written HTML from Canvas, made safe to show inside Classboard (no scripts, styles, handlers or page colours)
function cleanHtml(html) {
let box;
try { box = new DOMParser().parseFromString(String(html || ''), 'text/html').body; } catch (e) { return esc(plain(html)); }
if (!box) return '';
box.querySelectorAll('script,style,link,meta,base,object,embed,form,input,button,textarea,select,frame,frameset,noscript,template').forEach(el => el.remove());
box.querySelectorAll('*').forEach(el => {
if (/^(set|animate|animatemotion|animatetransform|use|foreignobject|discard)$/i.test(el.localName)) return el.remove();
[...el.attributes].forEach(at => {
const n = at.name.toLowerCase();
if (n.startsWith('on') || n.startsWith('data-') || n === 'srcdoc' || n === 'id' || n === 'bgcolor' || (n === 'color' && el.tagName === 'FONT') || (/^(href|src|xlink:href|action|formaction|poster|background)$/.test(n) && /^(javascript|vbscript|data:(?!image\/))/i.test(at.value.replace(/[\u0000-\u0020\u007f-\u009f]+/g, '')))) el.removeAttribute(at.name);
});
if (el.classList.contains('equation_image')) el.setAttribute('data-eq', '');
el.removeAttribute('class');
if (el.style) ['color', 'background', 'background-color', 'background-image', 'position', 'z-index', 'font-family'].forEach(k => el.style.removeProperty(k));
if (/^(a|area)$/i.test(el.localName)) { el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener'); }
if (el.tagName === 'IFRAME') { const src = el.getAttribute('src') || ''; if (/^(https:\/\/|\/(?!\/))/i.test(src)) el.setAttribute('loading', 'lazy'); else el.remove(); }
});
return box.innerHTML.trim();
}
const SUBT = { online_upload: 'File upload', online_text_entry: 'Text entry', online_url: 'Website link', media_recording: 'Media recording', online_quiz: 'Quiz', discussion_topic: 'Discussion post', external_tool: 'Outside tool', student_annotation: 'Annotate a document', on_paper: 'On paper', none: 'Nothing online', not_graded: 'Not graded' };
const fmtSize = b => !b ? '' : b >= 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB';
function asgStatus(a, s) {
const now = Date.now(), d = a.due_at ? new Date(a.due_at) : null, types = a.submission_types || [];
if (s.excused) return ['', 'Excused'];
if (s.workflow_state === 'graded' && (s.score != null || s.grade != null)) return ['gd', 'Graded'];
if (s.workflow_state === 'pending_review') return ['wn', 'Pending review'];
if (s.missing) return ['bad', 'Missing'];
if (s.submitted_at) return s.late ? ['wn', 'Late'] : ['ac', 'Submitted'];
if (types.some(t => t === 'none' || t === 'on_paper' || t === 'not_graded')) return ['', 'In class'];
if (a.locked_for_user) return ['', 'Locked'];
if (d && d < now) return ['bad', 'Overdue'];
if (d && d - now < DAY) return ['wn', 'Due soon'];
return ['', 'To do'];
}
// Turn in from Classboard: text, a website link or files, with a "Turn this in?" step before anything is sent.
const TIN = { online_text_entry: 'Text', online_url: 'Website link', online_upload: 'File upload' };
function tinOf(key) {
if (!S.tin[key]) { const d = draftsAll()['asg:' + key] || {}; S.tin[key] = { type: '', text: d.text || '', url: d.url || '', comment: d.comment || '', files: [], step: '', err: '', open: false }; }
return S.tin[key];
}
function tinTypes(a, s) {
if (!isCanvas || LIB) return [];
const now = Date.now(), types = (a.submission_types || []).filter(t => TIN[t]);
if (!types.length || a.locked_for_user || s.excused) return [];
if (a.unlock_at && new Date(a.unlock_at) > now) return [];
if (a.lock_at && new Date(a.lock_at) < now) return [];
if (a.allowed_attempts > 0 && (s.attempt || 0) >= a.allowed_attempts) return [];
return types;
}
const tinExts = a => (a.allowed_extensions || []).map(x => String(x).toLowerCase().replace(/^\./, '')).filter(Boolean);
const tinOther = (types, url) => { const o = types.filter(x => !TIN[x] && !['none', 'on_paper', 'not_graded'].includes(x)); return o.length && url ? `<div class="sub wrap tnote">To send ${esc(o.map(x => (SUBT[x] || x.replace(/_/g, ' ')).toLowerCase()).join(' or '))} instead, <a data-ext href="${esc(url)}" target="_blank" rel="noopener">use Canvas</a>.</div>` : ''; };
function tinWarn(a, s) {
const bits = ['It goes to your teacher in Canvas right away.'];
if (a.due_at && new Date(a.due_at) < Date.now()) bits.push('It’s past the due date, so Canvas may mark it late.');
if (s.submitted_at) bits.push('It becomes your newest attempt.');
if (a.allowed_attempts > 0) bits.push(`This uses attempt ${(s.attempt || 0) + 1} of ${a.allowed_attempts}.`);
return bits.join(' ');
}
function tinBox(key, a, s, types) {
const t = tinOf(key), busy = t.step === 'send', dis = busy ? ' disabled' : '';
if (!types.includes(t.type)) t.type = types[0];
const ty = t.type, exts = tinExts(a);
const seg = types.length > 1 ? `<div class="seg tseg">${types.map(x => `<button data-act="tintype" data-t="${x}"${x === ty ? ' class="on"' : ''}${dis}>${TIN[x]}</button>`).join('')}</div>` : '';
let field;
if (ty === 'online_text_entry') field = `<textarea class="tinp" data-tin="text" data-keep="tin-text" rows="7" placeholder="Type your answer here"${dis}>${esc(t.text)}</textarea><div class="tmeta sub" data-tinwc>${wordCount(t.text)}</div>`;
else if (ty === 'online_url') field = `<input class="tinp" type="url" data-tin="url" data-keep="tin-url" placeholder="https://" value="${esc(t.url)}"${dis}><div class="sub wrap">Paste a link to your Google Doc, Slides or website. Make sure sharing is turned on so your teacher can open it.</div>`;
else field = `<label class="tdrop${busy ? ' off' : ''}${t.files.length ? ' has' : ''}"><input type="file" multiple data-tinfile${exts.length ? ` accept="${esc(exts.map(x => '.' + x).join(','))}"` : ''}${dis}>${I.up}<span>${t.files.length ? '<u>Add more files</u>' : '<b>Drop files here</b> or <u>choose files</u>'}</span>${exts.length && !t.files.length ? `<span class="sub">Canvas takes ${esc(exts.map(x => '.' + x).join(' '))}</span>` : ''}</label>`
+ t.files.map((f, i) => `<div class="tfile">${I.file}<div class="grow"><div class="t">${esc(f.name)}</div><div class="sub">${esc(fmtSize(f.size) || '0 KB')}</div></div>${busy ? '' : `<button class="ib" data-act="tinrm" data-i="${i}" title="Remove">${I.x}</button>`}</div>`).join('');
const cm = `<input class="tinp sm" data-tin="comment" data-keep="tin-cm" placeholder="Comment for your teacher (optional)" value="${esc(t.comment)}"${dis}>`;
let act;
if (t.step === 'confirm') act = `<div class="tconf"><div class="grow"><b>Turn in “${esc(a.name || 'this')}”?</b><div class="sub wrap">${esc(tinWarn(a, s))}</div></div><div class="tbtns"><button class="btn" data-act="tinno">Cancel</button><button class="btn pri" data-act="tinyes">Yes, turn it in</button></div></div>`;
else if (busy) act = `<div class="tsend"><div class="tbar"><i style="width:${Math.round((t.prog || 0) * 100)}%"></i></div><div class="sub">${esc(t.msg || 'Turning it in…')}</div></div>`;
else act = `<div class="tbtns">${s.submitted_at ? '<button class="btn" data-act="tinclose">Cancel</button>' : ''}<button class="btn pri" data-act="tingo">${I.send} Turn in</button></div>`;
return `<div class="tin">${seg}<div class="tfield${ty === 'online_upload' && t.files.length ? '' : ' fill'}">${field}</div>${cm}${t.err ? `<div class="terr">${esc(t.err)}</div>` : ''}${act}</div>`;
}
function tinGo(key) {
const a = (S.asgCache[key] || {}).a || {}, t = tinOf(key);
if (t.step === 'send') return;
t.err = '';
if (t.type === 'online_text_entry' && !t.text.trim()) t.err = 'Type your answer first.';
else if (t.type === 'online_url') {
let u = t.url.trim(), ok = false;
if (u && !/^https?:\/\//i.test(u)) u = 'https://' + u;
try { const x = new URL(u); ok = /^https?:$/.test(x.protocol) && x.hostname.includes('.'); } catch (e) {}
if (ok) t.url = u; else t.err = u ? 'That doesn’t look like a website link. It should look like https://example.com' : 'Paste the website link first.';
} else if (t.type === 'online_upload') {
const exts = tinExts(a), bad = exts.length ? t.files.find(f => !exts.includes((f.name.includes('.') ? f.name.split('.').pop() : '').toLowerCase())) : null;
if (!t.files.length) t.err = 'Add a file first.';
else if (bad) t.err = `Canvas only takes ${exts.map(x => '.' + x).join(' ')} files here, so “${bad.name}” can’t be turned in.`;
}
t.step = t.err ? '' : 'confirm';
renderMain(true);
const b = t.step === 'confirm' && $('[data-act="tinyes"]');
if (b) { b.focus({ preventScroll: true }); b.closest('.tconf').scrollIntoView({ block: 'nearest', behavior: P.motion ? 'smooth' : 'auto' }); }
}
function tinAdd(list) {
if (!list.length || S.view !== 'asg') return;
const t = tinOf(String(S.asg || ''));
if (t.step === 'send') return;
list.forEach(f => { if (!t.files.some(x => x.name === f.name && x.size === f.size && x.lastModified === f.lastModified)) t.files.push(f); });
t.err = ''; t.step = '';
renderMain(true);
}
async function tinSend(key) {
const t = tinOf(key), cache = S.asgCache[key] || {}, a = cache.a || {};
if (t.step !== 'confirm') return;
const [cid, aid] = key.split(':'), base = '/api/v1/courses/' + Number(cid) + '/assignments/' + Number(aid);
const paint = () => { if (S.view === 'asg' && S.asg === key) renderMain(true); };
t.step = 'send'; t.err = ''; t.prog = 0; t.msg = 'Turning it in…'; paint();
try {
const sub = { submission_type: t.type };
if (t.type === 'online_text_entry') sub.body = textHtml(t.text);
else if (t.type === 'online_url') sub.url = t.url.trim();
else {
const ids = [], n = t.files.length;
for (let i = 0; i < n; i++) {
const f = t.files[i], pre = { name: f.name, size: f.size, content_type: f.type || 'application/octet-stream', on_duplicate: 'rename' };
t.msg = n > 1 ? `Uploading ${f.name} (${i + 1} of ${n})…` : `Uploading ${f.name}…`; t.prog = i / n * .9; paint();
let pf;
try { pf = await apiSend(base + '/submissions/self/files', pre); }
catch (e) { if (e.status !== 404 || !ENV.current_user_id) throw e; pf = await apiSend(base + '/submissions/' + encodeURIComponent(ENV.current_user_id) + '/files', pre); }
if (!pf || !pf.upload_url) throw new Error('Canvas didn’t get ready for the upload. Try again.');
const r = await upFile(pf.upload_url, pf.upload_params, pf.file_param, f, x => {
t.prog = (i + x) / n * .9;
const bar = S.view === 'asg' && S.asg === key && $('.tbar i');
if (bar) bar.style.width = Math.round(t.prog * 100) + '%';
});
ids.push(await fileIdFrom(r, pf.upload_url));
}
sub.file_ids = ids;
}
t.msg = 'Turning it in…'; t.prog = .95; paint();
const body = { submission: sub };
if (t.comment.trim()) body.comment = { text_comment: t.comment.trim() };
const res = await apiSend(base + '/submissions', body);
S.tin[key] = { type: t.type, text: '', url: '', comment: '', files: [], step: '', err: '', open: false, done: Date.now() };
draftKeep('asg:' + key, null);
const w = S.work.find(x => x.course && String(x.course.id) === String(cid) && String(x.aid) === String(aid));
if (w) { w.submitted = true; refreshOpen(); }
if (cache.a) S.asgCache[key] = { a: cache.a, s: Object.assign({}, cache.s, res || {}, { submitted_at: (res && res.submitted_at) || new Date().toISOString() }) };
sayToast('Turned in', '“' + (a.name || 'Your work') + '” is in Canvas now.');
paint();
loadAsg(key, true);
} catch (e) {
t.step = ''; t.prog = 0; t.err = e.message || String(e); paint();
}
}
let dqTimer = 0;
function postAct(d) {
const key = String(S.asg || ''), ck = String(S.cv || ''), to = d.to || 'top';
const focus = sel => { const f = $(sel); if (f) { f.focus({ preventScroll: true }); if (f.matches('textarea,input[type=url]')) { const n = f.value.length; try { f.setSelectionRange(n, n); } catch (e) {} } } return f; };
if (d.act === 'tintype') { const t = tinOf(key); if (t.step === 'send') return; t.type = d.t; t.err = ''; t.step = ''; renderMain(true); focus('.tin [data-tin="text"], .tin [data-tin="url"]'); }
else if (d.act === 'tinopen') { tinOf(key).open = true; renderMain(true); focus('.tin [data-tin="text"], .tin [data-tin="url"], .tin [data-tinfile]'); }
else if (d.act === 'tinclose') { Object.assign(tinOf(key), { open: false, step: '', err: '' }); renderMain(true); }
else if (d.act === 'tinrm') { const t = tinOf(key); if (t.step === 'send') return; t.files.splice(Number(d.i), 1); t.err = ''; t.step = ''; renderMain(true); }
else if (d.act === 'tingo') tinGo(key);
else if (d.act === 'tinno') { tinOf(key).step = ''; renderMain(true); focus('[data-act="tingo"]'); }
else if (d.act === 'tinyes') tinSend(key);
else if (d.act === 'drepopen') { const st = dui(ck); st.open = String(d.en); renderMain(true); const f = focus(`[data-drep="${cssq(String(d.en))}"]`); if (f) f.scrollIntoView({ block: 'nearest', behavior: P.motion ? 'smooth' : 'auto' }); }
else if (d.act === 'drepclose') { dui(ck).open = ''; renderMain(true); }
else if (d.act === 'drepgo') drepGo(to);
else if (d.act === 'drepno') { drepOf(ck, to).step = ''; renderMain(true); focus(`[data-drep="${cssq(to)}"]`); }
else if (d.act === 'drepyes') drepSend(to);
else if (d.act === 'drepedit') {
const st = dui(ck), v = (S.cvCache[ck] || {}).v, en = v && !v.err && findEntry(v.view, d.en);
if (!en || htmlText(en.message) === null) return;
st.edit = String(d.en); st.del = ''; deditOf(ck, en); renderMain(true);
const f = focus(`[data-drep="e${cssq(String(d.en))}"]`); if (f) f.scrollIntoView({ block: 'nearest', behavior: P.motion ? 'smooth' : 'auto' });
}
else if (d.act === 'drepeditx') { const r = drepOf(ck, to); if (r.step === 'send') return; delete S.drep[ck + '|' + to]; draftKeep('rep:' + ck + '|' + to, null); dui(ck).edit = ''; renderMain(true); }
else if (d.act === 'drepdel') { const st = dui(ck); st.del = String(d.en); st.delErr = ''; st.edit = ''; renderMain(true); focus('[data-act="drepdelno"]'); }
else if (d.act === 'drepdelno') { const st = dui(ck); if (st.delBusy) return; st.del = ''; st.delErr = ''; renderMain(true); }
else if (d.act === 'drepdelyes') drepDel();
else if (d.act === 'dreplike') drepLike(String(d.en));
else if (d.act === 'drepshut') { const sh = dui(ck).shut, id = String(d.en); if (sh[id]) delete sh[id]; else sh[id] = 1; renderMain(true); }
else if (d.act === 'drepshutall') {
const st = dui(ck), v = (S.cvCache[ck] || {}).v, tops = (v && !v.err && v.view || []).filter(e => countReps(e) > 0), shut = tops.length && tops.every(e => st.shut[e.id]);
st.shut = {}; if (!shut) tops.forEach(e => { st.shut[e.id] = 1; }); renderMain(true);
}
else if (d.act === 'drepsort') { dui(ck).sort = d.s; renderMain(true); }
else if (d.act === 'drepqx') { dui(ck).q = ''; renderMain(true); focus('[data-dq]'); }
else if (d.act === 'drepreadall') drepReadAll();
else if (d.act === 'drepsub') drepSub();
else if (d.act === 'drepfrm') { const r = drepOf(ck, to); if (r.step === 'send') return; r.file = null; r.err = ''; renderMain(true); }
}
function vAsg() {
const key = String(S.asg || ''), cid = key.split(':')[0], c = byId(cid), cache = S.asgCache[key];
if (!cache) loadAsg(key);
const back = `<button class="btn" data-act="asgback">← Back</button>`, fallback = S.asgUrl[key];
const top = (url, ai) => `<div class="asgtop">${back}${ai && shownNav().some(n => n[0] === 'ai') ? `<span class="grow"></span><button class="btn" data-act="aigrade">${I.check} Grade my work</button><button class="btn" data-act="aiasg">${I.ai} Ask AI</button>` : ''}${url ? `<a class="btn" data-ext href="${esc(url)}" target="_blank" rel="noopener">Open in Canvas ${I.ext}</a>` : ''}</div>`;
if (!cache || cache.loading) return top(fallback) + '<div class="spin"></div>';
if (cache.error) return top(fallback) + `<div class="card">${empty(whyErr(cache.error, 'this assignment'))}</div>`;
const a = cache.a || {}, s = cache.s || {}, pp = a.points_possible, types = a.submission_types || [], now = Date.now();
const quiz = !!(a.is_quiz_assignment || a.quiz_id), disc = !!a.discussion_topic;
const online = types.some(t => !['none', 'on_paper', 'not_graded'].includes(t));
const st = asgStatus(a, s), pct = s.score != null && pp ? s.score / pp * 100 : null;
const passFail = a.grading_type === 'pass_fail', letter = /letter_grade|gpa_scale/.test(a.grading_type || '');
const big = s.excused ? 'EX' : s.score != null ? fmtNum(s.score) + (pp ? '/' + fmtNum(pp) : '') : passFail && s.grade ? (s.grade === 'complete' ? 'Complete' : s.grade === 'incomplete' ? 'Incomplete' : esc(s.grade)) : '—';
const bigSub = s.excused ? 'excused, doesn’t count' : pct != null ? fmtNum(pct) + '%' + (letter && s.grade ? ' · ' + esc(s.grade) : '') : s.submitted_at ? 'not graded yet' : pp ? fmtNum(pp) + ' points possible' : a.grading_type === 'not_graded' ? 'not graded' : '';
const chips = [st].concat(s.late && st[1] !== 'Late' && s.submitted_at ? [['wn', 'Late']] : []).concat(s.points_deducted > 0 ? [['bad', '−' + fmtNum(s.points_deducted) + ' late penalty']] : []).concat(a.omit_from_final_grade ? [['', 'Doesn’t count toward your grade']] : []);
const kind = quiz ? 'Quiz' : disc ? 'Discussion' : 'Assignment';
const fact = (k, v, sub) => `<div><div class="k">${k}</div><div class="v" title="${esc(String(v).replace(/<[^>]+>/g, ''))}">${v}</div>${sub ? `<div class="sub">${sub}</div>` : ''}</div>`;
const facts = [fact('Due', a.due_at ? fmtDue(a.due_at) : 'No due date', a.due_at ? rel(a.due_at) : '')];
facts.push(fact('Points', pp ? fmtNum(pp) : '—', passFail ? 'complete / incomplete' : a.grading_type === 'percent' ? 'shown as a percent' : letter ? 'letter grade' : ''));
facts.push(fact('Turn in', esc(types.map(t => SUBT[t] || t.replace(/_/g, ' ')).join(', ') || '—'), (a.allowed_extensions || []).length ? esc(a.allowed_extensions.map(x => '.' + x).join(' ')) : ''));
if (online && !quiz && !disc && a.allowed_attempts != null) facts.push(fact('Attempts', `${s.attempt || 0} of ${a.allowed_attempts > 0 ? a.allowed_attempts : 'unlimited'}`, ''));
if (a.unlock_at && new Date(a.unlock_at) > now) facts.push(fact('Opens', fmtDue(a.unlock_at), rel(a.unlock_at)));
else if (a.lock_at) facts.push(fact(new Date(a.lock_at) > now ? 'Closes' : 'Closed', fmtDue(a.lock_at), rel(a.lock_at)));
const ss = a.score_statistics;
if (ss && ss.mean != null) facts.push(fact('Class average', fmtNum(ss.mean) + (pp ? '/' + fmtNum(pp) : ''), `high ${fmtNum(ss.max)} · low ${fmtNum(ss.min)}`));
const desc = cleanHtml(a.description);
const url = a.html_url || fallback;
// your submission
const tt = tinTypes(a, s), tn = tt.length ? tinOf(key) : S.tin[key];
const dgo = disc && a.discussion_topic.id && isCanvas && !LIB ? (pri, label) => `<button class="btn${pri ? ' pri' : ''} asgcta tagain" data-cv="disc:${Number(cid)}:${Number(a.discussion_topic.id)}">${I.talk} ${label || 'Go to the discussion'}</button>` : null;
let mine = '';
if (s.submitted_at) {
const head = `<div class="asub">Turned in ${fmtDue(s.submitted_at)}${s.attempt > 1 ? ' · attempt ' + s.attempt : ''}</div>`;
let body = '';
const files = (s.attachments || []).map(f => `<a class="afile" href="${esc(f.url || f.preview_url || url)}" target="_blank" rel="noopener">${I.file}<div class="grow"><div class="t">${esc(f.display_name || f.filename || 'File')}</div><div class="sub">${esc(fmtSize(f.size))}</div></div>${I.ext}</a>`).join('');
if (files) body = files;
else if (s.submission_type === 'online_text_entry' && s.body) body = `<div class="adesc abox">${cleanHtml(s.body)}</div>`;
else if (s.submission_type === 'online_url' && s.url) body = `<a class="afile" href="${esc(s.url)}" target="_blank" rel="noopener">${I.link}<div class="grow"><div class="t">${esc(s.url)}</div></div>${I.ext}</a>`;
else if (s.submission_type === 'online_quiz') body = `<div class="sub wrap">Quiz submitted.</div>`;
else if (s.submission_type === 'discussion_topic' || disc) body = `<div class="sub wrap">Posted in the discussion.</div>` + (dgo ? dgo(false) : '');
else if (s.submission_type === 'media_recording') body = `<div class="sub wrap">Media recording. Open it in Canvas to watch.</div>`;
else if (s.submission_type) body = `<div class="sub wrap">${esc(SUBT[s.submission_type] || 'Submitted')}.</div>`;
mine = head + body + (tt.length ? (tn.open ? tinBox(key, a, s, tt) : `<button class="btn asgcta tagain" data-act="tinopen">${I.up} Turn in again</button>`) : '');
} else if (!online) mine = `<div class="sub wrap">Nothing to turn in online. This one is done in class or on paper.</div>`;
else if (a.locked_for_user) mine = `<div class="sub wrap">This is locked right now, so it can’t be turned in.</div>` + (dgo ? dgo(false, 'Read the discussion') : '');
else if (tt.length) mine = `<div class="sub wrap">You haven’t turned this in yet.</div>` + tinBox(key, a, s, tt) + tinOther(types, url);
else if (dgo) mine = `<div class="sub wrap">You haven’t posted yet.</div>` + dgo(true);
else mine = `<div class="sub wrap">You haven’t turned this in yet.</div><a class="btn pri asgcta" data-ext href="${esc(url)}" target="_blank" rel="noopener">${quiz ? 'Take the quiz' : disc ? 'Reply' : 'Submit'} in Canvas ${I.ext}</a>`;
if (tn && tn.done && !tn.open && Date.now() - tn.done < 6e5) mine = `<div class="tok">${I.tick} Canvas has it. Your teacher can see it now.</div>` + mine;
// rubric
const ra = s.rubric_assessment || {};
const rubric = (a.rubric || []).map(cr => {
const r = ra[cr.id] || {};
const pick = rt => r.rating_id ? r.rating_id === rt.id : r.points != null && rt.points === r.points;
return `<div class="rcr"><div class="rch"><div class="grow"><div class="t">${esc(cr.description || 'Criterion')}</div>${cr.long_description ? `<div class="sub wrap">${esc(cr.long_description)}</div>` : ''}</div><div class="rpts">${r.points != null ? fmtNum(r.points) : '–'} / ${fmtNum(cr.points || 0)}</div></div>
${(cr.ratings || []).length ? `<div class="rrts">${cr.ratings.map(rt => `<span class="rrt${pick(rt) ? ' on' : ''}" title="${esc(rt.long_description || '')}"><b>${fmtNum(rt.points)}</b>${esc(rt.description || '')}</span>`).join('')}</div>` : ''}
${r.comments ? `<div class="rcm">${esc(r.comments)}</div>` : ''}</div>`;
}).join('');
const rTotal = Object.values(ra).reduce((t, r) => t + (r && r.points != null ? r.points : 0), 0);
// teacher comments
const cms = (s.submission_comments || []).slice().sort((x, y) => new Date(x.created_at) - new Date(y.created_at));
const comments = cms.map(m => {
const who = m.author_name || (m.author && m.author.display_name) || 'Someone', av = m.author && m.author.avatar_image_url;
const att = (m.attachments || []).map(f => `<a class="afile" href="${esc(f.url)}" target="_blank" rel="noopener">${I.file}<div class="grow"><div class="t">${esc(f.display_name || 'File')}</div></div>${I.ext}</a>`).join('');
return `<div class="cmt"><span class="cav">${av && !/avatar-50\.png/.test(av) ? `<img src="${esc(av)}" alt="">` : esc(who.trim().charAt(0).toUpperCase())}</span><div class="grow"><div class="t">${esc(who)} <span class="sub">${rel(m.created_at)}</span></div>
<div class="ctx">${esc(m.comment || '')}</div>${m.media_comment ? `<div class="sub wrap">Voice or video comment. Open in Canvas to play it.</div>` : ''}${att}</div></div>`;
}).join('');
return `${top(url, 1)}
<div class="card ch" style="border-left-color:${c ? esc(c.color) : 'var(--ac)'};--cc:${c ? esc(c.color) : 'var(--ac)'}"><div class="grow"><div class="t asgt">${esc(a.name || 'Assignment')}</div>
<div class="sub">${c ? `<a data-course="${c.id}">${esc(c.name)}</a> · ` : ''}${kind}</div><div class="asgchips">${chips.map(x => `<span class="chip ${x[0]}">${x[1]}</span>`).join('')}</div></div>
<div class="gr"><div class="big" style="font-size:34px;color:${scoreColor(pct)}">${big}</div><div class="sub">${bigSub}</div></div></div>
<div class="card asgfacts">${facts.join('')}</div>
${a.locked_for_user && a.lock_explanation ? `<div class="card asgwarn">${I.lock}<span>${esc(plain(a.lock_explanation))}</span></div>` : ''}
<div class="cols"><div class="stack">
<div class="card"><h2>Instructions</h2>${desc ? `<div class="adesc">${desc}</div>` : empty('No instructions on this one.')}</div>
${rubric ? `<div class="card"><h2>Rubric${Object.keys(ra).length ? `<span>${fmtNum(rTotal)} / ${fmtNum(a.rubric.reduce((t, cr) => t + (cr.points || 0), 0))}</span>` : ''}</h2>${rubric}</div>` : ''}
</div><div class="stack">
<div class="card"><h2>Your work</h2>${mine}</div>
${comments ? `<div class="card"><h2>Comments<span>${cms.length}</span></h2>${comments}</div>` : ''}
</div></div>`;
}
// Canvas pages inside Classboard: announcements, discussions, pages, quizzes, files, module items and planner notes
// open here instead of in Canvas. Any Canvas link clicked inside Classboard goes through canvasRoute(); Back walks S.stack.
function openPage(view, patch) {
if (S.view === view && Object.keys(patch).every(k => S[k] === patch[k])) return renderMain(true);
const ct = $('.ct'), here = { view: S.view, asg: S.asg, cv: S.cv, courseId: S.courseId, ctab: S.ctab, top: ct ? ct.scrollTop : 0 };
if (PAGEV.includes(S.view)) { S.stack.push(here); if (S.stack.length > 40) S.stack.splice(1, 1); }
else { S.stack = [here]; S.navFrom = S.view; }
Object.assign(S, patch);
go(view);
}
function pageBack() {
const s = S.stack.pop();
if (!s) { go(PAGEV.includes(S.navFrom) || !S.navFrom ? 'home' : S.navFrom); return; }
Object.assign(S, { asg: s.asg, cv: s.cv, courseId: s.courseId, ctab: s.ctab });
go(s.view);
const ct = $('.ct');
if (ct) ct.scrollTop = s.top || 0;
}
function openCv(key, url) {
if (url) S.cvUrl[key] = url;
if (S.cvCache[key] && S.cvCache[key].error) delete S.cvCache[key];
openPage('cpage', { cv: key });
}
function openCourse(id, tab) { openPage('course', { courseId: Number(id), ctab: tab || 'home' }); }
function canvasRoute(href) {
if (LIB || !isCanvas || !href) return null;
let u, p;
try { u = new URL(href, location.href); p = decodeURI(u.pathname).replace(/\/+$/, ''); } catch (e) { return null; }
if (u.origin !== location.origin) return null;
let m = p.match(/^\/(?:users|groups)\/\d+\/files\/(\d+)(?:\/(?:download|preview))?$/) || p.match(/^\/files\/(\d+)(?:\/(?:download|preview))?$/);
if (m) return { cv: 'file::' + m[1] };
const cm = p.match(/^\/courses\/(\d+)(\/.*)?$/);
if (!cm) return null;
const cid = cm[1], rest = cm[2] || '';
if ((m = rest.match(/^\/assignments\/(\d+)(?:\/submissions(?:\/\d+)?)?$/))) return { asg: cid + ':' + m[1] };
if ((m = rest.match(/^\/quizzes\/(\d+)$/))) return { cv: 'quiz:' + cid + ':' + m[1] };
if ((m = rest.match(/^\/(discussion_topics|announcements)\/(\d+)$/))) return { cv: (m[1] === 'announcements' ? 'ann:' : 'disc:') + cid + ':' + m[2] };
if ((m = rest.match(/^\/(?:pages|wiki)\/([^/]+)$/))) return { cv: 'page:' + cid + ':' + m[1] };
if ((m = rest.match(/^\/files\/(\d+)(?:\/(?:download|preview))?$/))) return { cv: 'file:' + cid + ':' + m[1] };
if (rest === '/files' && /^\d+$/.test(u.searchParams.get('preview') || '')) return { cv: 'file:' + cid + ':' + u.searchParams.get('preview') };
if ((m = rest.match(/^\/modules\/items\/(\d+)$/))) return { cv: 'item:' + cid + ':' + m[1] };
const tab = { '': 'home', '/modules': 'modules', '/announcements': 'announcements', '/discussion_topics': 'discussions', '/pages': 'pages', '/wiki': 'pages', '/quizzes': 'quizzes', '/files': 'files', '/assignments/syllabus': 'syllabus', '/users': 'people', '/grades': 'home', '/assignments': 'home' }[rest];
return tab && byId(cid) ? { course: cid, tab } : null;
}
function routeTo(r, href) {
if (r.asg) openAsg(r.asg, href);
else if (r.cv) openCv(r.cv, href);
else if (r.course) openCourse(r.course, r.tab);
}
function openWork(x) {
const m = itemAt(x).match(/data-(asg|cv)="([^"]+)"/), r = !m && x.url && canvasRoute(x.url);
if (m) (m[1] === 'asg' ? openAsg : openCv)(m[2], x.url);
else if (r) routeTo(r, x.url);
else if (x.url) window.open(x.url, '_blank', 'noopener');
}
const cvParts = key => { const p = String(key || '').split(':'); return [p[0], p[1] || '', p.slice(2).join(':')]; };
function itemTarget(cid, it) {
const id = it.content_id;
return it.type === 'Assignment' && id ? { asg: cid + ':' + id } : it.type === 'Quiz' && id ? { cv: 'quiz:' + cid + ':' + id } : it.type === 'Discussion' && id ? { cv: 'disc:' + cid + ':' + id }
: it.type === 'Page' && it.page_url ? { cv: 'page:' + cid + ':' + it.page_url } : it.type === 'File' && id ? { cv: 'file:' + cid + ':' + id } : null;
}
function loadCv(key) {
const [kind, cid, id] = cvParts(key), cb = '/api/v1/courses/' + cid, en = encodeURIComponent;
S.cvCache[key] = { loading: true };
let p;
if (kind === 'disc' || kind === 'ann') p = loadDisc(cid, id);
else if (kind === 'page') p = api(id === 'front_page' ? cb + '/front_page' : cb + '/pages/' + en(id)).then(pg => ({ pg }));
else if (kind === 'quiz') p = Promise.all([api(cb + '/quizzes/' + en(id)), api(cb + '/quizzes/' + en(id) + '/submissions', 1).catch(() => null)]).then(([q, qs]) => ({ q, qs: (qs && qs.quiz_submissions) || [] }));
else if (kind === 'file') p = api((cid ? cb : '/api/v1') + '/files/' + en(id)).then(f => ({ f }));
else if (kind === 'item') p = api(cb + '/module_item_sequence?asset_type=ModuleItem&asset_id=' + en(id), 1).then(sq => {
const cur = sq && sq.items && sq.items[0] && sq.items[0].current;
if (!cur) throw new Error('this module item isn’t there anymore');
return cur.type && (cur.content_id || cur.page_url || cur.external_url) ? cur : api(cb + '/modules/' + en(cur.module_id) + '/items/' + en(cur.id));
}).then(it => ({ it }));
else p = Promise.resolve({});
p.then(r => {
S.cvCache[key] = r;
const tg = kind === 'item' && r.it && itemTarget(cid, r.it);
if (!tg || S.view !== 'cpage' || S.cv !== key) return false;
if (tg.asg) { S.asgUrl[tg.asg] = r.it.html_url; S.asg = tg.asg; go('asg'); } else { S.cvUrl[tg.cv] = r.it.html_url; S.cv = tg.cv; go('cpage'); }
return true;
}).catch(e => { S.cvCache[key] = { error: e.message || String(e) }; return false; })
.then(moved => { if (!moved && S.view === 'cpage' && S.cv === key) renderMain(true); });
}
const cvTop = (url, more) => `<div class="asgtop"><button class="btn" data-act="pgback">← Back</button><span class="grow"></span>${more || ''}${url ? `<a class="btn" data-ext href="${esc(url)}" target="_blank" rel="noopener">Open in Canvas ${I.ext}</a>` : ''}</div>`;
const cvHead = (c, title, kind, chips, right) => `<div class="card ch" style="border-left-color:${c ? esc(c.color) : 'var(--ac)'};--cc:${c ? esc(c.color) : 'var(--ac)'}"><div class="grow"><div class="t asgt">${esc(title)}</div>
<div class="sub">${c ? `<a data-course="${c.id}">${esc(c.name)}</a> · ` : ''}${kind}</div>${(chips || []).length ? `<div class="asgchips">${chips.map(x => `<span class="chip ${x[0]}">${x[1]}</span>`).join('')}</div>` : ''}</div>${right || ''}</div>`;
const cvFact = (k, v, sub) => `<div><div class="k">${k}</div><div class="v">${v}</div>${sub ? `<div class="sub">${sub}</div>` : ''}</div>`;
const cvLock = o => o && o.locked_for_user && o.lock_explanation ? `<div class="card asgwarn">${I.lock}<span>${esc(plain(o.lock_explanation))}</span></div>` : '';
const avHtml = (name, av) => `<span class="cav">${av && !/avatar-50\.png/.test(av) ? `<img src="${esc(av)}" alt="">` : esc(String(name || '?').trim().charAt(0).toUpperCase())}</span>`;
const fmtDur = s => s >= 3600 ? Math.floor(s / 3600) + ' h ' + Math.round(s % 3600 / 60) + ' min' : s >= 60 ? Math.round(s / 60) + ' min' : Math.round(s) + ' sec';
const snip = h => plain(String(h || '').replace(/<\/(p|div|li|h\d)>|<br\s*\/?>/gi, ' $&')).replace(/\s+/g, ' ').trim();
const hostOf = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
function whyErr(e, what) {
const c = (/\((\d{3})\)/.exec(e) || [])[1];
return c === '401' || c === '403' ? 'This is locked right now. Your teacher may not have opened it yet, or you might need to finish earlier module items first.' : c === '404' ? 'This isn’t here any more. Your teacher may have moved or deleted it.' : 'Couldn’t load ' + what + ': ' + esc(e);
}
function vCpage() {
const key = String(S.cv || ''), [kind, cid, id] = cvParts(key), c = byId(cid);
if (kind === 'note') return vNote(id);
const cache = S.cvCache[key], fb = S.cvUrl[key];
if (!cache) loadCv(key);
if (!cache || cache.loading) return cvTop(fb) + '<div class="spin"></div>';
if (cache.error) return cvTop(fb) + `<div class="card">${empty(whyErr(cache.error, 'this'))}</div>`;
if (kind === 'disc' || kind === 'ann') return vDisc(c, kind, cache, fb);
if (kind === 'quiz') return vQuiz(c, cache, fb);
if (kind === 'file') return vFile(c, cid, id, cache, fb);
if (kind === 'page') {
const pg = cache.pg || {};
return cvTop(pg.html_url || fb) + cvHead(c, pg.title || 'Page', 'Page' + (pg.updated_at ? ' · updated ' + rel(pg.updated_at) : '') + (pg.last_edited_by && pg.last_edited_by.display_name ? ' by ' + esc(pg.last_edited_by.display_name) : ''), pg.front_page ? [['', 'Class home page']] : [], '') + cvLock(pg)
+ `<div class="card">${pg.body ? `<div class="adesc">${cleanHtml(pg.body)}</div>` : empty(pg.locked_for_user ? 'This page is locked right now.' : 'This page is empty.')}</div>`;
}
if (kind === 'item') {
const it = cache.it || {}, ext = it.type === 'ExternalUrl', url = ext ? it.external_url : it.html_url || fb;
return cvTop(it.html_url || fb) + cvHead(c, it.title || 'Module item', ext ? 'Website link' : it.type === 'ExternalTool' ? 'Outside tool' : 'Module item', [], '')
+ `<div class="card"><div class="sub wrap">${ext ? 'This links to a website outside Canvas.' : it.type === 'ExternalTool' ? 'This is an outside tool, and those only run inside Canvas.' : 'Classboard can’t show this kind of item yet.'}</div>${url ? `<a class="btn pri asgcta" ${ext ? '' : 'data-ext '}href="${esc(url)}" target="_blank" rel="noopener">${ext ? 'Open ' + esc(hostOf(url) || 'the website') : 'Open in Canvas'} ${I.ext}</a>` : ''}</div>`;
}
return cvTop(fb) + `<div class="card">${empty('Nothing to show here.')}</div>`;
}
function vNote(id) {
const x = S.work.find(w => w.type === 'planner_note' && String(w.pid) === String(id));
if (!x) return cvTop('') + `<div class="card">${empty('This note isn’t in your planner anymore.')}</div>`;
return cvTop('') + cvHead(x.course, x.title, 'Planner note' + (x.due ? ' · ' + fmtDue(x.due) : ''), [status(x)], '') + `<div class="card">${x.details ? `<div class="ctx">${esc(x.details)}</div>` : empty('No details on this note.')}</div>`;
}
// Discussions and announcement comments, like on Canvas: reply to anyone, edit or delete your own, likes, new-reply
// marks, subscribe, sort, search, collapse threads, a file on your reply, and group discussions (your group's copy).
const dui = ck => S.dui[ck] || (S.dui[ck] = { open: '', edit: '', del: '', delErr: '', delBusy: false, q: '', sort: '', shut: {}, err: '', liking: {}, subBusy: false });
const findEntry = (l, id) => { for (const e of l || []) { if (String(e.id) === String(id)) return e; const f = findEntry(e.replies, id); if (f) return f; } return null; };
const countReps = en => (en.replies || []).reduce((n, r) => n + (r.deleted ? 0 : 1) + countReps(r), 0);
const afileHtml = (f, cid) => `<a class="afile" href="${esc(f.url || '#')}" target="_blank" rel="noopener" data-cv="file:${cid || ''}:${Number(f.id)}">${I.file}<div class="grow"><div class="t">${esc(f.display_name || f.filename || 'File')}</div><div class="sub">${esc(fmtSize(f.size))}</div></div></a>`;
function vDisc(c, kind, cache, fb) {
const t = cache.t || {}, tp = cache.tp || t, v = cache.v || {}, ann = kind === 'ann' || !!t.is_announcement, people = {}, ck = String(S.cv || ''), st = dui(ck);
(v.participants || []).forEach(p => { people[p.id] = p; });
const live = isCanvas && !LIB && !!cache.base, word = ann ? 'comment' : 'reply', words = ann ? 'comments' : 'replies';
const canRep = live && !tp.locked && !tp.locked_for_user && !(tp.permissions && tp.permissions.reply === false);
const nest = canRep && t.discussion_type !== 'flat';
const meId = S.me && S.me.id != null ? String(S.me.id) : '', canEd = live && !!meId && !tp.locked && !tp.locked_for_user;
const showRate = !!t.allow_rating, rate = live && showRate && !t.only_graders_can_rate, liked = v.entry_ratings || {};
const tUrl = String(t.html_url || fb || '').split('#')[0], unread = cache.unread || new Set();
const teach = new Set(c ? c.teachers || [] : []), authorId = t.author && t.author.id != null ? String(t.author.id) : '';
const fileCid = cache.group ? '' : c ? c.id : '';
const nameOf = en => { const p = people[en.user_id] || {}; return p.display_name || en.user_name || 'Someone'; };
const entry = (en, depth, solo) => {
const eid = String(en.id), n = depth === 0 && !solo ? countReps(en) : 0, shut = n > 0 && !!st.shut[eid];
const kids = solo || shut ? '' : (en.replies || []).map(r => entry(r, depth + 1)).join('');
const cls = `dent${depth > 2 ? ' flat' : ''}${en._new && Date.now() - en._new < 4000 ? ' fresh' : ''}`;
const tog = n ? `<button class="lnk" data-act="drepshut" data-en="${esc(eid)}">${shut ? `Show ${n} ${n === 1 ? 'reply' : 'replies'}` : 'Hide replies'}</button>` : '';
if (en.deleted) return `<div class="${cls}" data-did="${esc(eid)}"><div class="sub wrap ddel">This ${word} was deleted.${tog ? ' ' + tog : ''}</div>${kids}</div>`;
const p = people[en.user_id] || {}, name = nameOf(en), mine = !!meId && String(en.user_id) === meId;
const ed = canEd && mine && st.edit === eid, del = canEd && mine && st.del === eid, here = nest && st.open === eid;
if (ed) deditOf(ck, en);
const links = [];
if (nest && !here && !ed) links.push(`<button class="lnk" data-act="drepopen" data-en="${esc(eid)}">Reply</button>`);
if (showRate) {
const on = !!liked[eid], cnt = en.rating_sum || 0;
if (rate && !mine) links.push(`<button class="lnk dlike${on ? ' on' : ''}" data-act="dreplike" data-en="${esc(eid)}" aria-pressed="${on}" title="${on ? 'Unlike' : 'Like'}">${I.heart}<span>${cnt ? cnt : 'Like'}</span></button>`);
else if (cnt) links.push(`<span class="dlike ro" title="${cnt} ${cnt === 1 ? 'like' : 'likes'}">${I.heart}<span>${cnt}</span></span>`);
}
if (canEd && mine && !ed && !del) {
links.push(htmlText(en.message) !== null ? `<button class="lnk" data-act="drepedit" data-en="${esc(eid)}">Edit</button>`
: tUrl ? `<a class="lnk" data-ext href="${esc(tUrl + (tUrl.includes('?') ? '&' : '?') + 'entry_id=' + encodeURIComponent(eid))}" target="_blank" rel="noopener" title="This one has pictures or formatting, so it opens in Canvas">Edit in Canvas</a>` : '');
links.push(`<button class="lnk" data-act="drepdel" data-en="${esc(eid)}">Delete</button>`);
}
if (tog) links.push(tog);
const atts = (Array.isArray(en.attachments) && en.attachments.length ? en.attachments : en.attachment ? [en.attachment] : []).map(f => afileHtml(f, fileCid)).join('');
const tags = (teach.has(p.display_name) ? '<span class="chip ac">Teacher</span>' : '') + (!ann && authorId && String(en.user_id) === authorId ? '<span class="chip">Author</span>' : '') + (unread.has(eid) ? '<span class="chip wn dnew">New</span>' : '');
const body = ed ? drepBox(ck, 'e' + eid, 'Save changes', ann) : `<div class="adesc">${cleanHtml(en.message)}</div>${atts ? `<div class="afiles">${atts}</div>` : ''}`;
const dis = st.delBusy ? ' disabled' : '';
const delBox = del ? `<div class="tconf"><div class="grow"><b>Delete this ${word}?</b><div class="sub wrap">You can’t undo this. Replies to it stay.</div>${st.delErr ? `<div class="terr">${esc(st.delErr)}</div>` : ''}</div><div class="tbtns"><button class="btn" data-act="drepdelno"${dis}>Cancel</button><button class="btn dbad" data-act="drepdelyes"${dis}>${st.delBusy ? 'Deleting…' : 'Delete'}</button></div></div>` : '';
return `<div class="${cls}" data-did="${esc(eid)}"${unread.has(eid) ? ` data-unread="${esc(eid)}"` : ''}><div class="cmt">${avHtml(name, p.avatar_image_url || p.avatar_url)}<div class="grow"><div class="t">${esc(name)}${tags} <span class="sub">${rel(en.created_at)}${en.editor_id || en._edited ? ' · edited' : ''}</span></div>${body}${delBox}${links.length && !del && !ed ? `<div class="dact">${links.join('')}</div>` : ''}</div></div>${here ? drepBox(ck, eid, 'Post reply', false, name) : ''}${kids}</div>`;
};
const all = [];
const walk = (l, d) => (l || []).forEach(e => { all.push([e, d]); walk(e.replies, d + 1); });
if (!v.err) walk(v.view, 0);
const total = all.filter(x => !x[0].deleted).length, q = st.q.trim().toLowerCase();
const sorts = [['old', 'Oldest'], ['new', 'Newest']].concat(showRate ? [['liked', 'Most liked']] : []);
const sort = sorts.some(x => x[0] === st.sort) ? st.sort : showRate && t.sort_by_rating ? 'liked' : 'old';
const when = e => +new Date(e.created_at) || 0;
const tops = (v.view || []).slice().sort(sort === 'new' ? (x, y) => when(y) - when(x) : sort === 'liked' ? (x, y) => (y.rating_sum || 0) - (x.rating_sum || 0) || when(x) - when(y) : (x, y) => when(x) - when(y));
const withKids = tops.filter(e => countReps(e) > 0), allShut = withKids.length > 0 && withKids.every(e => st.shut[e.id]);
let list;
if (v.err === 'nogroup') list = `<div class="sub wrap">You’re not in a group for this discussion yet, so it only opens in Canvas.</div>`;
else if (v.err) list = `<div class="sub wrap">${/\(403\)/.test(v.err) ? 'Post your own reply first, then you can see what your classmates wrote.' : 'Couldn’t load the replies.'}</div>`;
else if (q) { const hits = all.filter(([e]) => !e.deleted && (plain(e.message).toLowerCase().includes(q) || nameOf(e).toLowerCase().includes(q))); list = hits.length ? `<div class="sub dqn">${hits.length} ${hits.length === 1 ? 'match' : 'matches'}</div><div class="dents">${hits.map(([e]) => entry(e, 0, true)).join('')}</div>` : empty('Nothing matches “' + esc(st.q.trim()) + '”.'); }
else list = tops.length ? `<div class="dents">${tops.map(e => entry(e, 0)).join('')}</div>` : empty(ann ? 'No comments yet.' : 'No replies yet.');
const tools = total > 1 || q ? `<div class="dtools"><div class="dsrch">${I.search}<input class="tinp sm" data-dq data-keep="dq" placeholder="Search ${words}" value="${esc(st.q)}">${st.q ? `<button class="ib bx" data-act="drepqx" title="Clear">${I.x}</button>` : ''}</div>
<div class="seg mini">${sorts.map(([k, l]) => `<button data-act="drepsort" data-s="${k}"${k === sort ? ' class="on"' : ''}>${l}</button>`).join('')}</div>
${withKids.length && !q ? `<button class="lnk" data-act="drepshutall">${allShut ? 'Expand all' : 'Collapse all'}</button>` : ''}${unread.size ? `<span class="dnewall"><span class="chip wn" data-dnewn>${unread.size} new</span><button class="lnk" data-act="drepreadall">Mark all as read</button></span>` : ''}</div>` : '';
const n = tp.discussion_subentry_count || 0, a = t.assignment || null, who = (t.author && t.author.display_name) || t.user_name || '', url = t.html_url || fb;
const chips = [];
if (t.pinned) chips.push(['', 'Pinned']);
if (a) chips.push(['ac', 'Graded']);
if (cache.group) chips.push(['', 'Group: ' + esc(cache.group)]);
if (tp.locked) chips.push(['', 'Closed for replies']);
const facts = a ? `<div class="card asgfacts">${cvFact('Due', a.due_at ? fmtDue(a.due_at) : 'No due date', a.due_at ? rel(a.due_at) : '')}${cvFact('Points', a.points_possible ? fmtNum(a.points_possible) : '—', '')}${cvFact('Replies', String(n), unread.size ? unread.size + ' new' : '')}</div>` : '';
const files = (t.attachments || []).map(f => afileHtml(f, c ? c.id : '')).join('');
const grade = a && c ? `<button class="btn" data-asg="${c.id}:${Number(t.assignment_id || a.id)}">Grade & comments</button>` : '';
const sub = live && !ann && typeof tp.subscribed === 'boolean' ? `<button class="btn dsub${tp.subscribed ? ' on' : ''}" data-act="drepsub" aria-pressed="${tp.subscribed}"${st.subBusy ? ' disabled' : ''} title="${tp.subscribed ? 'Canvas tells you about new replies. Click to stop.' : 'Get a Canvas notification for new replies'}">${I.bell}${tp.subscribed ? 'Subscribed' : 'Subscribe'}</button>` : '';
const reply = canRep ? drepBox(ck, 'top', ann ? 'Post comment' : 'Post reply', ann)
: !cache.base && t.group_category_id && !t.locked && url ? `<a class="btn pri" data-ext href="${esc(url)}" target="_blank" rel="noopener">${ann ? 'Comment' : 'Reply'} in Canvas ${I.ext}</a>` : '';
setTimeout(discWatch, 0);
return cvTop(url, sub + grade) + cvHead(c, t.title || (ann ? 'Announcement' : 'Discussion'), (ann ? 'Announcement' : 'Discussion') + (who ? ' · ' + esc(who) : '') + (t.posted_at ? ' · ' + rel(t.posted_at) : ''), chips, '') + facts + cvLock(t)
+ `<div class="card">${t.message ? `<div class="adesc">${cleanHtml(t.message)}</div>` : empty('No message.')}${files ? `<div class="afiles">${files}</div>` : ''}</div>`
+ `<div class="card"><h2>${ann ? 'Comments' : 'Replies'}<span>${n}</span></h2>${st.err ? `<div class="terr derr">${esc(st.err)}</div>` : ''}${tools}${list}${reply ? `<div class="dreply">${reply}</div>` : ''}</div>`;
}
// Where this discussion's replies live: the course, or your group's copy of a group discussion
const discGroup = t => api('/api/v1/users/self/groups?per_page=100', 3).then(gs => {
const g = (gs || []).find(x => String(x.group_category_id) === String(t.group_category_id)), ch = g && (t.group_topic_children || []).find(x => String(x.group_id) === String(g.id));
return ch ? { base: '/api/v1/groups/' + Number(g.id) + '/discussion_topics/' + Number(ch.id), name: g.name || 'Your group' } : null;
}).catch(() => null);
function loadDisc(cid, id) {
const b0 = '/api/v1/courses/' + Number(cid) + '/discussion_topics/' + Number(id), view = b => api(b + '/view', 1).catch(e => ({ err: e.message || String(e) }));
return Promise.all([api(b0), view(b0)]).then(([t, v]) => !t.group_category_id ? { t, tp: t, v, base: b0, group: '' }
: discGroup(t).then(g => g ? Promise.all([view(g.base), api(g.base).catch(() => t)]).then(([gv, gt]) => ({ t, tp: gt, v: gv, base: g.base, group: g.name })) : { t, tp: t, v: { err: 'nogroup' }, base: '', group: '' }))
.then(r => {
r.v = mergeNew(r.v);
r.unread = new Set((r.v && !r.v.err && Array.isArray(r.v.unread_entries) ? r.v.unread_entries : []).map(String));
if (r.base && isCanvas && !LIB) apiSend(r.base + '/read', {}, 'PUT').catch(() => {});
return r;
});
}
function mergeNew(v) {
if (!v || v.err || !Array.isArray(v.new_entries) || !v.new_entries.length) return v;
const view = Array.isArray(v.view) ? v.view : (v.view = []);
v.new_entries.slice().sort((x, y) => new Date(x.created_at) - new Date(y.created_at)).forEach(e => {
if (findEntry(view, e.id)) return;
const p = e.parent_id ? findEntry(view, e.parent_id) : null;
if (p) (p.replies = p.replies || []).push(e); else view.push(e);
});
return v;
}
// New replies stop being "New" once they've been on screen for a moment (Canvas does the same)
let dObs = null;
function discWatch() {
if (dObs) { dObs.disconnect(); dObs = null; }
const ck = String(S.cv || ''), cache = S.cvCache[ck];
if (S.view !== 'cpage' || !cache || !cache.base || !cache.unread || !cache.unread.size || typeof IntersectionObserver !== 'function') return;
dObs = new IntersectionObserver(list => list.forEach(x => {
if (!x.isIntersecting) return;
const el = x.target;
dObs.unobserve(el);
setTimeout(() => discSeen(ck, el), 1500);
}), { threshold: 0.2 });
root.querySelectorAll('.dent[data-unread]').forEach(el => dObs.observe(el));
}
function discSeen(ck, el) {
const cache = S.cvCache[ck], id = el.dataset.unread;
if (!el.isConnected || !cache || !cache.unread || !cache.unread.has(id)) return;
cache.unread.delete(id);
el.removeAttribute('data-unread');
const ch = el.querySelector(':scope > .cmt .dnew'); if (ch) ch.classList.add('gone');
const nn = root.querySelector('[data-dnewn]');
if (nn) { if (cache.unread.size) nn.textContent = cache.unread.size + ' new'; else nn.closest('.dnewall').remove(); }
apiSend(cache.base + '/entries/' + Number(id) + '/read', {}, 'PUT').catch(() => {});
}
const drepOf = (ck, to) => { const k = ck + '|' + to; if (!S.drep[k]) { const d = draftsAll()['rep:' + k] || {}; S.drep[k] = { text: d.text || '', step: '', err: '', file: null }; } return S.drep[k]; };
// the edit box starts with your reply as it is now (or what you were typing last time)
const deditOf = (ck, en) => { const k = ck + '|e' + en.id; if (!S.drep[k]) { const txt = htmlText(en.message) || '', d = draftsAll()['rep:' + k]; S.drep[k] = { text: d && d.text ? d.text : txt, step: '', err: '', file: null, orig: txt }; } return S.drep[k]; };
function drepBox(ck, to, label, ann, who) {
const r = drepOf(ck, to), busy = r.step === 'send', top = to === 'top', ed = /^e\d/.test(to), q = esc(to), word = ann ? 'comment' : 'reply';
const cache = S.cvCache[ck] || {}, tp = cache.tp || cache.t || {}, canAtt = !ed && !!(tp.permissions && tp.permissions.attach);
const file = canAtt && r.file ? `<div class="tfile">${I.file}<div class="grow"><div class="t">${esc(r.file.name)}</div><div class="sub">${esc(fmtSize(r.file.size) || '0 KB')}</div></div>${busy ? '' : `<button class="ib" data-act="drepfrm" data-to="${q}" title="Remove">${I.x}</button>`}</div>` : '';
const att = canAtt && !r.file && !busy && r.step !== 'confirm' ? `<label class="btn datt" title="Attach a file">${I.file}Attach<input type="file" data-dfile="${q}"></label>` : '';
const act = r.step === 'confirm' ? `<div class="tconf"><div class="grow"><b>${ed ? 'Save your changes?' : `Post this ${word}?`}</b><div class="sub wrap">${ed ? 'Everyone in the class sees the new version.' : 'Everyone in the class can see it.'}</div></div><div class="tbtns"><button class="btn" data-act="drepno" data-to="${q}">Cancel</button><button class="btn pri" data-act="drepyes" data-to="${q}">${ed ? 'Save it' : 'Post it'}</button></div></div>`
: busy ? `<div class="tsend"><div class="tbar run"><i></i></div><div class="sub">${ed ? 'Saving…' : r.file ? 'Posting with your file…' : 'Posting…'}</div></div>`
: `<div class="tbtns">${att}${top ? '' : `<button class="btn" data-act="${ed ? 'drepeditx' : 'drepclose'}" data-to="${q}">Cancel</button>`}<button class="btn pri" data-act="drepgo" data-to="${q}">${ed ? I.tick : I.send} ${label}</button></div>`;
const ph = ed ? 'Edit your ' + word : who ? 'Reply to ' + who : ann ? 'Write a comment' : 'Write a reply';
return `<div class="dbox${top ? '' : ed ? ' ed' : ' inl'}"><textarea class="tinp" rows="${top || ed ? 4 : 3}" data-drep="${q}" data-keep="drep-${q}" placeholder="${esc(ph)}"${busy ? ' disabled' : ''}>${esc(r.text)}</textarea>${file}${r.err ? `<div class="terr">${esc(r.err)}</div>` : ''}${act}</div>`;
}
function drepGo(to) {
const ck = String(S.cv || ''), r = drepOf(ck, to);
if (r.step === 'send') return;
if (/^e\d/.test(to) && r.orig != null && r.text.trim() === r.orig.trim()) { delete S.drep[ck + '|' + to]; draftKeep('rep:' + ck + '|' + to, null); dui(ck).edit = ''; renderMain(true); return; }
r.err = r.text.trim() ? '' : 'Write something first.';
r.step = r.err ? '' : 'confirm';
renderMain(true);
const f = $(r.step === 'confirm' ? `[data-act="drepyes"][data-to="${cssq(to)}"]` : `[data-drep="${cssq(to)}"]`);
if (f) { f.focus({ preventScroll: true }); (f.closest('.tconf') || f).scrollIntoView({ block: 'nearest', behavior: P.motion ? 'smooth' : 'auto' }); }
}
const formOf = (fields, file) => { const fd = new FormData(); Object.keys(fields).forEach(k => fd.append(k, fields[k])); if (file) fd.append('attachment', file, file.name); return fd; };
async function drepSend(to) {
const ck = String(S.cv || ''), r = drepOf(ck, to), kind = cvParts(ck)[0], cache = S.cvCache[ck], st = dui(ck), ed = /^e\d/.test(to), eid = ed ? to.slice(1) : '';
if (r.step !== 'confirm' || !cache || !cache.base) return;
const paint = () => { if (S.view === 'cpage' && S.cv === ck) renderMain(true); };
const v = cache.v && !cache.v.err ? cache.v : null, tp = cache.tp || cache.t || {}, ann = kind === 'ann';
r.step = 'send'; r.err = ''; paint();
try {
const base = cache.base + '/entries';
if (ed) {
const html = editHtml(r.text), res = await apiSend(base + '/' + Number(eid), { message: html }, 'PUT');
delete S.drep[ck + '|' + to]; draftKeep('rep:' + ck + '|' + to, null); st.edit = '';
const e = v && findEntry(v.view, eid);
if (e) Object.assign(e, { message: (res && res.message) || html, _edited: true, _new: Date.now() }); else delete S.cvCache[ck];
sayToast(ann ? 'Comment updated' : 'Reply updated', 'Your class sees the new version.');
} else {
let target = to;
// in discussions without threads, a reply to a reply goes into the same thread (like Canvas)
if (to !== 'top' && v && (cache.t || {}).discussion_type !== 'threaded') { const top = (v.view || []).find(x => String(x.id) === String(to) || findEntry(x.replies, to)); if (top) target = String(top.id); }
const html = textHtml(r.text), url = target === 'top' ? base : base + '/' + Number(target) + '/replies';
const res = await apiSend(url, r.file ? formOf({ message: html }, r.file) : { message: html });
S.drep[ck + '|' + to] = { text: '', step: '', err: '', file: null };
draftKeep('rep:' + ck + '|' + to, null);
if (to !== 'top') st.open = '';
if (v) {
const me = S.me || {};
if (me.id != null && !(v.participants || []).some(p => String(p.id) === String(me.id))) (v.participants = v.participants || []).push({ id: me.id, display_name: me.short_name || me.name || 'You', avatar_image_url: me.avatar_url });
const e = Object.assign({ user_id: me.id, created_at: new Date().toISOString(), message: html }, res || {}, { replies: [], _new: Date.now() });
const p = target !== 'top' && findEntry(v.view, target);
if (p) (p.replies = p.replies || []).push(e); else (v.view = v.view || []).push(e);
if (target !== 'top') delete st.shut[target];
tp.discussion_subentry_count = (tp.discussion_subentry_count || 0) + 1;
if (tp.subscribed === false && !ann) tp.subscribed = true;
st.q = '';
} else delete S.cvCache[ck];
const aid = !ann && (cache.t || {}).assignment_id, ak = aid && cvParts(ck)[1] + ':' + aid, ac = ak && S.asgCache[ak];
if (ac && ac.a) { ac.s = Object.assign({}, ac.s, ac.s && ac.s.submitted_at ? {} : { submitted_at: new Date().toISOString(), submission_type: 'discussion_topic', workflow_state: 'submitted', missing: false }); setTimeout(() => loadAsg(ak, true), 1500); }
sayToast(ann ? 'Comment posted' : 'Reply posted', 'Your class can see it now.');
}
paint();
const fresh = S.view === 'cpage' && S.cv === ck && $('.dent.fresh');
if (fresh) fresh.scrollIntoView({ block: 'center', behavior: P.motion ? 'smooth' : 'auto' });
} catch (e) {
r.step = ''; r.err = ed && e.denied ? 'Canvas didn’t let you edit this. Your teacher may have turned off editing replies in this class.' : e.message || String(e); paint();
}
}
async function drepDel() {
const ck = String(S.cv || ''), cache = S.cvCache[ck], st = dui(ck), id = st.del, ann = cvParts(ck)[0] === 'ann';
if (!id || st.delBusy || !cache || !cache.base) return;
const paint = () => { if (S.view === 'cpage' && S.cv === ck) renderMain(true); };
st.delBusy = true; st.delErr = ''; paint();
try {
await apiSend(cache.base + '/entries/' + Number(id), {}, 'DELETE');
const v = cache.v, e = v && !v.err && findEntry(v.view, id), tp = cache.tp || cache.t || {};
if (e) { e.deleted = true; e.message = ''; } else delete S.cvCache[ck];
if (tp.discussion_subentry_count) tp.discussion_subentry_count--;
st.del = '';
sayToast(ann ? 'Comment deleted' : 'Reply deleted', '');
} catch (e) {
st.delErr = e.denied ? 'Canvas didn’t let you delete this. Your teacher may have turned off deleting replies in this class.' : e.message || String(e);
}
st.delBusy = false; paint();
}
async function drepLike(id) {
const ck = String(S.cv || ''), cache = S.cvCache[ck], st = dui(ck), v = cache && cache.v, e = v && !v.err && findEntry(v.view, id);
if (!e || !cache.base || st.liking[id]) return;
const mine = v.entry_ratings = v.entry_ratings || {}, on = !mine[id];
const flip = x => { mine[id] = x ? 1 : 0; e.rating_sum = Math.max(0, (e.rating_sum || 0) + (x ? 1 : -1)); e.rating_count = Math.max(0, (e.rating_count || 0) + (x ? 1 : -1)); };
flip(on); st.liking[id] = 1; st.err = ''; renderMain(true);
try { await apiSend(cache.base + '/entries/' + Number(id) + '/rating', { rating: on ? 1 : 0 }); }
catch (er) { flip(!on); st.err = 'Couldn’t ' + (on ? 'like' : 'unlike') + ' that. ' + (er.message || er); if (S.view === 'cpage' && S.cv === ck) renderMain(true); }
delete st.liking[id];
}
async function drepReadAll() {
const ck = String(S.cv || ''), cache = S.cvCache[ck], st = dui(ck);
if (!cache || !cache.base || !cache.unread || !cache.unread.size) return;
const was = new Set(cache.unread), tp = cache.tp || cache.t || {}, n = tp.unread_count;
cache.unread.clear(); tp.unread_count = 0; st.err = ''; renderMain(true);
try { await apiSend(cache.base + '/read_all', {}, 'PUT'); }
catch (er) { cache.unread = was; tp.unread_count = n; st.err = 'Couldn’t mark them as read. ' + (er.message || er); if (S.view === 'cpage' && S.cv === ck) renderMain(true); }
}
async function drepSub() {
const ck = String(S.cv || ''), cache = S.cvCache[ck], st = dui(ck), tp = cache && (cache.tp || cache.t);
if (!tp || !cache.base || st.subBusy) return;
const on = !tp.subscribed, paint = () => { if (S.view === 'cpage' && S.cv === ck) renderMain(true); };
tp.subscribed = on; st.subBusy = true; st.err = ''; paint();
try { await apiSend(cache.base + '/subscribed', {}, on ? 'PUT' : 'DELETE'); sayToast(on ? 'Subscribed' : 'Unsubscribed', on ? 'Canvas will tell you about new replies.' : 'No more alerts for new replies.'); }
catch (er) { tp.subscribed = !on; st.err = 'Couldn’t ' + (on ? 'subscribe' : 'unsubscribe') + '. ' + (er.message || er); }
st.subBusy = false; paint();
}
function vQuiz(c, cache, fb) {
const q = cache.q || {}, pp = q.points_possible, now = Date.now(), url = q.html_url || fb;
const s = (cache.qs || []).slice().sort((x, y) => (y.attempt || 0) - (x.attempt || 0))[0] || null;
const taken = !!s && !!(s.finished_at || s.workflow_state === 'complete' || s.workflow_state === 'pending_review');
const going = !!s && !taken && !!s.started_at && s.workflow_state === 'untaken';
const used = s ? (taken ? s.attempt || 1 : Math.max(0, (s.attempt || 1) - 1)) : 0;
const allowed = q.allowed_attempts > 0 ? q.allowed_attempts + ((s && s.extra_attempts) || 0) : 0;
const kept = s && s.kept_score != null ? s.kept_score : taken ? s.score : null, pct = kept != null && pp ? kept / pp * 100 : null;
const d = q.due_at ? new Date(q.due_at) : null;
const chips = [s && s.workflow_state === 'pending_review' ? ['wn', 'Waiting for your teacher'] : taken ? ['gd', 'Done'] : going ? ['wn', 'In progress'] : q.locked_for_user ? ['', 'Locked'] : d && d < now ? ['bad', 'Overdue'] : d && d - now < DAY ? ['wn', 'Due soon'] : ['', 'Not started']];
const facts = [cvFact('Due', d ? fmtDue(q.due_at) : 'No due date', d ? rel(q.due_at) : ''), cvFact('Points', pp ? fmtNum(pp) : '—', ''),
cvFact('Questions', q.question_count ? fmtNum(q.question_count) : '—', q.one_question_at_a_time ? 'one at a time' + (q.cant_go_back ? ', no going back' : '') : ''),
cvFact('Time limit', q.time_limit ? fmtNum(q.time_limit) + ' min' : 'None', ''), cvFact('Attempts', `${used} of ${allowed || 'unlimited'}`, '')];
if (q.unlock_at && new Date(q.unlock_at) > now) facts.push(cvFact('Opens', fmtDue(q.unlock_at), rel(q.unlock_at)));
else if (q.lock_at) facts.push(cvFact(new Date(q.lock_at) > now ? 'Closes' : 'Closed', fmtDue(q.lock_at), rel(q.lock_at)));
const last = taken ? `<div class="row"><div class="grow"><div class="t">Attempt ${s.attempt || 1}</div><div class="sub">${s.finished_at ? 'Finished ' + fmtDue(s.finished_at) : 'Turned in'}${s.time_spent ? ' · took ' + fmtDur(s.time_spent) : ''}</div></div><div class="gr"><div class="t" style="color:${scoreColor(s.score != null && pp ? s.score / pp * 100 : null)}">${s.score != null ? fmtNum(s.score) + (pp ? '/' + fmtNum(pp) : '') : '—'}</div></div></div>` : '';
const mine = (going ? `<div class="sub wrap">You started this quiz${s.end_at ? ' and the timer ends ' + fmtDue(s.end_at) : ''}. Finish it in Canvas.</div>` : taken ? '' : `<div class="sub wrap">You haven’t taken this yet.</div>`) + last + (kept != null && s.attempt > 1 ? `<div class="sub wrap">Score that counts: ${fmtNum(kept)}${pp ? '/' + fmtNum(pp) : ''}</div>` : '');
const cta = !q.locked_for_user && url && (!allowed || used < allowed || going) ? `<a class="btn pri asgcta" data-ext href="${esc(url)}" target="_blank" rel="noopener">${going ? 'Keep going' : taken ? 'Take it again' : 'Take the quiz'} in Canvas ${I.ext}</a>` : '';
const right = `<div class="gr"><div class="big" style="font-size:34px;color:${scoreColor(pct)}">${kept != null ? fmtNum(kept) + (pp ? '/' + fmtNum(pp) : '') : '—'}</div><div class="sub">${pct != null ? fmtNum(pct) + '%' : pp ? fmtNum(pp) + ' points possible' : ''}</div></div>`;
const grade = q.assignment_id && c ? `<button class="btn" data-asg="${c.id}:${Number(q.assignment_id)}">Grade & comments</button>` : '';
return cvTop(url, grade) + cvHead(c, q.title || 'Quiz', { practice_quiz: 'Practice quiz', survey: 'Survey', graded_survey: 'Graded survey' }[q.quiz_type] || 'Quiz', chips, right)
+ `<div class="card asgfacts">${facts.join('')}</div>` + cvLock(q)
+ `<div class="cols"><div class="stack"><div class="card"><h2>Instructions</h2>${q.description ? `<div class="adesc">${cleanHtml(q.description)}</div>` : empty('No instructions on this one.')}</div></div>
<div class="stack"><div class="card"><h2>Your attempts</h2>${mine}${cta}</div></div></div>`;
}
function vFile(c, cid, id, cache, fb) {
const f = cache.f || {}, ct = String(f['content-type'] || f.content_type || ''), mc = f.mime_class || '', name = f.display_name || f.filename || 'File', src = f.url || '';
const page = cid ? '/courses/' + Number(cid) + '/files/' + Number(id) : '';
let prev;
if (f.locked_for_user) prev = `<div class="card">${empty('This file is locked right now.')}</div>`;
else if ((/^image\//.test(ct) || mc === 'image') && src) prev = `<div class="fprev fimg"><img src="${esc(cid ? page + '/preview' : src)}" alt="${esc(name)}"></div>`;
else if ((/^video\//.test(ct) || mc === 'video') && src) prev = `<div class="fprev fmed"><video controls preload="metadata" src="${esc(src)}"></video></div>`;
else if ((/^audio\//.test(ct) || mc === 'audio') && src) prev = `<div class="card"><audio controls preload="metadata" src="${esc(src)}" style="width:100%"></audio></div>`;
else if (src && !(f.size > FV_MAX)) { prev = `<div class="fprev fview" data-fv="${esc(String(S.cv || ''))}"><div class="spin"></div></div>`; setTimeout(fileWatch, 0); }
else if (cid) prev = `<div class="fprev"><iframe src="${page}/file_preview?annotate=0" title="${esc(name)}"></iframe></div>`;
else if (f.preview_url) prev = `<div class="fprev"><iframe src="${esc(f.preview_url)}" title="${esc(name)}"></iframe></div>`;
else prev = `<div class="card">${empty('No preview for this kind of file. Download it to open it.')}</div>`;
const dl = src ? `<a class="btn pri" data-ext href="${esc(src)}" rel="noopener">${I.down} Download</a>` : '';
return cvTop(page, dl) + cvHead(c, name, 'File' + (f.size ? ' · ' + fmtSize(f.size) : '') + (f.updated_at ? ' · updated ' + rel(f.updated_at) : ''), [], '') + prev;
}
// reads a Canvas file and shows it with fileShow; if Canvas won't hand over the file (or it's a kind fileShow can't
// read), Canvas's own preview takes its place, like before
function fileWatch() {
const box = $('.fview[data-fv]');
if (!box || box.dataset.on) return;
box.dataset.on = '1';
const ck = box.dataset.fv, f = (S.cvCache[ck] || {}).f || {}, cid = cvParts(ck)[1], id = cvParts(ck)[2], name = f.display_name || f.filename || 'File';
const page = cid ? '/courses/' + Number(cid) + '/files/' + Number(id) : '';
fileShowMemo(ck, () => fetch(f.url, { credentials: 'same-origin' }).then(r => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); }), name, f['content-type'] || f.content_type || '')
.then(out => out, () => null).then(out => {
const b = $(`.fview[data-fv="${cssq(ck)}"]`);
if (!b) return;
b.innerHTML = '';
if (out) b.appendChild(fvEl(document, out, 'width:100%;height:100%;border:0;display:block'));
else b.innerHTML = page ? `<iframe src="${page}/file_preview?annotate=0" title="${esc(name)}"></iframe>` : f.preview_url ? `<iframe src="${esc(f.preview_url)}" title="${esc(name)}"></iframe>` : `<div class="fpnone">${empty('No preview for this kind of file. Download it to open it.')}</div>`;
});
}
// a class's own tabs (modules, announcements, files...), shown only when the class has them turned on for students
function loadCtabs(cid) {
S.ctCache[cid + ':tabs'] = { loading: true };
api('/api/v1/courses/' + cid + '/tabs', 1).then(list => { S.ctCache[cid + ':tabs'] = { list: Array.isArray(list) ? list : null }; })
.catch(() => { S.ctCache[cid + ':tabs'] = { list: null }; })
.then(() => { if (S.view === 'course' && S.courseId === cid) renderMain(true); });
}
function loadCtab(cid, tab, sub, k) {
const cb = '/api/v1/courses/' + cid;
S.ctCache[k] = { loading: true };
let p;
if (tab === 'modules') p = api(cb + '/modules?include[]=items&include[]=content_details&per_page=50', 4)
.then(ms => Promise.all(ms.map(m => m.items ? m : api(cb + '/modules/' + m.id + '/items?include[]=content_details&per_page=100', 4).then(items => Object.assign(m, { items })).catch(() => Object.assign(m, { items: [] })))));
else if (tab === 'announcements') p = api(cb + '/discussion_topics?only_announcements=true&per_page=40', 2);
else if (tab === 'discussions') p = api(cb + '/discussion_topics?per_page=50&order_by=recent_activity', 3);
else if (tab === 'pages') p = api(cb + '/pages?sort=title&order=asc&per_page=100', 4);
else if (tab === 'quizzes') p = api(cb + '/quizzes?per_page=50', 3);
else if (tab === 'syllabus') p = api(cb + '?include[]=syllabus_body');
else if (tab === 'people') p = api(cb + '/users?enrollment_type[]=teacher&enrollment_type[]=ta&enrollment_type[]=student&include[]=avatar_url&include[]=enrollments&per_page=100', 4);
else if (tab === 'files') p = (sub ? api('/api/v1/folders/' + sub) : api(cb + '/folders/root'))
.then(f => Promise.all([api('/api/v1/folders/' + f.id + '/folders?per_page=100', 3).catch(() => []), api('/api/v1/folders/' + f.id + '/files?per_page=100&sort=name', 5)]).then(([folders, files]) => ({ f, folders, files })));
else p = Promise.resolve(null);
p.then(v => { S.ctCache[k] = { v }; }).catch(e => { S.ctCache[k] = { error: e.message || String(e) }; })
.then(() => { if (S.view === 'course' && S.courseId === cid && S.ctab === tab) renderMain(true); });
}
function modRow(cid, it) {
const pad = 8 + Math.min(5, it.indent || 0) * 18;
if (it.type === 'SubHeader') return `<div class="msub" style="padding-left:${pad}px">${esc(it.title)}</div>`;
const ic = { Assignment: I.check, Quiz: I.quiz, Discussion: I.talk, Page: I.doc, File: I.file, ExternalUrl: I.link, ExternalTool: I.ext }[it.type] || I.doc;
const cd = it.content_details || {}, tg = itemTarget(cid, it), cr = it.completion_requirement;
const href = it.type === 'ExternalUrl' ? it.external_url : it.html_url;
const meta = [cd.due_at ? 'Due ' + fmtDue(cd.due_at) : '', cd.points_possible ? fmtNum(cd.points_possible) + ' pts' : '', it.type === 'ExternalTool' ? 'Opens in Canvas' : it.type === 'ExternalUrl' ? hostOf(it.external_url) : ''].filter(Boolean).join(' · ');
const req = cr ? ({ must_view: 'View it', must_submit: 'Turn it in', must_contribute: 'Post in it', min_score: 'Score at least ' + fmtNum(cr.min_score), must_mark_done: 'Mark it done' }[cr.type] || '') : '';
const chk = cr ? `<span class="mck${cr.completed ? ' on' : ''}" title="${esc(cr.completed ? 'Done' : req)}">${cr.completed ? I.tick : ''}</span>` : '';
return `<a class="row mrow" href="${esc(href || '#')}" target="_blank" rel="noopener"${tg ? (tg.asg ? ` data-asg="${esc(tg.asg)}"` : ` data-cv="${esc(tg.cv)}"`) : ' data-ext'} style="padding-left:${pad}px"><span class="mic">${ic}</span><div class="grow"><div class="t">${esc(it.title || 'Untitled')}</div>${meta ? `<div class="sub">${esc(meta)}</div>` : ''}</div>${cd.locked_for_user ? '<span class="chip">Locked</span>' : ''}${chk}</a>`;
}
function vCtab(c, tab) {
const cid = c.id, sub = tab === 'files' ? String(S.cfolder[cid] || '') : '', k = cid + ':' + tab + (sub ? ':' + sub : ''), r = S.ctCache[k];
if (!r) loadCtab(cid, tab, sub, k);
if (!r || r.loading) return '<div class="spin"></div>';
if (r.error) return `<div class="card">${empty(/\((401|403|404)\)/.test(r.error) ? 'Your teacher hasn’t turned this on for students.' : 'Couldn’t load this: ' + esc(r.error))}</div>`;
const v = r.v, card = inner => `<div class="card">${inner}</div>`;
if (tab === 'modules') {
const mods = (v || []).filter(m => m.published !== false);
return mods.map(m => {
const items = (m.items || []).filter(it => it.published !== false);
const st = m.state === 'locked' ? '<span class="chip">Locked</span>' : m.state === 'completed' ? '<span class="chip gd">Done</span>' : '';
return `<div class="card mod"><div class="mhd"><div class="t grow">${esc(m.name)}</div>${st}</div>${items.map(it => modRow(cid, it)).join('') || empty('Nothing in this module yet.')}</div>`;
}).join('') || card(empty('No modules posted yet.'));
}
if (tab === 'announcements' || tab === 'discussions') {
const ann = tab === 'announcements';
return card((v || []).filter(t => t.published !== false).map(t => {
const a = t.assignment, n = t.discussion_subentry_count || 0;
const meta = ann ? [(t.author && t.author.display_name) || t.user_name, t.posted_at ? rel(t.posted_at) : ''] : [n + (n === 1 ? ' reply' : ' replies'), t.last_reply_at ? 'last one ' + rel(t.last_reply_at) : '', a && a.due_at ? 'due ' + fmtDue(a.due_at) : ''];
const chips = (t.pinned ? '<span class="chip">Pinned</span>' : '') + (a ? '<span class="chip ac">Graded</span>' : '') + (!ann && t.unread_count ? `<span class="chip wn">${t.unread_count} new</span>` : '');
return `<a class="row" href="${esc(t.html_url || '#')}" target="_blank" rel="noopener" data-cv="${ann ? 'ann' : 'disc'}:${cid}:${Number(t.id)}"><span class="mic">${ann ? I.news : I.talk}</span><div class="grow"><div class="t">${t.read_state === 'unread' ? '<span class="gnew" title="New"></span>' : ''}${esc(t.title || 'Untitled')}</div><div class="sub">${esc(meta.filter(Boolean).join(' · '))}</div>${ann && t.message ? `<div class="sub">${esc(snip(t.message).slice(0, 180))}</div>` : ''}</div>${chips}</a>`;
}).join('') || empty(ann ? 'No announcements yet.' : 'No discussions yet.'));
}
if (tab === 'pages') return card((v || []).filter(p => p.published !== false).map(p => `<a class="row" href="${esc(p.html_url || '#')}" target="_blank" rel="noopener" data-cv="${esc('page:' + cid + ':' + p.url)}"><span class="mic">${I.doc}</span><div class="grow"><div class="t">${esc(p.title)}</div><div class="sub">Updated ${rel(p.updated_at)}</div></div>${p.front_page ? '<span class="chip">Home page</span>' : ''}</a>`).join('') || empty('No pages yet.'));
if (tab === 'quizzes') return card((v || []).filter(q => q.published !== false).map(q => `<a class="row" href="${esc(q.html_url || '#')}" target="_blank" rel="noopener" data-cv="quiz:${cid}:${Number(q.id)}"><span class="mic">${I.quiz}</span><div class="grow"><div class="t">${esc(q.title)}</div><div class="sub">${esc([q.due_at ? 'Due ' + fmtDue(q.due_at) : 'No due date', q.points_possible ? fmtNum(q.points_possible) + ' pts' : '', q.question_count ? q.question_count + ' questions' : ''].filter(Boolean).join(' · '))}</div></div>${q.quiz_type === 'practice_quiz' ? '<span class="chip">Practice</span>' : ''}${q.locked_for_user ? '<span class="chip">Locked</span>' : ''}</a>`).join('') || empty('No quizzes yet.'));
if (tab === 'syllabus') return card(v && v.syllabus_body ? `<div class="adesc">${cleanHtml(v.syllabus_body)}</div>` : empty('Your teacher hasn’t posted a syllabus.'));
if (tab === 'people') {
const role = u => { const e = (u.enrollments || []).map(x => x.type || x.role || ''); return e.some(x => /^Teacher/.test(x)) ? 'Teacher' : e.some(x => /^Ta/.test(x)) ? 'TA' : 'Student'; };
const all = (v || []).map(u => Object.assign({ r: role(u) }, u)), me = S.me && S.me.id;
const grp = (lbl, l) => l.length ? `<div class="card"><h2>${lbl}<span>${l.length}</span></h2><div class="ppl">${l.map(u => `<div class="pp">${avHtml(u.short_name || u.name, u.avatar_url)}<div class="grow"><div class="t">${esc(u.short_name || u.name)}</div><div class="sub">${u.r}</div></div></div>`).join('')}</div></div>` : '';
return grp('Teachers', all.filter(u => u.r !== 'Student')) + grp('Classmates', all.filter(u => u.r === 'Student' && u.id !== me)) || card(empty('No one to show.'));
}
if (tab === 'files') {
const f = v.f || {}, path = String(f.full_name || '').split('/').slice(1);
const top = `<div class="fpath">${f.parent_folder_id && path.length ? `<button type="button" class="btn sm" data-cfold="${Number(f.parent_folder_id)}">← Up</button>` : ''}<span>${esc(['Files'].concat(path).join(' / '))}</span></div>`;
const folders = (v.folders || []).filter(x => !x.hidden && !x.locked_for_user).map(x => `<div class="row click" data-cfold="${Number(x.id)}"><span class="mic">${I.folder}</span><div class="grow"><div class="t">${esc(x.name)}</div><div class="sub">${esc([x.folders_count ? x.folders_count + ' folders' : '', (x.files_count || 0) + ' files'].filter(Boolean).join(' · '))}</div></div><span class="fgo">${I.chev}</span></div>`).join('');
const files = (v.files || []).filter(x => !x.hidden && !x.locked_for_user).map(x => `<a class="row" href="/courses/${cid}/files/${Number(x.id)}" target="_blank" rel="noopener" data-cv="file:${cid}:${Number(x.id)}"><span class="mic">${/^image\//.test(x['content-type'] || '') ? I.pic : I.file}</span><div class="grow"><div class="t">${esc(x.display_name)}</div><div class="sub">${esc([fmtSize(x.size), x.updated_at ? 'updated ' + rel(x.updated_at) : ''].filter(Boolean).join(' · '))}</div></div></a>`).join('');
return top + card(folders + files || empty('This folder is empty.'));
}
return card(empty('Nothing here.'));
}
function vCal() {
const start = sod(new Date());
start.setDate(start.getDate() - start.getDay());
const t0 = sod(new Date()).getTime(), byDay = {};
S.work.forEach(x => { if (x.due) (byDay[sod(x.due).getTime()] = byDay[sod(x.due).getTime()] || []).push(x); });
const days = [];
for (let i = 0; i < 21; i++) {
const d = new Date(start); d.setDate(start.getDate() + i);
const k = d.getTime(), items = sortWork(byDay[k] || []);
days.push(`<div class="day ${k === t0 ? 'today' : k < t0 ? 'past' : ''}"><div class="dn">${d.getDate() === 1 || i === 0 ? d.toLocaleDateString([], { month: 'short' }) + ' ' : ''}${d.getDate()}${k === t0 ? ' · Today' : ''}</div>
${items.map(x => link(x.url, 'ev' + (x.open ? '' : ' dn2'), esc(x.title), itemAt(x)).replace('class="ev', `title="${esc(x.title + ' — ' + x.courseName + ', ' + fmtDue(x.due))}" style="border-left-color:${x.course ? esc(x.course.color) : 'var(--mu)'}" class="ev`)).join('')}</div>`);
}
const ics = calFeed();
const sub = !ics ? '' : `<div class="calbar"><button class="btn" data-act="calsub" aria-expanded="${S.calSub ? 'true' : 'false'}">${I.cal}Add to my calendar</button></div>${S.calSub ? calSubBox(ics) : ''}`;
return `${sub}<div class="calh">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => `<div>${d}</div>`).join('')}</div><div class="cal">${days.join('')}</div>
<p class="note" style="margin-top:8px">Faded and crossed out = already done. Hover an item for details.</p>`;
}
// Canvas gives every student a private calendar link (profile.calendar.ics) with all their due dates and events.
// Subscribing to it in Google or Apple Calendar keeps those dates in the student's own calendar app.
function calFeed() {
const u = S.me && S.me.calendar && S.me.calendar.ics;
return typeof u === 'string' && /^https:\/\//.test(u) ? u : '';
}
function calSubBox(ics) {
const web = ics.replace(/^https:/, 'webcal:');
return `<div class="card calsub"><div class="t">Put your due dates in your own calendar</div>
<p class="sub wrap">Add it once and every Canvas due date and event shows up in your calendar app. It keeps itself up to date: your calendar checks Canvas for changes every few hours.</p>
<div class="calopts"><a class="btn pri" data-ext href="https://calendar.google.com/calendar/r?cid=${encodeURIComponent(web)}" target="_blank" rel="noopener">Google Calendar</a>
<a class="btn" data-ext href="${esc(web)}">Apple Calendar</a>
<button class="btn" data-act="calcopy">Copy link</button></div>
<input class="calurl" readonly value="${esc(ics)}" aria-label="Your Canvas calendar link">
<p class="sub wrap">Copy link works for Outlook and other calendar apps. This link is private to you: anyone who has it can see your Canvas calendar, so don't post it or send it to anyone.</p></div>`;
}
async function calCopy() {
const u = calFeed(), b = $('[data-act="calcopy"]'), box = $('.calurl');
if (!u || !b) return;
let ok = false;
try { await navigator.clipboard.writeText(u); ok = true; } catch (e) {}
if (!ok && box) { box.focus(); box.select(); try { ok = document.execCommand('copy'); } catch (e) {} }
b.textContent = ok ? 'Copied!' : 'Press Ctrl+C to copy';
setTimeout(() => { if (b.isConnected) b.textContent = 'Copy link'; }, 2500);
}
const vNoCanvas = () => `<div class="card nc"><div class="logo">${I.cap}</div><h3>Open Canvas to see your classes</h3>
<p class="sub wrap">Classboard reads your grades, to-dos and announcements straight from Canvas while you're logged in. Go to your school's Canvas site, then click the bookmark again.</p>
<button class="btn pri" data-go="games">Play games instead</button></div>`;
const vError = () => `<div class="card nc"><div class="logo" style="background:var(--bad)">${I.x}</div><h3>Couldn't load Canvas</h3><p class="sub wrap">${esc(S.error)}</p><button class="btn pri" data-act="refresh">Try again</button></div>`;
const IMG = /\.(png|jpe?g|webp|gif|svg)$/i;
const THEMES = [
['Cooking', /papa|burger|pizz|cook|chef|bake|donut|taco|sushi|cupcake|pancake|chees|pasta|scoop|freez|wing|hot dog|fruit/, '<path d="M6 13a4 4 0 1 1 2.6-7A4.5 4.5 0 0 1 16 5.2 4 4 0 1 1 18 13v7H6z"/><path d="M6 16.5h12"/>'],
['Fighting', /fight|stick|ninja|sword|knight|karate|wrestl|ragdoll|boxing|punch|hit|chaos|madness|vikings|orc/, '<path d="M20 4 9.5 14.5M20 4v5M20 4h-5M7.5 12.5l4 4M5.5 18.5l3-3M3.5 20.5l2-2"/>'],
['Sports', /soccer|football|basket|ball|tennis|pong|golf|volley|bowl|kick|goal|hockey|sport|ping|archer/, '<circle cx="12" cy="12" r="9"/><path d="M12 7.5l4 2.9-1.5 4.6h-5L8 10.4z"/><path d="M12 3v4.5M20.6 9.5 16 10.4M17.5 19.5 14.5 15M6.5 19.5 9.5 15M3.4 9.5 8 10.4"/>'],
['Racing', /\bcars?\b|race|racer|racing|drift|moto|bike|road|drive|traffic|kart|truck|wheel|highway|parking|derby|rider|tracks|slope|tunnel/, '<path d="M3 16v-3l2.2-5h13.6L21 13v3z"/><circle cx="7.5" cy="16.5" r="2"/><circle cx="16.5" cy="16.5" r="2"/><path d="M4 13h16"/>'],
['Shooting', /shoot|sniper|gun|war|tank|bow|battle|zombie|defen|bloons|\btd\b|army|1v1|bullet|getaway|coming/, '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4"/>'],
['Flying', /space|rocket|plane|flight|fly|jet|bird|galaxy|ufo|eagle|bison|planes/, '<path d="M12 2.5c4 3 5.2 8 3.2 12.5H8.8C6.8 10.5 8 5.5 12 2.5z"/><circle cx="12" cy="9" r="2"/><path d="M8.8 15 6 18l1 3 3-3M15.2 15 18 18l-1 3-3-3"/>'],
['Puzzle', /2048|tetr|block|cube|stack|puzzle|match|tile|candy|sudoku|minesweeper|chess|quiz|riddle|wordle|alchemy|rope|bloxorz|trivia|guess|level|maze|cat|9007/, '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>']
];
const ARCADE = ['Arcade', null, '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3M15 12h.01M18 14h.01"/>'];
const themeOf = name => THEMES.find(t => t[1].test(name.toLowerCase())) || ARCADE;
const PATTERNS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<pattern id="cdp0" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="14" fill="#fff"/></pattern>
<pattern id="cdp1" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="2.4" fill="#fff"/></pattern>
<pattern id="cdp2" width="24" height="16" patternUnits="userSpaceOnUse"><path d="M0 11 6 5 12 11 18 5 24 11" fill="none" stroke="#fff" stroke-width="2.5"/></pattern>
<pattern id="cdp3" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#fff" stroke-width="1.6"/></pattern>
<pattern id="cdp4" width="40" height="40" patternUnits="userSpaceOnUse"><circle cx="20" cy="20" r="9" fill="none" stroke="#fff" stroke-width="2"/><circle cx="20" cy="20" r="16" fill="none" stroke="#fff" stroke-width="2"/></pattern>
</defs></svg>`;
const gameUrl = p => PAGES + p.split('/').map(encodeURIComponent).join('/');
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0);
const pretty = s => s.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/\b([a-z])/g, (m, c) => c.toUpperCase());
const isGame = p => {
if (!p.startsWith(DIR) || !/\.html?$/i.test(p)) return false;
const parts = p.slice(DIR.length).split('/');
return parts.length === 1 || (parts.length === 2 && /^index\.html?$/i.test(parts[1]));
};
// Games load straight from the repo (raw.githubusercontent.com). One with a LOAD-FROM-PAGES.txt next to it
// (offline/<game>/LOAD-FROM-PAGES.txt or offline/<game>.LOAD-FROM-PAGES.txt) loads from GitHub Pages instead.
const pagesMarker = p => /\/index\.html?$/i.test(p) ? p.replace(/index\.html?$/i, 'LOAD-FROM-PAGES.txt') : p.replace(/\.html?$/i, '.LOAD-FROM-PAGES.txt');
const repoGame = id => id !== WEB_DASHERS_GAME && !(S.lib && (S.lib.fromPages || []).includes(id));
const toPack = path => {
const rel = path.slice(DIR.length), parts = rel.split('/');
const base = parts.length === 2 ? parts[0] : parts[0].replace(/\.html?$/i, '');
const pic = S.lib && S.lib.art && S.lib.art[path];
const name = pretty(base);
return { id: path, name, desc: rel, img: pic ? (repoGame(path) ? rawOf(pic) : gameUrl(pic)) : null, theme: themeOf(name), repo: repoGame(path) };
};
const artFor = (path, imgs) => {
const stem = path.replace(/\.html?$/i, '').toLowerCase();
const dir = stem.replace(/\/index$/, '');
return [stem, dir + '/preview', dir + '/cover', dir].map(s => imgs[s]).find(Boolean) || null;
};
const art = p => {
const h = hash(p.name), c1 = PAL[h % PAL.length], c2 = PAL[(h >>> 3) % PAL.length], deg = 100 + (h >>> 6) % 140;
const longest = Math.max(...p.name.split(' ').map(w => w.length));
const size = Math.max(12, Math.min(p.name.length <= 6 ? 27 : p.name.length <= 12 ? 21 : 17, Math.floor(150 / longest)));
return `<div class="art gen" style="background:linear-gradient(rgba(5,4,9,0),rgba(5,4,9,.38)),linear-gradient(${deg}deg,${c1},${c2})">
<svg class="pat" aria-hidden="true"><rect width="100%" height="100%" fill="url(#cdp${(h >>> 9) % 5})"/></svg>
<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${p.theme[2]}</svg>
<span class="gtitle" style="font-size:${size}px">${esc(p.name)}</span>${p.img ? `<img class="aimg" src="${esc(p.img)}" alt="" loading="lazy">` : ''}</div>`;
};
// Study resources: any file in study/<Class>/ (HTML pages, PDFs, images, .url links, or other files),
// or a folder study/<Class>/<name>/index.html for a page with its own assets.
const isDoc = p => {
if (!p.startsWith(STUDY)) return false;
const parts = p.slice(STUDY.length).split('/'), last = parts[parts.length - 1];
if (!last || last.startsWith('.') || /^readme(\.md)?$/i.test(last)) return false;
return parts.length <= 2 || (parts.length === 3 && /^index\.html?$/i.test(parts[2]));
};
const extOf = p => ((p.match(/\.([a-z0-9]+)$/i) || [])[1] || '').toLowerCase();
const kindOf = p => { const e = extOf(p); return /^html?$/.test(e) ? 'html' : e === 'pdf' ? 'pdf' : /^(png|jpe?g|gif|webp|svg)$/.test(e) ? 'image' : e === 'url' ? 'link' : 'file'; };
const KIND_LABEL = { html: 'Interactive', pdf: 'PDF', image: 'Image', link: 'Link' };
const kindLabel = p => KIND_LABEL[p.kind] || (p.ext ? p.ext.toUpperCase() + ' file' : 'File');
const SUBJECTS = [
[/bio|life|anatom|ecolog|zoo|botan|health/i, I.leaf],
[/chem/i, I.flask],
[/phys|science|earth|environ|astro|geolog/i, I.atom],
[/math|algebra|geometr|calc|stat|trig/i, I.math],
[/hist|gov|civic|econ|geograph|social|psych|socio/i, I.globe],
[/spanish|french|german|chinese|latin|japanese|language|asl/i, I.talk],
[/english|lit|writ|read|lang/i, I.book],
[/comput|code|program|cs\b|tech/i, I.code]
];
const toDoc = path => {
const parts = path.slice(STUDY.length).split('/');
const cls = parts.length === 1 ? 'Other' : pretty(parts[0]);
const file = parts.length === 3 ? parts[1] : parts[parts.length - 1];
const h = hash(cls.toLowerCase());
return { id: path, dir: parts.length === 1 ? '' : parts[0], name: pretty(file.replace(/\.[a-z0-9]+$/i, '')), stem: file.replace(/\.[a-z0-9]+$/i, ''), cls, file: parts.slice(1).join('/') || parts[0], kind: kindOf(path), ext: extOf(path),
color: PAL[h % PAL.length], icon: (SUBJECTS.find(s => s[0].test(cls)) || [, I.study])[1] };
};
// Answer keys: a file named like its worksheet plus "key" ("Unit-3-Review.key.pdf", which Admin writes,
// or "Unit 3 Review - Answer Key.pdf") is shown with that worksheet instead of as its own resource.
const KEY_RE = /(?:[-_ .]+(?:answer[-_ .]*)?key|[-_ .]*answer[-_ .]*key)$/i;
const normStem = s => s.toLowerCase().replace(/[-_ .]+/g, ' ').trim();
function pairKeys(docs) {
const byStem = new Map(), keys = new Set();
docs.forEach(d => { if (!KEY_RE.test(d.stem)) byStem.set(d.dir + '/' + normStem(d.stem), d); });
docs.forEach(d => {
if (!KEY_RE.test(d.stem)) return;
const w = byStem.get(d.dir + '/' + normStem(d.stem.replace(KEY_RE, '')));
if (!w || w.key) return;
w.key = d; d.keyOf = w; d.name = w.name + ' (answer key)'; keys.add(d);
});
return docs.filter(d => !keys.has(d));
}
// a shared word is enough ("Biology" ~ "BIOLOGY H A_Smith_S1"), but any number in the folder name has to match too, so Algebra 1 and Algebra 2 stay apart
const clsMatch = (cls, name) => { const n = (name || '').toLowerCase(), k = cls.toLowerCase(), nums = k.match(/\d+/g) || []; return n.includes(k) || (k.split(/[^a-z0-9]+/).some(w => w.length > 3 && n.includes(w)) && nums.every(d => new RegExp('(^|[^a-z0-9])' + d + '($|[^0-9])').test(n))); };
// Your classes: from Canvas, or (off Canvas, like the games library tab) the last list Canvas gave this browser
const myClass = cls => (S.courses.length ? S.courses.map(c => c.name) : store.get('myCourses', [])).some(n => clsMatch(cls, n));
// "AP HUMAN GEOGRAPHY A_Hakes_S1" -> "AP Human Geography"
const KEEP_CAPS = /^(AP|IB|US|UK|PE|CS|ELA|ESL|STEM|JROTC|AVID|CTE|II|III|IV)$/;
const niceCourse = name => {
let s = String(name || '').replace(/\s+\S*_\S*$/, '').replace(/\s+(S|SEM|T|Q)\d$/i, '').trim() || String(name || '');
if (s === s.toUpperCase()) s = s.toLowerCase().replace(/[a-z0-9]+/g, w => KEEP_CAPS.test(w.toUpperCase()) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1));
return s;
};
// Remembers when each study resource first showed up in this browser, for the "New" badge
let SEEN = store.get('seenDocs', null);
function noteSeen(paths) {
const first = !SEEN, map = SEEN || {};
let changed = first;
paths.forEach(p => { if (!(p in map)) { map[p] = first ? 0 : Date.now(); changed = true; } });
SEEN = map;
if (changed) store.set('seenDocs', map);
}
const isNewDoc = p => !!SEEN && SEEN[p.id] > Date.now() - 7 * DAY;
let PACK = [], DOCS = [];
const setPack = () => {
const hiddenG = new Set(((S.draft || SITE || {}).hiddenGames) || []);
const gamePaths = S.lib && Array.isArray(S.lib.paths) ? S.lib.paths.slice() : [];
// Web Dashers is a multi-file Phaser game; keep it visible even with an older saved game list.
if (!gamePaths.includes(WEB_DASHERS_GAME)) gamePaths.push(WEB_DASHERS_GAME);
PACK = gamePaths.filter(p => !hiddenG.has(p) && p !== INTERSTELLAR_GAME && !/^offline\/(?:interstellar|invisiproxy|ultraviolet|proxy|browser)(?:\/|\.html?$)/i.test(p)).map(toPack).sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
DOCS = pairKeys((S.lib && S.lib.study || []).map(toDoc)).sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
};
setPack();
function libFrom(files) {
files = files.filter(p => p.startsWith(DIR) || p.startsWith(STUDY));
const imgs = {}, pics = {};
files.filter(p => IMG.test(p)).forEach(p => { imgs[p.replace(IMG, '').toLowerCase()] = p; });
const paths = files.filter(p => isGame(p) && p !== INTERSTELLAR_GAME && !/^offline\/(?:interstellar|invisiproxy|ultraviolet|proxy|browser)(?:\/|\.html?$)/i.test(p));
if (!paths.includes(WEB_DASHERS_GAME)) paths.push(WEB_DASHERS_GAME);
paths.forEach(p => { const a = artFor(p, imgs); if (a) pics[p] = a; });
const dirs = [...new Set(files.filter(p => p.startsWith(STUDY)).map(p => p.slice(STUDY.length).split('/')).filter(a => a.length > 1).map(a => a[0]))];
const fromPages = paths.filter(p => p === WEB_DASHERS_GAME || p === INTERSTELLAR_GAME || files.includes(pagesMarker(p)));
return { at: Date.now(), paths, art: pics, study: files.filter(isDoc), dirs, fromPages };
}
// Games added to the repo in the last 7 days, worked out from GitHub (compare last week's commit with now). Cached for an hour.
let NEWG = store.get('newGames', null);
const newSet = () => {
if (S.lib && S.lib.added) { const cut = Date.now() - 7 * DAY; return new Set(Object.keys(S.lib.added).filter(p => Date.parse(S.lib.added[p]) > cut)); }
return new Set(NEWG && Array.isArray(NEWG.ids) ? NEWG.ids : []);
};
async function loadNewGames(force) {
if (!force && NEWG && Date.now() - NEWG.at < 36e5) return;
try {
const api = 'https://api.github.com/repos/' + REPO;
const before = await fetch(api + '/commits?sha=' + BRANCH + '&per_page=1&until=' + new Date(Date.now() - 7 * DAY).toISOString()).then(r => r.ok ? r.json() : Promise.reject(r.status));
let ids = [];
if (before.length) {
const cmp = await fetch(api + '/compare/' + before[0].sha + '...' + BRANCH).then(r => r.ok ? r.json() : Promise.reject(r.status));
ids = (cmp.files || []).filter(f => f.status === 'added' || f.status === 'copied').map(f => f.filename).filter(isGame);
}
NEWG = { at: Date.now(), ids };
store.set('newGames', NEWG);
if (S.view === 'games') renderMain(true);
} catch (e) {}
}
async function loadLib(force) {
if (S.lib && !S.lib.study && !S.libTried) force = true;
// the saved list shows right away, but the first check each time Classboard opens always asks GitHub, so new uploads appear at once
if (S.libLoading || (!force && S.libTried && Date.now() - Math.max(S.libTried, S.lib ? S.lib.at : 0) < 5 * 6e4)) return;
S.libLoading = true; S.libError = null; S.libTried = Date.now();
paintChrome();
try {
// The game list comes from library.json in the repo (kept up to date by a GitHub Action), so it doesn't
// count against GitHub's 60-an-hour limit for a school network. The GitHub API is only a backup.
let files = [], added = null;
const lj = await fetch(RAW + 'library.json?t=' + Date.now(), { cache: 'no-store' }).then(x => x.ok ? x.json() : null).catch(() => null);
if (lj && Array.isArray(lj.files) && lj.files.length) { files = lj.files.filter(p => typeof p === 'string'); added = lj.added && typeof lj.added === 'object' ? lj.added : {}; }
else {
const r = await fetch('https://api.github.com/repos/' + REPO + '/git/trees/' + BRANCH + '?recursive=1');
if (r.status !== 409 && r.status !== 404) {
if (!r.ok) throw new Error(r.status === 403 || r.status === 429 ? 'GitHub is rate-limiting this network. Try again in a few minutes.' : 'GitHub returned an error (' + r.status + ').');
files = ((await r.json()).tree || []).filter(t => t.type === 'blob' && (t.path.startsWith(DIR) || t.path.startsWith(STUDY))).map(t => t.path);
}
}
S.lib = libFrom(files);
if (added) S.lib.added = added;
store.set('lib', S.lib);
noteSeen(S.lib.study);
setPack();
if (!added) loadNewGames(force);
} catch (e) {
S.libError = e.message === 'Failed to fetch' ? "Couldn't reach GitHub. Check you're online, then refresh." : e.message || String(e);
}
S.libLoading = false;
paintChrome();
if (usesLib(S.view) || (S.view === 'admin' && !(root.activeElement && root.activeElement.matches('input,textarea,select')))) renderMain(true);
}
const vPlay = () => {
const p = PACK.find(x => x.id === S.game);
if (!p) return `<div class="gbar"><button class="btn" data-go="games">← Games</button></div>` + empty('That game is no longer in the repo.');
const pin = pinnedUrl(p.id);
return `<div class="play"><div class="gbar wide"><button class="btn" data-go="games">← Games</button>
<div class="grow"><div class="t">${esc(p.name)}</div><div class="sub">${pin ? '' : `${esc(p.desc)} · <span class="gsrc">loading…</span>`}<span class="ptime">${ptimeText()}</span></div></div>
<button class="btn snd" data-act="sound" title="Turn the game's sound on or off">${soundBtn()}</button><button class="btn" data-act="full">Full screen</button>
<div class="gmw"><button class="btn" data-act="gmore" title="More options" aria-label="More options">${I.dots}</button><div class="gmenu" hidden>
<button data-act="newtab">${I.ext}Open in a new tab</button><button data-act="reload">${I.refresh}Restart</button>${pin ? '' : `<button data-act="altsrc">${I.shuffle}Try another way to load it</button>`}<button data-act="report">${I.flag}Report a problem</button><button data-act="license">${I.doc}License</button></div></div></div>
<div class="rep" hidden><span class="t">What's wrong with ${esc(p.name)}?</span><div class="seg mini">${REPORT_WHY.map(w => `<button type="button" data-why="${esc(w)}">${esc(w)}</button>`).join('')}</div>
<button class="btn pri" data-act="reportsend">Send report</button>${pin ? '' : '<button class="btn" data-act="altsrc" title="Load it from a different copy of the game">Try another way</button>'}<span class="amsg"></span></div>
<div class="frame"><div class="spin"></div></div></div>`;
};
// What the game page says about where a game loads from. GitHub Pages is never named there; it shows as "from --".
const SRC_LABEL = { repo: 'straight from the repo', pages: 'from --', vercel: 'from Vercel' };
const REPORT_SRC = { repo: 'straight from the repo', pages: 'from GitHub Pages', vercel: 'from Vercel' };
const REPORT_WHY = ["Won't load", 'Black or blank screen', 'Freezes or crashes', "Controls don't work", 'Something else'];
function sendReport() {
const p = PACK.find(x => x.id === S.game), box = root.querySelector('.rep'), say = (t, c) => { const m = box && box.querySelector('.amsg'); if (m) { m.textContent = t; m.className = 'amsg ' + (c || ''); } };
if (!p) return;
if (!S.rep.why) return say('Pick what\'s wrong first.', 'err');
if (Date.now() - store.get('reqAt', 0) < 30000) return say('Thanks! Give it a few seconds before sending another.', 'err');
say('Sending…');
stat('report');
fetch('https://api.web3forms.com/submit', {
method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
body: JSON.stringify({ access_key: W3F_KEY, subject: 'Classboard: broken game - ' + p.name, from_name: 'Classboard', Request: 'Broken game', Game: p.name, Problem: S.rep.why, File: p.id, 'Loaded from': REPORT_SRC[S.gameMode] || 'unknown', Browser: navigator.userAgent.slice(0, 160), Details: 'Sent from the Report button on the game page' })
}).then(r => r.json()).then(j => {
if (String(j.success) !== 'true') throw new Error('failed');
store.set('reqAt', Date.now());
say('Thanks! We got your report.', 'ok');
}).catch(() => say("Couldn't send right now. Try again in a bit.", 'err'));
}
// Load the open game from the next copy: repo -> Vercel -> GitHub Pages -> repo
function altSource() {
if (!S.game) return;
if (pinnedUrl(S.game)) { rememberSrc(S.game, null); return renderMain(); }
const next = S.game === GEO_DASH_GAME ? ({ repo: 'pages', pages: 'repo', vercel: 'pages' }[S.gameMode] || 'pages') : ({ repo: 'vercel', vercel: 'pages', pages: 'repo' }[S.gameMode] || 'vercel');
S.altWhy = '';
rememberSrc(S.game, next === 'repo' ? null : next);
renderMain();
}
// A game from the repo reported that its files didn't load: switch it to the full copy on Vercel (once per game)
function autoAlt(why) {
if (S.view !== 'play' || S.gameMode !== 'repo' || !S.game || S.altTried === S.game) return;
S.altTried = S.game; S.altWhy = why || ''; stat('game.autoalt');
rememberSrc(S.game, S.game === GEO_DASH_GAME ? 'pages' : 'vercel');
renderMain();
}
// Play time: counted while a game is open and on screen. Today's total shows on the Games page and above the game.
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
let playPending = 0;
function playStats() { const p = store.get('playtime', null); return p && p.day === today() ? p : { day: today(), ms: 0, games: {} }; }
function flushPlay() {
if (!playPending || !S.game) { playPending = 0; return; }
const p = playStats();
p.ms += playPending; p.games[S.game] = (p.games[S.game] || 0) + playPending;
store.set('playtime', p);
const all = store.get('playAll', {}); all[S.game] = (all[S.game] || 0) + playPending; store.set('playAll', all);
statGame(S.game, 0, playPending / 1000);
playPending = 0;
}
const fmtPlay = ms => { const m = Math.floor(ms / 6e4); return m < 1 ? 'under a minute' : m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min'; };
const ptimeText = () => pinnedUrl(S.game) ? playLine(true).replace(/^ · p/, 'P') : playLine(true);
const playLine = inGame => { const p = playStats(), ms = (inGame ? (p.games[S.game] || 0) : p.ms) + (inGame ? playPending : 0); return ms < 6e4 ? '' : inGame ? ' · played ' + fmtPlay(ms) + ' today' : ' · you\'ve played ' + fmtPlay(ms) + ' today'; };
// Loading screen shown over a game until its page has finished downloading
const LOAD_TIPS = [
[0, "Getting it ready. Keep this open and it'll start by itself."],
[6, 'Some games are big downloads (3D games can be 30 MB or more), so the first time can take up to a minute. After that they open much faster.'],
[20, "Still downloading. School Wi-Fi can be slow with big games, so hang tight. It's working."],
[45, "This one's taking a while. You can keep waiting, or try Restart or New tab."]
];
const gameLoader = (p, buttons) => `<div class="gload">${p.img !== undefined ? `<div class="gt gla">${art(p)}</div>` : ''}<div class="spin"></div><div class="glt">Loading ${esc(p.name)}</div><div class="gls"></div><div class="gltime"></div>${buttons && tabUrl(p.id) ? tabPitch(p, 'gltab') : ''}${buttons ? '<div class="glb" hidden><button class="btn" data-act="reload">Restart</button><button class="btn" data-act="newtab">New tab</button></div>' : ''}</div>`;
function watchLoad(f, ov, w) {
w = w || window;
const t0 = Date.now();
const tick = () => {
if (!ov.isConnected) return w.clearInterval(iv);
const sec = Math.floor((Date.now() - t0) / 1000);
const tip = LOAD_TIPS.filter(x => sec >= x[0]).pop()[1], el = ov.querySelector('.gls');
if (el.textContent !== tip) el.textContent = tip;
ov.querySelector('.gltime').textContent = sec < 3 ? '' : sec + ' seconds';
const b = ov.querySelector('.glb');
if (b) b.hidden = sec < 45;
};
const iv = w.setInterval(tick, 1000);
tick();
f.addEventListener('load', () => { w.clearInterval(iv); ov.classList.add('done'); w.setTimeout(() => ov.remove(), 300); }, { once: true });
}
// Runs first inside every game loaded from the repo: a sound switch, saved progress (games can't use the browser's
// own storage in their sandbox, so Classboard keeps it for them), and passing key presses up for the quick-switch shortcut.
function cdShim(startMuted, saved, host) {
var muted = !!startMuted, gains = [];
var send = function (m) { try { parent.postMessage(m, '*'); } catch (e) {} };
// If the game's own scripts, styles or worker can't load in the first 20 seconds, tell Classboard so it can
// switch to the full copy of the game instead of leaving a broken screen.
var t0 = Date.now(), failed = false;
var fail = function (why) { if (failed || Date.now() - t0 > 20000) return; failed = true; send({ cdFail: String(why).slice(0, 200) }); };
window.addEventListener('error', function (e) {
var t = e.target;
if (!t || t === window || !t.tagName) return;
var u = t.src || t.href || '';
// only when the file is really there (a file missing everywhere won't load from any other copy either)
// (an empty src points at the game's own page, which never runs as a script anywhere, so that doesn't count)
if (host && u.indexOf(host) === 0 && !/\.html?([?#]|$)/i.test(u) && (t.tagName === 'SCRIPT' || (t.tagName === 'LINK' && /stylesheet/i.test(t.rel || '')))) { try { fetch(u, { method: 'HEAD', cache: 'no-store' }).then(function (r) { if (r.ok) fail(decodeURIComponent(u.slice(host.length))); }, function () {}); } catch (x) {} }
}, true);
// On Vercel a missing file is a normal 404 the game can handle, but from this sandbox the 404 (which has no CORS
// header) turns into a network error that stops some games. Give them the plain 404 instead.
try {
var realFetch = window.fetch;
if (realFetch && host) window.fetch = function (input) {
var p = realFetch.apply(this, arguments), abs = '';
try { abs = new URL(typeof input === 'string' ? input : (input && input.url) || String(input), document.baseURI).href; } catch (x) {}
if (abs.indexOf(host) !== 0) return p;
return p.catch(function (err) { if (err && err.name === 'AbortError') throw err; return new Response('', { status: 404, statusText: 'Not Found' }); });
};
} catch (e) {}
// A page that is still completely empty 10 seconds in (no canvas, picture, video or text) didn't start here
setTimeout(function () {
try {
var b = document.body, rich = b && b.querySelector('canvas,iframe,img,video,svg,object,embed,ruffle-player,ruffle-object');
if (!rich && (!b || (b.getElementsByTagName('*').length < 3 && b.textContent.trim().length < 20))) fail('blank page');
} catch (x) {}
}, 10000);
try {
var OW = window.Worker;
if (OW) { var NW = function (u, o) { try { return o === undefined ? new OW(u) : new OW(u, o); } catch (x) { fail('worker'); throw x; } }; NW.prototype = OW.prototype; window.Worker = NW; }
} catch (e) {}
try {
var AC = window.AudioContext || window.webkitAudioContext;
if (AC) {
var W = function (o) {
var ctx = o === undefined ? new AC() : new AC(o);
try { var g = ctx.createGain(); g.gain.value = muted ? 0 : 1; g.connect(ctx.destination); Object.defineProperty(ctx, 'destination', { get: function () { return g; }, configurable: true }); gains.push(g); } catch (e) {}
return ctx;
};
W.prototype = AC.prototype;
window.AudioContext = W;
if (window.webkitAudioContext) window.webkitAudioContext = W;
}
} catch (e) {}
var media = function () { try { var l = document.querySelectorAll('audio,video'); for (var i = 0; i < l.length; i++) l[i].muted = muted; } catch (e) {} };
try { var play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { try { this.muted = muted; } catch (e) {} return play.apply(this, arguments); }; } catch (e) {}
var mk = function (data, changed) {
var has = function (k) { return Object.prototype.hasOwnProperty.call(data, k); };
var api = {
getItem: function (k) { k = String(k); return has(k) ? data[k] : null; },
setItem: function (k, v) { data[String(k)] = String(v); changed(); },
removeItem: function (k) { delete data[String(k)]; changed(); },
clear: function () { for (var k in data) delete data[k]; changed(); },
key: function (i) { var ks = Object.keys(data); return i >= 0 && i < ks.length ? ks[i] : null; }
};
return new Proxy(api, {
get: function (t, k) { if (k === 'length') return Object.keys(data).length; if (k in api) return api[k]; return typeof k === 'string' && has(k) ? data[k] : undefined; },
set: function (t, k, v) { if (!(k in api)) api.setItem(k, v); return true; },
deleteProperty: function (t, k) { api.removeItem(k); return true; },
has: function (t, k) { return k in api || has(k); },
ownKeys: function () { return Object.keys(data); },
getOwnPropertyDescriptor: function (t, k) { return has(k) ? { value: data[k], writable: true, enumerable: true, configurable: true } : undefined; }
});
};
var data = saved && typeof saved === 'object' ? saved : {}, timer = 0;
var ls = mk(data, function () { clearTimeout(timer); timer = setTimeout(function () { send({ cdSave: data }); }, 800); });
try { Object.defineProperty(window, 'localStorage', { value: ls, configurable: true }); } catch (e) {}
try { Object.defineProperty(window, 'sessionStorage', { value: mk({}, function () {}), configurable: true }); } catch (e) {}
// The sandbox blocks service workers, cache storage and IndexedDB, and touching them throws. Give games harmless
// stand-ins: no service worker, an in-memory cache, and IndexedDB that fails the normal way (onerror) so games fall
// back to localStorage (kept above) instead of crashing.
try {
var swStub = { controller: null, ready: new Promise(function () {}), register: function () { return Promise.reject(new Error('Service workers are off here')); },
getRegistration: function () { return Promise.resolve(undefined); }, getRegistrations: function () { return Promise.resolve([]); }, addEventListener: function () {}, removeEventListener: function () {}, startMessages: function () {} };
Object.defineProperty(navigator, 'serviceWorker', { configurable: true, get: function () { return swStub; } });
} catch (e) {}
try {
var key = function (r) { return String(r && r.url ? r.url : r); }, stores = {};
var mkCache = function () {
var m = {};
return { match: function (r) { var v = m[key(r)]; return Promise.resolve(v ? v.clone() : undefined); }, matchAll: function () { return Promise.resolve(Object.keys(m).map(function (k) { return m[k].clone(); })); },
put: function (r, res) { try { m[key(r)] = res.clone(); } catch (x) {} return Promise.resolve(); }, add: function () { return Promise.resolve(); }, addAll: function () { return Promise.resolve(); },
delete: function (r) { var h = key(r) in m; delete m[key(r)]; return Promise.resolve(h); }, keys: function () { return Promise.resolve(Object.keys(m).map(function (k) { return new Request(k); })); } };
};
var cacheStub = { open: function (n) { return Promise.resolve(stores[n] || (stores[n] = mkCache())); }, has: function (n) { return Promise.resolve(n in stores); },
delete: function (n) { var h = n in stores; delete stores[n]; return Promise.resolve(h); }, keys: function () { return Promise.resolve(Object.keys(stores)); }, match: function () { return Promise.resolve(undefined); } };
Object.defineProperty(window, 'caches', { configurable: true, get: function () { return cacheStub; } });
} catch (e) {}
try {
var IDB = window.indexedDB;
if (IDB) ['open', 'deleteDatabase'].forEach(function (fn) {
var real = IDB[fn];
Object.defineProperty(IDB, fn, { configurable: true, value: function () {
try { return real.apply(IDB, arguments); } catch (x) {
var req = { result: undefined, error: x, readyState: 'done', source: null, transaction: null, onsuccess: null, onerror: null, onupgradeneeded: null, onblocked: null, _l: {},
addEventListener: function (t, f) { (this._l[t] = this._l[t] || []).push(f); }, removeEventListener: function (t, f) { this._l[t] = (this._l[t] || []).filter(function (g) { return g !== f; }); } };
setTimeout(function () { var ev = { type: 'error', target: req, currentTarget: req, preventDefault: function () {}, stopPropagation: function () {} }; try { if (req.onerror) req.onerror(ev); } catch (y) {} (req._l.error || []).forEach(function (f) { try { f(ev); } catch (y) {} }); }, 0);
return req;
} } });
});
} catch (e) {}
var jar = {};
try { Object.defineProperty(document, 'cookie', { configurable: true, get: function () { return Object.keys(jar).map(function (k) { return k + '=' + jar[k]; }).join('; '); }, set: function (v) { var p = String(v).split(';')[0], i = p.indexOf('='); if (i > 0) jar[p.slice(0, i).trim()] = p.slice(i + 1).trim(); } }); } catch (e) {}
window.addEventListener('message', function (e) {
var d = e.data;
if (!d || typeof d !== 'object' || !('cdMute' in d)) return;
muted = !!d.cdMute;
for (var i = 0; i < gains.length; i++) { try { gains[i].gain.value = muted ? 0 : 1; } catch (x) {} }
media();
});
window.addEventListener('keydown', function (e) { send({ cdKey: { code: e.code, alt: e.altKey, ctrl: e.ctrlKey, shift: e.shiftKey, meta: e.metaKey } }); }, true);
send({ cdReady: 1 });
}
const jsonIn = v => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
// Points the frame at the game: straight from the repo (fetched, then shown in a sandbox with the shim above),
// or GitHub Pages for LOAD-FROM-PAGES games and if the repo can't be reached. Resolves to 'repo' or 'pages'.
const GAME_SANDBOX = 'allow-scripts allow-pointer-lock allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-downloads allow-orientation-lock';
// If a game won't load from the repo, this computer remembers to use the copy on Vercel for it (for 3 days),
// and if Vercel doesn't answer, GitHub Pages. Games from the repo load their other files (scripts, styles,
// sounds) from Vercel too: raw GitHub sends those as plain text, which browsers refuse to run.
const VERCEL = 'https://educationalcanvas.vercel.app/';
const vercelUrl = p => VERCEL + p.split('/').map(encodeURIComponent).join('/');
// Games that run better on their own page than inside Classboard. Their loading screen says so, and "New tab"
// opens the game's real address on Vercel instead of an about:blank copy.
const BEST_IN_TAB = [WEB_DASHERS_GAME, INTERSTELLAR_GAME];
const tabUrl = id => BEST_IN_TAB.includes(id) ? vercelUrl(id) : null;
const tabPitch = (p, cls) => `<div class="${cls}"><div class="tpt"><b>This game works best in a new tab</b><span>${esc(p.name)} runs smoother on its own page.</span></div>
<button class="btn pri" data-act="besttab">${I.ext}Open in new tab</button>${cls === 'tabnote' ? `<button class="ib" data-act="tabnoteclose" title="Keep playing here" aria-label="Keep playing here">${I.x}</button>` : ''}</div>`;
function openGameTab(p, url) {
const w = window.open(url, '_blank');
if (!w) return false;
try { w.opener = null; } catch (e) {}
// stop the copy inside Classboard so the two don't fight over the computer
const box = S.view === 'play' && S.game === p.id && root.querySelector('.frame');
if (!box) return true;
box.dataset.tabbed = '1';
const sub = root.querySelector('.gbar .gsrc'), snd = root.querySelector('[data-act="sound"]');
if (sub) sub.textContent = 'open in a new tab';
if (snd) snd.hidden = true;
box.innerHTML = `<div class="gload"><div class="gt gla">${art(p)}</div><div class="glt">${esc(p.name)} is open in a new tab</div>
<div class="gls">Switch to that tab to play. Closed it by accident? Open it again, or play here instead.</div>
<div class="glb"><button class="btn pri" data-act="besttab">${I.ext}Open in new tab</button><button class="btn" data-act="reload">Play here instead</button></div></div>`;
return true;
}
const memSrc = id => { const m = store.get('gameSrc', {})[id]; return m && Date.now() - m.at < 3 * DAY ? m.src : null; };
const rememberSrc = (id, src) => { const m = store.get('gameSrc', {}); if (src) m[id] = { src, at: Date.now() }; else delete m[id]; store.set('gameSrc', m); };
const headOk = u => fetch(u, { method: 'HEAD', cache: 'no-store' }).then(r => r.ok).catch(() => false);
function frameGame(f, path, muted) {
const pin = pinnedUrl(path);
if (pin) { f.removeAttribute('sandbox'); f.removeAttribute('srcdoc'); f.src = pin; return Promise.resolve('pages'); }
// Web Dashers needs thousands of separate assets. Use the same-repository Vercel
// deployment first; the large GitHub Pages mirror has intermittently returned 503s.
const want = path === WEB_DASHERS_GAME || path === INTERSTELLAR_GAME ? 'vercel' : path === GEO_DASH_GAME ? (memSrc(path) === 'pages' ? 'pages' : 'repo') : memSrc(path) || (repoGame(path) ? 'repo' : 'pages');
const urlOf = m => m === 'vercel' ? vercelUrl(path) : gameUrl(path);
// a hosted copy (Vercel or GitHub Pages); if the first one doesn't answer, the other
const hosted = first => {
const other = path === GEO_DASH_GAME ? 'pages' : first === 'vercel' ? 'pages' : 'vercel';
return headOk(urlOf(first)).then(ok => ok ? first : headOk(urlOf(other)).then(ok2 => ok2 ? other : first)).then(m => {
if (m !== want) rememberSrc(path, m);
f.removeAttribute('sandbox'); f.removeAttribute('srcdoc'); f.src = urlOf(m);
return m;
});
};
if (want === 'vercel' || want === 'pages') return hosted(want);
// <base> is the game's own address on Vercel (not just its folder): packed games fetch their own page to unpack it
const raw = rawOf(path), base = vercelUrl(path);
return fetch(raw).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).then(html => {
const ownBase = /<base\s[^>]*href/i.test(html.slice(0, 30000));
// Flash games whose Ruffle player is pasted inline: it only finds its .wasm files next to a <script src>, so it looked on
// Vercel, never started, and left "]]>" on screen. Tell it the folder the page itself names. These pages also wrap the
// player in made-up tags, so its height:100% came out as 0px: once the player shows up, stretch it over the frame.
const ruf = html.match(/\be=\\?"(https?:[^"]*?)\\?\/ruffle\.js\\?"/);
const ruffle = ruf ? '<script>window.RufflePlayer=window.RufflePlayer||{};RufflePlayer.config=Object.assign({publicPath:' + jsonIn(ruf[1].replace(/\\\//g, '/') + '/') + '},RufflePlayer.config||{});'
  + 'var cdRuf=setInterval(function(){if(!document.querySelector("ruffle-object,ruffle-embed")||document.getElementById("cd-ruf"))return;var s=document.createElement("style");s.id="cd-ruf";'
  + 's.textContent="ruffle-object,ruffle-embed{position:fixed!important;left:0!important;top:0!important;width:100%!important;height:100%!important;z-index:2147483647}html,body{background:#000}";'
  + '(document.head||document.documentElement).appendChild(s)},300);setTimeout(function(){clearInterval(cdRuf)},60000);<\/script>' : '';
const add = (ownBase ? '' : '<base href="' + esc(base) + '">') + '<script>(' + cdShim.toString() + ')(' + (muted ? 1 : 0) + ',' + jsonIn(store.get('save:' + path, {}) || {}) + ',' + jsonIn(VERCEL) + ');<\/script>' + ruffle;
f.setAttribute('sandbox', GAME_SANDBOX);
f.srcdoc = injectTop(html, add);
return 'repo';
}).catch(() => hosted(path === GEO_DASH_GAME ? 'pages' : 'vercel'));
}
// Puts our tags at the very top of a page (after <!doctype> if it has one). Searching for "<head" instead breaks
// games whose whole page is stored inside a script string: the first "<head" is inside that string, so the inserted
// <script> cut it in half and the rest showed up on screen as text like "\r\n \r\n <\/head>".
const injectTop = (html, add) => html.replace(/^(\uFEFF?\s*(?:<!--[\s\S]*?-->\s*)*(?:<!doctype[^>]*>)?)/i, m => m + add);
const saveGame = (id, data) => { try { const t = JSON.stringify(data); if (t.length < 2e6) localStorage.setItem('classdash_save:' + id, t); } catch (e) {} };
const soundBtn = () => (S.soundOn ? I.vol + 'Sound on' : I.mute + 'Sound off');
function paintSound() {
const b = root.querySelector('[data-act="sound"]');
if (!b) return;
b.innerHTML = soundBtn();
b.hidden = !!S.gameMode && S.gameMode !== 'repo';
}
function startFrame(ct, path) {
const box = ct.querySelector('.frame');
if (!box) return;
const p = PACK.find(x => x.id === path) || toPack(path);
const f = document.createElement('iframe');
f.className = 'gframe';
f.setAttribute('allow', 'fullscreen; autoplay; gamepad');
f.addEventListener('load', () => { try { f.contentWindow.focus(); } catch (e) {} });
box.innerHTML = gameLoader(p, true);
watchLoad(f, box.querySelector('.gload'));
// loaded before there was time to read the "works best in a new tab" note on the loading screen: show it over the game for a bit
const t0 = Date.now();
if (tabUrl(path)) f.addEventListener('load', () => {
if (Date.now() - t0 > 5000 || !box.isConnected || box.querySelector('.tabnote')) return;
box.insertAdjacentHTML('beforeend', tabPitch(p, 'tabnote'));
const n = box.querySelector('.tabnote');
setTimeout(() => { if (n.isConnected) { n.classList.add('out'); setTimeout(() => n.remove(), 300); } }, 15000);
}, { once: true });
S.gameMode = null;
frameGame(f, path, !S.soundOn).then(mode => { if (box.dataset.tabbed) return; S.gameMode = mode; paintSound(); const sub = root.querySelector('.gbar .gsrc'); if (sub) sub.textContent = (SRC_LABEL[mode] || '') + (S.altWhy && mode === 'vercel' && S.altTried === path ? " (the repo copy didn't load right)" : ''); if (box.isConnected) box.appendChild(f); });
}
const startPack = ct => startFrame(ct, S.game);
// Study pages load straight from the repo (raw.githubusercontent.com), so a new upload shows up
// without waiting for GitHub Pages. Raw GitHub serves them as plain text, so the HTML is fetched
// and shown in a sandboxed frame; relative images/scripts resolve against GitHub Pages.
const RAW = 'https://raw.githubusercontent.com/' + REPO + '/' + BRANCH + '/';
const DOC_SANDBOX = 'allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads';
const docCache = {};
function docHtml(path) {
if (docCache[path]) return Promise.resolve(docCache[path]);
return fetch(RAW + path.split('/').map(encodeURIComponent).join('/') + '?t=' + Date.now(), { cache: 'no-store' })
.then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
.then(html => {
const base = '<base href="' + esc(rawOf(path).replace(/[^/]*$/, '')) + '">';
html = injectTop(html, base);
return (docCache[path] = html);
});
}
// Study pages can't use the browser's storage in their sandbox either, so (like games) each page gets a stand-in
// that starts with what Classboard saved for it and sends every change back up right away. That's how practice
// tests keep their score history and saved spot between visits (classdash_docsave:<path>).
function docShim(saved, tok) {
var data = saved && typeof saved === 'object' ? saved : {}, queued = false;
var send = function () { queued = false; try { parent.postMessage({ cdDocSave: data, tok: tok }, '*'); } catch (e) {} };
var mk = function (d, changed) {
var has = function (k) { return Object.prototype.hasOwnProperty.call(d, k); };
var api = {
getItem: function (k) { k = String(k); return has(k) ? d[k] : null; },
setItem: function (k, v) { d[String(k)] = String(v); changed(); },
removeItem: function (k) { delete d[String(k)]; changed(); },
clear: function () { for (var k in d) delete d[k]; changed(); },
key: function (i) { var ks = Object.keys(d); return i >= 0 && i < ks.length ? ks[i] : null; }
};
return new Proxy(api, {
get: function (t, k) { if (k === 'length') return Object.keys(d).length; if (k in api) return api[k]; return typeof k === 'string' && has(k) ? d[k] : undefined; },
set: function (t, k, v) { if (!(k in api)) api.setItem(k, v); return true; },
deleteProperty: function (t, k) { api.removeItem(k); return true; },
has: function (t, k) { return k in api || has(k); },
ownKeys: function () { return Object.keys(d); },
getOwnPropertyDescriptor: function (t, k) { return has(k) ? { value: d[k], writable: true, enumerable: true, configurable: true } : undefined; }
});
};
// several changes in a row (a score plus the saved spot) go up as one message
var ls = mk(data, function () { if (!queued) { queued = true; Promise.resolve().then(send); } });
try { Object.defineProperty(window, 'localStorage', { value: ls, configurable: true }); } catch (e) {}
try { Object.defineProperty(window, 'sessionStorage', { value: mk({}, function () {}), configurable: true }); } catch (e) {}
}
// Runs inside an about:blank study tab: keeps the page's saves, since there the page talks to this tab, not the dashboard
function blankDocScript(tok, key) {
window.addEventListener('message', function (e) {
var d = e.data;
if (!d || typeof d !== 'object' || d.tok !== tok || !d.cdDocSave || typeof d.cdDocSave !== 'object') return;
try { var t = JSON.stringify(d.cdDocSave); if (t.length < 2e6) localStorage.setItem(key, t); } catch (x) {}
});
}
const DOC_TOK = {};
const docSaveKey = path => 'classdash_docsave:' + path;
const docSaved = path => { try { const v = JSON.parse(localStorage.getItem(docSaveKey(path)) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } };
const saveDoc = (path, data) => { try { const t = JSON.stringify(data); if (t.length < 2e6) localStorage.setItem(docSaveKey(path), t); } catch (e) {} };
function onDocMsg(e) {
const d = e.data;
if (d && typeof d === 'object' && d.cdDocSave && typeof d.cdDocSave === 'object' && DOC_TOK[d.tok]) saveDoc(DOC_TOK[d.tok], d.cdDocSave);
}
function fillDoc(f, path) {
return docHtml(path)
.then(html => {
const tok = Math.random().toString(36).slice(2) + Date.now().toString(36);
DOC_TOK[tok] = path;
f.dataset.cdtok = tok;
f.setAttribute('sandbox', DOC_SANDBOX);
f.srcdoc = injectTop(html, '<script>(' + docShim.toString() + ')(' + jsonIn(docSaved(path)) + ',' + jsonIn(tok) + ');<\/script>');
})
.catch(() => { f.src = gameUrl(path); });
}
// PDFs and images: raw GitHub serves them as downloads, so fetch the bytes and show them from a blob URL
const MIME = { pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml' };
const rawUrl = p => RAW + p.split('/').map(encodeURIComponent).join('/');
const blobCache = {};
function docBlob(p) {
if (blobCache[p]) return Promise.resolve(blobCache[p]);
return fetch(rawUrl(p) + '?t=' + Date.now(), { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
.then(buf => (blobCache[p] = URL.createObjectURL(new Blob([buf], { type: MIME[extOf(p)] || 'application/octet-stream' }))));
}
function docLinkUrl(p) {
return fetch(rawUrl(p) + '?t=' + Date.now(), { cache: 'no-store' }).then(r => r.text()).then(t => {
const m = t.match(/^\s*URL\s*=\s*(\S+)/mi) || t.match(/https?:\/\/\S+/);
const u = m && (m[1] || m[0]);
return /^https?:\/\//i.test(u || '') ? u : null;
});
}
// Builds the viewer for a study resource inside document `d` (the dashboard, or an about:blank tab)
// ---- File viewer: opens almost any file inside Classboard, with no outside code. Word (.docx and old .doc), Excel,
// PowerPoint, OpenDocument, Photoshop, TIFF, RTF, ePub, Pages/Keynote/Numbers previews, zips, fonts, CSV, Markdown and
// any text or code. fileShow() gives { html } for a sandboxed page, { url, as } for the browser's own viewer, or null.
const FV_MAX = 300e6;
const fvU8 = b => b instanceof Uint8Array ? b : new Uint8Array(b);
const fvDec = (b, enc) => { try { return new TextDecoder(enc || 'utf-8').decode(b); } catch (e) { return new TextDecoder().decode(b); } };
const fvAll = (el, n) => el ? [...el.getElementsByTagNameNS('*', n)] : [];
const fvKid = (el, n) => el ? [...el.children].filter(c => !n || c.localName === n) : [];
const fvOne = (el, n) => fvKid(el, n)[0] || null;
const fvAt = (el, n) => { if (!el) return null; for (const a of el.attributes) if (a.localName === n) return a.value; return null; };
const fvRid = (el, n) => { if (!el) return null; for (const a of el.attributes) if (a.localName === (n || 'id') && /relationships/.test(a.namespaceURI || '')) return a.value; return null; };
const fvHex = v => v && /^[0-9a-f]{6}$/i.test(v) ? '#' + v : v && /^[0-9a-f]{8}$/i.test(v) ? '#' + v.slice(2) : '';
async function fvInflate(u8, fmt) { return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream(fmt || 'deflate-raw'))).arrayBuffer()); }
const FV_IMG = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', jfif: 'image/jpeg', pjpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', bmp: 'image/bmp', ico: 'image/x-icon', cur: 'image/x-icon', avif: 'image/avif', apng: 'image/apng' };
const FV_VID = { mp4: 'video/mp4', m4v: 'video/mp4', webm: 'video/webm', ogv: 'video/ogg', mov: 'video/quicktime' };
const FV_AUD = { mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', oga: 'audio/ogg', opus: 'audio/ogg', m4a: 'audio/mp4', aac: 'audio/aac', flac: 'audio/flac', weba: 'audio/webm' };
const FV_TEXT = /^(txt|text|log|md|markdown|csv|tsv|json|jsonc|geojson|xml|html?|xhtml|css|scss|sass|less|js|mjs|cjs|jsx|ts|tsx|py|pyw|ipynb|java|kt|kts|c|h|cc|cpp|cxx|hpp|hh|cs|go|rs|rb|php|swift|m|mm|scala|dart|lua|r|pl|pm|sh|bash|zsh|fish|bat|cmd|ps1|psm1|sql|yml|yaml|toml|ini|cfg|conf|env|properties|gradle|tex|bib|srt|vtt|sub|ass|vue|svelte|astro|graphql|gql|proto|dockerfile|makefile|cmake|asm|s|v|sv|vhd|vhdl|f|f90|hs|elm|ex|exs|erl|clj|lisp|scm|rkt|ml|fs|vb|vbs|pas|ahk|au3|nim|zig|sol|tf|hcl|rst|adoc|org|nfo|diff|patch|gitignore|editorconfig|htaccess|lock|rtx|abc|ics|vcf|mdx|luau)$/;
let fvUrls = null;
const fvUrl = (data, type) => { const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type: type || 'application/octet-stream' })); if (fvUrls) fvUrls.push(u); return u; };
const FV_CSS = `*{box-sizing:border-box}html,body{margin:0}body{font:15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#1d1b22;background:#e9ebef;-webkit-font-smoothing:antialiased}
img{max-width:100%}a{color:#2160d8}table{border-collapse:collapse}
.pg{background:#fff;max-width:816px;margin:22px auto;padding:64px 72px;box-shadow:0 1px 3px rgba(0,0,0,.12),0 10px 30px rgba(0,0,0,.07);border-radius:3px;overflow-wrap:break-word}
.note{max-width:816px;margin:14px auto -8px;padding:0 10px;color:#6c6878;font-size:12.5px}
.note.top{margin:0 auto;padding:10px 14px;max-width:none;background:#fff7dd;color:#6b5512;border-bottom:1px solid #ecdca6}
@media (max-width:700px){.pg{margin:0;padding:26px 20px;border-radius:0;box-shadow:none}}`;
const fvPage = (body, css) => `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${FV_CSS}${css || ''}</style></head><body>${body}</body></html>`;
// zip files (Office, OpenDocument, ePub, iWork and plain .zip) read with the browser's own unzipper
function fvZip(buf) {
const u = fvU8(buf), dv = new DataView(u.buffer, u.byteOffset, u.byteLength);
let e = -1;
for (let i = u.length - 22; i >= Math.max(0, u.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
if (e < 0) return null;
let n = dv.getUint16(e + 10, true), p = dv.getUint32(e + 16, true);
if ((p === 0xffffffff || n === 0xffff) && e >= 20 && dv.getUint32(e - 20, true) === 0x07064b50) { const z = Number(dv.getBigUint64(e - 12, true)); if (dv.getUint32(z, true) === 0x06064b50) { n = Number(dv.getBigUint64(z + 32, true)); p = Number(dv.getBigUint64(z + 48, true)); } }
const files = new Map();
for (let k = 0; k < n && p + 46 <= u.length && dv.getUint32(p, true) === 0x02014b50; k++) {
const method = dv.getUint16(p + 10, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true);
let csize = dv.getUint32(p + 20, true), size = dv.getUint32(p + 24, true), off = dv.getUint32(p + 42, true);
const name = fvDec(u.subarray(p + 46, p + 46 + nl));
if (csize === 0xffffffff || size === 0xffffffff || off === 0xffffffff) {
for (let q = p + 46 + nl; q + 4 <= p + 46 + nl + xl;) { const id = dv.getUint16(q, true), len = dv.getUint16(q + 2, true); if (id === 1) { let r = q + 4; if (size === 0xffffffff) { size = Number(dv.getBigUint64(r, true)); r += 8; } if (csize === 0xffffffff) { csize = Number(dv.getBigUint64(r, true)); r += 8; } if (off === 0xffffffff) off = Number(dv.getBigUint64(r, true)); } q += 4 + len; }
}
p += 46 + nl + xl + cl;
if (!name.endsWith('/')) files.set(name, { name, size, method, csize, off });
}
const find = name => files.get(name) || [...files.values()].find(x => x.name.toLowerCase() === String(name).toLowerCase());
const get = async name => { const f = find(name); if (!f || f.off + 30 > u.length) return null; const s = f.off + 30 + dv.getUint16(f.off + 26, true) + dv.getUint16(f.off + 28, true), raw = u.subarray(s, s + f.csize); return f.method === 0 ? raw : f.method === 8 ? fvInflate(raw) : null; };
const text = async name => { const b = await get(name); return b ? fvDec(b) : null; };
const xml = async name => { const t = await text(name); if (t == null) return null; const d = new DOMParser().parseFromString(t, 'application/xml'); return d.getElementsByTagName('parsererror').length ? null : d; };
return { files, find, get, text, xml };
}
async function fvRels(z, path) {
const i = path.lastIndexOf('/'), x = await z.xml(path.slice(0, i + 1) + '_rels/' + path.slice(i + 1) + '.rels'), m = {};
fvAll(x, 'Relationship').forEach(r => { m[r.getAttribute('Id')] = { t: r.getAttribute('Target') || '', ext: r.getAttribute('TargetMode') === 'External', type: r.getAttribute('Type') || '' }; });
return m;
}
const fvJoin = (base, t) => { t = decodeURIComponent(String(t || '').replace(/%(?![0-9a-f]{2})/gi, '%25')); if (t.startsWith('/')) return t.slice(1); const parts = base.split('/').slice(0, -1); t.split('/').forEach(s => { if (s === '..') parts.pop(); else if (s && s !== '.') parts.push(s); }); return parts.join('/'); };
async function fvZimg(z, path) {
const b = await z.get(path); if (!b) return '';
const e = extOf(path);
if (/^tiff?$/.test(e)) { try { const o = await fvTiff(fvU8(b)); return o ? o.url : ''; } catch (x) { return ''; } }
return FV_IMG[e] ? fvUrl(b, FV_IMG[e]) : '';
}
const fvRoman = n => { let r = ''; [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']].forEach(([v, s]) => { while (n >= v) { r += s; n -= v; } }); return r; };
const fvAlpha = n => { let s = ''; while (n > 0) { n--; s = String.fromCharCode(97 + n % 26) + s; n = Math.floor(n / 26); } return s; };
const fvNumFmt = (n, f) => f === 'lowerLetter' ? fvAlpha(n) : f === 'upperLetter' ? fvAlpha(n).toUpperCase() : f === 'lowerRoman' ? fvRoman(n) : f === 'upperRoman' ? fvRoman(n).toUpperCase() : f === 'none' ? '' : f === 'decimalZero' ? String(n).padStart(2, '0') : String(n);
const FV_HL = { darkYellow: '#808000', darkGray: '#808080', lightGray: '#c0c0c0', darkBlue: '#000080', darkCyan: '#008080', darkGreen: '#008000', darkMagenta: '#800080', darkRed: '#800000', green: '#00ff00', yellow: '#ffff00', cyan: '#00ffff', magenta: '#ff00ff', blue: '#0000ff', red: '#ff0000', black: '#000', white: '#fff' };
// Word (.docx)
async function fvDocx(z) {
const doc = await z.xml('word/document.xml'), body = fvAll(doc, 'body')[0];
if (!body) return null;
const rels = await fvRels(z, 'word/document.xml'), sty = await z.xml('word/styles.xml'), num = await z.xml('word/numbering.xml');
const media = {};
await Promise.all(Object.entries(rels).filter(([, r]) => /image$/.test(r.type) && !r.ext).map(async ([id, r]) => { media[id] = await fvZimg(z, fvJoin('word/document.xml', r.t)); }));
const sById = {};
fvAll(sty, 'style').forEach(s => { sById[fvAt(s, 'styleId')] = { name: (fvAt(fvOne(s, 'name'), 'val') || '').toLowerCase(), based: fvAt(fvOne(s, 'basedOn'), 'val'), rpr: fvOne(s, 'rPr'), ppr: fvOne(s, 'pPr') }; });
const abs = {}, nums = {}, cnt = {};
fvAll(num, 'abstractNum').forEach(a => { abs[fvAt(a, 'abstractNumId')] = fvKid(a, 'lvl').map(l => ({ fmt: fvAt(fvOne(l, 'numFmt'), 'val') || 'decimal', text: fvAt(fvOne(l, 'lvlText'), 'val') || '', start: +(fvAt(fvOne(l, 'start'), 'val') || 1) })); });
fvAll(num, 'num').forEach(n => { nums[fvAt(n, 'numId')] = abs[fvAt(fvOne(n, 'abstractNumId'), 'val')] || []; });
const on = (pr, n) => { const e = fvOne(pr, n); return !!e && !/^(0|false|off|none)$/.test(fvAt(e, 'val') || ''); };
const rcss = pr => {
if (!pr) return '';
let c = '';
const col = fvHex(fvAt(fvOne(pr, 'color'), 'val')), sz = fvAt(fvOne(pr, 'sz'), 'val'), hl = fvAt(fvOne(pr, 'highlight'), 'val'), sh = fvHex(fvAt(fvOne(pr, 'shd'), 'fill')), font = fvAt(fvOne(pr, 'rFonts'), 'ascii');
if (col) c += 'color:' + col + ';';
if (sz) c += 'font-size:' + sz / 2 + 'pt;';
if (hl && hl !== 'none') c += 'background:' + (FV_HL[hl] || hl) + ';'; else if (sh) c += 'background:' + sh + ';';
if (font) c += `font-family:'${font.replace(/['"<>\\;{}]/g, '')}',Calibri,Carlito,Arial,sans-serif;`;
if (on(pr, 'b')) c += 'font-weight:700;';
if (on(pr, 'i')) c += 'font-style:italic;';
const ul = fvOne(pr, 'u'), st = on(pr, 'strike') || on(pr, 'dstrike');
if ((ul && fvAt(ul, 'val') !== 'none') || st) c += 'text-decoration:' + (ul && fvAt(ul, 'val') !== 'none' ? 'underline ' : '') + (st ? 'line-through' : '') + ';';
if (on(pr, 'caps')) c += 'text-transform:uppercase;';
if (on(pr, 'smallCaps')) c += 'font-variant:small-caps;';
return c;
};
const styleCss = id => { let c = '', s = sById[id]; for (let k = 0; s && k < 6; k++, s = sById[s.based]) c = rcss(s.rpr) + c; return c; };
const styleJc = id => { let s = sById[id]; for (let k = 0; s && k < 6; k++, s = sById[s.based]) { const j = fvAt(fvOne(s.ppr, 'jc'), 'val'); if (j) return j; } return ''; };
const mark = (numId, lvl) => {
const lv = nums[numId], L = lv && lv[lvl];
if (!L) return '';
const c = cnt[numId] = cnt[numId] || [];
c[lvl] = (c[lvl] == null ? L.start - 1 : c[lvl]) + 1;
for (let i = lvl + 1; i < 9; i++) c[i] = null;
if (L.fmt === 'bullet') { const t = L.text; return !t || /[-]/.test(t) ? ['•', '◦', '▪'][lvl % 3] : t === 'o' ? '◦' : t; }
return L.text.replace(/%(\d)/g, (_, k) => { const i = k - 1; return fvNumFmt(c[i] == null ? (lv[i] ? lv[i].start : 1) : c[i], (lv[i] || {}).fmt); });
};
const draw = el => {
if (el.localName === 'AlternateContent') { const ch = fvOne(el, 'Choice') || fvOne(el, 'Fallback'); return ch ? [...ch.children].map(draw).join('') : ''; }
const tb = fvAll(el, 'txbxContent');
if (tb.length) return tb.map(t => `<div class="tbx">${block(t)}</div>`).join('');
let h = '';
fvAll(el, 'blip').concat(fvAll(el, 'imagedata')).forEach(b => { const u = media[fvRid(b, 'embed') || fvRid(b, 'id')]; if (u) { const ext = fvAll(el, 'extent')[0], w = ext ? Math.round(+fvAt(ext, 'cx') / 9525) : 0; h += `<img src="${u}" alt=""${w ? ` style="width:${w}px"` : ''}>`; } });
return h;
};
const run = r => {
const pr = fvOne(r, 'rPr');
if (on(pr, 'vanish')) return '';
let t = '';
for (const c of r.children) {
const n = c.localName;
if (n === 't') t += esc(c.textContent);
else if (n === 'tab' || n === 'ptab') t += '\t';
else if (n === 'br') t += fvAt(c, 'type') === 'page' ? '<hr class="pb">' : '<br>';
else if (n === 'cr') t += '<br>';
else if (n === 'noBreakHyphen') t += '‑';
else if (n === 'drawing' || n === 'pict' || n === 'object' || n === 'AlternateContent') t += draw(c);
}
if (!t) return '';
const va = fvAt(fvOne(pr, 'vertAlign'), 'val'), css = rcss(pr);
if (va === 'superscript') t = '<sup>' + t + '</sup>'; else if (va === 'subscript') t = '<sub>' + t + '</sub>';
return css ? `<span style="${esc(css)}">${t}</span>` : t;
};
const runs = el => {
let h = '';
for (const k of el.children) {
const n = k.localName;
if (n === 'r') h += run(k);
else if (n === 'hyperlink') { const t = rels[fvRid(k)], inner = runs(k); h += t && t.ext && /^(https?:|mailto:)/i.test(t.t) ? `<a href="${esc(t.t)}" target="_blank" rel="noopener">${inner}</a>` : inner; }
else if (n === 'sdt') h += runs(fvOne(k, 'sdtContent') || k);
else if (/^(ins|smartTag|fldSimple|customXml|sdtContent|moveTo)$/.test(n)) h += runs(k);
else if (n === 'AlternateContent') h += draw(k);
}
return h;
};
const para = p => {
const pr = fvOne(p, 'pPr'), sid = fvAt(fvOne(pr, 'pStyle'), 'val') || '', nm = (sById[sid] || {}).name || sid.toLowerCase();
let inner = runs(p), pre = '', ind = 0;
const np = fvOne(pr, 'numPr');
if (np) { const id = fvAt(fvOne(np, 'numId'), 'val'), lv = +(fvAt(fvOne(np, 'ilvl'), 'val') || 0); if (id && id !== '0') { const m = mark(id, lv); if (m) pre = `<span class="mk">${esc(m)}</span>`; ind = lv + 1; } }
const jc = fvAt(fvOne(pr, 'jc'), 'val') || styleJc(sid);
let css = jc === 'center' ? 'text-align:center;' : jc === 'right' || jc === 'end' ? 'text-align:right;' : jc === 'both' || jc === 'distribute' ? 'text-align:justify;' : '';
const ie = fvOne(pr, 'ind');
if (ind) css += 'padding-left:' + ind * 26 + 'px;';
else if (ie) { const l = +(fvAt(ie, 'left') || fvAt(ie, 'start') || 0), fl = +(fvAt(ie, 'firstLine') || 0), hg = +(fvAt(ie, 'hanging') || 0); if (l > 0) css += 'margin-left:' + Math.min(l, 4320) / 20 + 'pt;'; if (hg > 0) css += 'text-indent:-' + Math.min(hg, l || hg) / 20 + 'pt;'; else if (fl > 0) css += 'text-indent:' + fl / 20 + 'pt;'; }
const sh = fvHex(fvAt(fvOne(pr, 'shd'), 'fill')); if (sh) css += 'background:' + sh + ';';
const scss = styleCss(sid) + rcss(fvOne(pr, 'rPr')).replace(/(background|text-decoration)[^;]*;/g, '');
const h = /^heading (\d)$/.exec(nm), tag = nm === 'title' ? 'h1' : h ? 'h' + Math.min(6, +h[1] + 1) : 'p';
const cls = nm === 'title' ? 'ti' : nm === 'subtitle' ? 'st' : ind ? 'li' : '';
return `<${tag}${cls ? ` class="${cls}"` : ''}${css || scss ? ` style="${esc(scss + css)}"` : ''}>${pre}${inner || '<br>'}</${tag}>`;
};
const table = t => '<table class="tbl">' + fvKid(t, 'tr').map(tr => '<tr>' + fvKid(tr, 'tc').map(tc => {
const pr = fvOne(tc, 'tcPr'), span = +(fvAt(fvOne(pr, 'gridSpan'), 'val') || 1), vm = fvOne(pr, 'vMerge'), fill = fvHex(fvAt(fvOne(pr, 'shd'), 'fill')), w = fvOne(pr, 'tcW');
const wpx = w && fvAt(w, 'type') === 'dxa' ? Math.round(+fvAt(w, 'w') / 15) : 0;
const st = (fill ? 'background:' + fill + ';' : '') + (wpx ? 'width:' + wpx + 'px;' : '');
return `<td${span > 1 ? ` colspan="${span}"` : ''}${vm && fvAt(vm, 'val') !== 'restart' ? ' class="vm"' : ''}${st ? ` style="${st}"` : ''}>${vm && fvAt(vm, 'val') !== 'restart' ? '' : block(tc)}</td>`;
}).join('') + '</tr>').join('') + '</table>';
const block = el => {
let h = '';
for (const k of el.children) { const n = k.localName; if (n === 'p') h += para(k); else if (n === 'tbl') h += table(k); else if (n === 'sdt') h += block(fvOne(k, 'sdtContent') || k); else if (n === 'customXml' || n === 'sdtContent') h += block(k); }
return h;
};
const sect = fvAll(body, 'sectPr').pop(), pgw = +(fvAt(fvOne(sect, 'pgSz'), 'w') || 12240), mar = fvOne(sect, 'pgMar');
const ml = Math.min(110, Math.round(+(fvAt(mar, 'left') || 1440) / 15)), mr = Math.min(110, Math.round(+(fvAt(mar, 'right') || 1440) / 15));
const dr = fvOne(fvAll(sty, 'rPrDefault')[0], 'rPr'), dsz = fvAt(fvOne(dr, 'sz'), 'val'), dfont = fvAt(fvOne(dr, 'rFonts'), 'ascii');
const base = (dsz ? 'font-size:' + dsz / 2 + 'pt;' : '') + (dfont ? `font-family:'${dfont.replace(/['"<>\\;{}]/g, '')}',Calibri,Carlito,Arial,sans-serif;` : '') + styleCss('Normal');
return { html: fvPage(`<div class="pg dx" style="max-width:${Math.round(pgw / 15)}px;--pl:${ml}px;--pr:${mr}px;${esc(base)}">${block(body)}</div>`, `
.dx{font-family:Calibri,Carlito,"Segoe UI",Arial,sans-serif;font-size:11pt;line-height:1.38;padding-left:var(--pl);padding-right:var(--pr)}
.dx p,.dx h1,.dx h2,.dx h3,.dx h4,.dx h5,.dx h6{white-space:pre-wrap;tab-size:36pt}
@media (max-width:700px){.dx{padding-left:20px;padding-right:20px}}
.dx p,.dx h1,.dx h2,.dx h3,.dx h4,.dx h5,.dx h6{margin:0 0 8pt}.dx h1,.dx h2,.dx h3,.dx h4,.dx h5,.dx h6{line-height:1.2;margin-top:12pt}
.dx h2{font-size:16pt}.dx h3{font-size:13pt}.dx h4,.dx h5,.dx h6{font-size:12pt}.dx .ti{font-size:26pt;margin-top:0}.dx .st{font-size:14pt;color:#5a5a64}
.dx .tb{display:inline-block;width:36pt}.dx .li .mk{display:inline-block;min-width:26px;margin-left:-26px}
.dx .tbl{margin:6pt 0;max-width:100%}.dx .tbl td{border:1px solid #bfc3cb;padding:3pt 6pt;vertical-align:top}.dx .tbl td p{margin:0}.dx .tbl td.vm{border-top-color:transparent}
.dx .tbx{border:1px solid #d6d8de;padding:6pt 9pt;margin:6pt 0;border-radius:2px}.dx hr.pb{border:0;border-top:1px dashed #d0d2d8;margin:20pt 0}.dx img{vertical-align:middle}`) };
}
// a grid of cells (Excel, OpenDocument sheets, CSV)
function fvGrid(sheets) {
const colName = i => { let s = ''; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
const one = (s, k) => {
const rows = s.rows, nc = Math.max(1, ...rows.map(r => r ? r.length : 0));
const head = '<tr><th class="cn"></th>' + Array.from({ length: nc }, (_, i) => `<th${s.w && s.w[i] ? ` style="min-width:${s.w[i]}px"` : ''}>${colName(i)}</th>`).join('') + '</tr>';
const body = rows.map((r, y) => r === null ? '' : `<tr><th class="rn">${y + 1}</th>` + Array.from({ length: nc }, (_, x) => { const c = r[x]; if (c && c.skip) return ''; if (!c) return '<td></td>'; return `<td${c.cs > 1 ? ` colspan="${c.cs}"` : ''}${c.rs > 1 ? ` rowspan="${c.rs}"` : ''}${c.css ? ` style="${esc(c.css)}"` : ''}${c.n ? ' class="n"' : ''}>${c.h}</td>`; }).join('') + '</tr>').join('');
return `<div class="sh sh${k}">${s.more ? `<div class="note top">${esc(s.more)}</div>` : ''}<table class="gr"><thead>${head}</thead><tbody>${body}</tbody></table></div>`;
};
const many = sheets.length > 1;
const css = sheets.map((_, k) => `#s${k}:checked~.sh${k}{display:block}#s${k}:checked~.tabs label[for=s${k}]{background:#fff;color:#1a7f37;box-shadow:inset 0 2px 0 #1a7f37}`).join('');
return fvPage(`<div class="xl">${many ? sheets.map((_, k) => `<input type="radio" name="s" id="s${k}"${k ? '' : ' checked'}>`).join('') : ''}${sheets.map(one).join('')}${many ? `<div class="tabs">${sheets.map((s, k) => `<label for="s${k}">${esc(s.name)}</label>`).join('')}</div>` : ''}</div>`, `
body{background:#fff}.xl>input{position:absolute;opacity:0;pointer-events:none}.sh{display:${many ? 'none' : 'block'};padding-bottom:${many ? 44 : 0}px}${css}
.gr{font:13px/1.35 -apple-system,"Segoe UI",Roboto,Arial,sans-serif}.gr td,.gr th{border:1px solid #e1e3e8;padding:3px 7px;white-space:pre-wrap;vertical-align:bottom;min-width:64px;max-width:420px}
.gr td.n{text-align:right;white-space:nowrap}.gr thead th{position:sticky;top:0;background:#f3f4f6;color:#5f6370;font-weight:600;z-index:2;text-align:center}
.gr th.rn,.gr th.cn{position:sticky;left:0;background:#f3f4f6;color:#5f6370;font-weight:500;min-width:42px;text-align:center;z-index:1}.gr thead th.cn{z-index:3}
.tabs{position:fixed;left:0;right:0;bottom:0;display:flex;gap:2px;padding:0 8px;background:#e9ebef;border-top:1px solid #d5d8de;overflow-x:auto;z-index:5}
.tabs label{padding:9px 16px;font-size:13px;color:#454a55;cursor:pointer;white-space:nowrap;user-select:none}.tabs label:hover{background:#f6f7f9}`);
}
// Excel (.xlsx, .xlsm)
async function fvXlsx(z) {
const wb = await z.xml('xl/workbook.xml');
if (!wb) return null;
const rels = await fvRels(z, 'xl/workbook.xml'), ss = await z.xml('xl/sharedStrings.xml'), st = await z.xml('xl/styles.xml');
const strs = fvAll(ss, 'si').map(si => fvAll(si, 't').filter(t => t.parentNode.localName !== 'rPh').map(t => t.textContent).join(''));
const d1904 = /^(1|true)$/.test(fvAt(fvAll(wb, 'workbookPr')[0], 'date1904') || '');
const codes = {}; fvAll(st, 'numFmt').forEach(f => { codes[fvAt(f, 'numFmtId')] = fvAt(f, 'formatCode') || ''; });
const fonts = fvKid(fvAll(st, 'fonts')[0], 'font').map(f => (fvOne(f, 'b') && fvAt(fvOne(f, 'b'), 'val') !== '0' ? 'font-weight:700;' : '') + (fvOne(f, 'i') && fvAt(fvOne(f, 'i'), 'val') !== '0' ? 'font-style:italic;' : '') + (fvHex(fvAt(fvOne(f, 'color'), 'rgb')) && fvAt(fvOne(f, 'color'), 'rgb').toUpperCase() !== 'FF000000' ? 'color:' + fvHex(fvAt(fvOne(f, 'color'), 'rgb')) + ';' : ''));
const fills = fvKid(fvAll(st, 'fills')[0], 'fill').map(f => { const p = fvOne(f, 'patternFill'), c = fvHex(fvAt(fvOne(p, 'fgColor'), 'rgb')); return p && fvAt(p, 'patternType') === 'solid' && c ? 'background:' + c + ';' : ''; });
const xfs = fvKid(fvAll(st, 'cellXfs')[0], 'xf').map(x => {
const id = +(fvAt(x, 'numFmtId') || 0), code = codes[id] || '', bare = code.replace(/"[^"]*"|\[[^\]]*\]|\\./g, '');
const dec = (/\.(0+)/.exec(bare) || [, ''])[1].length, al = fvAt(fvOne(x, 'alignment'), 'horizontal');
return { date: (id >= 14 && id <= 22) || (id >= 45 && id <= 47) || (!!code && /[dmyhs]/i.test(bare) && !/^general$/i.test(code)), time: (id >= 18 && id <= 21) || (id >= 45 && id <= 47) || (/[hs]/i.test(bare) && !/[dy]/i.test(bare)),
pct: id === 9 || id === 10 || /%/.test(bare), dec: id === 2 || id === 4 || id === 10 || id === 11 ? 2 : id === 1 || id === 3 || id === 9 ? 0 : code ? dec : null, grp: id === 3 || id === 4 || /#,#/.test(bare), cur: (/[$€£¥]/.exec(code) || [''])[0],
css: (fonts[+(fvAt(x, 'fontId') || 0)] || '') + (fills[+(fvAt(x, 'fillId') || 0)] || '') + (al === 'center' ? 'text-align:center;' : al === 'right' ? 'text-align:right;' : al === 'left' ? 'text-align:left;' : '') };
});
const fmt = (v, x) => {
if (!isFinite(v)) return String(v);
if (x && x.date) { const d = new Date(Math.round((v - 25569 + (d1904 ? 1462 : 0)) * 864e5)), o = { timeZone: 'UTC' }; return x.time && v < 1 ? d.toLocaleTimeString([], Object.assign({ hour: 'numeric', minute: '2-digit' }, o)) : d.toLocaleDateString([], o) + (v % 1 && x.time ? ' ' + d.toLocaleTimeString([], Object.assign({ hour: 'numeric', minute: '2-digit' }, o)) : ''); }
if (x && x.pct) return (v * 100).toFixed(x.dec || 0) + '%';
if (x && x.dec != null) return (v < 0 ? '-' : '') + x.cur + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: x.dec, maximumFractionDigits: x.dec, useGrouping: x.grp });
return Math.abs(v) >= 1e11 || (v && Math.abs(v) < 1e-9) ? v.toExponential(5).replace(/\.?0+e/, 'E') : String(+v.toPrecision(11));
};
const cIdx = ref => { let n = 0; for (const ch of ref.replace(/\d+$/, '').replace(/\$/g, '').toUpperCase()) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };
const sheets = [];
for (const s of fvAll(wb, 'sheet')) {
if (/hidden/i.test(fvAt(s, 'state') || '')) continue;
const r = rels[fvRid(s)], x = r && await z.xml(fvJoin('xl/workbook.xml', r.t)), sd = fvAll(x, 'sheetData')[0];
if (!sd) continue;
const rows = [];
let more = '', yy = -1;
for (const row of fvKid(sd, 'row')) {
const y = fvAt(row, 'r') ? +fvAt(row, 'r') - 1 : yy + 1; yy = y;
if (y >= 3000) { more = 'Showing the first 3,000 rows. Download the file to see the rest.'; break; }
let xx = -1;
for (const c of fvKid(row, 'c')) {
const x0 = fvAt(c, 'r') ? cIdx(fvAt(c, 'r')) : xx + 1; xx = x0;
if (x0 >= 200) continue;
const t = fvAt(c, 't'), v = fvOne(c, 'v'), xf = xfs[+(fvAt(c, 's') || 0)];
let val = '', n = false;
if (t === 's') val = v ? strs[+v.textContent] || '' : '';
else if (t === 'inlineStr') val = fvAll(c, 't').map(e => e.textContent).join('');
else if (t === 'b') val = v && v.textContent === '1' ? 'TRUE' : 'FALSE';
else if (t === 'e' || t === 'str') val = v ? v.textContent : '';
else if (t === 'd') val = v ? new Date(v.textContent).toLocaleDateString() : '';
else if (v && v.textContent !== '') { val = fmt(+v.textContent, xf); n = !(xf && xf.date); }
if (val === '' && !(xf && xf.css)) continue;
(rows[y] = rows[y] || [])[x0] = { h: esc(val), n, css: xf ? xf.css : '' };
}
}
fvAll(x, 'mergeCell').forEach(m => {
const [a, b] = (fvAt(m, 'ref') || '').split(':'); if (!a || !b) return;
const y0 = +a.replace(/^\D+/, '') - 1, y1 = +b.replace(/^\D+/, '') - 1, x0 = cIdx(a), x1 = cIdx(b);
if (y0 < 0 || y1 >= 3000 || x1 >= 200 || (y1 - y0 + 1) * (x1 - x0 + 1) > 20000) return;
for (let y = y0; y <= y1; y++) for (let k = x0; k <= x1; k++) { const row = rows[y] = rows[y] || []; if (y === y0 && k === x0) { row[k] = Object.assign(row[k] || { h: '' }, { cs: x1 - x0 + 1, rs: y1 - y0 + 1 }); } else row[k] = { skip: true }; }
});
const w = [];
fvAll(x, 'col').forEach(c => { if (fvAt(c, 'hidden') === '1') return; const wd = +(fvAt(c, 'width') || 0); for (let i = +fvAt(c, 'min') - 1; i < Math.min(200, +fvAt(c, 'max')); i++) w[i] = Math.min(420, Math.round(wd * 7 + 5)); });
let last = rows.length; while (last > 0 && !rows[last - 1]) last--;
const out = []; for (let y = 0; y < Math.max(last, 1); y++) out.push(rows[y] || []);
sheets.push({ name: fvAt(s, 'name') || 'Sheet', rows: out, w, more });
}
return sheets.length ? { html: fvGrid(sheets) } : null;
}
function fvCsv(t, sep) {
const rows = [];
let row = [], f = '', q = false;
for (let i = 0; i < t.length && rows.length < 3000; i++) {
const ch = t[i];
if (q) { if (ch === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; }
else if (ch === '"' && !f) q = true;
else if (ch === sep) { row.push(f); f = ''; }
else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
else f += ch;
}
if (f || row.length) { row.push(f); rows.push(row); }
return { html: fvGrid([{ name: 'Sheet', rows: rows.map(r => r.slice(0, 200).map(v => v === '' ? null : { h: esc(v), n: /^-?[$€£]?[\d,]*\.?\d+%?$/.test(v.trim()) })), more: rows.length >= 3000 ? 'Showing the first 3,000 rows. Download the file to see the rest.' : '' }]) };
}
// PowerPoint (.pptx)
async function fvPptx(z) {
const pres = await z.xml('ppt/presentation.xml');
if (!pres) return null;
const prels = await fvRels(z, 'ppt/presentation.xml'), sz = fvAll(pres, 'sldSz')[0], CX = +(fvAt(sz, 'cx') || 12192000), CY = +(fvAt(sz, 'cy') || 6858000);
const theme = {}, tr = Object.values(prels).find(r => /theme$/.test(r.type)), th = tr && await z.xml(fvJoin('ppt/presentation.xml', tr.t));
fvKid(fvAll(th, 'clrScheme')[0]).forEach(c => { theme[c.localName] = fvAt(fvOne(c, 'srgbClr'), 'val') || fvAt(fvOne(c, 'sysClr'), 'lastClr'); });
const fonts = { maj: fvAt(fvOne(fvAll(th, 'majorFont')[0], 'latin'), 'typeface'), min: fvAt(fvOne(fvAll(th, 'minorFont')[0], 'latin'), 'typeface') };
let cmap = {};
const clr = el => {
if (!el) return '';
const c = fvOne(el, 'srgbClr') || fvOne(el, 'schemeClr') || fvOne(el, 'sysClr') || fvOne(el, 'prstClr');
if (!c) return '';
let v = c.localName === 'srgbClr' ? fvAt(c, 'val') : c.localName === 'sysClr' ? fvAt(c, 'lastClr') : c.localName === 'prstClr' ? null : theme[cmap[fvAt(c, 'val')] || { bg1: 'lt1', tx1: 'dk1', bg2: 'lt2', tx2: 'dk2' }[fvAt(c, 'val')] || fvAt(c, 'val')];
if (c.localName === 'prstClr') return fvAt(c, 'val') || '';
if (!v || !/^[0-9a-f]{6}$/i.test(v)) return '';
let [r, g, b] = [0, 2, 4].map(i => parseInt(v.slice(i, i + 2), 16) / 255);
const mod = +(fvAt(fvOne(c, 'lumMod'), 'val') || 100000) / 1e5, off = +(fvAt(fvOne(c, 'lumOff'), 'val') || 0) / 1e5, a = fvOne(c, 'alpha') ? +fvAt(fvOne(c, 'alpha'), 'val') / 1e5 : 1;
if (mod !== 1 || off) {
const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0, l = (mx + mn) / 2;
if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; }
l = Math.min(1, Math.max(0, l * mod + off));
const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q, f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
[r, g, b] = s ? [f(h + 1 / 3), f(h), f(h - 1 / 3)] : [l, l, l];
}
return `rgba(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)},${a})`;
};
const SW = CX / 12700, pc = (v, of) => (+v / of * 100).toFixed(3) + '%', fs = pt => (pt / SW * 100).toFixed(3) + 'cqw';
const out = [];
const ids = fvKid(fvAll(pres, 'sldIdLst')[0], 'sldId');
for (let si = 0; si < ids.length && si < 300; si++) {
const r = prels[fvRid(ids[si])];
if (!r) continue;
const path = fvJoin('ppt/presentation.xml', r.t), sx = await z.xml(path);
if (!sx || fvAt(fvAll(sx, 'sld')[0], 'show') === '0') continue;
const srels = await fvRels(z, path), lr = Object.values(srels).find(x => /slideLayout$/.test(x.type)), lpath = lr && fvJoin(path, lr.t), lx = lpath && await z.xml(lpath);
const lrels = lpath ? await fvRels(z, lpath) : {}, mr = Object.values(lrels).find(x => /slideMaster$/.test(x.type)), mpath = mr && fvJoin(lpath, mr.t), mx = mpath && await z.xml(mpath);
const mrels = mpath ? await fvRels(z, mpath) : {};
cmap = {}; const cm = fvAll(mx, 'clrMap')[0]; if (cm) for (const a of cm.attributes) cmap[a.localName] = a.value;
const ov = fvOne(fvAll(sx, 'clrMapOvr')[0], 'overrideClrMapping'); if (ov) for (const a of ov.attributes) cmap[a.localName] = a.value;
const phs = x => fvAll(x, 'sp').map(sp => ({ ph: fvAll(sp, 'ph')[0], sp })).filter(o => o.ph);
const lph = phs(lx), mph = phs(mx);
const ptype = ph => fvAt(ph, 'type') || 'obj';
const findPh = (list, ph) => { const idx = fvAt(ph, 'idx'), t = ptype(ph); return (idx != null && list.find(o => fvAt(o.ph, 'idx') === idx)) || list.find(o => ptype(o.ph) === t) || (/^(ctrTitle|title)$/.test(t) && list.find(o => /^(ctrTitle|title)$/.test(ptype(o.ph)))) || (/^(body|obj|subTitle)$/.test(t) && list.find(o => /^(body|obj)$/.test(ptype(o.ph)))); };
const txs = fvAll(mx, 'txStyles')[0], tstyle = t => fvOne(txs, /title/i.test(t) ? 'titleStyle' : /^(body|obj|subTitle)$/.test(t) ? 'bodyStyle' : 'otherStyle');
const lvlPr = (st, lvl) => fvOne(st, 'lvl' + (lvl + 1) + 'pPr');
const imgs = {};
const loadImg = async (rels, base, id) => { const k = base + '|' + id; if (imgs[k] === undefined) { const t = rels[id]; imgs[k] = t && !t.ext ? await fvZimg(z, fvJoin(base, t.t)) : ''; } return imgs[k]; };
const fillCss = async (pr, rels, base) => {
if (!pr) return '';
const sf = fvOne(pr, 'solidFill'), gf = fvOne(pr, 'gradFill'), bf = fvOne(pr, 'blipFill');
if (fvOne(pr, 'noFill')) return 'background:transparent;';
if (sf) { const c = clr(sf); return c ? 'background:' + c + ';' : ''; }
if (gf) { const st = fvAll(gf, 'gs').map(g => clr(g)).filter(Boolean); return st.length > 1 ? `background:linear-gradient(${st.join(',')});` : st.length ? 'background:' + st[0] + ';' : ''; }
if (bf) { const u = await loadImg(rels, base, fvRid(fvAll(bf, 'blip')[0], 'embed')); return u ? `background:url("${u}") center/cover;` : ''; }
return '';
};
let bg = '';
for (const [x, rels, base] of [[sx, srels, path], [lx, lrels, lpath], [mx, mrels, mpath]]) { const b = fvOne(fvAll(x, 'bg')[0], 'bgPr'); if (b) { bg = await fillCss(b, rels, base); if (bg) break; } }
const xf = (el) => { const x = fvOne(el, 'xfrm') || fvAll(el, 'xfrm')[0], o = fvOne(x, 'off'), e = fvOne(x, 'ext'); return o && e ? { x: +fvAt(o, 'x'), y: +fvAt(o, 'y'), w: +fvAt(e, 'cx'), h: +fvAt(e, 'cy'), rot: +(fvAt(x, 'rot') || 0) / 6e4, fh: fvAt(x, 'flipH') === '1' } : null; };
const textHtml = (tx, t, inh) => {
if (!tx) return '';
const bp = fvOne(tx, 'bodyPr'), fsc = +(fvAt(fvOne(bp, 'normAutofit'), 'fontScale') || 100000) / 1e5, st = tstyle(t), body = /^(body|obj)$/.test(t);
let num = 0;
return fvKid(tx, 'p').map(p => {
const pp = fvOne(p, 'pPr'), lvl = +(fvAt(pp, 'lvl') || 0), sp = lvlPr(st, lvl), lst = inh && lvlPr(fvOne(inh, 'lstStyle'), lvl), own = lvlPr(fvOne(tx, 'lstStyle'), lvl);
const drs = [fvOne(pp, 'defRPr'), fvOne(own, 'defRPr'), fvOne(lst, 'defRPr'), fvOne(sp, 'defRPr')].filter(Boolean), dr = drs[0] || null, dv = k => { for (const x of drs) { const v = fvAt(x, k); if (v != null) return v; } return null; }, dfill = () => { for (const x of drs) { const c = clr(fvOne(x, 'solidFill')); if (c) return c; } return ''; };
const algn = fvAt(pp, 'algn') || fvAt(own, 'algn') || fvAt(lst, 'algn') || fvAt(sp, 'algn');
const rs = [...p.children].filter(c => /^(r|br|fld)$/.test(c.localName));
const end = fvOne(p, 'endParaRPr');
const dsz = +(fvAt(fvOne(p, 'r') && fvOne(fvOne(p, 'r'), 'rPr'), 'sz') || fvAt(end, 'sz') || dv('sz') || (/title/i.test(t) ? 4400 : body ? [2800, 2400, 2000, 2000, 2000][lvl] || 2000 : 1800)) / 100;
let inner = rs.map(rn => {
if (rn.localName === 'br') return '<br>';
const pr = fvOne(rn, 'rPr'), size = +(fvAt(pr, 'sz') || dv('sz') || dsz * 100) / 100 * fsc;
const c = clr(fvOne(pr, 'solidFill')) || dfill(), b = fvAt(pr, 'b') || dv('b'), i = fvAt(pr, 'i') || dv('i'), u = fvAt(pr, 'u'), lat = fvAt(fvOne(pr, 'latin'), 'typeface');
const face = lat && !/^\+/.test(lat) ? lat : /title/i.test(t) ? fonts.maj : fonts.min;
const link = fvOne(pr, 'hlinkClick'), href = link && srels[fvRid(link)];
let s = `font-size:${fs(size)};` + (c ? 'color:' + c + ';' : '') + (b === '1' ? 'font-weight:700;' : '') + (i === '1' ? 'font-style:italic;' : '') + (u && u !== 'none' ? 'text-decoration:underline;' : '') + (face ? `font-family:'${face.replace(/['"<>\\;{}]/g, '')}',Calibri,Arial,sans-serif;` : '');
const txt = esc((fvOne(rn, 't') || {}).textContent || '');
return href && href.ext && /^https?:/i.test(href.t) ? `<a href="${esc(href.t)}" target="_blank" rel="noopener" style="${esc(s)}">${txt}</a>` : `<span style="${esc(s)}">${txt}</span>`;
}).join('');
const none = fvOne(pp, 'buNone') || (!fvOne(pp, 'buChar') && !fvOne(pp, 'buAutoNum') && (fvOne(own, 'buNone') || fvOne(lst, 'buNone')));
const bch = fvOne(pp, 'buChar') || fvOne(lst, 'buChar') || fvOne(sp, 'buChar'), an = fvOne(pp, 'buAutoNum') || fvOne(lst, 'buAutoNum');
let bul = '';
if (rs.some(x => x.localName !== 'br') && !none && (an || (bch && (body || fvOne(pp, 'buChar'))))) { num++; const ch = an ? (/alpha/i.test(fvAt(an, 'type') || '') ? fvAlpha(num) : num) + (/ParenR/.test(fvAt(an, 'type') || '') ? ')' : '.') : fvAt(bch, 'char') || '•'; bul = `<span class="bu" style="font-size:${fs(dsz * fsc)}">${esc(/[-]/.test(ch) ? '•' : ch)}</span>`; }
else num = 0;
const m = (+(fvAt(pp, 'marL') || fvAt(own, 'marL') || fvAt(lst, 'marL') || fvAt(sp, 'marL') || (bul ? 342900 * (lvl + 1) : 0)) / CX * 100).toFixed(3);
return `<p style="${algn === 'ctr' ? 'text-align:center;' : algn === 'r' ? 'text-align:right;' : algn === 'just' ? 'text-align:justify;' : ''}padding-left:${m}cqw;min-height:${fs(dsz * fsc * 1.2)}">${bul}${inner || '<br>'}</p>`;
}).join('');
};
const shapes = async (tree, map, cx0) => {
const ctx = cx0 || { rels: srels, base: path };
let h = '';
for (const el of fvKid(tree)) {
const n = el.localName;
if (n === 'AlternateContent') { const ch = fvOne(el, 'Choice') || fvOne(el, 'Fallback'); if (ch) h += await shapes(ch, map, ctx); continue; }
if (n === 'grpSp') {
const g = fvOne(fvOne(el, 'grpSpPr'), 'xfrm'), o = fvOne(g, 'off'), e = fvOne(g, 'ext'), co = fvOne(g, 'chOff'), ce = fvOne(g, 'chExt');
if (o && e && co && ce) { const sxx = +fvAt(e, 'cx') / (+fvAt(ce, 'cx') || 1), syy = +fvAt(e, 'cy') / (+fvAt(ce, 'cy') || 1), ox = +fvAt(o, 'x'), oy = +fvAt(o, 'y'), gx0 = +fvAt(co, 'x'), gy0 = +fvAt(co, 'y'); h += await shapes(el, b => map({ x: ox + (b.x - gx0) * sxx, y: oy + (b.y - gy0) * syy, w: b.w * sxx, h: b.h * syy, rot: b.rot, fh: b.fh }), ctx); }
else h += await shapes(el, map, ctx);
continue;
}
if (!/^(sp|pic|graphicFrame|cxnSp)$/.test(n)) continue;
const ph = fvAll(fvKid(el)[0], 'ph')[0], t = ph ? ptype(ph) : 'other';
if (ph && (ctx.art || /^(dt|ftr|sldNum|hdr)$/.test(t))) continue;
const lay = ph && findPh(lph, ph), mas = ph && (findPh(mph, ph) || (lay && findPh(mph, lay.ph)));
let box = xf(fvOne(el, 'spPr')) || (n === 'graphicFrame' ? xf(el) : null) || (lay && xf(fvOne(lay.sp, 'spPr'))) || (mas && xf(fvOne(mas.sp, 'spPr')));
if (!box) continue;
box = map(box);
let css = `left:${pc(box.x, CX)};top:${pc(box.y, CY)};width:${pc(box.w, CX)};height:${pc(box.h, CY)};` + (box.rot ? `transform:rotate(${box.rot}deg);` : '');
const spPr = fvOne(el, 'spPr'), geom = fvAt(fvOne(spPr, 'prstGeom'), 'prst');
if (n === 'pic') { const u = await loadImg(ctx.rels, ctx.base, fvRid(fvAll(fvOne(el, 'blipFill'), 'blip')[0], 'embed')); if (u) h += `<img class="sp" style="${css}object-fit:fill" src="${u}" alt="">`; continue; }
if (n === 'graphicFrame') {
const tb = fvAll(el, 'tbl')[0];
if (tb) h += `<div class="sp" style="${css}height:auto"><table class="tb">${fvKid(tb, 'tr').map(tr => '<tr>' + fvKid(tr, 'tc').map(tc => fvAt(tc, 'hMerge') === '1' || fvAt(tc, 'vMerge') === '1' ? '' : `<td${+fvAt(tc, 'gridSpan') > 1 ? ` colspan="${fvAt(tc, 'gridSpan')}"` : ''}${+fvAt(tc, 'rowSpan') > 1 ? ` rowspan="${fvAt(tc, 'rowSpan')}"` : ''} style="${esc(clr(fvOne(fvOne(tc, 'tcPr'), 'solidFill')) ? 'background:' + clr(fvOne(fvOne(tc, 'tcPr'), 'solidFill')) : '')}">${textHtml(fvOne(tc, 'txBody'), 'other')}</td>`).join('') + '</tr>').join('')}</table></div>`;
else if (fvAll(el, 'chart').length || fvAll(el, 'relIds').length) h += `<div class="sp ph" style="${css}">${fvAll(el, 'chart').length ? 'Chart' : 'Diagram'}</div>`;
continue;
}
css += await fillCss(spPr, ctx.rels, ctx.base);
const ln = fvOne(spPr, 'ln');
if (ln && !fvOne(ln, 'noFill')) { const c = clr(fvOne(ln, 'solidFill')); if (c) css += `border:${Math.max(1, Math.round(+(fvAt(ln, 'w') || 12700) / 12700))}px solid ${c};`; }
if (geom === 'ellipse') css += 'border-radius:50%;'; else if (/^(roundRect|flowChartAlternateProcess)$/.test(geom || '')) css += 'border-radius:10%;';
if (n === 'cxnSp' || geom === 'line') { css += 'border:0;'; const c = clr(fvOne(ln, 'solidFill')) || '#888'; h += `<div class="sp" style="${css}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" style="width:100%;height:100%;overflow:visible"><line x1="0" y1="0" x2="100" y2="100" stroke="${esc(c)}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg></div>`; continue; }
const tx = fvOne(el, 'txBody'), bp = fvOne(tx, 'bodyPr'), anchor = fvAt(bp, 'anchor') || fvAt(fvOne(fvOne(lay && lay.sp, 'txBody'), 'bodyPr'), 'anchor') || fvAt(fvOne(fvOne(mas && mas.sp, 'txBody'), 'bodyPr'), 'anchor') || (/title/i.test(t) ? 'ctr' : 't');
const ins = k => ((+(fvAt(bp, k) || (k === 'lIns' || k === 'rIns' ? 91440 : 45720))) / CX * 100).toFixed(3) + 'cqw';
const txt = textHtml(tx, t, fvOne(lay && lay.sp, 'txBody'));
h += `<div class="sp" style="${esc(css)}justify-content:${anchor === 'ctr' ? 'center' : anchor === 'b' ? 'flex-end' : 'flex-start'};padding:${ins('tIns')} ${ins('rIns')} ${ins('bIns')} ${ins('lIns')}">${txt}</div>`;
}
return h;
};
const tree = fvAll(fvAll(sx, 'cSld')[0], 'spTree')[0];
let art = '';
if (fvAt(fvAll(sx, 'sld')[0], 'showMasterSp') !== '0') {
if (fvAt(fvAll(lx, 'sldLayout')[0], 'showMasterSp') !== '0') { const mt = fvAll(fvAll(mx, 'cSld')[0], 'spTree')[0]; if (mt) art += await shapes(mt, b => b, { rels: mrels, base: mpath, art: 1 }); }
const lt = fvAll(fvAll(lx, 'cSld')[0], 'spTree')[0]; if (lt) art += await shapes(lt, b => b, { rels: lrels, base: lpath, art: 1 });
}
out.push(`<section class="sl" style="aspect-ratio:${CX}/${CY};${esc(bg) || 'background:#fff;'}">${art}${tree ? await shapes(tree, b => b) : ''}</section><div class="sn">${out.length + 1}</div>`);
}
return out.length ? { html: fvPage(`<div class="deck">${out.join('')}</div>`, `
body{background:#2a2832}.deck{max-width:1100px;margin:0 auto;padding:20px 18px 30px}
.sl{position:relative;container-type:inline-size;overflow:hidden;border-radius:6px;box-shadow:0 6px 24px rgba(0,0,0,.35);color:#000;line-height:1.12}
.sl .sp{position:absolute;display:flex;flex-direction:column;overflow:visible;margin:0}.sl img.sp{display:block}.sl p{margin:0}.sl .bu{display:inline-block;width:1.1em;margin-left:-1.1em}
.sl .ph{align-items:center;justify-content:center;border:1px dashed rgba(0,0,0,.25);color:rgba(0,0,0,.45);font-size:2cqw}
.sl .tb{width:100%;border-collapse:collapse}.sl .tb td{border:1px solid rgba(0,0,0,.25);padding:.5cqw .8cqw;vertical-align:top}
.sn{color:#9e99ab;font-size:12px;text-align:center;margin:8px 0 22px}`) } : null;
}
// OpenDocument (.odt, .ods, .odp) from LibreOffice, Google Docs exports and others
async function fvOdf(z, mt) {
const cx = await z.xml('content.xml');
if (!cx) return null;
const media = {}, img = async h => { if (!h || /^https?:/i.test(h)) return ''; if (media[h] === undefined) media[h] = await fvZimg(z, h.replace(/^\.\//, '')); return media[h]; };
const sty = {};
const readStyles = d => fvAll(d, 'style').forEach(s => {
const tp = fvOne(s, 'text-properties'), pp = fvOne(s, 'paragraph-properties'), cp = fvOne(s, 'table-cell-properties');
let c = '';
if (tp) { const a = k => fvAt(tp, k); if (a('font-weight') === 'bold') c += 'font-weight:700;'; if (a('font-style') === 'italic') c += 'font-style:italic;'; if (a('text-underline-style') && a('text-underline-style') !== 'none') c += 'text-decoration:underline;'; if (a('text-line-through-style') && a('text-line-through-style') !== 'none') c += 'text-decoration:line-through;'; if (/^#[0-9a-f]{6}$/i.test(a('color') || '')) c += 'color:' + a('color') + ';'; if (/^[\d.]+pt$/.test(a('font-size') || '')) c += 'font-size:' + a('font-size') + ';'; if (/^#[0-9a-f]{6}$/i.test(a('background-color') || '')) c += 'background:' + a('background-color') + ';'; }
if (pp) { const al = fvAt(pp, 'text-align'); if (/^(center|right|end|justify)$/.test(al || '')) c += 'text-align:' + (al === 'end' ? 'right' : al) + ';'; }
if (cp && /^#[0-9a-f]{6}$/i.test(fvAt(cp, 'background-color') || '')) c += 'background:' + fvAt(cp, 'background-color') + ';';
sty[fvAt(s, 'name')] = { css: c, parent: fvAt(s, 'parent-style-name'), dname: (fvAt(s, 'display-name') || fvAt(s, 'name') || '').toLowerCase() };
});
readStyles(await z.xml('styles.xml'));
readStyles(cx);
const scss = n => { let c = '', s = sty[n]; for (let k = 0; s && k < 6; k++, s = sty[s.parent]) c = s.css + c; return c; };
const inline = async el => {
let h = '';
for (const n of el.childNodes) {
if (n.nodeType === 3) { h += esc(n.nodeValue); continue; }
if (n.nodeType !== 1) continue;
const ln = n.localName;
if (ln === 's') h += '&nbsp;'.repeat(+(fvAt(n, 'c') || 1));
else if (ln === 'tab') h += '<span class="tb"></span>';
else if (ln === 'line-break') h += '<br>';
else if (ln === 'span') { const c = scss(fvAt(n, 'style-name')); h += c ? `<span style="${esc(c)}">${await inline(n)}</span>` : await inline(n); }
else if (ln === 'a') { const u = fvAt(n, 'href') || ''; h += /^(https?:|mailto:)/i.test(u) ? `<a href="${esc(u)}" target="_blank" rel="noopener">${await inline(n)}</a>` : await inline(n); }
else if (ln === 'frame') h += await frame(n);
else if (!/^(note|annotation|bookmark|bookmark-start|bookmark-end|soft-page-break|sequence-decls|tracked-changes)$/.test(ln)) h += await inline(n);
}
return h;
};
const frame = async f => {
const im = fvAll(f, 'image')[0], tb = fvOne(f, 'text-box'), w = fvAt(f, 'width');
if (tb) return `<div class="tbx">${await blocks(tb)}</div>`;
const u = im && await img(fvAt(im, 'href'));
return u ? `<img src="${u}" alt=""${w ? ` style="width:${esc(w)}"` : ''}>` : '';
};
let listDepth = 0;
const blocks = async el => {
let h = '';
for (const n of fvKid(el)) {
const ln = n.localName;
if (ln === 'p') h += `<p${scss(fvAt(n, 'style-name')) ? ` style="${esc(scss(fvAt(n, 'style-name')))}"` : ''}>${(await inline(n)) || '<br>'}</p>`;
else if (ln === 'h') { const lv = Math.min(6, +(fvAt(n, 'outline-level') || 1) + 1); h += `<h${lv}${scss(fvAt(n, 'style-name')) ? ` style="${esc(scss(fvAt(n, 'style-name')))}"` : ''}>${await inline(n)}</h${lv}>`; }
else if (ln === 'list') { listDepth++; const num = /num/i.test((sty[fvAt(n, 'style-name')] || {}).dname || '') || fvAll(n, 'list-level-style-number').length; const items = []; for (const it of fvKid(n, 'list-item')) items.push(`<li>${await blocks(it)}</li>`); h += num ? `<ol>${items.join('')}</ol>` : `<ul>${items.join('')}</ul>`; listDepth--; }
else if (ln === 'table') {
let rows = '';
for (const tr of fvAll(n, 'table-row').slice(0, 2000)) { let tds = ''; for (const td of fvKid(tr).filter(c => /^(table-cell|covered-table-cell)$/.test(c.localName))) { if (td.localName === 'covered-table-cell') continue; const cs = +(fvAt(td, 'number-columns-spanned') || 1), rs = +(fvAt(td, 'number-rows-spanned') || 1), rep = Math.min(+(fvAt(td, 'number-columns-repeated') || 1), 50), inner = await blocks(td); for (let k = 0; k < rep; k++) tds += `<td${cs > 1 ? ` colspan="${cs}"` : ''}${rs > 1 ? ` rowspan="${rs}"` : ''}${scss(fvAt(td, 'style-name')) ? ` style="${esc(scss(fvAt(td, 'style-name')))}"` : ''}>${inner}</td>`; } rows += `<tr>${tds}</tr>`; }
h += `<table class="tbl">${rows}</table>`;
}
else if (/^(section|text|index-body|table-of-content|alphabetical-index|illustration-index)$/.test(ln)) h += await blocks(n);
else if (ln === 'frame') h += await frame(n);
}
return h;
};
const body = fvAll(cx, 'body')[0];
if (/spreadsheet/.test(mt)) {
const sheets = [];
for (const tb of fvAll(body, 'table')) {
if (tb.parentNode && tb.parentNode.localName !== 'spreadsheet') continue;
const rows = [];
let y = 0;
for (const tr of fvAll(tb, 'table-row')) {
const rr = +(fvAt(tr, 'number-rows-repeated') || 1), cells = [];
let x = 0;
for (const td of fvKid(tr).filter(c => /^(table-cell|covered-table-cell)$/.test(c.localName))) {
const rep = +(fvAt(td, 'number-columns-repeated') || 1), txt = fvAll(td, 'p').map(p => p.textContent).join('\n'), num = /^(float|percentage|currency)$/.test(fvAt(td, 'value-type') || '');
if (txt !== '') for (let k = 0; k < Math.min(rep, 200 - x); k++) cells[x + k] = td.localName === 'covered-table-cell' ? { skip: true } : { h: esc(txt), n: num, cs: +(fvAt(td, 'number-columns-spanned') || 1), rs: +(fvAt(td, 'number-rows-spanned') || 1), css: scss(fvAt(td, 'style-name')) };
else if (td.localName === 'covered-table-cell') for (let k = 0; k < Math.min(rep, 200 - x); k++) cells[x + k] = { skip: true };
x += rep; if (x >= 200) break;
}
if (cells.length) for (let k = 0; k < Math.min(rr, 3000 - y); k++) rows[y + k] = cells;
y += rr; if (y >= 3000) break;
}
let last = rows.length; while (last > 0 && !rows[last - 1]) last--;
const out = []; for (let k = 0; k < Math.max(1, last); k++) out.push(rows[k] || []);
sheets.push({ name: fvAt(tb, 'name') || 'Sheet', rows: out });
}
return sheets.length ? { html: fvGrid(sheets) } : null;
}
if (/presentation/.test(mt)) {
const st = await z.xml('styles.xml'), pl = fvAll(st, 'page-layout-properties')[0], len = v => { const m = /^(-?[\d.]+)(cm|mm|in|pt|pc|px)?$/.exec(v || ''); return m ? +m[1] * ({ cm: 1, mm: .1, in: 2.54, pt: 2.54 / 72, pc: 2.54 / 6, px: 2.54 / 96 }[m[2] || 'cm']) : 0; };
const PW = len(fvAt(pl, 'page-width')) || 28, PH = len(fvAt(pl, 'page-height')) || 15.75, pt = PW / 2.54 * 72;
const slides = [];
for (const pg of fvAll(body, 'page')) {
let h = '';
for (const f of fvKid(pg).filter(c => /^(frame|custom-shape|rect|ellipse)$/.test(c.localName))) {
const x = len(fvAt(f, 'x')), y = len(fvAt(f, 'y')), w = len(fvAt(f, 'width')), hh = len(fvAt(f, 'height'));
const inner = (await blocks(fvOne(f, 'text-box') || f)).replace(/font-size:([\d.]+)pt/g, (_, s) => 'font-size:' + (s / pt * 100).toFixed(3) + 'cqw');
const im = fvOne(f, 'image'), u = im && await img(fvAt(im, 'href'));
h += `<div class="sp" style="left:${(x / PW * 100).toFixed(3)}%;top:${(y / PH * 100).toFixed(3)}%;width:${(w / PW * 100).toFixed(3)}%;height:${(hh / PH * 100).toFixed(3)}%">${u ? `<img src="${u}" alt="" style="width:100%;height:100%;object-fit:fill">` : inner}</div>`;
}
slides.push(`<section class="sl" style="aspect-ratio:${PW}/${PH}">${h}</section><div class="sn">${slides.length + 1}</div>`);
}
return slides.length ? { html: fvPage(`<div class="deck">${slides.join('')}</div>`, `body{background:#2a2832}.deck{max-width:1100px;margin:0 auto;padding:20px 18px 30px}.sl{position:relative;container-type:inline-size;overflow:hidden;background:#fff;border-radius:6px;box-shadow:0 6px 24px rgba(0,0,0,.35);font-size:${(18 / pt * 100).toFixed(3)}cqw;line-height:1.15}.sl .sp{position:absolute;overflow:visible}.sl p{margin:0}.sl ul,.sl ol{margin:0;padding-left:1.2em}.sn{color:#9e99ab;font-size:12px;text-align:center;margin:8px 0 22px}`) } : null;
}
const text = fvAll(body, 'text')[0];
return text ? { html: fvPage(`<div class="pg od">${await blocks(text)}</div>`, `.od{font:11pt/1.4 "Liberation Serif","Times New Roman",Georgia,serif}.od p{margin:0 0 6pt}.od h2,.od h3,.od h4{font-family:"Liberation Sans",Arial,sans-serif;margin:14pt 0 6pt}.od .tb{display:inline-block;width:36pt}.od .tbl{margin:6pt 0}.od .tbl td{border:1px solid #bfc3cb;padding:3pt 6pt;vertical-align:top}.od .tbl td p{margin:0}.od .tbx{border:1px solid #d6d8de;padding:6pt 9pt;margin:6pt 0}`) } : null;
}
// ePub books
async function fvEpub(z) {
const ct = await z.xml('META-INF/container.xml'), opfPath = fvAt(fvAll(ct, 'rootfile')[0], 'full-path'), opf = opfPath && await z.xml(opfPath);
if (!opf) return null;
const man = {}; fvAll(opf, 'item').forEach(i => { man[fvAt(i, 'id')] = { href: fvAt(i, 'href'), type: fvAt(i, 'media-type') || '' }; });
const title = (fvAll(opf, 'title')[0] || {}).textContent || '';
const ok = /^(p|div|section|article|span|h[1-6]|em|strong|i|b|u|s|sub|sup|br|hr|ul|ol|li|blockquote|pre|code|table|thead|tbody|tr|td|th|figure|figcaption|img|a|small|cite|q|dl|dt|dd|aside|header|footer|nav|abbr)$/;
let h = '', n = 0;
for (const ir of fvAll(opf, 'itemref')) {
const it = man[fvAt(ir, 'idref')];
if (!it || !/html/.test(it.type) || n++ > 400) continue;
const path = fvJoin(opfPath, it.href), t = await z.text(path);
if (!t) continue;
let d = new DOMParser().parseFromString(t, 'application/xhtml+xml');
if (d.getElementsByTagName('parsererror').length) d = new DOMParser().parseFromString(t, 'text/html');
const walk = async el => {
let s = '';
for (const c of el.childNodes) {
if (c.nodeType === 3) { s += esc(c.nodeValue); continue; }
if (c.nodeType !== 1) continue;
const tag = c.localName.toLowerCase();
if (tag === 'image' || tag === 'img') { const src = c.getAttribute('src') || fvAt(c, 'href'); const u = src && !/^(https?:|data:)/i.test(src) ? await fvZimg(z, fvJoin(path, src.split('#')[0])) : ''; if (u) s += `<img src="${u}" alt="">`; continue; }
if (/^(script|style|head|title|link|meta)$/.test(tag)) continue;
const inner = await walk(c);
if (!ok.test(tag)) { s += inner; continue; }
if (tag === 'a') { const href = c.getAttribute('href') || ''; s += /^https?:/i.test(href) ? `<a href="${esc(href)}" target="_blank" rel="noopener">${inner}</a>` : inner; continue; }
s += tag === 'br' || tag === 'hr' ? `<${tag}>` : `<${tag}>${inner}</${tag}>`;
}
return s;
};
const b = d.body || d.getElementsByTagName('body')[0];
if (b) h += `<div class="ch">${await walk(b)}</div>`;
}
return { html: fvPage(`<div class="pg ep">${title ? `<div class="bt">${esc(title)}</div>` : ''}${h}</div>`, `.ep{font:17px/1.6 Georgia,"Iowan Old Style","Times New Roman",serif;max-width:720px}.ep .bt{font:600 13px system-ui,sans-serif;color:#8a8696;text-transform:uppercase;letter-spacing:.08em;margin-bottom:18px}.ep .ch+.ch{border-top:1px solid #eee;margin-top:28px;padding-top:12px}.ep img{display:block;margin:12px auto}`) };
}
// RTF (WordPad, TextEdit and many school tools)
function fvRtf(t) {
const skipD = /^(fonttbl|colortbl|stylesheet|info|pict|object|header[lrf]?|footer[lrf]?|footnote|fldinst|themedata|colorschememapping|datastore|xmlnstbl|listtable|listoverridetable|rsidtbl|generator|latentstyles|pgdsctbl|mmathPr|filetbl|revtbl|listtext|pntext|bkmkstart|bkmkend|wgrffmtfilter|xmlopen|operator|author|title|company|nonshppict|shppict|shpinst|sp)$/;
const colors = [''];
const cm = /\{\\colortbl\s*;?([^}]*)\}/.exec(t);
if (cm) cm[1].split(';').forEach(c => { const r = /\\red(\d+)/.exec(c), g = /\\green(\d+)/.exec(c), b = /\\blue(\d+)/.exec(c); if (r || g || b) colors.push(`rgb(${r ? r[1] : 0},${g ? g[1] : 0},${b ? b[1] : 0})`); });
let st = { b: 0, i: 0, u: 0, s: 0, cf: 0, fs: 0, skip: 0, uc: 1, al: '' }, stack = [], paras = [], cur = '', run = '', runKey = '', pendSkip = 0, i = 0, star = false;
const key = () => [st.b, st.i, st.u, st.s, st.cf, st.fs].join();
const flush = () => { if (!run) return; let c = (st.b ? 'font-weight:700;' : '') + (st.i ? 'font-style:italic;' : '') + (st.u || st.s ? 'text-decoration:' + (st.u ? 'underline ' : '') + (st.s ? 'line-through' : '') + ';' : '') + (colors[st.cf] ? 'color:' + colors[st.cf] + ';' : '') + (st.fs ? 'font-size:' + st.fs / 2 + 'pt;' : ''); cur += c ? `<span style="${c}">${run}</span>` : run; run = ''; };
const add = s => { if (st.skip) return; if (pendSkip > 0) { pendSkip--; return; } if (key() !== runKey) { flush(); runKey = key(); } run += s; };
const para = () => { flush(); paras.push(`<p${st.al ? ` style="text-align:${st.al}"` : ''}>${cur || '<br>'}</p>`); cur = ''; };
while (i < t.length) {
const ch = t[i];
if (ch === '{') { flush(); stack.push(Object.assign({}, st)); star = false; i++; continue; }
if (ch === '}') { flush(); st = stack.pop() || st; runKey = ''; i++; continue; }
if (ch === '\\') {
const m = /^\\([a-z]{1,32})(-?\d{1,10})? ?/.exec(t.slice(i, i + 48));
if (m) {
i += m[0].length;
const w = m[1], p = m[2] == null ? null : +m[2];
if (star || skipD.test(w)) { if (!st.skip) flush(); st.skip = 1; star = false; continue; }
if (st.skip) continue;
pendSkip = 0;
if (w === 'par' || w === 'sect') para();
else if (w === 'line') add('<br>');
else if (w === 'tab') add('<span class="tb"></span>');
else if (w === 'cell') add(' &nbsp; ');
else if (w === 'row') para();
else if (w === 'b') st.b = p !== 0; else if (w === 'i') st.i = p !== 0; else if (w === 'ul') st.u = p !== 0; else if (w === 'ulnone') st.u = 0; else if (w === 'strike') st.s = p !== 0;
else if (w === 'plain') Object.assign(st, { b: 0, i: 0, u: 0, s: 0, cf: 0, fs: 0 });
else if (w === 'cf') st.cf = p || 0; else if (w === 'fs') st.fs = p || 0;
else if (w === 'pard') st.al = ''; else if (w === 'qc') st.al = 'center'; else if (w === 'qr') st.al = 'right'; else if (w === 'qj') st.al = 'justify';
else if (w === 'uc') st.uc = p || 0;
else if (w === 'u') { add(esc(String.fromCharCode(p < 0 ? p + 65536 : p))); pendSkip = st.uc; }
else if (w === 'emdash') add('—'); else if (w === 'endash') add('–'); else if (w === 'bullet') add('•'); else if (w === 'lquote') add('‘'); else if (w === 'rquote') add('’'); else if (w === 'ldblquote') add('“'); else if (w === 'rdblquote') add('”'); else if (w === 'emspace' || w === 'enspace') add(' ');
continue;
}
const c2 = t[i + 1];
if (c2 === '*') { star = true; i += 2; continue; }
if (c2 === "'") { const hx = parseInt(t.substr(i + 2, 2), 16); if (pendSkip > 0) pendSkip--; else add(esc(fvDec(new Uint8Array([hx]), 'windows-1252'))); i += 4; continue; }
if (c2 === '\n' || c2 === '\r') { if (!st.skip) para(); i += 2; continue; }
if (c2 === '~') add('&nbsp;'); else if (c2 === '_') add('‑'); else if (c2 === '\\' || c2 === '{' || c2 === '}') add(esc(c2));
i += 2; continue;
}
if (ch === '\r' || ch === '\n') { i++; continue; }
add(esc(ch)); i++;
}
para();
while (paras.length > 1 && paras[paras.length - 1] === '<p><br></p>') paras.pop();
return { html: fvPage(`<div class="pg rt">${paras.join('')}</div>`, `.rt{font:12pt/1.4 "Helvetica Neue",Helvetica,Arial,sans-serif}.rt p{margin:0;min-height:1.2em}.rt .tb{display:inline-block;width:36pt}`) };
}
// old Office files (.doc, .xls, .ppt) are a "compound file": a small file system inside the file
function fvCfb(u) {
const dv = new DataView(u.buffer, u.byteOffset, u.byteLength);
if (u.length < 512 || dv.getUint32(0, true) !== 0xe011cfd0) return null;
const ss = 1 << dv.getUint16(30, true), mss = 1 << dv.getUint16(32, true), nFat = dv.getUint32(44, true), dir0 = dv.getUint32(48, true), cut = dv.getUint32(56, true) || 4096, mf0 = dv.getUint32(60, true), nDif = dv.getUint32(72, true);
const at = n => (n + 1) * ss, difat = [];
for (let i = 0; i < 109; i++) difat.push(dv.getUint32(76 + i * 4, true));
for (let d = dv.getUint32(68, true), k = 0; k < nDif && d < 0xfffffffa && at(d) + ss <= u.length; k++) { for (let i = 0; i < ss / 4 - 1; i++) difat.push(dv.getUint32(at(d) + i * 4, true)); d = dv.getUint32(at(d) + ss - 4, true); }
const fat = [];
for (let k = 0; k < nFat && difat[k] < 0xfffffffa; k++) { const o = at(difat[k]); if (o + ss > u.length) break; for (let i = 0; i < ss / 4; i++) fat.push(dv.getUint32(o + i * 4, true)); }
const chain = (s, tbl) => { const c = [], seen = new Set(); while (s < 0xfffffffa && !seen.has(s) && c.length < 4e5) { seen.add(s); c.push(s); s = tbl[s]; } return c; };
const read = (s, size) => { const c = chain(s, fat), b = new Uint8Array(c.length * ss); c.forEach((n, i) => { if (at(n) + ss <= u.length) b.set(u.subarray(at(n), at(n) + ss), i * ss); }); return size == null ? b : b.subarray(0, size); };
const db = read(dir0), ents = [];
for (let o = 0; o + 128 <= db.length; o += 128) { const nl = db[o + 64] | db[o + 65] << 8, dd = new DataView(db.buffer, db.byteOffset + o, 128); ents.push({ name: fvDec(db.subarray(o, o + Math.max(0, Math.min(64, nl) - 2)), 'utf-16le'), type: db[o + 66], start: dd.getUint32(116, true), size: dd.getUint32(120, true) }); }
const mf = [], mb = mf0 < 0xfffffffa ? read(mf0) : new Uint8Array(0), mdv = new DataView(mb.buffer, mb.byteOffset, mb.byteLength);
for (let i = 0; i + 4 <= mb.length; i += 4) mf.push(mdv.getUint32(i, true));
const root = ents[0], mini = root && root.start < 0xfffffffa ? read(root.start, root.size) : new Uint8Array(0);
const get = name => { const e = ents.find(x => x.type === 2 && x.name.toLowerCase() === name.toLowerCase()); if (!e) return null; if (e.size < cut) { const c = chain(e.start, mf), b = new Uint8Array(c.length * mss); c.forEach((n, i) => b.set(mini.subarray(n * mss, (n + 1) * mss), i * mss)); return b.subarray(0, e.size); } return read(e.start, e.size); };
return { get, names: ents.map(e => e.name) };
}
function fvDoc(u) {
const c = fvCfb(u), wd = c && c.get('WordDocument');
if (!wd || wd.length < 0x1aa) return null;
const dv = new DataView(wd.buffer, wd.byteOffset, wd.byteLength), tb = c.get(dv.getUint16(10, true) & 0x200 ? '1Table' : '0Table');
if (!tb) return null;
const td = new DataView(tb.buffer, tb.byteOffset, tb.byteLength), fc = dv.getUint32(0x1a2, true), lcb = dv.getUint32(0x1a6, true), ccp = dv.getInt32(0x4c, true);
let p = fc, text = '';
while (p < fc + lcb && p < tb.length) {
if (tb[p] === 1) { p += 3 + td.getInt16(p + 1, true); continue; }
if (tb[p] !== 2) break;
const len = td.getUint32(p + 1, true), n = (len - 4) / 12, b = p + 5;
for (let i = 0; i < n; i++) {
const cp0 = td.getUint32(b + i * 4, true), cp1 = td.getUint32(b + (i + 1) * 4, true);
let f = td.getUint32(b + (n + 1) * 4 + i * 8 + 2, true);
if (f & 0x40000000) { f = (f & 0x3fffffff) >>> 1; text += fvDec(wd.subarray(f, f + cp1 - cp0), 'windows-1252'); }
else text += fvDec(wd.subarray(f, f + 2 * (cp1 - cp0)), 'utf-16le');
}
break;
}
if (!text) return null;
if (ccp > 0) text = text.slice(0, ccp);
let out = '';
const hide = [];
for (const ch of text) { if (ch === '\x13') { hide.push(true); continue; } if (ch === '\x14') { if (hide.length) hide[hide.length - 1] = false; continue; } if (ch === '\x15') { hide.pop(); continue; } if (!hide.some(Boolean)) out += ch; }
const paras = out.replace(/[\x01\x08]/g, '').replace(/\x1e/g, '-').replace(/\x1f/g, '').split(/\r|\x0c/).map(s => `<p>${s.split('\x07').map(x => esc(x).replace(/\x0b/g, '<br>').replace(/\t/g, '<span class="tb"></span>')).join(' &nbsp; ') || '<br>'}</p>`);
return { html: fvPage(`<div class="note">An older Word file: the words are all here, but bold, pictures and layout aren’t. Download it to see it exactly.</div><div class="pg rt">${paras.join('')}</div>`, `.rt{font:12pt/1.45 Calibri,Carlito,"Times New Roman",serif}.rt p{margin:0 0 6pt;min-height:1.2em}.rt .tb{display:inline-block;width:36pt}`) };
}
// PackBits run-length decoding (PSD and TIFF)
function fvPack(src, s, e, out, o, max) {
while (s < e && o < max) { const n = src[s++]; if (n < 128) { const c = Math.min(n + 1, max - o, e - s); out.set(src.subarray(s, s + c), o); o += c; s += n + 1; } else if (n > 128) { const c = Math.min(257 - n, max - o); out.fill(src[s++], o, o + c); o += c; } }
return o;
}
const fvCanvasUrl = (cv, alpha) => new Promise(res => cv.toBlob(b => res(b ? fvUrl(b) : ''), alpha ? 'image/png' : 'image/jpeg', .92));
const fvCanvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
// Photoshop (.psd, .psb): the flattened picture Photoshop saves with every file
async function fvPsd(u) {
const dv = new DataView(u.buffer, u.byteOffset, u.byteLength);
if (u.length < 30 || dv.getUint32(0) !== 0x38425053) return null;
const ver = dv.getUint16(4), nch = dv.getUint16(12), H = dv.getUint32(14), W = dv.getUint32(18), depth = dv.getUint16(22), mode = dv.getUint16(24);
let p = 26;
const cmLen = dv.getUint32(p), pal = u.subarray(p + 4, p + 4 + cmLen); p += 4 + cmLen;
const irLen = dv.getUint32(p), ir0 = p + 4; p += 4 + irLen;
let thumb = null;
for (let q = ir0; q + 12 <= ir0 + irLen;) {
if (dv.getUint32(q) !== 0x3842494d) break;
const id = dv.getUint16(q + 4), nl = u[q + 6], q2 = q + 6 + ((nl + 2) & ~1), sz = dv.getUint32(q2);
if ((id === 1036 || id === 1033) && sz > 28) thumb = { data: u.subarray(q2 + 4 + 28, q2 + 4 + sz), bgr: id === 1033 };
q = q2 + 4 + ((sz + 1) & ~1);
}
const big = ver === 2, lmLen = big ? Number(dv.getBigUint64(p)) : dv.getUint32(p), lm0 = p + (big ? 8 : 4);
let mergedAlpha = false;
if (lmLen > 6) { const li = big ? Number(dv.getBigUint64(lm0)) : dv.getUint32(lm0); if (li > 0) mergedAlpha = dv.getInt16(lm0 + (big ? 8 : 4)) < 0; }
p = lm0 + lmLen;
const comp = p + 2 <= u.length ? dv.getUint16(p) : -1;
p += 2;
const thumbOut = async () => thumb ? { url: fvUrl(thumb.data, 'image/jpeg'), as: 'image', note: 'A small preview Photoshop saved with the file.' } : null;
if ((comp !== 0 && comp !== 1) || ![1, 8, 16, 32].includes(depth) || W * H === 0) return thumbOut();
const step = Math.max(1, Math.ceil(Math.sqrt(W * H / 16e6))), ow = Math.ceil(W / step), oh = Math.ceil(H / step);
const want = mode === 3 ? [0, 1, 2] : mode === 4 ? [0, 1, 2, 3] : mode === 9 ? [0] : [0];
const alphaCh = (mode === 3 && nch > 3 && mergedAlpha) ? 3 : (mode === 1 && nch > 1 && mergedAlpha) ? 1 : -1;
if (alphaCh >= 0) want.push(alphaCh);
const rb = depth === 1 ? Math.ceil(W / 8) : W * depth / 8, row = new Uint8Array(rb), planes = {};
let starts = null;
if (comp === 1) {
const cs = big ? 4 : 2, n = nch * H; starts = new Float64Array(n + 1); let o = p + n * cs;
for (let k = 0; k < n; k++) { starts[k] = o; o += big ? dv.getUint32(p + k * 4) : dv.getUint16(p + k * 2); }
starts[n] = o;
}
for (const c of want) {
if (c >= nch) return thumbOut();
const pl = planes[c] = new Uint8Array(ow * oh);
for (let oy = 0; oy < oh; oy++) {
const y = oy * step, k = c * H + y;
if (comp === 1) { if (starts[k + 1] > u.length) return thumbOut(); fvPack(u, starts[k], starts[k + 1], row, 0, rb); }
else { const o = p + k * rb; if (o + rb > u.length) return thumbOut(); row.set(u.subarray(o, o + rb)); }
const base = oy * ow;
if (depth === 8) for (let ox = 0, x = 0; ox < ow; ox++, x += step) pl[base + ox] = row[x];
else if (depth === 16) for (let ox = 0, x = 0; ox < ow; ox++, x += step) pl[base + ox] = row[x * 2];
else if (depth === 32) { const rv = new DataView(row.buffer); for (let ox = 0, x = 0; ox < ow; ox++, x += step) pl[base + ox] = Math.round(Math.pow(Math.min(1, Math.max(0, rv.getFloat32(x * 4))), 1 / 2.2) * 255); }
else for (let ox = 0, x = 0; ox < ow; ox++, x += step) pl[base + ox] = (row[x >> 3] >> (7 - (x & 7))) & 1 ? 0 : 255;
}
await new Promise(r => setTimeout(r, 0));
}
const cv = fvCanvas(ow, oh), cx = cv.getContext('2d'), im = cx.createImageData(ow, oh), d = im.data, N = ow * oh;
const P0 = planes[0], P1 = planes[1], P2 = planes[2], P3 = planes[3], A = alphaCh >= 0 ? planes[alphaCh] : null;
for (let i = 0, j = 0; i < N; i++, j += 4) {
if (mode === 3) { d[j] = P0[i]; d[j + 1] = P1[i]; d[j + 2] = P2[i]; }
else if (mode === 4) { const k = P3[i]; d[j] = P0[i] * k / 255; d[j + 1] = P1[i] * k / 255; d[j + 2] = P2[i] * k / 255; }
else if (mode === 2 && pal.length >= 768) { const v = P0[i]; d[j] = pal[v]; d[j + 1] = pal[256 + v]; d[j + 2] = pal[512 + v]; }
else { d[j] = d[j + 1] = d[j + 2] = P0[i]; }
d[j + 3] = A ? A[i] : 255;
}
cx.putImageData(im, 0, 0);
return { url: await fvCanvasUrl(cv, !!A), as: 'image', note: step > 1 ? `Shown at ${ow} × ${oh} (the full picture is ${W} × ${H}).` : '' };
}
// TIFF (scans and photos): uncompressed, LZW, PackBits and Deflate, first page
function fvLzw(src, outLen) {
const out = new Uint8Array(outLen), pre = new Int32Array(4096), suf = new Uint8Array(4096), len = new Int32Array(4096);
for (let i = 0; i < 256; i++) { pre[i] = -1; suf[i] = i; len[i] = 1; }
let bit = 0, w = 9, next = 258, old = -1, op = 0;
const total = src.length * 8;
const emit = c => { const L = len[c], s = op; let q = op + L - 1; while (c >= 0) { if (q < outLen) out[q] = suf[c]; q--; c = pre[c]; } op += L; return s < outLen ? out[s] : 0; };
while (bit + w <= total && op < outLen) {
const by = bit >> 3, code = (((src[by] << 16) | ((src[by + 1] || 0) << 8) | (src[by + 2] || 0)) >> (24 - (bit & 7) - w)) & ((1 << w) - 1);
bit += w;
if (code === 257) break;
if (code === 256) { next = 258; w = 9; old = -1; continue; }
if (old < 0) { emit(code); old = code; continue; }
let first;
if (code < next) first = emit(code); else { first = emit(old); if (op < outLen) out[op] = first; op++; }
if (next < 4096) { pre[next] = old; suf[next] = code < next ? first : first; len[next] = len[old] + 1; next++; }
if (next + 1 >= (1 << w) && w < 12) w++;
old = code;
}
return out;
}
async function fvTiff(u) {
const le = u[0] === 0x49, dv = new DataView(u.buffer, u.byteOffset, u.byteLength);
if (dv.getUint16(2, le) !== 42) return null;
const off = dv.getUint32(4, le), n = dv.getUint16(off, le), tags = {}, SZ = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8 };
for (let k = 0; k < n; k++) {
const e = off + 2 + k * 12, tag = dv.getUint16(e, le), type = dv.getUint16(e + 2, le), cnt = dv.getUint32(e + 4, le), bytes = (SZ[type] || 1) * cnt, at = bytes <= 4 ? e + 8 : dv.getUint32(e + 8, le), vals = [];
for (let i = 0; i < Math.min(cnt, 1e6); i++) vals.push(type === 3 ? dv.getUint16(at + i * 2, le) : type === 4 ? dv.getUint32(at + i * 4, le) : u[at + i]);
tags[tag] = vals;
}
const g = (t, d) => tags[t] ? tags[t][0] : d;
const W = g(256), H = g(257), bps = g(258, 1), spp = g(277, 1), comp = g(259, 1), ph = g(262, 1), pred = g(317, 1), planar = g(284, 1);
if (!W || !H || planar !== 1 || ![1, 5, 8, 32773, 32946].includes(comp) || ![1, 8, 16].includes(bps) || ![0, 1, 2, 3, 5].includes(ph)) return null;
const tiled = !!tags[322], tw = tiled ? g(322) : W, th = tiled ? g(323) : g(278, H), offs = tags[tiled ? 324 : 273] || [], cnts = tags[tiled ? 325 : 279] || [];
const bpp = spp * bps / 8, rowB = bps === 1 ? Math.ceil(tw * spp / 8) : tw * bpp, step = Math.max(1, Math.ceil(Math.sqrt(W * H / 16e6))), ow = Math.ceil(W / step), oh = Math.ceil(H / step);
const cv = fvCanvas(ow, oh), cx = cv.getContext('2d'), im = cx.createImageData(ow, oh), d = im.data, cmap = tags[320], alpha = spp > (ph === 2 ? 3 : ph === 5 ? 4 : 1);
const across = tiled ? Math.ceil(W / tw) : 1;
for (let k = 0; k < offs.length; k++) {
const raw = u.subarray(offs[k], offs[k] + (cnts[k] || 0)), need = rowB * th;
let px;
if (comp === 1) px = raw;
else if (comp === 32773) { px = new Uint8Array(need); fvPack(raw, 0, raw.length, px, 0, need); }
else if (comp === 5) px = fvLzw(raw, need);
else px = await fvInflate(raw, 'deflate');
if (pred === 2 && bps === 8) for (let y = 0; y < th; y++) for (let x = spp; x < tw * spp; x++) px[y * rowB + x] = (px[y * rowB + x] + px[y * rowB + x - spp]) & 255;
const x0 = tiled ? (k % across) * tw : 0, y0 = tiled ? Math.floor(k / across) * th : k * th;
for (let ty = 0; ty < th; ty++) {
const y = y0 + ty; if (y >= H || y % step) continue;
for (let tx = 0; tx < tw; tx++) {
const x = x0 + tx; if (x >= W || x % step) continue;
const j = ((y / step) * ow + x / step) * 4, s = ty * rowB + tx * bpp;
const v = i => bps === 16 ? px[s + i * 2 + (le ? 1 : 0)] : px[s + i];
if (bps === 1) { const bitv = (px[ty * rowB + (tx >> 3)] >> (7 - (tx & 7))) & 1, c = (ph === 0 ? !bitv : bitv) ? 255 : 0; d[j] = d[j + 1] = d[j + 2] = c; d[j + 3] = 255; continue; }
if (ph === 2) { d[j] = v(0); d[j + 1] = v(1); d[j + 2] = v(2); d[j + 3] = alpha ? v(3) : 255; }
else if (ph === 5) { const kk = 255 - v(3); d[j] = (255 - v(0)) * kk / 255; d[j + 1] = (255 - v(1)) * kk / 255; d[j + 2] = (255 - v(2)) * kk / 255; d[j + 3] = 255; }
else if (ph === 3 && cmap) { const c = v(0), M = cmap.length / 3; d[j] = cmap[c] >> 8; d[j + 1] = cmap[M + c] >> 8; d[j + 2] = cmap[2 * M + c] >> 8; d[j + 3] = 255; }
else { const c = ph === 0 ? 255 - v(0) : v(0); d[j] = d[j + 1] = d[j + 2] = c; d[j + 3] = alpha ? v(1) : 255; }
}
}
}
cx.putImageData(im, 0, 0);
return { url: await fvCanvasUrl(cv, alpha), as: 'image', note: step > 1 ? `Shown at ${ow} × ${oh} (the full picture is ${W} × ${H}).` : '' };
}
// Markdown, code and plain text
function fvMd(t) {
const emph = h => h.replace(/\*\*([^*]+)\*\*|__([^_]+)__/g, (_, a, b) => '<strong>' + (a || b) + '</strong>').replace(/(^|[^*\w])\*([^*\n]+)\*|(^|[^_\w])_([^_\n]+)_/g, (m, a, b, c, d) => (a != null ? a : c) + '<em>' + (b || d) + '</em>').replace(/~~([^~]+)~~/g, '<del>$1</del>');
const inl = s => {
const keep = [], put = h => '\u0001' + (keep.push(h) - 1) + '\u0002';
const t = String(s == null ? '' : s).replace(/[\u0001\u0002]/g, '').replace(/`([^`]+)`|!\[([^\]]*)\]\((https?:[^)\s]+)[^)]*\)|\[([^\]]+)\]\((https?:[^)\s]+|mailto:[^)\s]+)[^)]*\)|(^|[\s(])(https?:\/\/[^\s<)]+)/g, (m, code, alt, img, text, href, pre, auto) =>
code != null ? put('<code>' + esc(code) + '</code>')
: img != null ? put('<img src="' + esc(img) + '" alt="' + esc(alt) + '">')
: href != null ? put('<a href="' + esc(href) + '" target="_blank" rel="noopener">' + emph(esc(text)) + '</a>')
: pre + put('<a href="' + esc(auto) + '" target="_blank" rel="noopener">' + esc(auto) + '</a>'));
return emph(esc(t)).replace(/\u0001(\d+)\u0002/g, (_, i) => keep[i]);
};
const L = t.replace(/\r\n?/g, '\n').split('\n'), out = [];
for (let i = 0; i < L.length;) {
const l = L[i];
if (/^\s*```/.test(l)) { const buf = []; i++; while (i < L.length && !/^\s*```/.test(L[i])) buf.push(L[i++]); i++; out.push(`<pre><code>${esc(buf.join('\n'))}</code></pre>`); continue; }
let m;
if ((m = /^(#{1,6})\s+(.*?)\s*#*$/.exec(l))) { out.push(`<h${m[1].length}>${inl(m[2])}</h${m[1].length}>`); i++; continue; }
if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
if (/^\s*>/.test(l)) { const buf = []; while (i < L.length && /^\s*>/.test(L[i])) buf.push(L[i++].replace(/^\s*>\s?/, '')); out.push(`<blockquote>${fvMd(buf.join('\n')).inner}</blockquote>`); continue; }
if (/^\s*\|.*\|\s*$/.test(l) && /^\s*\|?\s*:?-+/.test(L[i + 1] || '')) { const row = s => s.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim()); const hd = row(l); i += 2; const rs = []; while (i < L.length && /^\s*\|.*\|\s*$/.test(L[i])) rs.push(row(L[i++])); out.push(`<table><thead><tr>${hd.map(c => `<th>${inl(c)}</th>`).join('')}</tr></thead><tbody>${rs.map(r => `<tr>${r.map(c => `<td>${inl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`); continue; }
if (/^\s*([-*+]|\d+[.)])\s+/.test(l)) { const ol = /^\s*\d/.test(l), st = ol ? parseInt(l.trim(), 10) : 1, items = []; while (i < L.length && /^\s*([-*+]|\d+[.)])\s+/.test(L[i])) { const ind = L[i].match(/^\s*/)[0].length; items.push(`<li${ind >= 2 ? ` style="margin-left:${Math.floor(ind / 2) * 18}px"` : ''}>${inl(L[i].replace(/^\s*([-*+]|\d+[.)])\s+/, '').replace(/^\[( |x)\]\s*/i, (_, x) => x.trim() ? '☑ ' : '☐ '))}</li>`); i++; } out.push(ol ? `<ol${st > 1 ? ` start="${st}"` : ''}>${items.join('')}</ol>` : `<ul>${items.join('')}</ul>`); continue; }
if (!l.trim()) { i++; continue; }
const buf = []; while (i < L.length && L[i].trim() && !/^(#{1,6}\s|\s*```|\s*>|\s*([-*+]|\d+[.)])\s+)/.test(L[i])) buf.push(L[i++]);
out.push(`<p>${buf.map(inl).join('<br>')}</p>`);
}
const inner = out.join('\n');
return { inner, html: fvPage(`<div class="pg md">${inner}</div>`, `.md{font-size:15.5px;line-height:1.6}.md h1,.md h2{border-bottom:1px solid #eceef2;padding-bottom:.25em}.md code{background:#f1f2f5;border-radius:5px;padding:.1em .35em;font:13.5px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}.md pre{background:#f6f7f9;border:1px solid #e6e8ec;border-radius:8px;padding:12px 14px;overflow:auto}.md pre code{background:none;padding:0}.md blockquote{margin:0 0 1em;padding:0 1em;color:#5d5a6a;border-left:4px solid #dcdfe5}.md table{margin:0 0 1em}.md th,.md td{border:1px solid #dfe2e7;padding:5px 10px}.md th{background:#f6f7f9}.md hr{border:0;border-top:1px solid #e3e5ea;margin:1.5em 0}`) };
}
function fvCode(t, name, note) {
const L = t.replace(/\r\n?/g, '\n').split('\n'), more = L.length > 20000;
const rows = L.slice(0, 20000).map((l, i) => `<tr><td class="ln">${i + 1}</td><td class="lc">${esc(l) || ' '}</td></tr>`).join('');
return { html: fvPage(`${note || more ? `<div class="note top">${esc(note || '')}${more ? (note ? ' ' : '') + 'Showing the first 20,000 lines.' : ''}</div>` : ''}<table class="cd">${rows}</table>`, `body{background:#fff}.cd{font:13px/1.55 ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;border-collapse:collapse;min-width:100%}.cd td{padding:0 14px 0 0;vertical-align:top}.cd .ln{position:sticky;left:0;background:#f6f7f9;color:#9a98a6;text-align:right;padding:0 10px 0 14px;user-select:none;border-right:1px solid #eceef2;min-width:48px}.cd .lc{white-space:pre-wrap;word-break:break-word;padding-left:14px;tab-size:4}.cd tr:first-child td{padding-top:10px}.cd tr:last-child td{padding-bottom:14px}`) };
}
const fvTextOf = u => { if (u[0] === 0xff && u[1] === 0xfe) return fvDec(u.subarray(2), 'utf-16le'); if (u[0] === 0xfe && u[1] === 0xff) return fvDec(u.subarray(2), 'utf-16be'); return fvDec(u[0] === 0xef && u[1] === 0xbb && u[2] === 0xbf ? u.subarray(3) : u); };
const fvLooksText = u => { const n = Math.min(u.length, 8192); if (!n) return true; let bad = 0; for (let i = 0; i < n; i++) { const c = u[i]; if (c === 0) return u[0] === 0xff || u[0] === 0xfe; if (c < 9 || (c > 13 && c < 32 && c !== 27)) bad++; } return bad / n < .02; };
// fonts: a type sample in the font itself
function fvFont(u, name, e) {
const url = fvUrl(u, { ttf: 'font/ttf', otf: 'font/otf', woff: 'font/woff', woff2: 'font/woff2' }[e] || 'font/ttf');
const s = 'The quick brown fox jumps over the lazy dog.';
return { html: fvPage(`<div class="pg ft"><div class="fn">${esc(name)}</div><div class="ab">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz<br>0123456789 !?&amp;@#$%()*+-=/</div>${[12, 16, 24, 36, 48, 72].map(z => `<div class="sz"><span>${z}</span><div style="font-size:${z}px">${s}</div></div>`).join('')}</div>`, `@font-face{font-family:FVF;src:url("${url}")}.ft .fn{font:600 13px system-ui,sans-serif;color:#8a8696;margin-bottom:14px}.ft .ab,.ft .sz div{font-family:FVF,serif}.ft .ab{font-size:30px;line-height:1.35;margin-bottom:22px;word-break:break-all}.ft .sz{display:flex;gap:14px;align-items:baseline;border-top:1px solid #eef0f3;padding:10px 0}.ft .sz span{font:12px system-ui,sans-serif;color:#9a98a6;min-width:22px}.ft .sz div{line-height:1.2;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}`) };
}
// a zip of files: what's inside
function fvZipList(z, name) {
const list = [...z.files.values()].filter(f => !/(^|\/)(__MACOSX|\.DS_Store)(\/|$)/.test(f.name)).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
const total = list.reduce((t, f) => t + f.size, 0);
let last = [];
const rows = list.slice(0, 3000).map(f => {
const parts = f.name.split('/'), dirs = parts.slice(0, -1);
let h = '';
dirs.forEach((d, i) => { if (last[i] !== d) { h += `<div class="zr zd" style="padding-left:${14 + i * 18}px">📁 ${esc(d)}</div>`; last = last.slice(0, i).concat(d); } });
last = last.slice(0, dirs.length);
return h + `<div class="zr" style="padding-left:${14 + dirs.length * 18}px"><span class="zn">${esc(parts[parts.length - 1])}</span><span class="zs">${esc(fmtSize(f.size) || '0 KB')}</span></div>`;
}).join('');
return { html: fvPage(`<div class="pg zl"><div class="zt">${esc(name)}</div><div class="zsum">${list.length} file${list.length === 1 ? '' : 's'} · ${esc(fmtSize(total) || '0 KB')} unzipped. Download it to open them.</div>${rows}</div>`, `.zl{padding:28px 0 18px}.zl .zt{font-weight:700;font-size:18px;padding:0 22px}.zl .zsum{color:#77737f;font-size:13px;padding:2px 22px 14px;border-bottom:1px solid #eef0f3}.zr{display:flex;gap:12px;align-items:center;padding:6px 22px;border-bottom:1px solid #f3f4f6;font-size:13.5px}.zr.zd{font-weight:600;color:#4b4857;background:#fafafb}.zn{flex:1;min-width:0;overflow-wrap:anywhere}.zs{color:#9a98a6;font-size:12px;white-space:nowrap}`) };
}
// Everything starts here: the file's bytes and its name in, a way to show it out (or null if it can't be shown)
async function fileShow(buf, name, mime) {
const u = fvU8(buf), e = extOf(String(name || '').toLowerCase()), sig = (o, ...b) => b.every((x, i) => u[o + i] === x);
mime = String(mime || '').toLowerCase();
if (sig(0, 0x25, 0x50, 0x44, 0x46)) return { url: fvUrl(u, 'application/pdf'), as: 'pdf' };
if (sig(0, 0x38, 0x42, 0x50, 0x53)) return fvPsd(u);
if (sig(0, 0x49, 0x49, 0x2a, 0) || sig(0, 0x4d, 0x4d, 0, 0x2a)) return fvTiff(u);
if (sig(0, 0x7b, 0x5c, 0x72, 0x74, 0x66)) return fvRtf(fvDec(u, 'windows-1252'));
if (sig(0, 0xd0, 0xcf, 0x11, 0xe0)) return fvDoc(u);
if (sig(0, 0x50, 0x4b, 3, 4) || sig(0, 0x50, 0x4b, 5, 6)) {
const z = fvZip(u);
if (!z) return null;
if (z.find('word/document.xml')) return fvDocx(z);
if (z.find('xl/workbook.xml')) return fvXlsx(z);
if (z.find('ppt/presentation.xml')) return fvPptx(z);
const mt = ((await z.text('mimetype')) || '').trim();
if (/opendocument/.test(mt) || z.find('content.xml') && /^od[tspg]$|^ot[tsp]$/.test(e)) return fvOdf(z, mt || { ods: 'spreadsheet', odp: 'presentation' }[e] || 'text');
if (mt === 'application/epub+zip' || e === 'epub') return fvEpub(z);
const pv = ['preview.jpg', 'QuickLook/Preview.pdf', 'QuickLook/Thumbnail.jpg', 'Thumbnails/thumbnail.png'].find(p => z.find(p));
if (pv && (/^(pages|key|numbers)$/.test(e) || z.find('Index/Document.iwa') || z.find('index.xml') || z.find('Index.zip'))) {
const b = await z.get(pv), pdf = /\.pdf$/.test(pv);
return b && { url: fvUrl(b, pdf ? 'application/pdf' : FV_IMG[extOf(pv)]), as: pdf ? 'pdf' : 'image', note: 'This is the preview ' + ({ key: 'Keynote', numbers: 'Numbers' }[e] || 'Pages') + ' saved of the first page. Download it to see all of it.' };
}
return fvZipList(z, name);
}
if (/^(ttf|otf|woff2?)$/.test(e) || sig(0, 0x77, 0x4f, 0x46, 0x46) || sig(0, 0x77, 0x4f, 0x46, 0x32)) return fvFont(u, name, e);
if (FV_IMG[e] || /^image\/(png|jpe?g|gif|webp|svg|bmp|x-icon|avif)/.test(mime)) return { url: fvUrl(u, FV_IMG[e] || mime), as: 'image' };
if (FV_VID[e] || /^video\//.test(mime)) return { url: fvUrl(u, FV_VID[e] || mime), as: 'video' };
if (FV_AUD[e] || /^audio\//.test(mime)) return { url: fvUrl(u, FV_AUD[e] || mime), as: 'audio' };
if (/^(heic|heif|raw|cr2|cr3|nef|arw|dng|xcf|kra|sketch|fig|indd|xd|blend|fbx|max|exe|dmg|iso|msi|bin)$/.test(e)) return null;
if (!(FV_TEXT.test(e) || /^text\/|json|xml|javascript/.test(mime) || fvLooksText(u))) return null;
const t = fvTextOf(u.length > 20e6 ? u.subarray(0, 20e6) : u);
if (e === 'csv' || e === 'tsv' || /csv/.test(mime)) { const first = t.slice(0, t.indexOf('\n') + 1 || 2000); return fvCsv(t, e === 'tsv' || first.split('\t').length > first.split(',').length ? '\t' : first.split(';').length > first.split(',').length ? ';' : ','); }
if (/^(md|markdown|mdx)$/.test(e)) return fvMd(t);
if (/^(html?|xhtml)$/.test(e)) return { html: t, page: true };
if (/^(json|geojson|ipynb)$/.test(e) && t.length < 5e6) { try { return fvCode(JSON.stringify(JSON.parse(t), null, 2), name); } catch (x) {} }
return fvCode(t, name);
}
// makes the element that shows fileShow's result in a page (Classboard's own window, or a game tab)
function fvEl(d, out, css) {
const mk = tag => { const e = d.createElement(tag); if (css) e.style.cssText = css; return e; };
if (out.html) { const f = mk('iframe'); f.setAttribute('sandbox', out.page ? 'allow-popups allow-popups-to-escape-sandbox' : 'allow-same-origin allow-popups allow-popups-to-escape-sandbox'); f.setAttribute('title', 'File'); f.style.background = out.page ? '#fff' : '#e9ebef'; f.srcdoc = out.html; return f; }
if (out.as === 'pdf') { const f = mk('iframe'); f.style.background = '#fff'; f.src = out.url; return f; }
const box = mk('div');
box.style.cssText += ';overflow:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:' + (out.as === 'video' ? '#000' : '#0b0a10') + ';padding:' + (out.as === 'video' ? 0 : 12) + 'px;box-sizing:border-box';
const m = d.createElement(out.as === 'image' ? 'img' : out.as);
if (out.as === 'image') { m.style.cssText = 'max-width:100%;max-height:100%;object-fit:contain;min-height:0'; m.alt = ''; }
else { m.controls = true; m.preload = 'metadata'; m.style.cssText = out.as === 'video' ? 'width:100%;max-height:100%' : 'width:min(560px,100%)'; }
m.src = out.url;
box.appendChild(m);
if (out.note) { const n = d.createElement('div'); n.textContent = out.note; n.style.cssText = 'color:#a7a2b4;font:12.5px system-ui,sans-serif;text-align:center;flex:none'; box.appendChild(n); }
return box;
}
// remembers the last few files shown so going back and forth doesn't read them again
const FV_MEMO = [];
function fileShowMemo(key, getBuf, name, mime) {
const hit = FV_MEMO.find(x => x.key === key);
if (hit) return hit.p;
const m = { key, urls: [] };
m.p = Promise.resolve().then(getBuf).then(async buf => { fvUrls = m.urls; try { return await fileShow(buf, name, mime); } finally { fvUrls = null; } });
FV_MEMO.unshift(m);
while (FV_MEMO.length > 4) FV_MEMO.pop().urls.forEach(x => URL.revokeObjectURL(x));
return m.p;
}
function docView(d, p) {
const FILL = 'position:absolute;inset:0;width:100%;height:100%;border:0;';
const mk = (tag, css) => { const e = d.createElement(tag); e.className = 'gframe'; e.style.cssText = FILL + (css || ''); return e; };
const panel = (title, sub, href, label, dl) => {
const box = mk('div', 'display:grid;place-items:center;background:#0b0a10;color:#f1eef5;font:15px system-ui,sans-serif;text-align:center;padding:20px;box-sizing:border-box');
box.innerHTML = `<div><div style="font-size:18px;font-weight:700;margin-bottom:6px">${esc(title)}</div><div style="color:#918aa0;margin-bottom:16px">${esc(sub)}</div></div>`;
if (href) {
const a = d.createElement('a');
a.style.cssText = 'display:inline-block;padding:10px 18px;border-radius:10px;background:#a78bfa;color:#0b0a10;font-weight:700;text-decoration:none';
a.href = href; a.textContent = label;
if (dl) a.download = dl; else { a.target = '_blank'; a.rel = 'noopener'; }
box.firstChild.appendChild(a);
}
return box;
};
if (p.kind === 'html') { const f = mk('iframe', 'background:#fff'); f.setAttribute('allow', 'fullscreen; autoplay'); return fillDoc(f, p.id).then(() => f); }
if (p.kind === 'link') return docLinkUrl(p.id).then(u => u ? panel(p.name, 'This study resource is a link to another website.', u, 'Open link') : panel(p.name, "This link doesn't have a web address in it.", ''));
return docBlob(p.id).then(url => {
if (p.kind === 'pdf') { const f = mk('iframe', 'background:#fff'); f.src = url; return f; }
if (p.kind === 'image') { const box = mk('div', 'overflow:auto;display:grid;place-items:center;background:#0b0a10'); const img = d.createElement('img'); img.style.cssText = 'max-width:100%;max-height:100%;object-fit:contain'; img.src = url; box.appendChild(img); return box; }
const none = () => panel(p.name, (p.ext ? p.ext.toUpperCase() + ' files' : 'These files') + " can't be shown here, but you can download it.", url, 'Download', p.id.split('/').pop());
return fileShowMemo('doc:' + p.id, () => fetch(url).then(r => r.arrayBuffer()), p.id.split('/').pop())
.then(out => { if (!out) return none(); const el = fvEl(d, out, FILL); el.classList.add('gframe'); return el; }, none);
});
}
function startDoc(ct, path) {
const box = ct.querySelector('.frame'), p = DOCS.find(x => x.id === path);
if (!box || !p) return;
const k = !!(S.docKey && p.key);
docView(document, k ? p.key : p).then(el => { if (S.view === 'read' && S.doc === path && !!(S.docKey && p.key) === k && box.isConnected) { box.innerHTML = ''; box.appendChild(el); } })
.catch(() => { if (box.isConnected) box.innerHTML = empty("Couldn't load this resource. Check your connection and try again."); });
}
// "How accurate was this to your class?" bar on every study resource. The rating is emailed (web3forms, like
// reports) and remembered in this browser (classdash_ratings) so it shrinks to a small line once it's sent.
// The X hides the bar on that one resource for good (classdash_rateHide); while changing a rating it just cancels.
const STAR = '<svg viewBox="0 0 24 24"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>';
const RATE_WORDS = ['', 'Not like my class', 'Only a little like my class', 'Partly matches my class', 'Mostly matches my class', 'Matches my class'];
const starRow = (n, live) => `<span class="stars"${live ? ' role="radiogroup" aria-label="Rate it out of 5"' : ''}>${[1, 2, 3, 4, 5].map(i => `<button${live ? ` data-rstar="${i}" title="${i} out of 5: ${RATE_WORDS[i]}" aria-label="${i} out of 5"` : ' tabindex="-1" aria-hidden="true"'} class="${i <= n ? 'on' : ''}">${STAR}</button>`).join('')}</span>`;
function rateBar(p) {
const done = store.get('ratings', {})[p.id], r = S.rate && S.rate.id === p.id ? S.rate : null;
if (store.get('rateHide', {})[p.id]) return '';
const x = t => `<button class="ib rx" data-act="ratehide" title="${t}" aria-label="${t}">${I.x}</button>`;
if (done && !r) return `<div class="ratewrap"><div class="rated">You rated this ${starRow(done.s)} <span>${esc(RATE_WORDS[done.s])}</span> · <button class="lnk" data-act="rateedit">Change</button>${x('Hide this')}</div></div>`;
const n = r ? r.stars : 0;
return `<div class="ratewrap"><div class="rate"><div class="rq">How accurate was this to your class?<span>${n ? esc(RATE_WORDS[n]) : 'Tap a star. It helps us fix or add the right stuff.'}</span></div>${starRow(n, true)}
${n ? `<input data-rtext maxlength="300" placeholder="${n < 5 ? 'What was different from your class? (optional)' : 'Anything to add? (optional)'}" value="${esc(r.text || '')}" autocomplete="off"><button class="btn pri" data-act="ratesend">Send</button>` : ''}<span class="amsg"></span>${x(done ? 'Keep my rating' : 'Hide this')}</div></div>`;
}
function paintRate() {
const p = S.view === 'read' && DOCS.find(x => x.id === S.doc), el = root.querySelector('.ratewrap');
if (!p || !el) return;
el.outerHTML = rateBar(p);
const i = root.querySelector('[data-rtext]');
if (i && S.rate && S.rate.focus) { i.focus(); S.rate.focus = false; }
}
function hideRate() {
const p = DOCS.find(x => x.id === S.doc);
if (!p) return;
const editing = S.rate && S.rate.id === p.id && store.get('ratings', {})[p.id];
S.rate = null;
if (!editing) { const h = store.get('rateHide', {}); h[p.id] = Date.now(); store.set('rateHide', h); }
paintRate();
}
function sendRating() {
const p = DOCS.find(x => x.id === S.doc), r = S.rate, say = (t, c) => { const m = root.querySelector('.rate .amsg'); if (m) { m.textContent = t; m.className = 'amsg ' + (c || ''); } };
if (!p || !r || r.id !== p.id || !r.stars) return;
if (Date.now() - store.get('rateAt', 0) < 10000) return say('Give it a few seconds before sending another.', 'err');
stat('rate.' + r.stars);
const mine = isCanvas ? S.courses.find(c => clsMatch(p.cls, c.name)) : null;
const btn = root.querySelector('[data-act="ratesend"]'); if (btn) btn.disabled = true;
say('Sending…');
fetch('https://api.web3forms.com/submit', {
method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
body: JSON.stringify({ access_key: W3F_KEY, subject: 'Classboard rating: ' + r.stars + '/5 - ' + p.name + ' (' + p.cls + ')', from_name: 'Classboard', Request: 'Study resource rating',
Resource: p.name, Class: p.cls, File: p.id, Rating: r.stars + ' out of 5 (' + RATE_WORDS[r.stars] + ')', 'What was off': (r.text || '').trim() || '-', 'Their Canvas class': mine ? mine.name : '-', Details: 'Sent from the rating bar on a study resource' })
}).then(x => x.json()).then(j => {
if (String(j.success) !== 'true') throw new Error('failed');
store.set('rateAt', Date.now());
const all = store.get('ratings', {}); all[p.id] = { s: r.stars, at: Date.now() }; store.set('ratings', all);
S.rate = null; paintRate();
}).catch(() => { if (btn) btn.disabled = false; say("Couldn't send right now. Try again in a bit.", 'err'); });
}
const vRead = () => {
const p = DOCS.find(x => x.id === S.doc);
if (!p) return `<div class="gbar"><button class="btn" data-go="study">← Study</button></div>` + empty('That study resource is no longer in the repo.');
const k = !!(S.docKey && p.key);
return `<div class="play"><div class="gbar wide"><button class="btn" data-go="study">← Study</button>
<div class="grow"><div class="t">${esc(p.name)}</div><div class="sub">${esc(p.cls)}${k ? ' · Answer key' : ''}</div></div>
${p.key ? `<div class="seg mini kseg" role="group" aria-label="Show"><button data-dockeyview="0" class="${k ? '' : 'on'}">Worksheet</button><button data-dockeyview="1" class="${k ? 'on' : ''}">${I.key}Answer key</button></div>` : ''}
${shownNav().some(n => n[0] === 'ai') ? `<button class="btn" data-act="aidocqz">${I.quiz}Make a quiz</button><button class="btn" data-act="aidocfc">${I.cards}Make flashcards</button><button class="btn" data-act="aidoc">${I.ai}Ask AI</button>` : ''}<button class="btn" data-act="newtab">New tab</button><button class="btn" data-act="full">Full screen</button></div>
${rateBar(p)}<div class="frame"><div class="spin"></div></div></div>`;
};
// ---- My flashcards (saved in this browser; shared with a code that holds the whole set) ----
const FC_ID = /^[A-Za-z0-9_-]{1,64}$/;
const fcSets = () => { const a = store.get('cards', []); return Array.isArray(a) ? a.filter(s => s && typeof s === 'object' && typeof s.id === 'string' && FC_ID.test(s.id) && Array.isArray(s.cards)) : []; };
const fcSave = sets => store.set('cards', sets);
const fcFind = id => fcSets().find(x => x.id === id);
function fcUpdate(id, fn) { const sets = fcSets(), s = sets.find(x => x.id === id); if (!s) return null; fn(s); s.at = Date.now(); fcSave(sets); return s; }
const fcNew = (title, cards) => { const s = { id: 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), title: title || 'New set', cards: cards || [{ t: '', d: '' }], at: Date.now() }; fcSave([s, ...fcSets()]); return s; };
const b64url = u8 => { let s = ''; u8.forEach(b => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
async function packSet(set) {
const json = JSON.stringify({ t: set.title, c: set.cards.filter(c => c.t || c.d).map(c => [c.t, c.d]) });
const z = new Blob([json]).stream().pipeThrough(new CompressionStream('deflate-raw'));
return 'CD1-' + b64url(new Uint8Array(await new Response(z).arrayBuffer()));
}
async function unpackSet(code) {
const m = String(code || '').trim().match(/CD1-([A-Za-z0-9_-]+)/);
if (!m) throw new Error('code');
let b = m[1].replace(/-/g, '+').replace(/_/g, '/');
while (b.length % 4) b += '=';
const u8 = Uint8Array.from(atob(b), ch => ch.charCodeAt(0));
const j = JSON.parse(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text());
const cards = (Array.isArray(j.c) ? j.c : []).slice(0, 500).map(x => ({ t: String((x && x[0]) || '').slice(0, 500), d: String((x && x[1]) || '').slice(0, 1500) })).filter(c => c.t || c.d);
if (INJECT.test(String(j.t || '')) || cards.some(c => INJECT.test(c.t) || INJECT.test(c.d))) throw new Error('code');
if (!cards.length) throw new Error('empty');
return { title: String(j.t || 'Shared set').slice(0, 80), cards };
}
function fcPanel() {
const sets = fcSets(), F = S.fc;
const imp = F.impOpen || F.msg ? `<div class="fcimp"><input data-fcimp placeholder="Paste a flashcard code here (starts with CD1-)" value="${esc(F.imp || '')}" autocomplete="off" spellcheck="false"><button class="btn" data-act="fcimport">Import</button><span class="amsg ${F.msg ? F.msg.cls : ''}">${esc(F.msg ? F.msg.text : '')}</span></div>` : '';
if (!sets.length) return `<div class="fcslim"><span class="ssi" style="background:var(--ac)">${I.cards}</span><div class="grow"><b>Make your own flashcards</b> <span class="sub">Saved in this browser. Share them with a code.</span></div><button class="btn sm pri" data-act="fcnew">${I.plus}New set</button>${shownNav().some(n => n[0] === 'ai') ? `<button class="btn sm" data-act="aifcnew">${I.ai}Make with AI</button>` : ''}<button class="btn sm" data-act="fcimpopen">Import a code</button>${imp}</div>`;
return `<div class="card fcp"><div class="fch"><span class="ssi" style="background:var(--ac)">${I.cards}</span><div class="grow"><div class="t">My flashcards</div><div class="sub">${sets.length ? sets.length + ' ' + (sets.length === 1 ? 'set' : 'sets') + ' · saved in this browser' : 'Make your own sets, study them, and share them with a code'}</div></div>
${shownNav().some(n => n[0] === 'ai') ? `<button class="btn" data-act="aifcnew">${I.ai}Make with AI</button>` : ''}<button class="btn pri" data-act="fcnew">${I.plus}New set</button></div>
${sets.map(s => `<div class="fcrow"><div class="grow"><div class="t">${esc(s.title || 'Untitled')}</div><div class="sub">${s.cards.filter(c => c.t || c.d).length} cards${s.cards.some(c => c.k) ? ' · ' + s.cards.filter(c => c.k).length + ' known' : ''}</div></div>
<button class="btn sm pri" data-act="fcstudy" data-set="${s.id}">Study</button><button class="btn sm" data-act="fcedit" data-set="${s.id}">Edit</button><button class="btn sm" data-act="fcshare" data-set="${s.id}">Share</button>
<button class="btn sm${F.arm === s.id ? ' danger' : ''}" data-act="fcdel" data-set="${s.id}">${F.arm === s.id ? 'Click again to delete' : 'Delete'}</button></div>
${F.share && F.share.id === s.id ? `<div class="fcshare"><div class="sub wrap">Send this code to a friend. They paste it into <b>Import a set</b> on their Study page. Anyone with the code can copy the set.</div><textarea readonly data-fccode>${esc(F.share.code)}</textarea><div class="sacts"><button class="btn sm pri" data-act="fccopy">Copy code</button><span class="amsg ok">${esc(F.copied ? 'Copied!' : '')}</span></div></div>` : ''}`).join('')}
${imp || '<div class="fcimp"><button class="btn sm" data-act="fcimpopen">Import a code</button></div>'}</div>`;
}
function vCards() {
const s = fcFind(S.fc.id), F = S.fc;
if (!s) return `<button class="btn" data-go="study">← Study</button>` + empty('That set is gone.');
if (F.mode === 'edit') {
return `<div class="gbar wide" style="margin-bottom:14px"><button class="btn" data-go="study">← Study</button><div class="grow"></div><button class="btn pri" data-act="fcstudy" data-set="${s.id}">Study this set</button></div>
<div class="card adm"><label class="alab" style="margin-top:0">Set name</label><input data-fct value="${esc(s.title)}" maxlength="80" placeholder="e.g. Unit 3 vocab" style="width:100%;max-width:420px">
<label class="alab">Cards <span class="sub" style="display:inline">· saves as you type</span></label>
${s.cards.map((c, i) => `<div class="fced"><span class="fcn">${i + 1}</span><input data-fcc="${i}:t" value="${esc(c.t)}" placeholder="Term" maxlength="500"><input data-fcc="${i}:d" value="${esc(c.d)}" placeholder="Definition" maxlength="1500"><button class="ib bx" data-act="fcrm" data-i="${i}" title="Remove card">${I.x}</button></div>`).join('')}
<div class="arow"><button class="btn" data-act="fcadd">${I.plus}Add card</button></div>
<label class="alab">Paste a list <span class="sub" style="display:inline">· one card per line: term - definition (a tab or : also works)</span></label>
<textarea data-fcpaste placeholder="mitochondria - powerhouse of the cell&#10;photosynthesis - how plants make food from light" style="height:110px;white-space:pre-wrap"></textarea>
<div class="arow"><button class="btn" data-act="fcpaste">Add these cards</button></div></div>`;
}
const all = fcAll(s), order = fcOrder(s);
const known = all.filter(i => s.cards[i].k).length;
if (!all.length) return `<button class="btn" data-go="study">← Study</button>` + empty('This set has no cards yet. <a data-act="fcedit" data-set="' + s.id + '" style="color:var(--act);cursor:pointer">Add some</a>');
if (!order.length) return `<div class="gbar wide"><button class="btn" data-go="study">← Study</button></div><div class="card nc"><div class="logo" style="background:var(--gd)">${I.tick}</div><h3>You know all ${all.length} cards!</h3><p class="sub">Nice work.</p><button class="btn pri" data-act="fcreset">Start over</button></div>`;
const pos = Math.min(F.idx || 0, order.length - 1), c = s.cards[order[pos]];
return `<div class="gbar wide" style="margin-bottom:14px"><button class="btn" data-go="study">← Study</button><div class="grow"><div class="t">${esc(s.title)}</div><div class="sub">Card ${pos + 1} of ${order.length} · ${known} of ${all.length} known</div></div>
<button class="btn${F.shuffle ? ' pri' : ''}" data-act="fcshuffle">${I.shuffle}Shuffle</button><button class="btn${F.learning ? ' pri' : ''}" data-act="fclearn">Only still learning</button><button class="btn" data-act="fcedit" data-set="${s.id}">Edit</button>${shownNav().some(n => n[0] === 'ai') ? `<button class="btn" data-act="aiset" data-set="${s.id}">${I.ai}Quiz me with AI</button>` : ''}</div>
<div class="fcard${F.flip ? ' flip' : ''}" data-act="fcflip" title="Click or press Space to flip"><div class="fin"><div class="fcf"><span class="fcl">Term</span>${esc(c.t)}</div><div class="fcb"><span class="fcl">Definition</span>${esc(c.d)}</div></div></div>
<div class="fcbar"><button class="btn" data-act="fcprev" title="Previous (←)">←</button><button class="btn" data-act="fcno">Still learning</button><button class="btn pri" data-act="fcyes">${I.tick} Got it</button><button class="btn" data-act="fcnext" title="Next (→)">→</button></div>
<p class="note" style="margin-top:12px">Space flips · ← → move · 1 still learning · 2 got it</p>`;
}
function fcGo(id, mode) { S.fc = Object.assign(S.fc, { id, mode, idx: 0, flip: false, order: null, shuffle: false, learning: false, share: null, arm: null, msg: null }); go('cards'); }
function fcMove(step) { S.fc.idx = Math.max(0, (S.fc.idx || 0) + step); S.fc.flip = false; renderMain(true); }
const fcAll = s => s.cards.map((c, i) => i).filter(i => s.cards[i].t || s.cards[i].d);
const fcOrder = s => { const all = fcAll(s); let o = (S.fc.order || all).filter(i => all.includes(i)); if (S.fc.learning) o = o.filter(i => !s.cards[i].k); return o; };
function fcMark(k) {
const s = fcFind(S.fc.id);
if (!s) return;
const ord = fcOrder(s), i = ord[Math.min(S.fc.idx || 0, ord.length - 1)];
if (i == null) return;
fcUpdate(s.id, x => { x.cards[i].k = k; });
const leaves = S.fc.learning && k;
if (!leaves) S.fc.idx = (S.fc.idx || 0) + 1;
if (S.fc.idx >= ord.length - (leaves ? 1 : 0)) S.fc.idx = 0;
S.fc.flip = false;
renderMain(true);
}
async function fcAct(d) {
const F = S.fc;
switch (d.act) {
case 'fcimpopen': F.impOpen = true; renderMain(true); { const i = root.querySelector('[data-fcimp]'); if (i) i.focus(); } return;
case 'fcnew': { const s = fcNew('', [{ t: '', d: '' }, { t: '', d: '' }, { t: '', d: '' }]); fcGo(s.id, 'edit'); const i = root.querySelector('[data-fct]'); if (i) { i.focus(); i.select(); } return; }
case 'fcstudy': return fcGo(d.set, 'study');
case 'fcedit': return fcGo(d.set, 'edit');
case 'fcdel':
if (F.arm !== d.set) { F.arm = d.set; return renderMain(true); }
F.arm = null; fcSave(fcSets().filter(x => x.id !== d.set)); if (F.share && F.share.id === d.set) F.share = null; return renderMain(true);
case 'fcshare': {
if (F.share && F.share.id === d.set) { F.share = null; return renderMain(true); }
const s = fcFind(d.set);
if (!s) return;
try { F.share = { id: s.id, code: await packSet(s) }; F.copied = false; } catch (e) { F.msg = { text: "Couldn't make a code in this browser.", cls: 'err' }; }
return renderMain(true);
}
case 'fccopy': {
const t = root.querySelector('[data-fccode]');
try { await navigator.clipboard.writeText(F.share.code); } catch (e) { if (t) { t.select(); try { document.execCommand('copy'); } catch (x) {} } }
F.copied = true; const m = root.querySelector('.fcshare .amsg'); if (m) m.textContent = 'Copied!';
return;
}
case 'fcimport': {
const code = (root.querySelector('[data-fcimp]') || {}).value || F.imp || '';
try { const got = await unpackSet(code); fcNew(got.title, got.cards); F.imp = ''; F.msg = { text: 'Imported "' + got.title + '" (' + got.cards.length + ' cards).', cls: 'ok' }; }
catch (e) { F.msg = { text: "That code doesn't look right. Make sure you copied all of it.", cls: 'err' }; }
return renderMain(true);
}
case 'fcadd': fcUpdate(F.id, s => { s.cards.push({ t: '', d: '' }); }); renderMain(true); { const l = root.querySelectorAll('[data-fcc$=":t"]'); if (l.length) l[l.length - 1].focus(); } return;
case 'fcrm': fcUpdate(F.id, s => { s.cards.splice(Number(d.i), 1); if (!s.cards.length) s.cards.push({ t: '', d: '' }); }); return renderMain(true);
case 'fcpaste': {
const txt = (root.querySelector('[data-fcpaste]') || {}).value || '';
const add = txt.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(l => { const m = l.match(/^(.*?)\s*(?:\t|\s-\s|\s–\s|:\s)\s*(.*)$/); return m ? { t: m[1].trim(), d: m[2].trim() } : { t: l, d: '' }; });
if (add.length) fcUpdate(F.id, s => { s.cards = s.cards.filter(c => c.t || c.d).concat(add); });
return renderMain(true);
}
case 'fcflip': F.flip = !F.flip; { const el = root.querySelector('.fcard'); if (el) el.classList.toggle('flip', F.flip); } return;
case 'fcnext': return fcMove(1);
case 'fcprev': return fcMove(-1);
case 'fcyes': return fcMark(true);
case 'fcno': return fcMark(false);
case 'fcshuffle': {
const s = fcFind(F.id); if (!s) return;
F.shuffle = !F.shuffle;
const all = fcAll(s);
for (let j = all.length - 1; j > 0; j--) { const r = Math.floor(Math.random() * (j + 1)); [all[j], all[r]] = [all[r], all[j]]; }
F.order = F.shuffle ? all : null; F.idx = 0; F.flip = false;
return renderMain(true);
}
case 'fclearn': F.learning = !F.learning; F.idx = 0; F.flip = false; return renderMain(true);
case 'fcreset': fcUpdate(F.id, s => { s.cards.forEach(c => { c.k = false; }); }); F.learning = false; F.idx = 0; return renderMain(true);
}
}
// ---- Community: practice quizzes and flashcard sets students made with Classboard AI and shared to Study ----
// The list comes from api/cm (cached by Vercel for ~20 s, and in this browser as localStorage "cbcm", outside
// classdash_ so it never syncs). What this browser shared is in classdash_cmMine {id: {tok, at}} (the secret that lets
// it take a share down), quiz scores in classdash_qzDone {id: {b best %, l last %, at}}.
const CM_API = 'https://educationalcanvas.vercel.app/api/cm';
const CM = { list: null, at: 0, loading: false, err: '', off: false, body: {}, fresh: {}, gone: new Set(), seg: '', all: false };
try { const c = JSON.parse(localStorage.getItem('cbcm') || 'null'); if (c && Array.isArray(c.items)) { CM.list = c.items; CM.at = 0; CM.off = !!c.off; } } catch (e) {}
const cmMine = () => { const m = store.get('cmMine', {}); return m && typeof m === 'object' && !Array.isArray(m) ? m : {}; };
const qzDone = () => { const m = store.get('qzDone', {}); return m && typeof m === 'object' && !Array.isArray(m) ? m : {}; };
const cmColor = c => PAL[hash(String(c || '').toLowerCase()) % PAL.length];
const cmPost = body => fetch(CM_API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body), credentials: 'omit', cache: 'no-store' })
.then(async r => { const j = await r.json().catch(() => null); return { ok: r.ok, status: r.status, j: j || {} }; });
const cmItems = () => {
const have = new Set((CM.list || []).map(x => x.id));
return (CM.list || []).concat(Object.values(CM.fresh).filter(x => !have.has(x.id))).filter(x => !CM.gone.has(x.id)).sort((a, b) => b.at - a.at);
};
const cmMeta = id => cmItems().find(x => x.id === id) || CM.fresh[id] || null;
async function cmLoad(force) {
if (CM.loading || (!force && CM.at && Date.now() - CM.at < 18e4)) return;
CM.loading = true; CM.err = '';
if (S.view === 'study' && !CM.list) paintCm();
try {
const r = await fetch(CM_API + '?o=list' + (force ? '&f=' + Date.now().toString(36) : ''), { credentials: 'omit', cache: force ? 'no-store' : 'default' });
const j = await r.json();
if (!r.ok || !j || !Array.isArray(j.items)) throw new Error('list');
CM.list = j.items; CM.off = !!j.off; CM.at = Date.now();
// once the real list has something this browser shared, it no longer needs the copy kept from sharing
Object.keys(CM.fresh).forEach(id => { if (j.items.some(x => x.id === id)) delete CM.fresh[id]; });
try { localStorage.setItem('cbcm', JSON.stringify({ at: CM.at, off: CM.off, items: CM.list.slice(0, 400) })); } catch (e) {}
} catch (e) { CM.err = 'Couldn’t load community resources.'; CM.at = Date.now() - 15e4; }
CM.loading = false;
if (S.view === 'study') paintCm();
}
function paintCm() {
const ct = $('.ct'), el = ct && ct.querySelector('.cmp');
if (!el) return;
el.outerHTML = cmPanel();
filterStudy();
}
const cmSeg = list => {
const mine = cmMine();
if (CM.seg === 'mine' && list.some(x => mine[x.id])) return 'mine';
if (CM.seg === 'all') return 'all';
return list.some(x => x.c && myClass(x.c)) ? 'yours' : 'all';
};
function cmRow(x, mine, done) {
const k = x.k === 'f' ? 'f' : 'q', d = done[x.id], fresh = Date.now() - x.at < 3 * DAY;
return `<div class="rr cmr" tabindex="0" role="button" data-cm="${esc(x.id)}" data-y="${x.c && myClass(x.c) ? 1 : 0}" data-m="${mine[x.id] ? 1 : 0}" data-name="${esc((x.t + ' ' + x.c + ' ' + (x.a || '') + ' ' + (k === 'q' ? 'practice quiz test' : 'flashcards cards')).toLowerCase())}" title="Open ${esc(x.t)}">
<span class="rri" style="--c:${cmColor(x.c)}">${k === 'q' ? I.quiz : I.cards}</span>
<span class="grow"><span class="t" style="display:block">${esc(x.t)}</span><span class="sub">${fresh ? '<span class="chip new">New</span>' : ''}${esc(x.c || 'Any class')} · ${x.n} ${k === 'q' ? 'questions' : 'cards'}${x.a ? ` · by ${esc(x.a)}` : ''} · ${esc(rel(new Date(x.at).toISOString()))}${x.p ? ` · ${x.p} ${k === 'q' ? 'took it' : 'studied it'}` : ''}</span></span>
${d ? `<span class="chip ${d.b >= 90 ? 'gd' : 'ac'}" title="Your best score">Best ${d.b}%</span>` : ''}${mine[x.id] ? '<span class="chip">Shared by you</span>' : ''}</div>`;
}
function cmPanel() {
const ai = shownNav().some(n => n[0] === 'ai'), list = cmItems(), mine = cmMine(), done = qzDone();
const seg = cmSeg(list), nY = list.filter(x => x.c && myClass(x.c)).length, nM = list.filter(x => mine[x.id]).length;
const head = `<div class="fch"><span class="ssi" style="background:var(--ac)">${I.users}</span><div class="grow"><div class="t">Community</div><div class="sub">Practice quizzes and flashcards students made with Classboard AI${list.length ? ' · ' + list.length + ' shared' : ''}</div></div>
${ai ? `<button class="btn" data-act="aiqznew">${I.ai}Make a quiz with AI</button>` : ''}</div>`;
let body;
if (!list.length) body = CM.loading || !CM.at && !CM.err ? '<div class="cmmsg"><span class="aispin"></span>Loading…</div>'
: CM.err ? `<div class="cmmsg">${esc(CM.err)} <button class="btn sm" data-act="cmretry">Try again</button></div>`
: `<div class="cmmsg wrap">Nothing shared yet. ${ai ? 'Ask Classboard AI to make a practice quiz, then press <b>Share + add to Study</b> so everyone can take it.' : ''}</div>`;
else body = `<div class="sbar cmbar">${[['yours', 'Your classes', nY], ['all', 'All', list.length], ['mine', 'Shared by you', nM]].filter(s => s[0] === 'all' || s[2]).map(([k, l, n]) => `<button data-act="cmseg" data-s="${k}" class="${seg === k ? 'on' : ''}">${l}<b>${n}</b></button>`).join('')}</div>
<div class="cmlist" data-seg="${seg}">${list.map(x => cmRow(x, mine, done)).join('')}</div>
<div class="cmnone" hidden></div><button class="btn sm cmmore" data-act="cmshowall" hidden></button>`;
return `<div class="card cmp">${head}${body}</div>`;
}
// called by filterStudy: the tab you're on, the search box, and only the first 6 until "Show all"
function cmFilter(ct, q, Q) {
const box = ct.querySelector('.cmp');
if (!box) return;
const lst = box.querySelector('.cmlist');
if (!lst) return;
const seg = lst.dataset.seg;
let shown = 0, more = 0;
lst.querySelectorAll('.cmr').forEach(r => {
const inSeg = seg === 'all' || (seg === 'mine' ? r.dataset.m === '1' : r.dataset.y === '1');
const hit = inSeg && (!q || !!smScore(Q, r.dataset.name));
const cut = hit && !q && !CM.all && shown >= 6;
r.hidden = !hit || cut;
if (cut) more++; else if (hit) shown++;
});
const none = box.querySelector('.cmnone'), btn = box.querySelector('.cmmore');
if (none) { none.hidden = shown > 0; none.textContent = q ? 'No community quizzes or flashcards match "' + S.sq.trim() + '".' : seg === 'yours' ? 'Nothing shared for your classes yet.' : 'Nothing here yet.'; }
if (btn) { btn.hidden = !more; btn.textContent = 'Show all (' + more + ' more)'; }
}
async function cmGet(id) {
if (CM.body[id]) return CM.body[id];
const adm = S.view === 'admin' || (S.qz && S.qz.back === 'admin');
let b = null;
if (adm && hasKey()) { const r = await cmPost({ o: 'admget', k: store.get('admintoken', ''), id }); if (r.ok) b = r.j; else throw new Error(r.status === 404 ? 'gone' : 'load'); }
else {
const r = await fetch(CM_API + '?o=get&id=' + encodeURIComponent(id), { credentials: 'omit' }).catch(() => null);
if (!r) throw new Error('offline');
if (r.status === 404) throw new Error('gone');
b = await r.json().catch(() => null);
}
if (!b || !Array.isArray(b.items) || !b.items.length) throw new Error('load');
return (CM.body[id] = b);
}
const cmPlayed = id => { if (id) cmPost({ o: 'play', v: aiId(), id }).catch(() => {}); };
// a community quiz or set, or a quiz straight from an AI chat, opens in the 'quiz' view
function cmOpen(id, back) {
stat('cm.open');
S.qz = { id, src: null, back: back || (S.view === 'admin' ? 'admin' : 'study'), err: '' };
go('quiz');
cmGet(id).then(b => { if (!S.qz || S.qz.id !== id) return; S.qz.src = b; if (b.k !== 'f') qzStart(); if (S.view === 'quiz') renderMain(); })
.catch(e => { if (!S.qz || S.qz.id !== id) return; S.qz.err = e.message === 'gone' ? 'This was taken down, so it’s not in Study anymore.' : e.message === 'offline' ? 'You’re offline. Check your internet and try again.' : 'Couldn’t load this just now. Try again in a bit.'; if (e.message === 'gone') CM.gone.add(id); if (S.view === 'quiz') renderMain(); });
}
function qzFromChat(src, ref) {
S.qz = { id: ref.cm || null, src, back: 'ai', ref, err: '' };
qzStart();
go('quiz');
}
function qzStart(only) {
const Z = S.qz, n = Z.src.items.length;
Z.run = only && only.length ? only.slice() : [...Array(n).keys()];
Z.perm = Z.run.map(i => { const p = [...Z.src.items[i].c.keys()]; for (let j = p.length - 1; j > 0; j--) { const r = Math.floor(Math.random() * (j + 1)); [p[j], p[r]] = [p[r], p[j]]; } return p; });
Z.i = 0; Z.pick = []; Z.done = false; Z.full = !only; Z.rep = null; Z.arm = false;
}
const qzText = s => esc(s).replace(/\n/g, '<br>');
function vPracQuiz() {
const Z = S.qz;
const backTo = !Z ? 'Study' : Z.back === 'ai' ? 'Chat' : Z.back === 'admin' ? 'Admin' : 'Study';
const backBtn = `<button class="btn" data-act="qzback">← ${backTo}</button>`;
if (!Z) return backBtn + empty('Nothing open.');
if (Z.err) return `<div class="gbar wide">${backBtn}</div>` + empty(esc(Z.err));
if (!Z.src) return `<div class="gbar wide">${backBtn}</div><div class="spin"></div>`;
const src = Z.src, k = src.k === 'f' ? 'f' : 'q', mine = Z.id && cmMine()[Z.id], ai = shownNav().some(n => n[0] === 'ai');
const meta = Z.id ? cmMeta(Z.id) : null, plays = meta && meta.p;
const by = Z.id && ((meta && meta.a) || src.a);
const where = Z.id ? 'Shared to Study by ' + (by || 'a student') + (plays ? ` · ${plays} ${k === 'q' ? 'took it' : 'studied it'}` : '') : 'From your AI chat';
const reported = Z.id && store.get('cmRep', {})[Z.id];
const tools = (ai ? `<button class="btn" data-act="qzai">${I.ai}Ask AI</button>` : '') +
(Z.id && !mine && Z.back !== 'admin' ? `<button class="btn" data-act="qzrep"${reported ? ' disabled' : ''}>${I.flag}${reported ? 'Reported' : 'Report'}</button>` : '') +
(Z.id && mine ? `<button class="btn${Z.arm ? ' danger' : ''}" data-act="qzdel">${Z.arm ? 'Click again to take it down' : 'Take it down'}</button>` : '');
const bar = `<div class="gbar wide qzhd">${backBtn}<div class="grow"><div class="t">${esc(src.t)}</div><div class="sub">${esc(src.c || 'Any class')} · ${src.items.length} ${k === 'q' ? 'questions' : 'cards'} · ${esc(where)}</div></div>${tools}</div>`;
const rep = Z.rep ? `<div class="card qzrep"><div class="t">What’s wrong with it?</div><div class="sub wrap">Reports go to the Classboard team. Anything a few people report is hidden from Study until someone checks it.</div>
<div class="sbar">${[['wrong', 'Wrong answers'], ['mean', 'Not appropriate'], ['info', 'Someone’s personal info'], ['spam', 'Not a real study resource']].map(([w, l]) => `<button data-act="qzwhy" data-w="${w}" class="${Z.rep.why === w ? 'on' : ''}">${l}</button>`).join('')}</div>
<div class="sacts"><button class="btn sm pri" data-act="qzrepgo"${Z.rep.why ? '' : ' disabled'}>Send report</button><button class="btn sm" data-act="qzrepx">Cancel</button><span class="amsg ${Z.rep.msg ? Z.rep.msg.cls : ''}">${esc(Z.rep.msg ? Z.rep.msg.text : '')}</span></div></div>` : '';
if (k === 'f') {
const have = fcSets().find(x => x.src === Z.id);
return bar + rep + `<div class="card qzfc"><div class="fch"><span class="ssi" style="background:var(--ac)">${I.cards}</span><div class="grow"><div class="t">${src.items.length} flashcards</div><div class="sub">${have ? 'You already have these in My flashcards.' : 'Add them to My flashcards to study them with flip cards.'}</div></div>
<button class="btn pri" data-act="qzfcgo">${have ? 'Study these cards' : I.plus + 'Add to My flashcards'}</button></div>
<div class="aifcl">${src.items.map(c => `<div class="aifcr"><b>${esc(c.t)}</b><span>${esc(c.d)}</span></div>`).join('')}</div></div>`;
}
if (Z.done) {
const n = Z.run.length, right = Z.run.filter((qi, j) => Z.pick[j] === src.items[qi].a).length, pct = Math.round(right / n * 100);
const missed = Z.run.map((qi, j) => ({ qi, j })).filter(x => Z.pick[x.j] !== src.items[x.qi].a);
const say = pct === 100 ? 'Perfect score!' : pct >= 90 ? 'Great job. You know this.' : pct >= 75 ? 'Nice work. Go over the ones you missed.' : pct >= 50 ? 'Getting there. Retry the missed ones.' : 'Keep studying, then try it again.';
const best = Z.id && qzDone()[Z.id];
return bar + rep + `<div class="card qzres"><div class="qzpct" style="color:${scoreColor(pct)}">${pct}%</div><h3>${right} of ${n} right</h3><p class="sub">${say}${best && Z.full && best.b > pct ? ' Your best is ' + best.b + '%.' : ''}</p>
<div class="arow">${missed.length ? `<button class="btn pri" data-act="qzmissed">Retry the ${missed.length} I missed</button>` : ''}<button class="btn${missed.length ? '' : ' pri'}" data-act="qzagain">Start over</button>${ai && missed.length ? `<button class="btn" data-act="qzai">${I.ai}Explain what I missed</button>` : ''}</div></div>
${missed.length ? `<div class="grp">What you missed</div>${missed.map(({ qi, j }) => { const q = src.items[qi]; return `<div class="card qzmiss"><div class="qzt">${qzText(q.q)}</div>
<div class="qzans no">${I.x}<span>You picked: ${esc(q.c[Z.pick[j]] || '—')}</span></div><div class="qzans ok">${I.tick}<span>Right answer: ${esc(q.c[q.a])}</span></div>${q.w ? `<div class="sub wrap qzwhy">${qzText(q.w)}</div>` : ''}</div>`; }).join('')}` : ''}`;
}
const i = Math.min(Z.i, Z.run.length - 1), q = src.items[Z.run[i]], perm = Z.perm[i], pk = Z.pick[i], answered = pk != null;
const right = Z.run.slice(0, i + (answered ? 1 : 0)).filter((qi, j) => Z.pick[j] === src.items[qi].a).length;
const opts = perm.map((ci, n) => {
const st = !answered ? '' : ci === q.a ? ' ok' : ci === pk ? ' no' : ' dim';
return `<button class="qzo${st}" data-act="qzpick" data-c="${ci}"${answered ? ' disabled' : ''}><b>${'ABCDEF'[n]}</b><span>${esc(q.c[ci])}</span>${answered && ci === q.a ? I.tick : answered && ci === pk ? I.x : ''}</button>`;
}).join('');
const ok = answered && pk === q.a, last = i === Z.run.length - 1;
return bar + rep + `<div class="card qzq"><div class="qzpro"><span>Question ${i + 1} of ${Z.run.length}</span><span>${right} right</span></div><div class="qzbar"><i style="width:${Math.round((i + (answered ? 1 : 0)) / Z.run.length * 100)}%"></i></div>
<div class="qzt">${qzText(q.q)}</div><div class="qzopts">${opts}</div>
${answered ? `<div class="qzfb ${ok ? 'ok' : 'no'}"><b>${ok ? 'Correct!' : 'Not quite.'}</b>${ok ? '' : ' The answer is ' + 'ABCDEF'[perm.indexOf(q.a)] + '.'}${q.w ? ' ' + qzText(q.w) : ''}</div>
<div class="arow"><button class="btn pri" data-act="qznext">${last ? 'See my score' : 'Next question'} →</button></div>` : ''}</div>
<p class="note qzkeys">Press ${perm.length > 4 ? '1–' + perm.length : '1–4'} or A–${'ABCDEF'[perm.length - 1]} to answer · Enter for the next question</p>`;
}
function qzFinish() {
const Z = S.qz, src = Z.src, n = Z.run.length, right = Z.run.filter((qi, j) => Z.pick[j] === src.items[qi].a).length, pct = Math.round(right / n * 100);
Z.done = true;
stat('cm.done');
if (Z.id && Z.full) {
const all = qzDone(), was = all[Z.id];
all[Z.id] = { b: Math.max(pct, was ? was.b : 0), l: pct, at: Date.now() };
const keep = Object.entries(all).sort((a, b) => b[1].at - a[1].at).slice(0, 300);
store.set('qzDone', Object.fromEntries(keep));
if (!Z.counted) { Z.counted = true; cmPlayed(Z.id); }
}
}
function qzAsk() {
const Z = S.qz, src = Z && Z.src;
if (!src) return;
const A = aiS(), k = src.k === 'f';
const text = k ? src.items.map(c => c.t + ' :: ' + c.d).join('\n') : src.items.map((q, i) => (i + 1) + '. ' + q.q + '\n' + q.c.map((c, j) => '  ' + 'ABCD'[j] + ') ' + c).join('\n') + '\n  Answer: ' + 'ABCDEF'[q.a] + (q.w ? '\n  Why: ' + q.w : '')).join('\n');
let missed = '';
if (!k && Z.done) {
const m = Z.run.map((qi, j) => ({ qi, j })).filter(x => Z.pick[x.j] !== src.items[x.qi].a);
if (m.length) missed = ' I missed these: ' + m.map(x => 'question ' + (x.qi + 1) + ' (I picked "' + src.items[x.qi].c[Z.pick[x.j]] + '")').join(', ') + '.';
}
A.cur = null; A.hist = false; A.pic = false; A.attErr = '';
A.att = [aiDocAtt(src.t + (k ? ' (flashcards)' : ' (practice quiz)'), text, 0, 30000)];
A.draft = missed ? 'Explain the ideas behind the questions I missed on this quiz, then give me a few new questions like them.' + missed : k ? 'Quiz me on these flashcards one question at a time.' : 'Help me study for this quiz. Explain the main ideas it covers, then quiz me one question at a time.';
stat('ai.qz');
S.stack = [];
go('ai');
aiFocus();
}
async function cmAct(d, t) {
const Z = S.qz;
switch (d.act) {
case 'cmseg': CM.seg = d.s; CM.all = false; return paintCm();
case 'cmshowall': CM.all = true; return filterStudy();
case 'cmretry': CM.err = ''; return cmLoad(true);
}
}
async function qzAct(d) {
const Z = S.qz;
if (!Z) return;
switch (d.act) {
case 'qzback':
if (Z.back === 'ai') { go('ai'); return; }
if (Z.back === 'admin') { go('admin'); return; }
S.stack = []; go('study'); return;
case 'qzpick': {
const i = Math.min(Z.i, Z.run.length - 1);
if (Z.done || Z.pick[i] != null) return;
Z.pick[i] = Number(d.c);
return renderMain(true);
}
case 'qznext': {
const i = Math.min(Z.i, Z.run.length - 1);
if (Z.pick[i] == null) return;
if (i >= Z.run.length - 1) qzFinish(); else Z.i = i + 1;
renderMain(true);
const top = root.querySelector('.qzq,.qzres');
if (top && top.getBoundingClientRect().top < $('.ct').getBoundingClientRect().top) top.scrollIntoView({ block: 'start', behavior: P.motion ? 'smooth' : 'auto' });
return;
}
case 'qzmissed': { const m = Z.run.filter((qi, j) => Z.pick[j] !== Z.src.items[qi].a); qzStart(m); return renderMain(); }
case 'qzagain': qzStart(); return renderMain();
case 'qzai': return qzAsk();
case 'qzrep': Z.rep = Z.rep ? null : { why: '', msg: null }; return renderMain(true);
case 'qzrepx': Z.rep = null; return renderMain(true);
case 'qzwhy': if (Z.rep) { Z.rep.why = d.w; renderMain(true); } return;
case 'qzrepgo': {
if (!Z.rep || !Z.rep.why || Z.rep.busy) return;
Z.rep.busy = true; Z.rep.msg = { text: 'Sending…', cls: '' }; renderMain(true);
const r = await cmPost({ o: 'report', v: aiId(), id: Z.id, why: Z.rep.why }).catch(() => null);
if (!r || !r.ok) { Z.rep.busy = false; Z.rep.msg = { text: 'Couldn’t send it. Check your internet and try again.', cls: 'err' }; return renderMain(true); }
const rp = store.get('cmRep', {}); rp[Z.id] = Date.now(); store.set('cmRep', rp);
stat('cm.report');
Z.rep = null;
sayToast('Thanks for reporting', ' The Classboard team will take a look.');
return renderMain(true);
}
case 'qzdel': {
if (!Z.arm) { Z.arm = true; return renderMain(true); }
const mine = cmMine(), m = mine[Z.id];
if (!m) return;
const r = await cmPost({ o: 'del', id: Z.id, tok: m.tok }).catch(() => null);
if (!r || (!r.ok && r.status !== 404)) { Z.arm = false; sayToast('Couldn’t take it down', ' Check your internet and try again.'); return renderMain(true); }
delete mine[Z.id]; store.set('cmMine', mine);
CM.gone.add(Z.id); delete CM.fresh[Z.id];
stat('cm.del');
sayToast('Taken down', ' It’s not in Study anymore.');
S.stack = []; go(Z.back === 'ai' ? 'ai' : 'study'); return;
}
case 'qzfcgo': {
const have = fcSets().find(x => x.src === Z.id);
if (have) return fcGo(have.id, 'study');
const s = fcNew(Z.src.t, Z.src.items.map(c => ({ t: c.t, d: c.d })));
fcUpdate(s.id, x => { x.src = Z.id; });
if (!Z.counted) { Z.counted = true; cmPlayed(Z.id); }
stat('cm.cards');
return fcGo(s.id, 'study');
}
}
}
// Admin > Community: everything shared (hidden ones too), reports, take down, keep, and the switch for sharing
const cmAdm = body => cmPost(Object.assign({ k: store.get('admintoken', '') }, body));
async function cmAdmLoad() {
const C = A.cm || (A.cm = { items: null, busy: false, err: '', off: false, arm: null, f: 'all' });
if (C.busy) return;
C.busy = true; C.err = '';
const r = await cmAdm({ o: 'adm' }).catch(() => null);
C.busy = false;
if (!r || !r.ok) C.err = r && r.status === 401 ? 'The GitHub key was turned down.' : 'Couldn’t reach the community server.';
else { C.items = r.j.items || []; C.off = !!r.j.off; C.at = Date.now(); }
if (S.view === 'admin' && A.tab === 'community') renderMain(true);
}
function aCommunity() {
const C = A.cm || (A.cm = { items: null, busy: false, err: '', off: false, arm: null, f: 'all' });
if (!C.items && !C.busy && !C.err) setTimeout(cmAdmLoad, 0);
const list = C.items || [], rep = list.filter(x => x.r > 0), hid = list.filter(x => x.hidden);
const shown = C.f === 'rep' ? rep : C.f === 'hid' ? hid : list;
const WHYL = { wrong: 'wrong answers', mean: 'not appropriate', info: 'personal info', spam: 'not a study resource' };
const row = x => `<div class="arow2 cmarow"><span class="rri" style="--c:${cmColor(x.c)}">${x.k === 'f' ? I.cards : I.quiz}</span><div class="grow"><div class="t">${esc(x.t)}</div>
<div class="sub wrap">${esc(x.c)} · ${x.n} ${x.k === 'f' ? 'cards' : 'questions'}${x.a ? ` · by ${esc(x.a)}` : ''} · ${esc(rel(new Date(x.at).toISOString()))} · ${x.p || 0} ${x.k === 'f' ? 'studied' : 'took it'}${x.r ? ` · <b style="color:var(--bad)">${x.r} report${x.r === 1 ? '' : 's'}</b> (${Object.keys(x.why || {}).map(w => (WHYL[w] || w) + ' ' + x.why[w]).join(', ')})` : ''}</div></div>
${x.hidden ? '<span class="chip bad">Hidden</span>' : x.kept ? '<span class="chip gd">Kept</span>' : ''}
<button class="btn sm" data-act="cmxopen" data-c="${x.id}">Open</button>${x.r && !x.kept ? `<button class="btn sm" data-act="cmxkeep" data-c="${x.id}">Keep</button>` : ''}${!x.hidden ? `<button class="btn sm" data-act="cmxhide" data-c="${x.id}">Hide</button>` : ''}
<button class="btn sm${C.arm === x.id ? ' danger' : ''}" data-act="cmxdel" data-c="${x.id}">${C.arm === x.id ? 'Click again to remove' : 'Remove'}</button></div>`;
return `<div class="card adm"><div class="ahd"><span class="logo">${I.users}</span><div class="grow"><div class="t">Community</div><div class="sub wrap">Practice quizzes and flashcards students shared from Classboard AI. AI checks each one before it goes up. Anything 3 people report is hidden until you keep it or remove it.</div></div>
<button class="btn" data-act="cmxrefresh">${C.busy ? '<span class="aspin"></span>' : I.refresh}Refresh</button></div>
<div class="arow"><span class="grow"><b>Sharing</b> <span class="sub">${C.off ? 'Off: nobody can share new ones (the ones already up stay).' : 'On: students can share from Classboard AI.'}</span></span><button class="btn${C.off ? ' pri' : ''}" data-act="cmxoff">${C.off ? 'Turn sharing on' : 'Turn sharing off'}</button></div>
${C.err ? `<p class="amsg err">${esc(C.err)}</p>` : ''}
${C.items ? `<div class="sbar">${[['all', 'All', list.length], ['rep', 'Reported', rep.length], ['hid', 'Hidden', hid.length]].map(([k, l, n]) => `<button data-act="cmxf" data-f="${k}" class="${C.f === k ? 'on' : ''}">${l}<b>${n}</b></button>`).join('')}</div>
${shown.length ? shown.map(row).join('') : `<p class="sub">${C.f === 'all' ? 'Nothing shared yet.' : 'Nothing here.'}</p>`}` : C.err ? '' : '<div class="spin"></div>'}</div>`;
}
async function cmAdmAct(d) {
const C = A.cm || (A.cm = { items: null, busy: false, err: '', off: false, arm: null, f: 'all' });
const id = d.c;
if (d.act === 'cmxrefresh') return cmAdmLoad();
if (d.act === 'cmxf') { C.f = d.f; return renderMain(true); }
if (d.act === 'cmxopen') return cmOpen(id, 'admin');
if (d.act === 'cmxdel' && C.arm !== id) { C.arm = id; return renderMain(true); }
C.arm = null;
const op = { cmxdel: 'admdel', cmxkeep: 'admkeep', cmxhide: 'admhide', cmxoff: 'admoff' }[d.act];
if (!op) return;
C.busy = true; renderMain(true);
const r = await cmAdm({ o: op, id, off: d.act === 'cmxoff' ? !C.off : undefined }).catch(() => null);
C.busy = false;
if (!r || !r.ok) { C.err = r && r.status === 401 ? 'The GitHub key was turned down.' : 'That didn’t go through. Try again.'; return renderMain(true); }
if (d.act === 'cmxdel') { CM.gone.add(id); delete CM.body[id]; }
CM.at = 0;
return cmAdmLoad();
}
// Admin > Locks: every computer Classboard locked itself on (see "Tamper lock"), and Unlock
const LK_WHY = { screen: 'Hid or took away the turned-off or locked screen', admin: 'Kept trying wrong Admin keys', community: 'Tried to put code into Community', sync: 'A changed copy sent Classboard’s code or Admin key to sync' };
const LK_WHERE = { c: 'Canvas', l: 'the website', p: 'another site', s: 'the sync server' };
const lkAdm = body => lkPost(Object.assign({ k: store.get('admintoken', '') }, body));
const lkState = () => A.lk || (A.lk = { items: null, busy: false, err: '', arm: null });
async function lkAdmLoad() {
const L = lkState();
if (L.busy) return;
L.busy = true; L.err = '';
const r = await lkAdm({ o: 'list' });
L.busy = false;
if (!r || !r.ok) L.err = r && r.e === 'key' ? 'The GitHub key was turned down.' : 'Couldn’t reach the lock list.';
else { L.items = r.items || []; L.at = Date.now(); }
if (S.view === 'admin' && A.tab === 'locks') renderMain(true);
}
function aLocks() {
const L = lkState();
if (!L.items && !L.busy && !L.err) setTimeout(lkAdmLoad, 0);
const list = L.items || [], on = list.filter(x => x.on);
const row = x => `<div class="arow2 cmarow"><span class="rri" style="--c:${x.on ? 'var(--bad)' : 'var(--gd)'}">${I.lock}</span><div class="grow"><div class="t">${esc(x.c)}${x.on ? '' : ' <span class="chip gd">Unlocked</span>'}</div>
<div class="sub wrap">${esc(LK_WHY[x.why] || 'Tampering')} · on ${esc(LK_WHERE[x.m] || 'Classboard')} · ${esc(rel(new Date(x.at).toISOString()))}</div></div>
${x.on ? `<button class="btn sm${L.arm === x.c ? ' danger' : ''}" data-act="lkxun" data-c="${esc(x.c)}">${L.arm === x.c ? 'Click again to unlock' : 'Unlock'}</button>` : ''}</div>`;
return `<div class="card adm"><div class="ahd"><span class="logo">${I.lock}</span><div class="grow"><div class="t">Locks</div><div class="sub wrap">Computers where someone tried to change how Classboard works. Each one only shows “Classboard is locked on this computer” with its lock code. Unlock lets it open again (it also clears the lock on that student’s Canvas account the next time they open it there).</div></div>
<button class="btn" data-act="lkxrefresh">${L.busy ? '<span class="aspin"></span>' : I.refresh}Refresh</button></div>
${L.err ? `<p class="amsg err">${esc(L.err)}</p>` : ''}
${L.items ? `<p class="sub" style="margin:10px 0">${on.length} locked · ${list.length - on.length} unlocked</p>${list.length ? list.map(row).join('') : '<p class="sub">No computers are locked.</p>'}` : L.err ? '' : '<div class="spin"></div>'}</div>`;
}
async function lkAdmAct(d) {
const L = lkState();
if (d.act === 'lkxrefresh') return lkAdmLoad();
if (d.act !== 'lkxun') return;
if (L.arm !== d.c) { L.arm = d.c; return renderMain(true); }
L.arm = null; L.busy = true; renderMain(true);
const r = await lkAdm({ o: 'unlock', c: d.c });
L.busy = false;
if (!r || !r.ok) { L.err = r && r.e === 'key' ? 'The GitHub key was turned down.' : 'That didn’t go through. Try again.'; return renderMain(true); }
return lkAdmLoad();
}
// ---- Study page layout ----
const STUDY_KINDS = [['all', 'All', null], ['html', 'Practice & quizzes', I.quiz], ['pdf', 'PDFs', I.doc], ['link', 'Links', I.chain], ['image', 'Images', I.pic], ['file', 'Files', I.file]];
const kindIcon = p => ({ html: I.quiz, pdf: I.doc, link: I.chain, image: I.pic })[p.kind] || I.file;
const docLabel = p => p.kind === 'html' ? (/test|quiz|exam|practice|study|review/i.test(p.name) ? 'Practice & quizzes' : 'Interactive page')
: p.kind === 'pdf' ? 'PDF' : p.kind === 'link' ? 'Website link' : p.kind === 'image' ? 'Image' : (p.ext ? p.ext.toUpperCase() + ' file' : 'File');
const recentDocs = () => store.get('recentDocs', []).map(r => ({ r, p: DOCS.find(d => d.id === r.id) })).filter(x => x.p);
function openDoc(id, key) {
statDoc(id); if (key) stat('doc.key');
store.set('recentDocs', [{ id, at: Date.now() }, ...store.get('recentDocs', []).filter(x => x.id !== id)].slice(0, 6));
S.doc = id; S.docKey = !!key; S.rate = null;
go('read');
}
const docAttrs = p => `tabindex="0" role="button" data-doc="${esc(p.id)}" data-kind="${p.kind}" data-name="${esc((p.name + ' ' + p.cls + ' ' + docLabel(p) + (p.key ? ' answer key' : '')).toLowerCase())}" title="Open ${esc(p.name)}"`;
const resRow = p => `<div class="rr" ${docAttrs(p)}><span class="rri" style="--c:${p.color}">${kindIcon(p)}</span>
<span class="grow"><span class="t" style="display:block">${esc(p.name)}</span><span class="sub">${isNewDoc(p) ? '<span class="chip new">New</span>' : ''}${esc(docLabel(p))}${p.key ? `<span class="chip kch">${I.key}Answer key</span>` : ''}</span></span>
${p.key ? `<button class="ib rnt" data-dockey="${esc(p.id)}" title="Open the answer key">${I.key}</button>` : ''}<button class="ib rnt" data-docnew="${esc(p.id)}" title="Open in a new tab">${I.ext}</button></div>`;
const contCard = (p, at) => `<div class="ccard" ${docAttrs(p)}><span class="rri" style="--c:${p.color}">${kindIcon(p)}</span>
<span class="grow"><span class="t" style="display:block">${esc(p.name)}</span><span class="sub" style="display:block">${esc(p.cls)} · ${esc(rel(new Date(at).toISOString()))}</span></span></div>`;
// Study classes fold up: yours start open and the others start folded. Clicking a class header flips it, and this
// browser remembers that choice (classdash_studyFold). Searching or picking one class shows everything that matches.
const foldOf = (cls, mine) => { const f = store.get('studyFold', {})[cls]; return typeof f === 'boolean' ? f : !mine; };
// ---- Save code: moves study progress (practice-test saves, flashcards, recent study, ratings) to another device ----
const XFER_KEYS = ['cards', 'recentDocs', 'ratings'];
const DOCSAVE = 'classdash_docsave:';
async function packProgress() {
const docs = {};
for (let i = 0; i < localStorage.length; i++) {
const k = localStorage.key(i);
if (!k || !k.startsWith(DOCSAVE)) continue;
try { const v = JSON.parse(localStorage.getItem(k)); if (v && typeof v === 'object' && Object.keys(v).length) docs[k.slice(DOCSAVE.length)] = v; } catch (e) {}
}
const o = { v: 1, at: Date.now(), docs };
XFER_KEYS.forEach(k => { const v = store.get(k, null); if (v != null) o[k] = v; });
const sets = Array.isArray(o.cards) ? o.cards.length : 0, pages = Object.keys(docs).length;
if (!pages && !sets && !(o.recentDocs || []).length) return null;
const z = new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream('deflate-raw'));
return { code: 'CBS1-' + b64url(new Uint8Array(await new Response(z).arrayBuffer())), pages, sets };
}
async function loadProgress(code) {
code = String(code || '').replace(/\s+/g, '');
const m = code.match(/CBS1-([A-Za-z0-9_-]+)/);
if (!m) throw new Error(/CD1-/.test(code) ? 'flashcards' : 'code');
let b = m[1].replace(/-/g, '+').replace(/_/g, '/');
while (b.length % 4) b += '=';
const u8 = Uint8Array.from(atob(b), ch => ch.charCodeAt(0));
const j = JSON.parse(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text());
if (!j || j.v !== 1) throw new Error('code');
let pages = 0, sets = 0;
// a page's saved progress from the code replaces this browser's save for that page
if (j.docs && typeof j.docs === 'object') Object.entries(j.docs).forEach(([path, v]) => {
if (typeof path !== 'string' || !path.startsWith(STUDY) || path.length > 400 || !v || typeof v !== 'object' || Array.isArray(v)) return;
const clean = {};
Object.entries(v).forEach(([k, x]) => { if (typeof x === 'string') clean[k] = x; });
saveDoc(path, clean); pages++;
});
// flashcard sets: add the ones this browser doesn't have; when both have a set, keep the newer one
if (Array.isArray(j.cards)) {
const byId = new Map(fcSets().map(x => [x.id, x]));
j.cards.forEach(x => {
if (!x || typeof x.id !== 'string' || !FC_ID.test(x.id) || !Array.isArray(x.cards) || INJECT.test(String(x.title || '')) || x.cards.some(c => c && (INJECT.test(String(c.t || '')) || INJECT.test(String(c.d || ''))))) return;
const have = byId.get(x.id);
if (!have || (Number(x.at) || 0) > (Number(have.at) || 0)) {
byId.set(x.id, { id: x.id, title: String(x.title || 'Untitled').slice(0, 80), at: Number(x.at) || Date.now(), cards: x.cards.filter(c => c && typeof c === 'object').slice(0, 500).map(c => ({ t: String(c.t || '').slice(0, 500), d: String(c.d || '').slice(0, 1500), ...(c.k != null ? { k: !!c.k } : {}) })) });
sets++;
}
});
fcSave([...byId.values()].sort((a, c) => (c.at || 0) - (a.at || 0)));
}
if (Array.isArray(j.recentDocs)) {
const all = [...store.get('recentDocs', []), ...j.recentDocs.filter(r => r && typeof r.id === 'string' && typeof r.at === 'number')].sort((a, c) => c.at - a.at);
store.set('recentDocs', all.filter((r, i) => all.findIndex(x => x.id === r.id) === i).slice(0, 6));
}
if (j.ratings && typeof j.ratings === 'object') {
const mine = store.get('ratings', {});
Object.entries(j.ratings).forEach(([id, r]) => { if (r && typeof r === 'object' && (!mine[id] || (r.at || 0) > (mine[id].at || 0))) mine[id] = { s: Number(r.s) || 0, at: Number(r.at) || 0 }; });
store.set('ratings', mine);
}
return { pages, sets };
}
function xferRow() {
const X = S.xfer;
const out = X.open === 'out' ? `<div class="fcshare"><div class="sub wrap">${esc(X.info)} On your other device, open Classboard, go to <b>Study</b>, click <b>Enter a save code</b> and paste it. Anyone with this code can copy your progress.</div><textarea readonly data-xcode>${esc(X.code)}</textarea><div class="sacts"><button class="btn sm pri" data-act="xfercopy">Copy code</button><span class="amsg ok">${X.copied ? 'Copied!' : ''}</span></div></div>` : '';
const inn = X.open === 'in' ? `<div class="fcimp"><input data-xin placeholder="Paste a save code here (starts with CBS1-)" value="${esc(X.inCode)}" autocomplete="off" spellcheck="false"><button class="btn" data-act="xferload">Load progress</button><span class="amsg ${X.msg ? X.msg.cls : ''}">${esc(X.msg ? X.msg.text : '')}</span></div>` : X.msg ? `<div class="fcimp"><span class="amsg ${X.msg.cls}">${esc(X.msg.text)}</span></div>` : '';
return `<div class="fcslim xfer"><span class="ssi" style="background:var(--ac)">${I.sync}</span><div class="grow"><b>Move your progress to another device</b> <span class="sub">Practice test scores and saved spots, flashcards and recent study.</span></div>
<button class="btn sm${X.open === 'out' ? ' pri' : ''}" data-act="xferout">Get save code</button><button class="btn sm${X.open === 'in' ? ' pri' : ''}" data-act="xferin">Enter a save code</button>${out}${inn}</div>`;
}
async function xferAct(d) {
const X = S.xfer;
switch (d.act) {
case 'xferout':
if (X.open === 'out') { X.open = null; return renderMain(true); }
X.msg = null; X.copied = false;
try {
const got = await packProgress();
if (!got) { X.open = null; X.msg = { text: "There's no study progress saved in this browser yet.", cls: 'err' }; return renderMain(true); }
const bits = [got.pages ? got.pages + ' study ' + (got.pages === 1 ? 'page' : 'pages') : '', got.sets ? got.sets + ' flashcard ' + (got.sets === 1 ? 'set' : 'sets') : ''].filter(Boolean);
Object.assign(X, { open: 'out', code: got.code, info: 'This code holds your progress' + (bits.length ? ' on ' + bits.join(' and ') : '') + '.' });
} catch (e) { X.open = null; X.msg = { text: "Couldn't make a save code in this browser.", cls: 'err' }; }
return renderMain(true);
case 'xferin':
X.open = X.open === 'in' ? null : 'in'; X.msg = null; renderMain(true);
{ const i = root.querySelector('[data-xin]'); if (i) i.focus(); }
return;
case 'xfercopy': {
const t = root.querySelector('[data-xcode]');
try { await navigator.clipboard.writeText(X.code); } catch (e) { if (t) { t.select(); try { document.execCommand('copy'); } catch (x) {} } }
X.copied = true; const m = root.querySelector('.xfer .fcshare .amsg'); if (m) m.textContent = 'Copied!';
return;
}
case 'xferload': {
const code = (root.querySelector('[data-xin]') || {}).value || X.inCode || '';
try {
const got = await loadProgress(code);
const bits = [got.pages ? got.pages + ' study ' + (got.pages === 1 ? 'page' : 'pages') : '', got.sets ? got.sets + ' flashcard ' + (got.sets === 1 ? 'set' : 'sets') : ''].filter(Boolean);
Object.assign(X, { open: null, inCode: '', msg: { text: 'Progress loaded' + (bits.length ? ': ' + bits.join(' and ') : '') + '.', cls: 'ok' } });
} catch (e) {
X.msg = { text: e.message === 'flashcards' ? "That's a flashcard code. Paste it into Import a code under My flashcards instead." : "That save code doesn't look right. Make sure you copied all of it.", cls: 'err' };
}
return renderMain(true);
}
}
}
const vStudy = () => {
const groups = {};
DOCS.forEach(p => { (groups[p.cls] = groups[p.cls] || []).push(p); });
const list = Object.keys(groups).map(cls => ({ cls, docs: groups[cls], mine: cls !== 'Other' && myClass(cls), color: groups[cls][0].color, icon: groups[cls][0].icon }))
.sort((a, b) => (b.mine - a.mine) || ((a.cls === 'Other') - (b.cls === 'Other')) || a.cls.toLowerCase().localeCompare(b.cls.toLowerCase()));
if (S.scls !== 'All' && !groups[S.scls]) S.scls = 'All';
const kinds = STUDY_KINDS.filter(k => k[0] === 'all' || DOCS.some(p => p.kind === k[0]));
if (!kinds.some(k => k[0] === S.skind)) S.skind = 'all';
const n = DOCS.length, mineCount = list.filter(g => g.mine).length;
const recent = recentDocs().slice(0, 4);
const missing = isCanvas ? S.courses.filter(c => !list.some(g => g.cls !== 'Other' && clsMatch(g.cls, c.name))).slice(0, 10) : [];
const state = n ? '' : S.libError ? empty(esc(S.libError)) : S.lib && !S.libLoading ? empty('No study resources yet. Add files to study/&lt;class name&gt;/ in the repo, then hit refresh.') : '<div class="spin"></div>';
const kindBtns = kinds.length > 2 ? kinds.map(([k, l, ic]) => `<button data-skind="${k}" class="${S.skind === k ? 'on' : ''}">${ic || ''}${l}<b>${k === 'all' ? n : DOCS.filter(p => p.kind === k).length}</b></button>`).join('') : '';
const clsBtns = list.length > 3 ? [['All', 'All classes', n], ...list.map(g => [g.cls, g.cls, g.docs.length])].map(([v, l, c]) => `<button data-scls="${esc(v)}" class="${S.scls === v ? 'on' : ''}">${esc(l)}<b>${c}</b></button>`).join('') : '';
const sortDocs = d => d.slice().sort((a, b) => (isNewDoc(b) - isNewDoc(a)) || a.name.localeCompare(b.name, undefined, { numeric: true }));
return `<div class="shead"><div><div class="gh">Study</div>
<div class="sub">${n} ${n === 1 ? 'resource' : 'resources'} · ${list.length} ${list.length === 1 ? 'class' : 'classes'}${mineCount ? ` · ${mineCount} yours` : ''}</div></div>
<label class="gsearch">${I.search}<input data-search placeholder="Search by class, unit or topic…" value="${esc(S.sq)}" autocomplete="off" spellcheck="false"><span class="kbd">/</span></label></div>
${kindBtns || clsBtns ? `<div class="sbar">${kindBtns}${kindBtns && clsBtns ? '<span class="sep"></span>' : ''}${clsBtns}</div>` : ''}
${S.libError && n ? `<p class="note" style="margin-bottom:10px">${esc(S.libError)} Showing the last list.</p>` : ''}
${fcPanel()}${xferRow()}
${recent.length ? `<div class="scont"><div class="grp">Continue studying</div><div class="ccards">${recent.map(x => contCard(x.p, x.r.at)).join('')}</div></div>` : ''}
${cmPanel()}
${state}${n ? `<div class="spans">${list.map(g => { const shut = !S.sq.trim() && S.scls === 'All' && foldOf(g.cls, g.mine), fresh = g.docs.filter(isNewDoc).length;
return `<section class="cpan${shut ? ' shut' : ''}" data-sec="${esc(g.cls)}" data-mine="${g.mine ? 1 : 0}" style="--c:${g.color}"><div class="cph" data-sfold="${esc(g.cls)}" role="button" tabindex="0" aria-expanded="${!shut}" title="Show or hide ${esc(g.cls)}"><span class="ssi">${g.icon}</span>
<div class="grow"><div class="t">${esc(g.cls)}</div><div class="sub">${g.docs.length} ${g.docs.length === 1 ? 'resource' : 'resources'}</div></div>${fresh ? `<span class="chip new">${fresh} new</span>` : ''}${g.mine ? '<span class="chip ac" title="You take this class">Yours</span>' : ''}<span class="fch">${I.chev}</span></div>
${sortDocs(g.docs).map(resRow).join('')}</section>`; }).join('')}</div>
<div class="snone" hidden><div class="t">Nothing matches</div><div class="sub wrap nmtxt"></div><button class="btn pri" data-reqtopic="1">${I.send}Request it</button></div>` : ''}
<div class="sreq"><div class="grp">Can't find what you need?</div>${missing.length && n ? `<div class="sneed"><span class="t">Nothing yet for</span>${missing.map(c => `<button data-reqcls="${esc(niceCourse(c.name))}" title="Request study help for ${esc(niceCourse(c.name))}">${I.plus}${esc(niceCourse(c.name))}</button>`).join('')}</div>` : ''}
${reqCard('study')}</div>`;
};
function filterStudy() {
const ct = $('.ct'), q = S.sq.trim().toLowerCase(), Q = smPrep(q);
let shown = 0;
const free = !q && S.scls === 'All';
ct.querySelectorAll('.cpan').forEach(sec => {
const inCls = !!q || S.scls === 'All' || sec.dataset.sec === S.scls;
const shut = free && foldOf(sec.dataset.sec, sec.dataset.mine === '1');
let inSec = 0;
sec.querySelectorAll('.rr').forEach(t => {
const hit = inCls && (S.skind === 'all' || t.dataset.kind === S.skind) && (!q || !!smScore(Q, t.dataset.name));
t.hidden = !hit || shut;
if (hit) inSec++;
});
sec.hidden = !inSec; shown += inSec;
sec.classList.toggle('shut', shut); sec.classList.toggle('nofold', !free);
const h = sec.querySelector('.cph'); if (h) h.setAttribute('aria-expanded', String(!shut));
});
const cont = ct.querySelector('.scont');
if (cont) cont.hidden = !!q || S.skind !== 'all' || S.scls !== 'All';
const nm = ct.querySelector('.snone');
if (nm) {
nm.hidden = shown > 0 || !ct.querySelector('.cpan');
const what = [q && '"' + S.sq.trim() + '"', S.skind !== 'all' && (STUDY_KINDS.find(k => k[0] === S.skind) || [])[1], S.scls !== 'All' && !q && S.scls].filter(Boolean).join(' · ');
nm.querySelector('.nmtxt').textContent = what ? 'No study resources for ' + what + ' yet. Ask for it and we\'ll most likely add it.' : '';
}
cmFilter(ct, q, Q);
packStudy();
return shown;
}
// Class panels pack like a masonry wall: each one spans as many 2px grid rows as it is tall, so a folded class never
// leaves a hole under it and an open one drops into whichever column has the most room. Re-packs whenever a panel
// changes size (folding, searching, the window getting wider or narrower).
let packRO = null;
function packStudy() {
const sp = $('.ct').querySelector('.spans');
if (!sp) return;
const all = [...sp.querySelectorAll('.cpan')], secs = all.filter(x => !x.hidden);
sp.classList.add('mas');
const gap = parseFloat(getComputedStyle(sp).columnGap) || 12, hs = secs.map(x => x.offsetHeight);
secs.forEach((x, i) => { const v = 'span ' + Math.max(1, Math.ceil((hs[i] + gap) / 2)); if (x.style.gridRowEnd !== v) x.style.gridRowEnd = v; });
if (!window.ResizeObserver) return;
if (!packRO) packRO = new ResizeObserver(() => { if (!packRO.q) packRO.q = requestAnimationFrame(() => { packRO.q = 0; if (S.view === 'study') packStudy(); }); });
if (packRO.els && packRO.els.length === all.length && packRO.els.every((x, i) => x === all[i])) return;
packRO.disconnect(); packRO.els = all; all.forEach(x => packRO.observe(x));
}
// Where every class panel sits now, so a fold can slide the others into their new spots instead of jumping
const studySpots = () => new Map([...$('.ct').querySelectorAll('.spans .cpan')].filter(x => !x.hidden).map(x => [x, [x.offsetLeft, x.offsetTop]]));
function slideStudy(from, opened) {
from.forEach((p, x) => {
const dx = p[0] - x.offsetLeft, dy = p[1] - x.offsetTop;
if ((dx || dy) && !x.hidden) x.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
});
if (!opened) return;
opened.classList.remove('opening'); void opened.offsetWidth; opened.classList.add('opening');
setTimeout(() => opened.classList.remove('opening'), 400);
// opened a class near the bottom: scroll just enough to see it (or its top, if it's taller than the screen)
const ct = $('.ct'), r = opened.getBoundingClientRect(), c = ct.getBoundingClientRect();
if (r.bottom > c.bottom - 8) ct.scrollTo({ top: ct.scrollTop + (r.height > c.height - 24 ? r.top - c.top - 12 : r.bottom - c.bottom + 16), behavior: 'smooth' });
}
const visibleDocs = () => [...$('.ct').querySelectorAll('.cpan .rr')].filter(t => !t.hidden);
async function showLicense(ct) {
const box = ct.querySelector('.frame');
const open = box.querySelector('.lic');
if (open) { open.remove(); return; }
const pre = document.createElement('pre');
pre.className = 'lic';
pre.textContent = 'Loading…';
box.appendChild(pre);
try {
const r = await fetch('https://raw.githubusercontent.com/' + REPO + '/' + BRANCH + '/' + S.game.replace(/\.html?$/i, '.LICENSE.txt'));
if (!r.ok) throw 0;
pre.textContent = await r.text();
} catch (e) {
pre.textContent = 'No license file next to this game in the repo.';
}
}
// New-tab pages open as about:blank#N: #1 on Nov 5 2026, going up by one each day.
const BLANK_START = new Date(2026, 10, 5);
const blankUrl = () => 'about:blank#' + (Math.round((sod(new Date()) - BLANK_START) / DAY) + 1);
// ---- Hall pass (Securly Pass blocks being shown inside other sites, so it opens in its own window) ----
const PASS = 'https://pass.securly.com/';
const vHallPass = () => `<div class="card nc"><div class="logo" style="background:var(--gd)">${I.pass}</div><h3>Hall Pass</h3>
<p class="sub">Opens Securly Pass in its own window. Securly doesn't let other sites show it inside them, so it can't load right here.</p>
<button class="btn pri big" data-act="hallpass">${I.ext}Open Hall Pass</button></div>`;
function openHallPass() {
const w = Math.min(520, screen.availWidth), h = Math.min(820, screen.availHeight);
const url = /^https?:\/\//.test(SITE.hallpass || '') ? SITE.hallpass : PASS;
const win = window.open(url, 'classdash-hallpass', `popup=yes,width=${w},height=${h},left=${Math.max(0, Math.round((screen.availWidth - w) / 2))},top=${Math.max(0, Math.round((screen.availHeight - h) / 2))}`);
if (!win) window.open(url, '_blank');
}
// ---- Request boxes on the Study and Games pages (emailed through web3forms.com) ----
const W3F_KEY = '45efbf44-2e20-4802-8882-7b3ba4b1b3cf';
const reqCard = kind => {
const r = S.req, m = S.reqMsg[kind] || { text: '', cls: '' }, study = kind === 'study';
const classes = [...new Set([...S.courses.map(c => c.name), ...DOCS.map(d => d.cls).filter(c => c !== 'Other')])];
return `<form class="req" data-reqform="${kind}" novalidate><span class="ric">${I.send}</span>
<div class="rtxt"><div class="t">${study ? 'Need study help for a class?' : 'Want a game added?'}</div>
<div class="sub">${study ? "Request practice tests or notes for any class. We'll most likely add it, usually within a few days." : "Tell us the game and we'll most likely add it to the library, usually within a few days."}</div></div>
<div class="rfields">${study
? `<input data-req="scls" list="cdreqcls" maxlength="60" placeholder="Class (e.g. Biology)" value="${esc(r.scls || '')}" autocomplete="off" spellcheck="false"><datalist id="cdreqcls">${classes.map(c => `<option value="${esc(c)}"></option>`).join('')}</datalist>
<input data-req="steacher" list="cdreqteach" maxlength="60" placeholder="Teacher (e.g. Ms. Hong)" value="${esc(r.steacher || '')}" autocomplete="off" spellcheck="false" required aria-required="true"><datalist id="cdreqteach">${[...new Set(S.courses.flatMap(c => c.teachers))].map(t => `<option value="${esc(t)}"></option>`).join('')}</datalist>
<input data-req="stopic" maxlength="100" placeholder="Unit or topic (e.g. Unit 4 Cells)" value="${esc(r.stopic || '')}" autocomplete="off" required aria-required="true">`
: `<input data-req="game" maxlength="80" placeholder="Game name (e.g. Retro Bowl)" value="${esc(r.game || '')}" autocomplete="off" spellcheck="false">`}
<button class="btn pri" type="submit">Request</button></div>
<div class="rmsg ${m.cls}">${esc(m.text)}</div></form>`;
};
// The teacher of a Canvas class whose name matches what was typed (full name or the short one shown in Study)
const teacherFor = name => { const n = String(name || '').trim().toLowerCase(); if (!n) return ''; const c = S.courses.find(c => c.name.toLowerCase() === n || niceCourse(c.name).toLowerCase() === n); return c && c.teachers[0] || ''; };
function reqSay(kind, text, cls) {
S.reqMsg[kind] = { text, cls };
const el = root.querySelector(`[data-reqform="${kind}"] .rmsg`);
if (el) { el.textContent = text; el.className = 'rmsg ' + cls; }
}
function sendReq(kind) {
const r = S.req;
let fields, subject;
if (kind === 'games') {
const g = (r.game || '').trim();
if (!g) return reqSay(kind, 'Type the name of the game first.', 'err');
fields = { Request: 'Game', Game: g, Details: 'Sent from the Classboard games page' }; subject = 'Classboard request: ' + g;
} else {
const c = (r.scls || '').trim();
if (!c) return reqSay(kind, "Type which class it's for first.", 'err');
const tch = (r.steacher || '').trim();
if (!tch) { const ti = root.querySelector('[data-req="steacher"]'); if (ti) ti.focus(); return reqSay(kind, 'Type your teacher for this class too, so we match their tests and notes.', 'err'); }
const tp = (r.stopic || '').trim();
if (!tp) { const ti = root.querySelector('[data-req="stopic"]'); if (ti) ti.focus(); return reqSay(kind, 'Type the unit or topic too, so we know what to make.', 'err'); }
fields = { Request: 'Study resource', Class: c, Teacher: tch, Topic: tp, Details: 'Sent from the Classboard study page' }; subject = 'Classboard request: ' + c + ', ' + tp + ' (' + tch + ')';
}
if (Date.now() - store.get('reqAt', 0) < 30000) return reqSay(kind, 'Thanks! Give it a few seconds before sending another.', 'err');
reqSay(kind, 'Sending…', '');
stat(kind === 'games' ? 'req.game' : 'req.study');
fetch('https://api.web3forms.com/submit', {
method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
body: JSON.stringify(Object.assign({ access_key: W3F_KEY, subject, from_name: 'Classboard' }, fields))
}).then(res => res.json()).then(j => {
if (String(j.success) !== 'true') throw new Error(j.message || 'failed');
store.set('reqAt', Date.now());
if (kind === 'games') r.game = ''; else { r.scls = ''; r.stopic = ''; r.steacher = ''; }
root.querySelectorAll(`[data-reqform="${kind}"] [data-req]`).forEach(i => { i.value = ''; });
reqSay(kind, kind === 'games' ? "Sent! We'll most likely add it soon, so check back in a few days." : "Sent! We'll most likely add study stuff for it soon, so check back in a few days.", 'ok');
}).catch(() => reqSay(kind, "Couldn't send right now. Try again in a bit.", 'err'));
}
function openBlank(item) {
const read = item ? !!item.cls : S.view === 'read';
let p = item || (read ? DOCS.find(x => x.id === S.doc) : PACK.find(x => x.id === S.game));
if (read && !item && p && S.docKey && p.key) p = p.key;
if (!read && p && tabUrl(p.id)) return openGameTab(p, tabUrl(p.id));
const w = p && window.open(blankUrl(), '_blank');
if (!w) return false;
w.opener = null;
const d = w.document;
d.title = p.name;
d.body.style.cssText = 'margin:0;height:100vh;overflow:hidden;background:#000';
if (read) {
d.body.style.position = 'relative';
docView(d, p).then(el => {
d.body.appendChild(el);
if (el.dataset && el.dataset.cdtok) { const sc = d.createElement('script'); sc.textContent = '(' + blankDocScript.toString() + ')(' + jsonIn(el.dataset.cdtok) + ',' + jsonIn(docSaveKey(p.id)) + ');'; d.body.appendChild(sc); }
}).catch(() => { d.body.style.color = '#fff'; d.body.textContent = "Couldn't load this resource."; });
return true;
}
const st = d.createElement('style');
st.textContent = '@keyframes cdsp{to{transform:rotate(360deg)}}.gload{position:fixed;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;background:#0b0a10;color:#f1eef5;font:14px/1.45 system-ui,sans-serif;transition:opacity .25s}.gload.done{opacity:0;pointer-events:none}.spin{width:30px;height:30px;border:3px solid #252130;border-top-color:#a78bfa;border-radius:50%;animation:cdsp .8s linear infinite}.glt{font-size:18px;font-weight:700}.gls{max-width:420px;color:#918aa0}.gltime{font-size:12px;color:#918aa0;min-height:1em}';
d.head.appendChild(st);
const f = d.createElement('iframe');
f.setAttribute('allow', 'fullscreen; autoplay; gamepad');
f.style.cssText = 'border:0;width:100%;height:100%;display:block';
d.body.insertAdjacentHTML('beforeend', gameLoader({ name: p.name }));
watchLoad(f, d.body.querySelector('.gload'), w);
const muted = S.view === 'play' && S.game === p.id ? !S.soundOn : P.gameMute;
frameGame(f, p.id, muted).then(mode => {
d.body.appendChild(f);
const cfg = { id: p.id, muted, repo: mode === 'repo', key: P.qsKey, pool: isCanvas && !LIB && S.loadedAt ? assignPool() : store.get('assignPool', []), home: store.get('canvasHome', '') };
const sc = d.createElement('script');
sc.textContent = '(' + blankTabScript.toString() + ')(' + jsonIn(cfg) + ');';
d.body.appendChild(sc);
f.focus();
});
return true;
}
// Runs inside an about:blank game tab: Sound button, the quick-switch shortcut and saving progress
function blankTabScript(c) {
var f = document.querySelector('iframe'), muted = c.muted;
var tell = function () { try { f.contentWindow.postMessage({ cdMute: muted }, '*'); } catch (e) {} };
if (c.repo) {
var b = document.createElement('button');
b.style.cssText = 'position:fixed;top:10px;right:10px;z-index:5;border:0;border-radius:9px;padding:7px 12px;font:600 13px system-ui,sans-serif;background:rgba(15,18,24,.78);color:#f1eef5;cursor:pointer;opacity:.6';
b.onmouseenter = function () { b.style.opacity = 1; };
b.onmouseleave = function () { b.style.opacity = .6; };
var paint = function () { b.textContent = muted ? 'Sound off' : 'Sound on'; };
b.onclick = function () { muted = !muted; paint(); tell(); };
paint();
document.body.appendChild(b);
}
var same = function (k) { var q = c.key; return !!q && k.code === q.code && !!k.alt === !!q.alt && !!k.ctrl === !!q.ctrl && !!k.shift === !!q.shift && !!k.meta === !!q.meta; };
var go = function () { var p = c.pool || []; var u = p.length ? p[Math.floor(Math.random() * p.length)].u : c.home; if (/^https:\/\//i.test(u || '')) location.href = u; };
window.addEventListener('message', function (e) {
var d = e.data;
if (e.source !== f.contentWindow || !d || typeof d !== 'object') return;
if (d.cdReady) tell();
else if (d.cdKey && same(d.cdKey)) go();
else if (d.cdSave && typeof d.cdSave === 'object') { try { var t = JSON.stringify(d.cdSave); if (t.length < 2e6) localStorage.setItem('classdash_save:' + c.id, t); } catch (x) {} }
});
window.addEventListener('keydown', function (e) { if (same({ code: e.code, alt: e.altKey, ctrl: e.ctrlKey, shift: e.shiftKey, meta: e.metaKey })) { e.preventDefault(); go(); } }, true);
setInterval(function () {
if (document.visibilityState !== 'visible') return;
try {
var d = new Date(), day = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
var p = JSON.parse(localStorage.getItem('classdash_playtime') || 'null');
if (!p || p.day !== day) p = { day: day, ms: 0, games: {} };
p.ms += 15000; p.games[c.id] = (p.games[c.id] || 0) + 15000;
localStorage.setItem('classdash_playtime', JSON.stringify(p));
var a = JSON.parse(localStorage.getItem('classdash_playAll') || '{}'); a[c.id] = (a[c.id] || 0) + 15000; localStorage.setItem('classdash_playAll', JSON.stringify(a));
} catch (x) {}
}, 15000);
}
// Opens a game inside Classboard, or in a new about:blank tab if that's picked in Settings
function playGame(id) {
if (S.gamesOff) return go('games');
const p = PACK.find(x => x.id === id);
if (!p) return;
S.soundOn = !P.gameMute;
S.rep = { open: false, why: '' };
addRecent('pack:' + id);
S.game = id;
statGame(id, 1, 0);
if (P.gameOpen === 'tab' && !LIB && p && openBlank(p)) { if (S.view === 'games') renderMain(true); return; }
go('play');
}
function openLibraryTab() {
const w = window.open(blankUrl(), '_blank');
if (!w) return;
w.opener = null;
const d = w.document;
d.title = 'Classboard library';
d.body.style.cssText = 'margin:0;height:100vh;display:grid;place-items:center;background:#0b0a10;color:#918aa0;font:15px system-ui,sans-serif';
d.body.textContent = 'Loading games…';
const get = url => fetch(url + '?t=' + Date.now(), { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); });
let saved = (store.get('installed', null) || {}).code || null;
if (!saved) try { saved = localStorage.getItem('classdash_code'); } catch (e) {}
(saved ? Promise.resolve(saved) : get('https://raw.githubusercontent.com/' + REPO + '/' + BRANCH + '/bookmarklet.js').catch(() => get(PAGES + 'bookmarklet.js')))
.then(code => { d.body.removeAttribute('style'); d.body.textContent = ''; w.__classDashMode = 'library'; new w.Function(code)(); })
.catch(() => { d.body.textContent = "Couldn't load the games library. Try again from Classboard."; });
}
const findItem = key => key.startsWith('pack:') ? PACK.find(p => p.id === key.slice(5)) : null;
const addRecent = key => store.set('recent', [key, ...store.get('recent', []).filter(x => x !== key)].slice(0, 7));
const gameTile = p => `<button class="gt" data-pack="${esc(p.id)}" data-name="${esc(p.name.toLowerCase())}" title="${esc(p.name)}">${art(p)}${newSet().has(p.id) ? '<span class="nb">NEW</span>' : ''}${p.img ? `<div class="tn">${esc(p.name)}</div>` : ''}</button>`;
const vGames = () => {
const cats = [['All', PACK.length], ...[...THEMES, ARCADE].map(t => [t[0], PACK.filter(p => p.theme === t).length]).filter(c => c[1])];
if (!cats.some(c => c[0] === S.cat)) S.cat = 'All';
const list = S.cat === 'All' ? PACK : PACK.filter(p => p.theme[0] === S.cat);
const recent = P.recent ? store.get('recent', []).map(findItem).filter(Boolean) : [];
const fresh = [...newSet()].map(id => PACK.find(p => p.id === id)).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name));
const libState = PACK.length ? '' : S.libError ? empty(esc(S.libError)) : S.lib && !S.libLoading ? empty('No games yet. Add an .html file to the offline folder, then hit refresh.') : '<div class="spin"></div>';
return `${PATTERNS}<div class="ghero"><div class="ghead"><div class="grow"><div class="gh">Game library</div>
<div class="sub">${PACK.length} ${PACK.length === 1 ? 'game' : 'games'}${playLine(false)} · press <span class="kbd">/</span> to search</div></div>
${LIB ? '' : `<button class="ib" data-act="libtab" title="Open the study + game library in a new tab">${I.ext}</button>`}</div>
<div class="gfind"><label class="gsearch">${I.search}<input data-search placeholder="Search games…" value="${esc(S.q)}" autocomplete="off" spellcheck="false"><span class="kbd">/</span></label>
<button class="btn pri big" data-act="random">${I.shuffle}Random</button></div></div>
${cats.length > 2 ? `<div class="seg">${cats.map(([l, n]) => `<button data-cat="${l}" class="${S.cat === l ? 'on' : ''}">${l}<b>${n}</b></button>`).join('')}</div>` : ''}
${S.libError && PACK.length ? `<p class="note" style="margin-bottom:10px">${esc(S.libError)} Showing the last list.</p>` : ''}
${fresh.length ? `<div class="rec"><div class="grp">New this week</div><div class="tgrid one">${fresh.slice(0, 6).map(gameTile).join('')}</div></div>` : ''}
${recent.length ? `<div class="rec"><div class="grp">Jump back in</div><div class="tgrid one">${recent.slice(0, 6).map(gameTile).join('')}</div></div>` : ''}
<div class="grp">${S.cat === 'All' ? 'All games' : esc(S.cat)}</div>
${libState}<div class="tgrid all">${list.map(gameTile).join('')}</div><div class="empty nomatch" hidden></div>
<div class="sreq"><div class="grp">Can't find a game?</div>${reqCard('games')}</div>`;
};
function filterGames() {
const ct = $('.ct'), q = S.q.trim().toLowerCase(), Q = smPrep(q);
let shown = 0;
ct.querySelectorAll('.tgrid.all .gt').forEach(t => { t.hidden = !!q && !smScore(Q, t.dataset.name); if (!t.hidden) shown++; });
ct.querySelectorAll('.rec').forEach(rec => { rec.hidden = !!q; });
const nm = ct.querySelector('.nomatch');
if (nm) { nm.hidden = !q || shown > 0; nm.textContent = 'No games match "' + S.q.trim() + '".'; }
return shown;
}
const visibleTiles = () => [...$('.ct').querySelectorAll('.tgrid.all .gt')].filter(t => !t.hidden);
const SCHEDULES = {
reg: { name: 'Non-block schedule', days: 'Monday · Thursday · Friday',
first: [['Period 1', '8:00', '8:50'], ['Period 2', '8:55', '9:45'], ['Period 3', '9:50', '10:40']],
l1: [['1st Lunch', '10:40', '11:15'], ['Period 4A', '11:20', '12:10']], l2: [['Period 4B', '10:45', '11:35'], ['2nd Lunch', '11:35', '12:10']],
last: [['Period 5', '12:15', '1:05'], ['Period 6', '1:10', '2:00'], ['Period 7', '2:05', '2:52']] },
tue: { name: 'Block schedule', days: 'Tuesday',
first: [['Period 1', '8:00', '9:20'], ['Homeroom', '9:25', '9:55'], ['Period 3', '10:00', '11:20']],
l1: [['1st Lunch', '11:20', '11:55'], ['Period 5A', '12:00', '1:20']], l2: [['Period 5B', '11:25', '12:45'], ['2nd Lunch', '12:45', '1:20']],
last: [['Period 7', '1:25', '2:52']] },
wed: { name: 'Block schedule · late start', days: 'Wednesday',
first: [['Period 2', '10:10', '11:30']],
l1: [['1st Lunch', '11:30', '12:05'], ['Period 4A', '12:10', '1:30']], l2: [['Period 4B', '11:35', '12:55'], ['2nd Lunch', '12:55', '1:30']],
last: [['Period 6', '1:35', '2:55'], ['iVision/Flex', '2:55', '3:45']] }
};
const DAY_SCHED = [null, 'reg', 'tue', 'wed', 'reg', 'reg', null];
const toMin = t => { const [h, m] = t.split(':').map(Number); return (h < 7 ? h + 12 : h) * 60 + m; };
const hm = m => { const h = Math.floor(m / 60); return (P.clock24 ? h : h % 12 || 12) + ':' + String(m % 60).padStart(2, '0'); };
const ampm = m => P.clock24 ? hm(m) : hm(m) + (m < 720 ? ' a.m.' : ' p.m.');
const span = mins => { const t = Math.ceil(mins); return t >= 60 ? Math.floor(t / 60) + 'h ' + (t % 60) + 'm' : t + 'm'; };
const periodsFor = key => { const s = SCHEDULES[key]; return [...s.first, ...s[S.lunch === 2 ? 'l2' : 'l1'], ...s.last].map(([name, a, b]) => ({ name, a: toMin(a), b: toMin(b) })); };
const nowMin = d => d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
// Which class each period is. Saved in this browser (classdash_periods), so updates never reset it.
const PERIOD_KEYS = ['Period 1', 'Period 2', 'Period 3', 'Period 4', 'Period 5', 'Period 6', 'Period 7', 'Homeroom', 'iVision/Flex'];
const pkey = name => name.replace(/^(Period \d)[AB]$/, '$1');
const classFor = name => /lunch/i.test(name) ? '' : String(S.periods[pkey(name)] || '').trim();
const courseFor = cls => { const k = cls.toLowerCase(); return k ? S.courses.find(c => c.name.toLowerCase() === k) || S.courses.find(c => c.name.toLowerCase().includes(k)) : null; };
const withClass = name => { const c = classFor(name); return c ? name + ' · ' + c : name; };
function dayStatus(d) {
const key = DAY_SCHED[d.getDay()];
if (!key) return { label: 'No school today', sub: 'See you Monday' };
const list = periodsFor(key), m = nowMin(d);
const cur = list.find(p => m >= p.a && m < p.b), next = list.find(p => p.a > m);
if (cur) return { label: withClass(cur.name), sub: span(cur.b - m) + ' left · ends ' + hm(cur.b), pct: (m - cur.a) / (cur.b - cur.a) };
if (!next) return { label: "School's out", sub: d.getDay() === 5 ? 'Have a good weekend' : 'See you tomorrow' };
if (m < list[0].a) return { label: 'Before school', sub: withClass(next.name) + ' starts in ' + span(next.a - m) };
return { label: 'Passing period', sub: withClass(next.name) + ' in ' + span(next.a - m) };
}
let schedHtml = '';
function paintSched() {
const st = dayStatus(new Date());
const html = `<div class="sl">${esc(st.label)}</div><div>${esc(st.sub)}</div>${st.pct == null ? '' : `<div class="bar"><i style="width:${Math.round(st.pct * 100)}%;background:var(--ac)"></i></div>`}`;
if (html !== schedHtml) { schedHtml = html; $('.sched').innerHTML = html; }
}
const vSchedule = () => {
const now = new Date(), today = DAY_SCHED[now.getDay()], key = S.schedKey || today || 'reg', m = nowMin(now);
const st = dayStatus(now), live = key === today;
return `<div class="card schnow"><span class="logo" style="width:46px;height:46px;border-radius:13px;background:var(--ac);color:var(--bg);display:grid;place-items:center;flex:none">${I.clock}</span>
<div class="grow"><div class="big">${esc(st.label)}</div><div class="sub">${esc(st.sub)}</div>${st.pct == null ? '' : `<div class="bar" style="margin-top:8px"><i style="width:${Math.round(st.pct * 100)}%;background:var(--ac)"></i></div>`}</div></div>
<div class="schbar"><div class="seg">${[['reg', 'Mon · Thu · Fri'], ['tue', 'Tuesday'], ['wed', 'Wednesday']].map(([k, l]) => `<button data-sched="${k}" class="${key === k ? 'on' : ''}">${l}${today === k ? '<b>today</b>' : ''}</button>`).join('')}</div>
<div class="seg">${[[1, '1st lunch'], [2, '2nd lunch']].map(([v, l]) => `<button data-lunch="${v}" class="${S.lunch === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
<div class="card"><h2>${esc(SCHEDULES[key].name)}<span>${esc(SCHEDULES[key].days)}</span></h2>
${periodsFor(key).map(p => {
const on = live && m >= p.a && m < p.b, done = live && m >= p.b;
const cls = classFor(p.name), crs = cls && courseFor(cls);
const clsHtml = !cls ? '' : crs ? ` <a class="pcls" data-course="${crs.id}" title="Open ${esc(crs.name)}">· ${esc(cls)}</a>` : ` <span class="pcls">· ${esc(cls)}</span>`;
return `<div class="row${done ? ' past' : ''}"><span class="dot" style="background:${on ? 'var(--ac)' : /lunch/i.test(p.name) ? 'var(--wn)' : crs ? esc(crs.color) : 'var(--p3)'}"></span>
<div class="grow"><div class="t">${esc(p.name)}${clsHtml}</div><div class="sub">${hm(p.a)} – ${ampm(p.b)}</div></div>
${on ? `<span class="chip ac">Now · ${span(p.b - m)} left</span>` : done ? '<span class="chip">Done</span>' : `<span class="chip">${p.b - p.a} min</span>`}</div>`;
}).join('')}</div>
<div class="card" style="margin-top:16px"><h2>My periods<span>Saved on this computer · stays when Classboard updates</span></h2>
<datalist id="cdcourses">${S.courses.map(c => `<option value="${esc(c.name)}"></option>`).join('')}</datalist>
<div class="pgrid">${PERIOD_KEYS.map(k => `<div class="pset"><label for="cdp-${slug(k)}">${esc(k)}</label><input id="cdp-${slug(k)}" data-period="${esc(k)}" list="cdcourses" value="${esc(S.periods[k] || '')}" placeholder="${/Period/.test(k) ? 'e.g. Biology' : 'Optional'}" autocomplete="off" spellcheck="false"></div>`).join('')}</div></div>`;
};
// ---- Site settings: site.json in the repo (name, icon, colour, banners, hidden pages, hall pass link) ----
const ICON_CHOICES = ['board', 'cap', 'book', 'study', 'star', 'bolt', 'rocket', 'heart', 'news', 'leaf', 'flask', 'atom', 'math', 'globe', 'talk', 'code', 'game', 'cal', 'clock', 'pass', 'chart'];
const COLOR_CHOICES = ['#a78bfa', '#3ecf8e', '#f5b546', '#f2637a', '#7c9cff', '#4cc9f0', '#ff8f5a', '#e46fd0'];
const ALERT_DEFAULT = { id: '', on: false, level: 'normal', title: '', text: '', button: '', link: '', where: 'both' };
// Maintenance mode: every chosen page shows a "Couldn't load <page>" card instead of its content ({page} = the page's name)
const DOWN_DEFAULT = { on: false, title: "Couldn't load {page}", text: 'Classboard returned an error (503). Try again in a little while.', button: 'Try again', icon: 'x', color: '', where: 'both', pages: [], start: '', end: '', back: true, admin: true, updates: [] };
// Status updates under the maintenance card: [key, label, chip colour]
const DOWN_KINDS = [['looking', 'Looking into it', 'wn'], ['found', 'Found the problem', 'ac'], ['fixing', 'Working on a fix', 'ac'], ['update', 'Update', ''], ['fixed', 'Fixed', 'gd']];
const SITE_DEFAULT = { name: 'Classboard', icon: 'board', accent: '#a78bfa', banners: [], hidden: [], hallpass: PASS, featured: [], hiddenGames: [], alert: ALERT_DEFAULT, links: LINKS_DEFAULT, down: DOWN_DEFAULT, gate: { on: true } };
const clone = o => JSON.parse(JSON.stringify(o));
const hexOk = c => /^#[0-9a-f]{6}$/i.test(c || '');
const originOf = u => { try { const x = new URL(String(u || '').trim()), h = x.hostname; return /^(localhost|127\.0\.0\.1)$/.test(h) || (x.protocol === 'https:' && /^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(h)) ? x.origin : ''; } catch (e) { return ''; } };
function fixSite(j) {
const s = Object.assign(clone(SITE_DEFAULT), j && typeof j === 'object' && !Array.isArray(j) ? j : {});
if (!Array.isArray(s.banners)) s.banners = [];
if (!Array.isArray(s.hidden)) s.hidden = [];
if (!Array.isArray(s.featured)) s.featured = [];
if (!Array.isArray(s.hiddenGames)) s.hiddenGames = [];
s.links = [...new Set([LINKS_DEFAULT[0]].concat(Array.isArray(s.links) ? s.links : LINKS_DEFAULT).map(originOf).filter(Boolean))];
s.alert = Object.assign(clone(ALERT_DEFAULT), s.alert && typeof s.alert === 'object' && !Array.isArray(s.alert) ? s.alert : {});
if (s.alert.level !== 'critical') s.alert.level = 'normal';
if (!['dashboard', 'library', 'both'].includes(s.alert.where)) s.alert.where = 'both';
s.down = Object.assign(clone(DOWN_DEFAULT), s.down && typeof s.down === 'object' && !Array.isArray(s.down) ? s.down : {});
if (!['dashboard', 'library', 'both'].includes(s.down.where)) s.down.where = 'both';
if (!Array.isArray(s.down.pages)) s.down.pages = [];
s.gate = { on: !(s.gate && typeof s.gate === 'object' && s.gate.on === false) };
s.down.on = s.down.on === true; s.down.back = s.down.back !== false; s.down.admin = s.down.admin !== false;
s.down.updates = (Array.isArray(s.down.updates) ? s.down.updates : []).filter(u => u && typeof u === 'object' && String(u.text || '').trim() && !isNaN(new Date(u.at)))
.map(u => ({ id: String(u.id || 'u' + new Date(u.at).getTime().toString(36)), at: String(u.at), kind: DOWN_KINDS.some(k => k[0] === u.kind) ? u.kind : 'update', text: String(u.text) }));
s.banners = s.banners.filter(b => b && typeof b === 'object').map(b => Object.assign({ id: 'b' + Math.random().toString(36).slice(2, 8), title: '', text: '', button: '', link: '', color: '#3ecf8e', icon: 'news', where: 'both', start: '', end: '' }, b));
return s;
}
var SITE = fixSite(store.get('site', null));
const curSite = () => S.draft || SITE;
function shownNav() { const h = curSite().hidden || []; return NAV.filter(n => n[0] !== 'browser' && !h.includes(n[0]) && (!LIB || ['study', 'ai', 'games', 'links'].includes(n[0]))); }
const inWindow = b => { const now = Date.now(), a = b.start ? new Date(b.start).getTime() : -Infinity, z = b.end ? new Date(b.end).getTime() : Infinity; return now >= a && now < z; };
// ---- Maintenance mode (Admin > Maintenance) ----
function downPages() { return NAV.filter(n => n[0] !== 'browser').map(n => [n[0], n[1]]).concat([['settings', 'Settings & Changelog']]); }
function downLive(d) { return !!(d && d.on && inWindow(d) && (d.where === 'both' || d.where === (LIB ? 'library' : 'dashboard'))); }
function downAdmin() { return !!store.get('admin', false) && adminChecked(); }
// the maintenance settings this page should show, or null to show the page as normal (Admin itself is never blocked)
function downFor(v) {
if (v === 'admin' || !SITE) return null;
const d = S.downPv ? S.draft && S.draft.down : SITE.down;
if (!d || (!S.downPv && (!downLive(d) || (d.admin && downAdmin())))) return null;
const g = v === 'changelog' ? 'settings' : navOf(v);
return d.pages.length && !d.pages.includes(g) ? null : d;
}
function vDown(d) {
const page = $('.hd h1').textContent || 'this page', fill = t => String(t || '').replace(/\{page\}/gi, page);
const end = d.end ? new Date(d.end) : null, back = d.back && end && !isNaN(end) && end > Date.now()
? `<p class="sub wrap dnback">Should be back by ${end.toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })}</p>` : '';
const pv = S.downPv ? `<div class="dnpv"><span class="grow">Preview of maintenance mode · only you can see this</span><button class="btn sm" data-act="downpvx">Back to Admin</button></div>` : '';
return `${pv}<div class="card nc dn"><div class="logo" style="background:${hexOk(d.color) ? d.color : 'var(--bad)'}">${I[d.icon] || I.x}</div><h3>${esc(fill(d.title) || "Couldn't load " + page)}</h3>
${d.text ? `<p class="sub wrap">${esc(fill(d.text))}</p>` : ''}${back}${d.button ? `<button class="btn pri" data-act="downretry">${esc(d.button)}</button>` : ''}</div>
${d.updates.length ? `<div class="card dnup"><div class="dnuh">Status updates</div>${downUpdates(d.updates)}</div>` : ''}`;
}
function downWhen(at) {
const t = new Date(at), mins = Math.round((Date.now() - t) / 60000), today = t.toDateString() === new Date().toDateString();
const clock = t.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const day = today ? clock : t.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }) + ', ' + clock;
return mins < 1 ? day + ' · just now' : mins < 60 ? day + ' · ' + mins + ' min ago' : day;
}
const downUpdates = (list, del) => `<ol class="dnul">${list.map(u => { const k = DOWN_KINDS.find(x => x[0] === u.kind) || DOWN_KINDS[3]; return `<li><div class="dnut"><span class="chip ${k[2]}">${k[1]}</span><span class="sub">${downWhen(u.at)}</span>${del ? `<span class="grow"></span>${del(u)}` : ''}</div><p>${esc(u.text)}</p></li>`; }).join('')}</ol>`;
// "Try again": check site.json now; if it's still down, say so on the button for a moment
async function downRetry() {
const b = $('[data-act="downretry"]');
if (!b || b.disabled) return;
const was = b.textContent;
b.disabled = true; b.textContent = 'Checking…';
await Promise.all([loadSite(), new Promise(r => setTimeout(r, 700))]);
siteAt = Date.now();
renderMain(true);
const nb = downFor(S.view) && $('[data-act="downretry"]');
if (nb) { nb.disabled = true; nb.textContent = 'Still down'; setTimeout(() => { if (nb.isConnected) { nb.disabled = false; nb.textContent = was; } }, 2200); }
}
// While Classboard is open: check site.json every 2 minutes (and when you come back to the tab), so turning
// maintenance mode on or off reaches people who already have it open; start and end times are checked every 30 s
let siteAt = Date.now(), siteT = 0;
function downSync() { if (S.view !== 'admin' && !S.updating && !!downFor(S.view) !== !!S.downShown) renderMain(true); }
function siteSync() {
if (!host.isConnected || document.hidden || S.updating) return;
downSync();
paintBanners();
maybeAlert();
}
function siteTick() {
if (document.hidden || S.updating || !host.isConnected) return;
if (gateDue()) gateAgain();
if (Date.now() - siteAt >= (S.downShown ? 60000 : 120000)) { siteAt = Date.now(); loadSite().then(siteSync); }
else siteSync();
}
function siteShown() { if (!document.hidden) { if (gateDue()) gateAgain(); if (Date.now() - siteAt >= 60000) { siteAt = Date.now(); loadSite().then(siteSync); } else siteSync(); } }
function paintBanners() {
const s = curSite(), gone = store.get('bannersClosed', []);
const list = LIB ? [] : s.banners.filter(b => (b.title || b.text) && b.where !== 'website' && inWindow(b) && (S.draft || !gone.includes(b.id)));
const shown = S.bnrAll ? list : list.slice(0, 1);
const dn = SITE.down, dnBar = !S.downPv && downLive(dn) && dn.admin && downAdmin()
? `<div class="bnr dnbar" style="--bc:#f2637a"><span class="bic">${I.warn}</span><div class="grow wrap"><b>Maintenance mode is on.</b> Everyone else sees “Couldn’t load” on ${dn.pages.length ? 'some pages' : 'every page'}. Only you can still use Classboard.</div><button class="btn" data-act="admin">Admin</button></div>` : '';
const bnrs = $('.bnrs'), html = dnBar + shown.map(b => `<div class="bnr" style="--bc:${hexOk(b.color) ? b.color : '#3ecf8e'}"><span class="bic">${I[b.icon] || I.news}</span>
<div class="grow wrap">${b.title ? `<b>${esc(b.title)}</b> ` : ''}${esc(b.text)}</div>
${b.button && b.link ? `<button class="btn" data-banner="${esc(b.id)}">${esc(b.button)}</button>` : ''}<button class="ib bx" data-bclose="${esc(b.id)}" title="Hide this">${I.x}</button></div>`).join('')
+ (list.length > shown.length ? `<button class="bmore" data-act="bnrall">Show ${list.length - shown.length} more ${list.length - shown.length === 1 ? 'message' : 'messages'}</button>` : '');
if (bnrs._bannerHtml !== html) { bnrs.innerHTML = html; bnrs._bannerHtml = html; }
}
function applySite() {
const s = curSite();
setPack();
$('.bd').style.setProperty('--ac', !S.draft && hexOk(P.accent) ? P.accent : hexOk(s.accent) ? s.accent : '#a78bfa');
const nm = !s.name || /^class dash$/i.test(s.name) ? 'Classboard' : s.name;
$('.brand .logo').innerHTML = I[s.icon] || I.board;
$('.bname').textContent = nm;
$('[data-omni]').placeholder = LIB ? 'Search games and study' : 'Search Classboard';
paintBanners();
}
function loadSite() {
return fetch(RAW + 'site.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => {
if (!j || !host.isConnected) return;
const s = fixSite(j);
if (JSON.stringify(s) === JSON.stringify(SITE)) return;
SITE = s; store.set('site', j);
if (!S.draft) { applySite(); paintChrome(); if (usesLib(S.view) || S.downShown || downFor(S.view)) renderMain(true); }
}).catch(() => {});
}
// A banner button can point at a study page or game in the repo, a web address, or a dashboard address like study.biology
function openLink(link) {
link = String(link || '').trim();
if (!link) return;
const doc = DOCS.find(d => d.id === link || d.id === 'study/' + link);
if (doc) return openDoc(doc.id);
const pk = PACK.find(p => p.id === link || p.id === 'offline/' + link);
if (pk) return playGame(pk.id);
if (/^https?:\/\//i.test(link)) return void window.open(link, '_blank', 'noopener');
if (/\//.test(link) || /\.html?$/i.test(link)) return void window.open(PAGES + link.replace(/^\/+/, ''), '_blank', 'noopener');
const hit = omniSearch(link).find(x => x.s >= 1000);
if (hit) hit.open(); else if (NAV.some(n => n[0] === link)) go(link);
}
// ---- Alert box: one message from Admin that pops up at opening or when published settings refresh ----
// "normal" can be closed any way; "critical" is red and only closes with "I understand" (or its button).
// Each person sees an alert once (classdash_alertSeen = its id); publishing a changed alert gives it a new id.
const alertLive = a => !!(a && a.on && a.id && (a.title || a.text) && (a.where === 'both' || a.where === (LIB ? 'library' : 'dashboard')));
function maybeAlert() {
const a = SITE.alert;
if (!host.isConnected || document.hidden || S.updating || S.alr || gateOv || !alertLive(a) || store.get('alertSeen', '') === a.id) return;
showAlert(a);
}
function showAlert(a, preview) {
if (S.alr) { S.alr.ov.remove(); S.alr = null; }
if (!preview) stat('alert.shown');
const crit = a.level === 'critical', wait = crit ? (still() ? 800 : 1600) : 0;
const ov = document.createElement('div');
ov.className = 'alr-ov' + (crit ? ' crit' : '');
ov.setAttribute('role', crit ? 'alertdialog' : 'dialog'); ov.setAttribute('aria-modal', 'true');
ov.setAttribute('aria-label', a.title || (crit ? 'Important' : 'Message'));
const nm = curSite().name || 'Classboard';
ov.innerHTML = `<div class="alr" tabindex="-1">${crit ? '' : `<button class="alr-x" data-act="alrclose" aria-label="Close">${I.x}</button>`}
<div class="alr-hd"><span class="alr-ic">${crit ? I.warn : I.bell}</span><span class="alr-k">${crit ? 'Important' : 'From ' + esc(/^class dash$/i.test(nm) ? 'Classboard' : nm)}</span></div>
${a.title ? `<h3 class="alr-t">${esc(a.title)}</h3>` : ''}${a.text ? `<p class="alr-m">${esc(a.text)}</p>` : ''}
<div class="alr-cta">${a.button && a.link ? `<button class="btn" data-act="alrgo">${esc(a.button)}${/^https?:/i.test(a.link) ? I.ext : ''}</button>` : ''}<button class="btn pri alr-ok" data-act="alrok"${wait ? ' disabled' : ''}>${wait ? `<i class="alr-fill" style="--wait:${wait}ms"></i>` : ''}<span>${crit ? 'I understand' : 'Got it'}</span></button></div>
${preview ? '<p class="alr-pv">Preview · only you can see this</p>' : ''}</div>`;
ov.addEventListener('click', e => { if (e.target === ov) crit ? nudgeAlert() : closeAlert(); });
$('.win').appendChild(ov);
S.alr = { ov, a, crit, preview: !!preview, ready: !wait };
const ok = ov.querySelector('.alr-ok');
if (wait) { ov.querySelector('.alr').focus({ preventScroll: true }); setTimeout(() => { if (!S.alr || S.alr.ov !== ov) return; S.alr.ready = true; ok.disabled = false; ok.focus({ preventScroll: true }); }, wait); }
else ok.focus({ preventScroll: true });
}
function nudgeAlert() {
const c = S.alr && S.alr.ov.querySelector('.alr'); if (!c) return;
c.classList.remove('nudge'); void c.offsetWidth; c.classList.add('nudge');
}
function closeAlert() {
const A2 = S.alr; if (!A2) return;
S.alr = null;
if (!A2.preview) store.set('alertSeen', A2.a.id);
A2.ov.classList.add('out');
setTimeout(() => A2.ov.remove(), still() ? 0 : 180);
const nx = S.alrNext; S.alrNext = null;
if (nx) setTimeout(nx, 250);
}
function alertAct(act) {
const A2 = S.alr; if (!A2) return;
if (act === 'alrgo') { const link = A2.a.link; closeAlert(); openLink(link); }
else if (act === 'alrclose') { if (A2.crit) nudgeAlert(); else closeAlert(); }
else if (A2.ready) closeAlert();
else nudgeAlert();
}
// ---- Admin (hidden page: type the passphrase in the search bar once, then use the Admin button) ----
const SEAL = 'b1b303b405163284c0f00b8e4bd9e1e85816f6e6b882e11d49dab44868b39375';
async function sealed(v) {
try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('') === SEAL; } catch (e) { return false; }
}
const A = { tab: 'stats', st: { range: '7', metric: 'o', gsort: 'p', data: null, busy: false, err: '', more: {} }, msg: null, busy: '', arm: null, edit: null, vals: {}, gq: '', gshow: 80, up: { kind: 'file', cat: '' }, log: null, logErr: '', coverFor: null };
const hasKey = () => !!store.get('admintoken', '');
const dirty = () => !!S.draft && JSON.stringify(S.draft) !== JSON.stringify(SITE);
function paintAdminLink() { const b = $('.sbl [data-act="admin"]'); if (b) b.hidden = !store.get('admin', false); }
function openAdmin() { store.set('admin', true); paintAdminLink(); S.draft = clone(SITE); A.msg = null; A.arm = null; A.edit = null; go('admin'); applySite(); loadLib(); }
const BANNER_LIMITS = Object.freeze({ title: 60, text: 400, button: 40 });
const BANNER_FIELD_NAMES = { title: 'Title', text: 'Message', button: 'Button text' };
function validateBannerLengths(banners) {
  for (const [i, banner] of banners.entries()) {
    for (const [field, limit] of Object.entries(BANNER_LIMITS)) {
      if (String(banner[field] || '').length > limit) throw new Error('Banner ' + (i + 1) + ': ' + BANNER_FIELD_NAMES[field] + ' must be ' + limit + ' characters or fewer.');
    }
  }
}
function bannerField(b, i, field, label, placeholder, wide = false) {
  const value = String(b[field] || ''), max = BANNER_LIMITS[field], count = value.length, id = 'banner-count-' + i + '-' + field;
  return `<label class="abfield${wide ? ' wide' : ''}"><span class="abfield-head"><span>${esc(label)}</span><span id="${id}" class="abcount" data-bcount data-limit-state="${count > max ? 'over' : count === max ? 'full' : ''}">${count}/${max}</span></span><input data-bf="${i}:${field}" value="${esc(value)}" placeholder="${esc(placeholder)}" maxlength="${max}" aria-describedby="${id}" aria-invalid="${count > max}"></label>`;
}
const NEW_BANNER = () => ({ id: 'b' + Date.now().toString(36), title: '', text: '', button: '', link: '', color: '#3ecf8e', icon: 'news', where: 'both', start: '', end: '' });
const ATABS = [['stats', 'Stats', I.chart], ['study', 'Study', I.study], ['community', 'Community', I.users], ['games', 'Games', I.game], ['look', 'Look', I.star], ['banners', 'Banners', I.news], ['alert', 'Alert', I.bell], ['down', 'Maintenance', I.warn], ['locks', 'Locks', I.lock], ['links', 'Links', I.link], ['pages', 'Pages & links', I.book], ['activity', 'Activity', I.clock], ['advanced', 'Advanced', I.code], ['key', 'GitHub key', I.key]];
const DRAFT_BAR = `<div class="adraft"><span class="grow wrap"><b>Unpublished changes</b> to the look, banners, alert, maintenance mode, links or pages. Only you can see them until you publish.</span><button class="btn" data-act="adm-discard">Discard</button><button class="btn pri" data-act="adm-publish">Publish for everyone</button></div>`;
function aSay(text, cls) {
A.msg = { text, cls };
const el = root.querySelector('.atop .amsg');
if (el) { el.className = 'amsg ' + (cls || ''); el.innerHTML = (A.busy ? '<span class="aspin"></span>' : '') + esc(text); }
}
// ---- GitHub: every Study/Games change is one commit made with the Git Data API ----
const GH = 'https://api.github.com/repos/' + REPO;
const b64enc = t => btoa(unescape(encodeURIComponent(t)));
const b64dec = b => decodeURIComponent(escape(atob(String(b || '').replace(/\s/g, ''))));
const fileB64 = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = () => rej(new Error("Couldn't read " + f.name + '.')); r.readAsDataURL(f); });
const ghErr = st => st === 401 ? 'GitHub rejected the key. Check it in the GitHub key tab, or make a new one.' : st === 403 || st === 404 ? "That key can't change the repo. It needs Contents: Read and write on yee-new." : st === 409 ? 'GitHub was busy. Try again.' : st === 422 ? "GitHub didn't accept that (a file may be too big)." : 'GitHub error ' + st + '.';
async function ghJ(path, opt = {}) {
const tok = store.get('admintoken', '');
const r = await fetch(GH + path, Object.assign({ cache: 'no-store' }, opt, { headers: Object.assign({ Accept: 'application/vnd.github+json' }, tok ? { Authorization: 'Bearer ' + tok } : {}, opt.body ? { 'Content-Type': 'application/json' } : {}) }));
if (!r.ok) { const e = new Error(ghErr(r.status)); e.status = r.status; throw e; }
return r.status === 204 ? null : r.json();
}
async function ghHead() { const ref = await ghJ('/git/ref/heads/' + BRANCH); const c = await ghJ('/git/commits/' + ref.object.sha); return { commit: ref.object.sha, tree: c.tree.sha }; }
async function ghFiles(tree) { return ((await ghJ('/git/trees/' + tree + '?recursive=1')).tree || []).filter(x => x.type === 'blob'); }
// plan(files) returns tree entries: { path, sha } to keep a blob at a new path, { path, sha: null } to delete, { path, b64 } for new content
async function ghChange(message, plan, retry) {
const head = await ghHead();
const files = await ghFiles(head.tree);
const entries = await plan(files);
if (!entries.length) throw new Error('Nothing to change.');
const tree = [];
for (const e of entries) {
const sha = e.b64 != null ? (await ghJ('/git/blobs', { method: 'POST', body: JSON.stringify({ content: e.b64, encoding: 'base64' }) })).sha : e.sha;
tree.push({ path: e.path, mode: e.mode || '100644', type: 'blob', sha });
}
const nt = await ghJ('/git/trees', { method: 'POST', body: JSON.stringify({ base_tree: head.tree, tree }) });
const nc = await ghJ('/git/commits', { method: 'POST', body: JSON.stringify({ message, tree: nt.sha, parents: [head.commit] }) });
try { await ghJ('/git/refs/heads/' + BRANCH, { method: 'PATCH', body: JSON.stringify({ sha: nc.sha }) }); }
catch (e) { if (e.status === 422 && !retry) return ghChange(message, plan, true); throw e; }
const after = await ghFiles(nt.sha);
const keepAdded = S.lib && S.lib.added;
S.lib = libFrom(after.map(f => f.path)); if (keepAdded) S.lib.added = keepAdded; store.set('lib', S.lib); noteSeen(S.lib.study); setPack();
Object.keys(docCache).forEach(k => delete docCache[k]); Object.keys(blobCache).forEach(k => delete blobCache[k]);
A.log = null;
return after;
}
const taken = (files, p) => files.some(f => f.path === p || f.path.startsWith(p + '/'));
function moveFiles(files, from, to, exact) {
const out = [];
files.forEach(f => {
const np = f.path === from ? to : !exact && f.path.startsWith(from + '/') ? to + f.path.slice(from.length) : null;
if (np && np !== f.path) out.push({ path: np, sha: f.sha, mode: f.mode }, { path: f.path, sha: null });
});
return out;
}
const dropFiles = (files, from, exact) => files.filter(f => f.path === from || (!exact && f.path.startsWith(from + '/'))).map(f => ({ path: f.path, sha: null }));
// Runs one admin action: shows progress, then the result
async function aRun(label, fn) {
if (A.busy) return;
if (!hasKey()) { A.tab = 'key'; A.msg = { text: 'Add your GitHub key first. It only takes a minute.', cls: 'err' }; return renderMain(true); }
A.busy = label; A.arm = null; A.msg = { text: label + '…', cls: '' };
renderMain(true);
try { const ok = await fn(); A.edit = null; A.msg = { text: ok || 'Done.', cls: 'ok' }; }
catch (e) { A.msg = { text: e.message || 'Something went wrong.', cls: 'err' }; }
A.busy = '';
if (S.view === 'admin') renderMain(true);
}
function armed(key) { if (A.arm === key) { A.arm = null; return true; } A.arm = key; renderMain(true); return false; }
const delBtn = (key, act, attrs, label, ask) => `<button class="btn sm${A.arm === key ? ' danger' : ''}" data-act="${act}" ${attrs}>${A.arm === key ? ask : label}</button>`;
// Updates site.json on GitHub straight away (used for hiding and featuring games)
async function quickSite(fn, message) {
let next;
await ghChange(message, async files => {
const f = files.find(x => x.path === 'site.json');
let cur = {};
if (f) { try { cur = JSON.parse(b64dec((await ghJ('/git/blobs/' + f.sha)).content)); } catch (e) { cur = {}; } }
next = fixSite(cur); fn(next);
return [{ path: 'site.json', b64: b64enc(JSON.stringify(next, null, 2) + '\n') }];
});
SITE = fixSite(next); store.set('site', SITE);
if (S.draft) fn(S.draft);
applySite();
}
const alertSig = a => JSON.stringify([a.on, a.level, a.title, a.text, a.button, a.link, a.where]);
async function publishSite() {
const draft = clone(S.draft);
validateBannerLengths(draft.banners);
if (draft.alert.on && (!draft.alert.id || alertSig(draft.alert) !== alertSig(SITE.alert))) draft.alert.id = 'a' + Date.now().toString(36);
await ghChange('Update site settings', async () => [{ path: 'site.json', b64: b64enc(JSON.stringify(draft, null, 2) + '\n') }]);
SITE = fixSite(draft); store.set('site', SITE);
if (S.draft) S.draft.alert.id = draft.alert.id;
return 'Published! Everyone gets it within about 5 minutes.';
}
// ---- Admin page ----
function vAdmin() {
if (!hasKey()) return vLock();
// a key is checked with GitHub once per session before Admin opens (a made-up one is taken away and counts as a wrong key)
if (!adminChecked()) {
if (adminUnsure()) return `<div class="card nc"><div class="logo">${I.lock}</div><h3>Couldn’t check the Admin key</h3><p class="sub wrap">Admin opens once GitHub says the key is good. Check you’re online, then try again.</p><button class="btn pri" data-act="adm-recheck">${I.refresh}Try again</button></div>`;
adminVerify();
return hasKey() ? '<div class="card nc"><div class="spin"></div><p class="sub">Checking the Admin key…</p></div>' : vLock();
}
const m = A.msg || { text: '', cls: '' }, key = hasKey();
const head = `<div class="card adm atop"><div class="ahd"><span class="logo">${I.gear}</span><div class="grow"><div class="t" style="font-size:17px">Admin</div>
<div class="sub wrap">Changes here are for everyone. Study and Games changes save to GitHub as soon as you make them.</div></div>
${key ? '<span class="chip gd">GitHub key saved</span>' : '<button class="btn pri" data-act="adm-tab" data-t="key">Add GitHub key</button>'}</div>
<div class="amsg ${m.cls}">${A.busy ? '<span class="aspin"></span>' : ''}${esc(m.text)}</div></div>`;
const tabs = `<div class="atabs">${ATABS.map(([k, l, ic]) => `<button data-act="adm-tab" data-t="${k}" class="${A.tab === k ? 'on' : ''}">${ic}${l}${k === 'key' && !key ? ' <span class="badge">!</span>' : ''}</button>`).join('')}</div>`;
const draftBar = dirty() ? DRAFT_BAR : '';
const body = { stats: aStats, study: aStudy, community: aCommunity, games: aGames, look: aLook, banners: aBanners, alert: aAlert, down: aDown, locks: aLocks, links: aLinks, pages: aPages, activity: aActivity, advanced: aAdvanced, key: aKey }[A.tab] || aStudy;
return head + tabs + draftBar + body();
}
const cleanSeg = s => String(s || '').trim().replace(/[\\/:*?"<>|#%[\]\u0000-\u001f]+/g, '').replace(/\s+/g, '-').replace(/^[.-]+/, '').slice(0, 60);
function studyCats() {
const dirs = new Set([...((S.lib && S.lib.dirs) || []), ...DOCS.map(d => d.dir).filter(Boolean)]);
const cats = [...dirs].map(dir => { const name = pretty(dir), h = hash(name.toLowerCase()); return { dir, name, docs: DOCS.filter(d => d.dir === dir), color: PAL[h % PAL.length], icon: (SUBJECTS.find(s => s[0].test(name)) || [, I.study])[1] }; })
.sort((a, b) => a.name.localeCompare(b.name));
const other = DOCS.filter(d => !d.dir);
if (other.length) cats.push({ dir: '', name: 'Not in a category', docs: other, color: '#918aa0', icon: I.study });
return cats;
}
const editRow = (save, attrs, ph, saveLabel) => `<input class="grow" data-av="edit" value="${esc(A.vals.edit || '')}" placeholder="${esc(ph || '')}" maxlength="120"><button class="btn sm pri" data-act="${save}" ${attrs}>${saveLabel || 'Save'}</button><button class="btn sm" data-act="adm-cancel">Cancel</button>`;
function docRowA(p, cats) {
const at = `data-path="${esc(p.id)}"`, ek = 'doc:' + p.id;
if (A.edit === ek) return `<div class="ares"><span class="chip">${esc(docLabel(p))}</span>${editRow('adm-docsave', at, 'New name')}</div>`;
if (A.edit === 'link:' + p.id) return `<div class="ares"><span class="chip">Link</span>${editRow('adm-linksave', at, 'https://…', 'Save link')}</div>`;
const moves = cats.filter(c => c.dir && c.dir !== p.dir);
return `<div class="ares"><span class="chip">${esc(docLabel(p))}</span><span class="grow"><span class="t">${esc(p.name)}</span>${isNewDoc(p) ? '<span class="chip new">New</span>' : ''}</span>
<button class="btn sm" data-act="adm-docopen" ${at}>Open</button><button class="btn sm" data-act="adm-docedit" ${at}>Rename</button>
${p.kind === 'link' ? `<button class="btn sm" data-act="adm-linkedit" ${at}>Edit link</button>` : ''}
${p.key ? '' : `<button class="btn sm" data-act="adm-keypick" ${at} title="Attach an answer key to this">${I.key}Add key</button>`}
${moves.length ? `<select data-amove="${esc(p.id)}" title="Move to another category"><option value="">Move to…</option>${moves.map(c => `<option value="${esc(c.dir)}">${esc(c.name)}</option>`).join('')}</select>` : ''}
${delBtn(ek, 'adm-docdel', at, 'Delete', p.key ? 'Delete it and its key?' : 'Click again to delete')}</div>${p.key ? `
<div class="ares akey"><span class="chip">${I.key}Answer key</span><span class="grow"><span class="sub">${esc(docLabel(p.key))}</span></span>
<button class="btn sm" data-act="adm-keyopen" ${at}>Open</button><button class="btn sm" data-act="adm-keypick" ${at}>Replace</button>${delBtn('key:' + p.id, 'adm-keydel', at, 'Remove', 'Click again to remove')}</div>` : ''}`;
}
function aStudy() {
const cats = studyCats(), up = A.up;
const sel = up.cat && (up.cat === '__new' || cats.some(c => c.dir === up.cat)) ? up.cat : (cats.find(c => c.dir) || { dir: '__new' }).dir;
const add = `<div class="card adm sset-c"><h2>Add to Study<span>shows up for everyone right away</span></h2>
<div class="arow" style="margin-top:0"><span class="alab">Category</span><select data-upcat>${cats.filter(c => c.dir).map(c => `<option value="${esc(c.dir)}"${sel === c.dir ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}<option value="__new"${sel === '__new' ? ' selected' : ''}>+ New category…</option></select>
${sel === '__new' ? `<input data-up="newcat" value="${esc(up.newcat || '')}" placeholder="New category name (e.g. Chemistry)" maxlength="40">` : ''}
<div class="seg mini"><button data-upkind="file" class="${up.kind !== 'link' ? 'on' : ''}">Files</button><button data-upkind="link" class="${up.kind === 'link' ? 'on' : ''}">A web link</button></div></div>
${up.kind === 'link' ? `<div class="arow"><input class="wide" data-up="url" value="${esc(up.url || '')}" placeholder="https://quizlet.com/…"><input data-up="name" value="${esc(up.name || '')}" placeholder="Name shown in Study" maxlength="80"></div>`
: `<label class="adrop"><input type="file" data-upfile multiple><span>${I.plus}<b>Choose files</b> or drop them here</span><span class="sub wrap">PDFs, practice tests (.html), images or any file, up to 25 MB each. The file name becomes the title, and you can rename it after.</span><span class="afiles"></span></label>
<label class="adrop akd"><input type="file" data-upkey><span>${I.key}<b>Answer key</b> (optional)</span><span class="sub wrap">Adding one worksheet? Put its key here and they show up as one resource, with the key a click away.</span><span class="afiles"></span></label>`}
<div class="arow"><button class="btn pri" data-act="adm-upload">Add to Study</button></div></div>`;
const list = cats.map(c => {
const ek = 'cat:' + c.dir, at = `data-dir="${esc(c.dir)}"`;
const headRow = A.edit === ek ? `<span class="ssi" style="background:${c.color}">${c.icon}</span>${editRow('adm-catsave', at, 'Category name')}`
: `<span class="ssi" style="background:${c.color}">${c.icon}</span><div class="grow"><div class="t">${esc(c.name)}</div><div class="sub">${c.docs.length} ${c.docs.length === 1 ? 'resource' : 'resources'}</div></div>
${c.dir ? `<button class="btn sm" data-act="adm-addto" ${at}>Add files</button><button class="btn sm" data-act="adm-catedit" ${at}>Rename</button>${delBtn(ek, 'adm-catdel', at, 'Delete', c.docs.length ? 'Delete it and ' + c.docs.length + ' file' + (c.docs.length === 1 ? '' : 's') + '?' : 'Click again to delete')}` : ''}`;
return `<div class="acat"><div class="acath">${headRow}</div>${c.docs.map(p => docRowA(p, cats)).join('') || '<div class="sub aempty">Empty. Use "Add files" to put something in it.</div>'}</div>`;
}).join('');
return add + `<div class="card adm"><h2>Categories<span>${cats.filter(c => c.dir).length} categories · ${DOCS.length} resources</span></h2>
<div class="arow" style="margin-top:0"><input data-av="newcat" value="${esc(A.vals.newcat || '')}" placeholder="New category name (e.g. Chemistry)" maxlength="40"><button class="btn" data-act="adm-newcat">${I.plus}Create category</button></div>
${list || '<p class="sub">No study resources yet.</p>'}<input type="file" data-akey hidden></div>`;
}
const gameFiles = (files, id) => {
if (/\/index\.html?$/i.test(id)) { const dir = id.replace(/\/index\.html?$/i, ''); return { dir, list: files.filter(f => f.path.startsWith(dir + '/')) }; }
const stem = id.replace(/\.html?$/i, '');
return { stem, list: files.filter(f => f.path === id || (f.path.startsWith(stem + '.') && /^(license\.txt|load-from-repo\.txt|load-from-pages\.txt|png|jpe?g|webp|gif|svg)$/i.test(f.path.slice(stem.length + 1)))) };
};
function gameRowA(p, hid, fea) {
const at = `data-id="${esc(p.id)}"`, ek = 'game:' + p.id, h = hash(p.name);
const thumb = `<span class="gthumb" style="background:linear-gradient(135deg,${PAL[h % PAL.length]},${PAL[(h >>> 3) % PAL.length]})">${p.img ? `<img src="${esc(p.img)}" alt="" loading="lazy">` : esc(p.name.charAt(0))}</span>`;
if (A.edit === ek) return `<div class="ares">${thumb}${editRow('adm-gsave', at, 'Game name')}</div>`;
return `<div class="ares${hid ? ' dim' : ''}">${thumb}<span class="grow"><span class="t">${esc(p.name)}</span>${fea ? '<span class="chip ac">Featured</span>' : ''}${hid ? '<span class="chip">Hidden</span>' : ''}${!p.repo ? '<span class="chip wn" title="Loads from GitHub Pages instead of the repo">From Pages</span>' : ''}</span>
<button class="btn sm" data-act="adm-gplay" ${at}>Play</button><button class="btn sm" data-act="adm-grepo" ${at} title="${p.repo ? 'Load it from GitHub Pages instead (try this if it breaks)' : 'Load it straight from the repo again'}">${p.repo ? 'Use Pages' : 'Use repo'}</button><button class="btn sm" data-act="adm-gedit" ${at}>Rename</button><button class="btn sm" data-act="adm-gcover" ${at}>${p.img ? 'Change cover' : 'Add cover'}</button>
<button class="btn sm" data-act="adm-gfeat" ${at}>${fea ? 'Unfeature' : 'Feature'}</button><button class="btn sm" data-act="adm-ghide" ${at}>${hid ? 'Show' : 'Hide'}</button>
${delBtn(ek, 'adm-gdel', at, 'Delete', 'Click again to delete')}</div>`;
}
function aGames() {
const all = (S.lib ? S.lib.paths : []).map(toPack).sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
const s = curSite(), hid = new Set(s.hiddenGames), fea = new Set(s.featured), q = A.gq.trim().toLowerCase();
const list = q ? all.filter(p => p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)) : all.slice().sort((a, b) => (fea.has(b.id) - fea.has(a.id)) || (hid.has(b.id) - hid.has(a.id)));
const shown = list.slice(0, q ? 200 : A.gshow);
return `<div class="card adm sset-c"><h2>Add games</h2>
<label class="adrop"><input type="file" data-gfile multiple accept=".html,.htm"><span>${I.plus}<b>Choose game files</b> or drop them here</span><span class="sub wrap">Single-file .html games. The file name becomes the game's name. A brand-new game can take a few minutes to start working while GitHub Pages updates.</span><span class="afiles"></span></label>
<div class="arow"><button class="btn pri" data-act="adm-gupload">Add games</button></div></div>
<div class="card adm"><h2>All games<span>${all.length} games · ${fea.size} featured · ${hid.size} hidden</span></h2>
<p class="sub wrap" style="margin-bottom:10px"><b>Feature</b> pins a game to the top of the library. <b>Hide</b> takes it out of the library without deleting it. Games load straight from the repo. If one doesn't work that way, <b>Use Pages</b> loads it from GitHub Pages instead.</p>
<div class="arow" style="margin-top:0"><input class="wide" data-agq value="${esc(A.gq)}" placeholder="Search games to rename, hide or delete…" autocomplete="off"></div>
${shown.map(p => gameRowA(p, hid.has(p.id), fea.has(p.id))).join('') || '<p class="sub" style="padding:10px 0">No games match.</p>'}
${list.length > shown.length ? `<div class="arow"><button class="btn" data-act="adm-gmore">Show more</button><span class="sub">${list.length - shown.length} more</span></div>` : ''}
<input type="file" data-acover accept="image/*" hidden></div>`;
}
function aLook() {
const s = S.draft;
const sw = (cur, attr) => COLOR_CHOICES.map(c => `<button class="sw${(cur || '').toLowerCase() === c ? ' on' : ''}" style="background:${c}" ${attr(c)} title="${c}"></button>`).join('');
const icons = (cur, attr) => ICON_CHOICES.map(k => `<button class="icn${cur === k ? ' on' : ''}" ${attr(k)} title="${k}">${I[k]}</button>`).join('');
return `<div class="card adm"><h2>Look<span>preview right away · publish to save</span></h2>
<label class="alab" style="margin-top:0">Name</label><input data-site="name" value="${esc(s.name)}" maxlength="40" style="width:100%;max-width:360px">
<label class="alab">Icon</label><div class="icons">${icons(s.icon, k => `data-sicon="${k}"`)}</div>
<label class="alab">Accent colour</label><div class="sws">${sw(s.accent, c => `data-saccent="${c}"`)}<input type="color" data-site="accent" value="${hexOk(s.accent) ? s.accent : '#a78bfa'}" title="Pick any colour"></div>
<p class="sub wrap" style="margin-top:12px">People who picked their own accent colour in Settings keep theirs.</p></div>`;
}
function aBanners() {
const s = S.draft;
const sw = (cur, attr) => COLOR_CHOICES.map(c => `<button class="sw${(cur || '').toLowerCase() === c ? ' on' : ''}" style="background:${c}" ${attr(c)} title="${c}"></button>`).join('');
const icons = (cur, attr) => ICON_CHOICES.map(k => `<button class="icn${cur === k ? ' on' : ''}" ${attr(k)} title="${k}">${I[k]}</button>`).join('');
const when = b => { const now = Date.now(); if (b.end && new Date(b.end) <= now) return '<span class="chip">Ended</span>'; if (b.start && new Date(b.start) > now) return '<span class="chip wn">Scheduled</span>'; return '<span class="chip gd">Showing now</span>'; };
return `<div class="card adm"><h2>Banners<span>shown at the top of the dashboard and/or the website</span></h2>
${s.banners.map((b, i) => `<div class="abn"><div class="arow" style="margin-top:0">${when(b)}<span class="grow"></span>${i ? `<button class="btn sm" data-act="adm-bup" data-i="${i}" title="Move up">↑</button>` : ''}<button class="btn sm" data-act="adm-bdup" data-i="${i}">Duplicate</button>${delBtn('ban:' + b.id, 'adm-rmb', `data-i="${i}"`, 'Delete', 'Click again to delete')}</div>
<div class="arow">${bannerField(b, i, 'title', 'Title', 'Bold start (e.g. Taking Bio?)')}${bannerField(b, i, 'text', 'Message', 'Message', true)}</div>
<div class="arow">${bannerField(b, i, 'button', 'Button text (optional)', 'Button text')}<label class="abfield wide"><span class="abfield-head">Button link</span><input data-bf="${i}:link" value="${esc(b.link)}" placeholder="https://…, study/Biology/file.html, or study.biology"></label></div>
<div class="arow"><span class="alab">Show on</span><div class="seg mini">${[['dashboard', 'Dashboard'], ['website', 'Website'], ['both', 'Both']].map(([k, l]) => `<button data-bwhere="${i}:${k}" class="${b.where === k ? 'on' : ''}">${l}</button>`).join('')}</div>
<span class="alab">From</span><input type="datetime-local" data-bf="${i}:start" value="${esc(b.start)}"><span class="alab">Until</span><input type="datetime-local" data-bf="${i}:end" value="${esc(b.end)}"></div>
<div class="arow"><span class="alab">Colour</span><div class="sws">${sw(b.color, c => `data-bcolor="${i}:${c}"`)}</div></div>
<div class="arow"><span class="alab">Icon</span><div class="icons">${icons(b.icon, k => `data-bicon="${i}:${k}"`)}</div></div></div>`).join('') || '<p class="sub">No banners yet.</p>'}
<div class="arow"><button class="btn" data-act="adm-addb">${I.plus}Add banner</button></div></div>`;
}
function aLinks() {
const l = S.draft.links;
return `<div class="card adm"><h2>Links<span>shown to everyone in the Links tab</span></h2>
${l.map((u, i) => `<div class="arow" style="margin-top:${i ? 8 : 0}px"><span class="grow wrap"><b>${esc(u.replace(/^https?:\/\//, ''))}</b></span>${i === 0 ? '<span class="chip gd">Main link</span>' : `${i > 1 ? `<button class="btn sm" data-act="adm-lup" data-i="${i}" title="Move up">↑</button>` : ''}${delBtn('lnk:' + u, 'adm-rml', `data-i="${i}"`, 'Remove', 'Click again to remove')}`}</div>`).join('')}
<div class="arow" style="margin-top:14px"><input class="grow" data-av="newlink" value="${esc(A.vals.newlink || '')}" placeholder="https://new-name.vercel.app" maxlength="120"><button class="btn" data-act="adm-addl">${I.plus}Add link</button></div>
<p class="sub wrap" style="margin-top:12px">Add the domain to the Vercel project first (Settings → Domains), then add it here and publish. Links on that Vercel project keep everyone's progress the same, like the others.</p></div>`;
}
function aAlert() {
const a = S.draft.alert, crit = a.level === 'critical', pub = SITE.alert, live = pub.on && pub.id && (pub.title || pub.text);
const where = { dashboard: 'the dashboard', library: 'the library site', both: 'the dashboard and library site' }[pub.where];
return `<div class="card adm"><h2>Alert box<span>pops up the next time people open Classboard</span></h2>
<div class="arow" style="margin-top:0">${live ? `<span class="chip ${pub.level === 'critical' ? 'bad' : 'gd'}">${pub.level === 'critical' ? 'Critical alert is on' : 'Alert is on'}</span><span class="sub">for ${where}</span>` : '<span class="chip">No alert showing</span>'}<span class="grow"></span>
<div class="seg mini" title="Turn the alert on or off">${[[false, 'Off'], [true, 'On']].map(([v, l]) => `<button data-aon="${v}" class="${!!a.on === v ? 'on' : ''}">${l}</button>`).join('')}</div>
<button class="btn sm" data-act="adm-apv">Preview</button></div>
<label class="alab">Kind</label>
<div class="akind"><button data-akind="normal" class="${crit ? '' : 'on'}"><span class="ak-ic">${I.bell}</span><b>Normal</b><small>A casual note. People can close it any time.</small></button>
<button data-akind="critical" class="crit${crit ? ' on' : ''}"><span class="ak-ic">${I.warn}</span><b>Critical</b><small>Red and serious. People have to click “I understand” to close it.</small></button></div>
<label class="alab">Title</label><input data-af="title" style="width:100%" value="${esc(a.title)}" placeholder="${crit ? 'e.g. Classboard is moving' : 'e.g. New games this week!'}" maxlength="80">
<label class="alab">Message</label><textarea class="amsgbox" data-af="text" placeholder="What do you want people to know?" maxlength="600">${esc(a.text)}</textarea>
<div class="arow"><input data-af="button" value="${esc(a.button)}" placeholder="Button text (optional)" maxlength="40"><input class="wide" data-af="link" value="${esc(a.link)}" placeholder="Button link: https://…, study/Biology/file.html, or study.biology"></div>
<div class="arow"><span class="alab">Show on</span><div class="seg mini">${[['dashboard', 'Dashboard'], ['library', 'Library site'], ['both', 'Both']].map(([k, l]) => `<button data-awhere="${k}" class="${a.where === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
<p class="sub wrap" style="margin-top:14px">Each person sees it once, when they open Classboard or when their open session refreshes its settings. If you change it and publish again, everyone sees the new one, even people who closed the old one.</p>
${live && a.on ? `<div class="arow"><button class="btn sm" data-act="adm-aagain">Show it again to everyone</button></div>` : ''}</div>`;
}
function aDown() {
const d = S.draft.down, pub = SITE.down, now = Date.now();
const state = !pub.on ? '<span class="chip">Classboard is up</span>'
: pub.end && new Date(pub.end) <= now ? '<span class="chip">Ended by itself</span>'
: pub.start && new Date(pub.start) > now ? '<span class="chip wn">Scheduled</span>'
: `<span class="chip bad">Down for everyone</span><span class="sub">on ${{ dashboard: 'the dashboard', library: 'the library site', both: 'the dashboard and library site' }[pub.where]}</span>`;
const sw = [''].concat(COLOR_CHOICES).map(c => `<button class="sw${(d.color || '').toLowerCase() === c ? ' on' : ''}" style="background:${c || 'var(--bad)'}" data-dcolor="${c}" title="${c || 'Error red (same as Couldn’t load Canvas)'}"></button>`).join('');
const icons = ['x', 'warn', 'clock', 'bolt', 'code', 'news', 'board', 'heart'].map(k => `<button class="icn${d.icon === k ? ' on' : ''}" data-dicon="${k}" title="${k}">${I[k]}</button>`).join('');
const pages = downPages().map(([v, l]) => `<label class="chk"><input type="checkbox" data-dpage="${v}"${!d.pages.length || d.pages.includes(v) ? ' checked' : ''}>${esc(l)}</label>`).join('');
return `<div class="card adm"><h2>Maintenance mode<span>pages show “Couldn’t load …” instead of Classboard</span></h2>
<div class="arow" style="margin-top:0">${state}<span class="grow"></span>
<div class="seg mini" title="Turn maintenance mode on or off">${[[false, 'Off'], [true, 'On']].map(([v, l]) => `<button data-dnon="${v}" class="${!!d.on === v ? 'on' : ''}">${l}</button>`).join('')}</div>
<button class="btn sm" data-act="adm-dpv">Preview</button></div>
<label class="alab">Heading</label><input data-df="title" style="width:100%" value="${esc(d.title)}" placeholder="Couldn't load {page}" maxlength="80">
<label class="alab">Message</label><textarea class="amsgbox" data-df="text" placeholder="e.g. Classboard is getting an update. Back soon!" maxlength="600">${esc(d.text)}</textarea>
<p class="sub wrap" style="margin-top:6px">Type <b>{page}</b> anywhere and it turns into the page’s name, like “Couldn’t load Grades”.</p>
<label class="alab">Button</label><div class="arow" style="margin-top:0"><input data-df="button" value="${esc(d.button)}" placeholder="Leave empty for no button" maxlength="30"><span class="sub wrap grow">It checks again, and lets people back in once you turn this off.</span></div>
<div class="arow"><span class="alab">Colour</span><div class="sws">${sw}</div></div>
<div class="arow"><span class="alab">Icon</span><div class="icons">${icons}</div></div>
<label class="alab">Pages</label><div>${pages}</div>
<div class="arow"><span class="alab">Show on</span><div class="seg mini">${[['dashboard', 'Dashboard'], ['library', 'Library site'], ['both', 'Both']].map(([k, l]) => `<button data-dwhere="${k}" class="${d.where === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
<div class="arow"><span class="alab">Starts</span><input type="datetime-local" data-df="start" value="${esc(d.start)}"><span class="alab">Ends by itself</span><input type="datetime-local" data-df="end" value="${esc(d.end)}"><span class="sub">both optional</span></div>
<label class="chk" style="margin-top:12px"><input type="checkbox" data-dtog="back"${d.back ? ' checked' : ''}>Show when it’ll be back (uses the end time)</label>
<label class="chk"><input type="checkbox" data-dtog="admin"${d.admin ? ' checked' : ''}>Let me keep using Classboard while it’s down (on computers with Admin unlocked)</label>
<p class="sub wrap" style="margin-top:14px">Publish to turn it on or off for everyone. People with Classboard open see the change within about 2 minutes, and everyone else the next time they open it. Admin always stays open, so you can turn it back off.</p></div>
<div class="card adm" style="margin-top:16px"><h2>Status updates<span>shown under the “Couldn’t load” card, newest first</span></h2>
<div class="seg mini">${DOWN_KINDS.map(([k, l]) => `<button data-dukind="${k}" class="${(A.vals.dukind || 'looking') === k ? 'on' : ''}">${l}</button>`).join('')}</div>
<textarea class="amsgbox" data-av="dutext" placeholder="e.g. We found the problem and a fix is on the way." maxlength="400" style="margin-top:10px">${esc(A.vals.dutext || '')}</textarea>
<div class="arow"><button class="btn pri" data-act="adm-dupost">${I.send}Post update</button><span class="sub wrap grow">Posts right away for everyone, no Publish needed. People on the “Couldn’t load” screen see it within about a minute.</span></div>
${d.updates.length ? downUpdates(d.updates, u => delBtn('dnu:' + u.id, 'adm-dudel', `data-id="${esc(u.id)}"`, 'Delete', 'Delete it?')) : '<p class="sub" style="margin-top:12px">No updates yet.</p>'}</div>
<div class="card adm" style="margin-top:16px"><h2>Teacher and district blocks<span>the check-in every time Classboard opens</span></h2>
<div class="arow" style="margin-top:0">${SITE.gate.on ? '<span class="chip gd">On</span>' : '<span class="chip wn">Off for everyone</span>'}<span class="grow"></span>
<div class="seg mini" title="Turn the check-in on or off">${[[false, 'Off'], [true, 'On']].map(([v, l]) => `<button data-gton="${v}" class="${!!S.draft.gate.on === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
<p class="sub wrap" style="margin-top:10px">Classboard checks in with every Classboard address when it opens and every 5 minutes while it’s open. If a teacher (with Securly) or the district blocks one, it shows “Classboard has been turned off by your current class or the district”. Teachers get the steps on <b>teachers.html</b> on the website.</p>
<p class="sub wrap" style="margin-top:8px">Off lets Classboard open even when a check-in fails, for when the Classboard addresses are down for everyone. It’s read from GitHub, so it works even while Vercel is down. Publish to change it.</p></div>`;
}
function aPages() {
const s = S.draft;
return `<div class="card adm"><h2>Pages<span>untick to hide a page from the sidebar</span></h2>
${NAV.filter(([v]) => !LIB || ['study', 'ai', 'games', 'links'].includes(v)).map(([v, label]) => `<label class="chk"><input type="checkbox" data-shide="${v}"${(s.hidden || []).includes(v) ? '' : ' checked'}>${esc(label)}</label>`).join('')}</div>
<div class="card adm" style="margin-top:16px"><h2>Links</h2><label class="alab" style="margin-top:0">Hall pass link</label><input data-site="hallpass" value="${esc(s.hallpass)}" style="width:100%;max-width:460px"></div>`;
}
// ---- Stats: what api/hx.js has counted. Past days are kept on this computer (localStorage "cbst") so only today
// and yesterday are fetched again. Unique visitors are browsers, counted by the server across the whole range.
const STK = 'cbst';
const ST_RANGES = [['today', 'Today'], ['yday', 'Yesterday'], ['7', '7 days'], ['30', '30 days'], ['90', '90 days']];
const ST_WHERE = { c: 'Classboard on Canvas', p: 'Classboard on other sites', l: 'Library website', h: 'Homepage', i: 'Install page' };
const ST_DEV = { desktop: 'Computer', phone: 'Phone', tablet: 'Tablet', other: 'Other' };
const ST_OS = { chromeos: 'Chromebook', windows: 'Windows', mac: 'Mac', ios: 'iPhone / iPad', android: 'Android', linux: 'Linux', other: 'Other' };
const ST_BR = { chrome: 'Chrome', edge: 'Edge', safari: 'Safari', firefox: 'Firefox', samsung: 'Samsung Internet', opera: 'Opera', other: 'Other' };
const ST_GAP = [['1', 'The next day'], ['2-6', 'After 2–6 days'], ['7-29', 'After 1–4 weeks'], ['30+', 'After a month or more']];
const ST_AGE = [['0', 'First day'], ['1-6', 'Under a week'], ['7-29', '1–4 weeks'], ['30+', 'Over a month']];
const ST_VIEW = { home: 'Overview', todo: 'To-Do', grades: 'Grades', classes: 'Classes', calendar: 'Calendar', schedule: 'Schedule', hallpass: 'Hall Pass', study: 'Study', games: 'Games', links: 'Links', settings: 'Settings', changelog: 'Changelog', cards: 'Flashcards', course: 'A class page', asg: 'An assignment page', cpage: 'A Canvas page', admin: 'Admin', teachers: 'For teachers' };
const ST_ACT = {
'req.game': 'Game requests sent', 'req.study': 'Study requests sent', report: 'Broken-game reports sent', 'report.open': 'Opened "Report a problem"',
newtab: 'Games opened in a new tab', 'doc.newtab': 'Study opened in a new tab', 'doc.key': 'Answer keys opened', libtab: 'Library opened in a new tab',
'game.altsrc': 'Clicked "Try another way"', 'game.autoalt': 'Games that switched to Vercel by themselves', 'game.full': 'Full screen clicks', 'game.sound': 'Sound button clicks', 'game.random': 'Random game clicks', 'game.license': 'Game licenses opened',
'sync.click': 'Clicked Connect on the sync bar', 'sync.later': 'Clicked Later on the sync bar', 'sync.done': 'Synced with the website',
'alert.shown': 'Alert pop-ups shown', 'down.retry': 'Maintenance: Try again clicks', 'gate.blocked': 'Turned off by a class or the district', 'gate.games': 'Games turned off by a class or the district', 'lock.screen': 'Locked: hid the turned-off screen', 'lock.admin': 'Locked: wrong Admin keys', 'lock.community': 'Locked: code in a Community share', 'gate.page': 'Couldn’t check in from the page it was opened on', 'gate.offline': 'Couldn’t check in: offline', 'alert.click': 'Alert button clicks', 'banner.click': 'Banner button clicks', 'banner.close': 'Banners closed',
hallpass: 'Hall pass opened', checkupd: 'Checked for updates', update: 'Clicked Update', refresh: 'Refresh button clicks', qswitch: 'Quick switch used', 'link.copy': 'Links copied (Links tab)',
'cards.new': 'Flashcard sets made', 'cards.share': 'Flashcard sets shared', 'cards.import': 'Flashcard codes imported', 'cards.study': 'Flashcard study sessions',
'save.get': 'Save codes made', 'save.load': 'Save codes entered', 'rate.hide': 'Rating bars hidden', 'settings.reset': 'Settings reset to defaults',
'cta.install': 'Homepage: Get Classboard clicks', 'cta.library': 'Homepage: Library clicks', 'cta.request': 'Homepage: requests sent',
'bm.drag': 'Install page: bookmark dragged', 'bm.copy': 'Install page: code copied', 'bm.try': 'Install page: tried it on the page'
};
const shiftDay = (d, n) => new Date(Date.parse(d) + n * DAY).toISOString().slice(0, 10);
const dayRun = (end, n) => Array.from({ length: n }, (_, i) => shiftDay(end, i - n + 1));
function stSpan(r) {
const T = pacDay();
if (r === 'today') return { cur: [T], prev: [], hourly: true, vs: '' };
if (r === 'yday') return { cur: [shiftDay(T, -1)], prev: [shiftDay(T, -2)], hourly: true, vs: 'the day before' };
const n = Number(r) || 7;
return { cur: dayRun(T, n), prev: n <= 30 ? dayRun(shiftDay(T, -n), n) : [], vs: 'the ' + n + ' days before' };
}
function stCache() { try { const c = JSON.parse(localStorage.getItem(STK) || 'null'); return c && c.v === 1 && c.days ? c : { v: 1, days: {} }; } catch (e) { return { v: 1, days: {} }; } }
async function loadStats() {
const st = A.st, range = st.range, span = stSpan(range), soon = shiftDay(pacDay(), -1), cache = stCache();
const all = [...new Set([...span.cur, ...span.prev])], need = all.filter(d => d >= soon || !cache.days[d]), tok = st.tok = (st.tok || 0) + 1;
st.busy = true; st.err = '';
const body = JSON.stringify({ o: 'r', k: store.get('admintoken', ''), d: need, r: [span.cur, span.prev].filter(x => x.length) });
let res = null, code = 0;
for (const url of ST_API) {
try { const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body, credentials: 'omit', cache: 'no-store' }); code = r.status; if (r.ok) { res = await r.json(); break; } if (r.status === 401) break; } catch (e) { code = 0; }
}
if (tok !== st.tok) return;
st.busy = false;
if (!res) { st.err = code === 401 ? "The stats server didn't accept your GitHub key. Check it in the GitHub key tab." : code === 503 ? "Stats aren't set up on the website yet (the database isn't connected)." : "Couldn't load stats. Check your connection and try Refresh."; }
else {
need.forEach(d => { if (res.days[d] && d < res.today) cache.days[d] = res.days[d]; });
const keep = {}; Object.keys(cache.days).sort().slice(-200).forEach(d => { keep[d] = cache.days[d]; });
try { localStorage.setItem(STK, JSON.stringify({ v: 1, days: keep })); } catch (e) {}
st.data = { span, res, days: Object.assign({}, keep, res.days), at: Date.now() };
}
if (S.view === 'admin' && A.tab === 'stats') renderMain(true);
}
function stAgg(days) {
const D = A.st.data.days, o = { c: {}, g: {}, d: {}, q: {} };
days.forEach(day => { const x = D[day]; if (x) ['c', 'g', 'd', 'q'].forEach(k => { const m = x[k] || {}; for (const f in m) o[k][f] = (o[k][f] || 0) + (Number(m[f]) || 0); }); });
return o;
}
const stSum = (m, pre) => Object.keys(m).reduce((n, k) => !pre || k.startsWith(pre) ? n + m[k] : n, 0);
const stGroup = (m, pre, fn) => { const out = {}; for (const k in m) if (k.startsWith(pre)) { const key = fn ? fn(k.slice(pre.length)) : k.slice(pre.length); out[key] = (out[key] || 0) + m[k]; } return out; };
const stN = n => Math.round(n || 0).toLocaleString();
const stDur = s => { s = Math.round(s || 0); if (s < 60) return s + 's'; const m = Math.round(s / 60); if (m < 60) return m + 'm'; const h = Math.floor(m / 60); return h < 100 ? h + 'h ' + (m % 60) + 'm' : stN(h) + 'h'; };
const stPct = (a, b) => b ? Math.round(a / b * 100) + '%' : '–';
function stKpi(label, val, cur, prev, help, fmt) {
let delta = '';
if (prev != null && (cur || prev)) {
const ch = prev ? Math.round((cur - prev) / prev * 100) : null;
delta = ch == null ? `<span class="sdel sup">${I.up}new</span>` : ch === 0 ? `<span class="sdel">no change</span>` : `<span class="sdel ${ch > 0 ? 'sup' : 'sdn'}">${ch > 0 ? I.up : I.down}${Math.abs(ch)}%</span>`;
}
return `<div class="stile" title="${esc(help || '')}"><div class="stl">${esc(label)}</div><div class="sv">${val}</div><div class="ss">${delta}${prev != null && (cur || prev) ? `<span>vs ${esc(fmt || A.st.data.span.vs)}</span>` : ''}</div></div>`;
}
function stList(key, rows, opt = {}) {
rows = rows.filter(r => r[1] > 0);
if (!opt.keep) rows.sort((a, b) => b[1] - a[1]);
if (!rows.length) return `<p class="sub sempty">${esc(opt.empty || 'Nothing yet.')}</p>`;
const top = Math.max(...rows.map(r => r[1])), total = opt.total || rows.reduce((n, r) => n + r[1], 0), lim = A.st.more[key] ? 60 : (opt.n || 8);
return rows.slice(0, lim).map(r => `<div class="sbr" data-tip="${esc(r[0] + ': ' + (opt.fmt ? opt.fmt(r[1]) : stN(r[1])) + (opt.pct === false ? '' : ' (' + stPct(r[1], total) + ')') + '')}"><span class="snm"><span class="t">${esc(r[0])}</span>${r[2] || r[3] ? `<span class="sub">${esc([r[2], r[3]].filter(Boolean).join(' · '))}</span>` : ''}</span><span class="sbt"><i style="width:${Math.max(1.5, r[1] / top * 100)}%"></i></span><b>${opt.fmt ? opt.fmt(r[1]) : stN(r[1])}</b>${opt.pct === false ? '' : `<span class="spc">${stPct(r[1], total)}</span>`}</div>`).join('')
+ (rows.length > (opt.n || 8) ? `<div class="arow"><button class="btn sm" data-act="adm-stmore" data-k="${key}">${A.st.more[key] ? 'Show less' : 'Show all ' + Math.min(rows.length, 60)}</button></div>` : '');
}
function stCols(vals, labels, tipOf, h) {
const top = Math.max(1, ...vals);
return `<div class="scol" style="--h:${h || 150}px"><span class="smax">${stN(top)}</span><div class="sbars">${vals.map((v, i) => `<span class="sbw" data-tip="${esc(tipOf(i, v))}"><i style="height:${v ? Math.max(2, v / top * 100) : 0}%"></i></span>`).join('')}</div>
<div class="sxl">${labels.map(l => `<span>${esc(l)}</span>`).join('')}</div></div>`;
}
const stDayName = d => new Date(Date.parse(d)).toLocaleDateString([], { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' });
const stHour = h => (h % 12 || 12) + (h < 12 ? 'am' : 'pm');
function aStats() {
const st = A.st;
if (!st.data && !st.busy && !st.err) loadStats();
else if (st.data && !st.busy && Date.now() - st.data.at > 6e4 && st.data.span.cur[0] !== stSpan(st.range).cur[0]) loadStats();
const seg = `<div class="seg mini">${ST_RANGES.map(([k, l]) => `<button data-act="adm-strange" data-r="${k}" class="${st.range === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
const head = (live) => `<div class="card adm"><div class="arow" style="margin-top:0">${seg}<span class="grow"></span>${live || ''}<button class="btn sm" data-act="adm-strefresh"${st.busy ? ' disabled' : ''}>${st.busy ? '<span class="aspin"></span>' : I.refresh}Refresh</button></div>
${st.err ? `<p class="amsg err" style="margin-top:10px">${esc(st.err)}</p>` : ''}</div>`;
if (!st.data) return head() + (st.err ? '' : '<div class="card adm"><div class="spin"></div></div>');
const { span, res } = st.data, a = stAgg(span.cur), b = span.prev.length ? stAgg(span.prev) : null;
const ru = res.ranges[0] || { u: 0, um: {} }, rp = b ? res.ranges[1] || { u: 0, um: {} } : null;
const live = `<span class="chip gd" title="Browsers that sent something in the last 12 minutes">● ${stN(res.live)} online now</span><span class="chip" title="Browsers seen in the last hour">${stN(res.hour)} in the last hour</span>`;
const k = x => ({ o: x.c.o || 0, n: x.c.new || 0, t: stSum(x.c, 't:'), p: stSum(x.g, 'p|'), gs: stSum(x.g, 's|'), d: stSum(x.d), q: stSum(x.q), vd: x.c.vd || 0 });
const A1 = k(a), B1 = b ? k(b) : null, P = (f) => B1 ? B1[f] : null;
const per = (x, y) => y ? (x / y) : 0;
const kpis = `<div class="stiles">
${stKpi('Opens', stN(A1.o), A1.o, P('o'), 'Every time Classboard, the library site, the homepage or the install page was opened')}
${stKpi('Unique visitors', stN(ru.u), ru.u, rp && rp.u, 'Different browsers. One person on two computers counts twice.')}
${stKpi('New visitors', stN(A1.n), A1.n, P('n'), 'Browsers opening Classboard for the very first time')}
${stKpi('Returning visitors', stN(Math.max(0, ru.u - A1.n)), Math.max(0, ru.u - A1.n), rp ? Math.max(0, rp.u - B1.n) : null, 'Unique visitors who had been here before this period')}
${stKpi('Opens per visitor', per(A1.o, ru.u).toFixed(1), per(A1.o, ru.u), rp ? per(B1.o, rp.u) : null)}
${stKpi('Time spent', stDur(A1.t), A1.t, P('t'), 'Time Classboard or the website was open and on screen')}
${stKpi('Avg time per open', stDur(per(A1.t, A1.o)), per(A1.t, A1.o), B1 ? per(B1.t, B1.o) : null)}
${stKpi('Avg time per visitor', stDur(per(A1.t, ru.u)), per(A1.t, ru.u), rp ? per(B1.t, rp.u) : null)}
${stKpi('Game plays', stN(A1.p), A1.p, P('p'), 'Times a game was opened')}
${stKpi('Time in games', stDur(A1.gs), A1.gs, P('gs'))}
${stKpi('Study opens', stN(A1.d), A1.d, P('d'), 'Study guides, tests and worksheets opened')}
${stKpi('Searches', stN(A1.q), A1.q, P('q'), 'Searches people finished typing')}
</div>`;
let main;
if (span.hourly) {
const hrs = Array.from({ length: 24 }, (_, h) => a.c['hr:' + String(h).padStart(2, '0')] || 0);
main = `<div class="card adm"><h2>Opens by hour<span>${esc(stDayName(span.cur[0]))} · Pacific time</span></h2>${stCols(hrs, ['12am', '6am', '12pm', '6pm', '11pm'], (h, v) => stHour(h) + ': ' + stN(v) + ' opens', 160)}</div>`;
} else {
const M = st.metric, D = st.data.days;
const val = d => { const x = D[d] || { c: {}, g: {}, d: {}, u: 0 }; return M === 'u' ? x.u || 0 : M === 't' ? Math.round(stSum(x.c || {}, 't:') / 60) : M === 'p' ? stSum(x.g || {}, 'p|') : M === 'd' ? stSum(x.d || {}) : (x.c || {}).o || 0; };
const unit = { o: 'opens', u: 'visitors', t: 'minutes', p: 'plays', d: 'study opens' }[M];
const vals = span.cur.map(val), n = span.cur.length, lab = [span.cur[0], span.cur[Math.floor(n / 2)], span.cur[n - 1]].map(d => new Date(Date.parse(d)).toLocaleDateString([], { timeZone: 'UTC', month: 'short', day: 'numeric' }));
main = `<div class="card adm"><h2>Every day<span>${esc(unit)} per day · Pacific time</span></h2>
<div class="arow" style="margin-top:0;margin-bottom:12px"><div class="seg mini">${[['o', 'Opens'], ['u', 'Visitors'], ['t', 'Time'], ['p', 'Game plays'], ['d', 'Study opens']].map(([m, l]) => `<button data-act="adm-stmetric" data-m="${m}" class="${M === m ? 'on' : ''}">${l}</button>`).join('')}</div></div>
${stCols(vals, lab, (i, v) => stDayName(span.cur[i]) + ': ' + stN(v) + ' ' + unit)}</div>`;
}
const wOpens = stGroup(a.c, 'w:', x => x.split('|')[0]), wTime = stGroup(a.c, 't:'), hostRows = Object.entries(stGroup(a.c, 'w:', x => x.split('|').slice(1).join('|'))).map(([h, n]) => [h === '-' ? 'New tab (about:blank)' : h, n, /instructure\.com$/.test(h) ? 'Canvas' : '']);
const where = `<div class="sgrid"><div class="card adm"><h2>Where it was opened<span>opens · visitors · time</span></h2>
${Object.keys(ST_WHERE).filter(m => wOpens[m] || ru.um[m]).map(m => `<div class="sbr"><span class="snm"><span class="t">${ST_WHERE[m]}</span><span class="sub">${stN(ru.um[m])} visitors · ${stDur(wTime[m])}</span></span><span class="sbt"><i style="width:${Math.max(1.5, (wOpens[m] || 0) / Math.max(1, ...Object.values(wOpens)) * 100)}%"></i></span><b>${stN(wOpens[m])}</b><span class="spc">${stPct(wOpens[m] || 0, A1.o)}</span></div>`).join('') || '<p class="sub sempty">Nothing yet.</p>'}</div>
<div class="card adm"><h2>Links and sites<span>opens by address</span></h2>${stList('host', hostRows, { n: 6 })}</div></div>`;
const dv = stGroup(a.c, 'u:', x => x.split('|')[0]), os = stGroup(a.c, 'u:', x => x.split('|')[1]), br = stGroup(a.c, 'u:', x => x.split('|')[2]);
const devices = `<div class="sgrid three"><div class="card adm"><h2>Devices</h2>${stList('dev', Object.entries(dv).map(([x, n]) => [ST_DEV[x] || x, n]))}</div>
<div class="card adm"><h2>Systems</h2>${stList('os', Object.entries(os).map(([x, n]) => [ST_OS[x] || x, n]))}</div>
<div class="card adm"><h2>Browsers</h2>${stList('br', Object.entries(br).map(([x, n]) => [ST_BR[x] || x, n]))}</div></div>`;
let when = '';
if (!span.hourly) {
const hrs = Array.from({ length: 24 }, (_, h) => a.c['hr:' + String(h).padStart(2, '0')] || 0), wk = [0, 0, 0, 0, 0, 0, 0], WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
span.cur.forEach(d => { const x = st.data.days[d]; if (x && x.c) wk[(new Date(Date.parse(d)).getUTCDay() + 6) % 7] += x.c.o || 0; });
when = `<div class="sgrid"><div class="card adm"><h2>Busiest hours<span>opens · Pacific time</span></h2>${stCols(hrs, ['12am', '6am', '12pm', '6pm', '11pm'], (h, v) => stHour(h) + ': ' + stN(v) + ' opens', 120)}</div>
<div class="card adm"><h2>Busiest days<span>opens</span></h2>${stCols(wk, WD, (i, v) => WD[i] + ': ' + stN(v) + ' opens', 120)}</div></div>`;
}
const people = `<div class="sgrid"><div class="card adm"><h2>Coming back<span>gap since their last visit</span></h2>${stList('gap', ST_GAP.map(([x, l]) => [l, a.c['rt:' + x] || 0]), { keep: true, empty: 'No returning visitors yet.' })}
<p class="sub wrap snote">${stN(A1.n)} new · ${stN(stSum(a.c, 'rt:'))} came back · counted once per visitor per day</p></div>
<div class="card adm"><h2>How long they’ve used it<span>days since their first visit</span></h2>${stList('age', ST_AGE.map(([x, l]) => [l, a.c['ag:' + x] || 0]), { keep: true })}</div></div>`;
const views = Object.entries(stGroup(a.c, 'c:v.')).map(([v, n]) => [ST_VIEW[v] || v, n]);
const tabs = `<div class="card adm"><h2>Pages people open<span>sidebar tabs, counted each time someone goes to one</span></h2>${stList('views', views, { n: 14 })}</div>`;
const gp = stGroup(a.g, 'p|'), gsec = stGroup(a.g, 's|'), gameName = id => { const p = PACK.find(x => x.id === id); return p ? p.name : pretty(id.split('/').filter(x => !/^index\.html?$/i.test(x)).pop().replace(/\.html?$/i, '')); };
const gIds = [...new Set([...Object.keys(gp), ...Object.keys(gsec)])];
const byTime = st.gsort === 't';
const gRows = gIds.map(id => [gameName(id), byTime ? gsec[id] || 0 : gp[id] || 0, byTime ? stN(gp[id] || 0) + ' plays' : stDur(gsec[id] || 0) + ' played', (gp[id] ? stDur((gsec[id] || 0) / gp[id]) + ' per play' : '')]);
const games = `<div class="card adm"><h2>Top games<span>${stN(gIds.length)} different games played</span></h2>
<div class="arow" style="margin-top:0;margin-bottom:10px"><div class="seg mini"><button data-act="adm-stgsort" data-s="p" class="${byTime ? '' : 'on'}">By plays</button><button data-act="adm-stgsort" data-s="t" class="${byTime ? 'on' : ''}">By time played</button></div></div>
${stList('games', gRows, { n: 10, fmt: byTime ? stDur : stN, empty: 'No games played yet.' })}</div>`;
const dRows = Object.entries(a.d).map(([id, n]) => { const p = DOCS.find(x => x.id === id); return [p ? p.name : pretty(id.split('/').pop().replace(/\.[a-z0-9]+$/i, '')), n, p ? p.cls : pretty(id.split('/')[1] || '')]; });
const study = `<div class="card adm"><h2>Top study resources<span>${stN(dRows.length)} different resources opened</span></h2>${stList('docs', dRows, { n: 10, empty: 'No study resources opened yet.' })}</div>`;
const KIND = { g: 'Games search', s: 'Study search', o: 'Search box' }, qs = {}, miss = {};
Object.entries(a.q).forEach(([f, n]) => { const i = f.indexOf('|'), kd = f[0], no = f[1] === '!', text = f.slice(i + 1), key = kd + '|' + text; qs[key] = (qs[key] || 0) + n; if (no) miss[key] = (miss[key] || 0) + n; });
const qRow = (m) => Object.entries(m).map(([key, n]) => ['“' + key.slice(2) + '”', n, KIND[key[0]]]);
const search = `<div class="sgrid"><div class="card adm"><h2>Top searches</h2>${stList('q', qRow(qs), { n: 10, empty: 'No searches yet.' })}</div>
<div class="card adm"><h2>Searched but not found<span>ideas for what to add next</span></h2>${stList('miss', qRow(miss), { n: 10, empty: 'Every search found something.' })}</div></div>`;
const acts = stGroup(a.c, 'c:'), rate = [1, 2, 3, 4, 5].map(n => acts['rate.' + n] || 0), rated = rate.reduce((x, y) => x + y, 0);
const actRows = Object.keys(acts).filter(x => !/^v\.|^rate\.[1-5]$/.test(x)).map(x => [ST_ACT[x] || x, acts[x]]);
if (rated) actRows.push(['Study ratings sent', rated, '', 'average ' + (rate.reduce((s2, n, i) => s2 + n * (i + 1), 0) / rated).toFixed(1) + ' stars']);
const actions = `<div class="card adm"><h2>Everything else people did<span>buttons, requests, syncing and more</span></h2>${stList('acts', actRows, { n: 12, pct: false, empty: 'Nothing yet.' })}
${rated ? `<div class="srate">${rate.map((n, i) => `<span data-tip="${i + 1} star${i ? 's' : ''}: ${stN(n)}"><b>${'★'.repeat(i + 1)}</b>${stN(n)}</span>`).join('')}</div>` : ''}</div>`;
const foot = `<p class="sub wrap snote">Tracking since ${res.start ? esc(stDayName(res.start)) : 'today'} · ${stN(res.ever)} unique visitors ever · updated ${esc(new Date(st.data.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }))}.
Counts only: each browser gets a random id, nothing about who people are. Canvas users show up once they accept the update. Computers with Admin unlocked (like this one) aren’t counted.</p>`;
return head(live) + kpis + main + where + devices + when + people + tabs + games + study + search + actions + foot;
}
function aActivity() {
if (!A.log && !A.logErr) loadLog();
return `<div class="card adm"><h2>Recent changes<span>the last 20 saves to the repo</span></h2>
${A.logErr ? `<p class="sub">${esc(A.logErr)}</p>` : !A.log ? '<div class="spin"></div>' : A.log.map(c => `<a class="ares" href="${esc(c.url)}" target="_blank" rel="noopener"><span class="grow"><span class="t">${esc(c.msg)}</span><span class="sub">${esc(c.who)} · ${esc(rel(c.at))}</span></span><span class="sub">${I.ext}</span></a>`).join('')}
<div class="arow"><button class="btn" data-act="adm-logrefresh">Refresh</button><a class="btn" href="https://github.com/${REPO}" target="_blank" rel="noopener">Open the repo on GitHub</a></div></div>`;
}
async function loadLog() {
A.log = null; A.logErr = '';
try { A.log = (await ghJ('/commits?sha=' + BRANCH + '&per_page=20')).map(c => ({ msg: c.commit.message.split('\n')[0], who: (c.author && c.author.login) || c.commit.author.name, at: c.commit.author.date, url: c.html_url })); }
catch (e) { A.logErr = e.message || "Couldn't load recent changes."; }
if (S.view === 'admin' && A.tab === 'activity') renderMain(true);
}
function aAdvanced() {
return `<div class="card adm"><h2>Everything (advanced)<span>edit the raw site settings, then Apply</span></h2>
<textarea data-sitejson spellcheck="false">${esc(JSON.stringify(S.draft, null, 2))}</textarea><div class="arow"><button class="btn" data-act="adm-json">Apply</button></div></div>`;
}
const KEY_STEPS = save => `<ol class="asteps"><li><a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">Open GitHub's new key page</a> (signed in as you).</li>
<li>Name it <b>Classboard</b>. Under <b>Repository access</b>, pick <b>Only select repositories</b>, then <b>yee-new</b>.</li>
<li>Under <b>Permissions</b>, set <b>Contents</b> to <b>Read and write</b>. Click <b>Generate token</b> and copy it.</li>
<li>Paste it ${save ? 'below and click <b>Save key</b>' : 'above and click <b>Unlock</b>'}.</li></ol>`;
// Admin stays locked on a computer until a working GitHub key is entered (checked with GitHub before it's saved)
function vLock() {
const m = A.msg || { text: '', cls: '' };
return `<div class="card nc adm alock"><div class="logo">${I.lock}</div><h3>Admin is locked</h3>
<p class="sub">Enter the GitHub key for the yee-new repo to open Admin. It's checked with GitHub, then saved only on this computer.</p>
<form class="alk" data-unlock novalidate><input type="password" data-tok placeholder="Paste your GitHub key" autocomplete="off" spellcheck="false" aria-label="GitHub key"${A.busy ? ' disabled' : ''}>
<button class="btn pri" type="submit"${A.busy ? ' disabled' : ''}>${A.busy ? '<span class="aspin"></span>Checking…' : I.lock + 'Unlock'}</button></form>
<div class="amsg ${m.cls}" role="status">${esc(m.text)}</div>
<details class="ahow"><summary>Don't have a key? Make one</summary>${KEY_STEPS(false)}</details>
<div class="alkf"><button class="lnk" data-go="${LIB ? 'study' : isCanvas ? 'home' : 'games'}">Back</button><button class="lnk" data-act="adm-lock">Hide the Admin button here</button></div></div>`;
}
async function unlockAdmin() {
const inp = root.querySelector('[data-unlock] [data-tok]'), v = ((inp && inp.value) || '').trim();
if (A.busy) return;
if (!v) { A.msg = { text: 'Paste the key first.', cls: 'err' }; renderMain(true); return focusTok(); }
A.busy = 'Checking the key'; A.msg = null; renderMain(true);
let err = '';
try {
const r = await fetch(GH, { cache: 'no-store', headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + v } });
if (r.status === 401) { err = "GitHub didn't accept that key. Check you copied all of it, or make a new one."; adminKeyWrong(); }
else if (!r.ok) err = ghErr(r.status);
else { const j = await r.json().catch(() => ({})); if (j && j.permissions && j.permissions.push === false) err = "That key works, but it can't change yee-new. Give it Contents: Read and write."; }
} catch (e) { err = "Couldn't reach GitHub. Check you're online, then try again."; }
A.busy = '';
if (err) { A.msg = { text: err, cls: 'err' }; renderMain(true); return focusTok(); }
store.set('admintoken', v);
admOk = { key: v, p: Promise.resolve(true), done: true, res: true };
if (A.tab === 'key') A.tab = 'study';
A.msg = { text: 'Unlocked. The key is saved on this computer.', cls: 'ok' };
renderMain(true);
}
const focusTok = () => { const i = root.querySelector('[data-unlock] [data-tok]'); if (i) i.focus(); };
function aKey() {
const key = hasKey();
return `<div class="card adm"><h2>GitHub key<span>${key ? 'saved on this computer' : 'not set up yet'}</span></h2>
<p class="sub wrap">Admin needs a GitHub key to save changes to the yee-new repo. It's stored only on this computer.</p>
${KEY_STEPS(true)}
${key ? '<div class="arow"><button class="btn" data-act="adm-testkey">Test the key</button><button class="btn" data-act="adm-forget">Remove key and lock Admin</button></div>'
: '<div class="arow"><input type="password" data-tok class="wide" placeholder="Paste your key (starts with github_pat_)" autocomplete="off"><button class="btn pri" data-act="adm-savetok">Save key</button></div>'}</div>
<div class="card adm" style="margin-top:16px"><h2>This computer</h2><p class="sub wrap">The Admin button shows in the sidebar on computers where you've opened Admin.</p>
<div class="arow"><button class="btn" data-act="adm-lock">Hide the Admin button here</button></div></div>`;
}
// ---- Admin actions ----
function docMove(files, p, toDir, toBase) {
const parts = p.id.slice(STUDY.length).split('/');
const folder = parts.length === 3 && /^index\.html?$/i.test(parts[2]);
const fromDir = parts.length > 1 ? parts[0] : '';
const base = toBase || (folder ? parts[1] : parts[parts.length - 1]);
const toDirPath = STUDY + (toDir == null ? fromDir : toDir) + ((toDir == null ? fromDir : toDir) ? '/' : '');
const from = folder ? STUDY + parts.slice(0, 2).join('/') : p.id;
const to = toDirPath + base;
if (from === to) throw new Error("That's already its name.");
if (taken(files, to)) throw new Error('Something with that name is already there.');
return moveFiles(files, from, to, !folder);
}
function keepFolder(files, dir, removing) {
if (!dir) return [];
const gone = new Set(removing.filter(e => e.sha === null).map(e => e.path));
const left = files.filter(f => f.path.startsWith(STUDY + dir + '/') && !gone.has(f.path));
return left.length ? [] : [{ path: STUDY + dir + '/.keep', b64: b64enc('Classboard study category\n') }];
}
const aOnStudy = () => { if (S.view === 'admin') renderMain(true); };
// Adds (or replaces) the answer key for a study resource: saved next to it as "<name>.key.<ext>"
async function uploadKey(f) {
const id = A.keyFor; A.keyFor = null;
const w = id && DOCS.find(x => x.id === id);
if (!f || !w) return;
if (f.size > 25 * 1024 * 1024) return aSay('"' + f.name + '" is over 25 MB, which is too big.', 'err');
let b64;
try { b64 = await fileB64(f); } catch (e) { return aSay(e.message, 'err'); }
const had = !!w.key, to = STUDY + (w.dir ? w.dir + '/' : '') + w.stem + '.key.' + (extOf(f.name) || 'bin');
return aRun(had ? 'Replacing the answer key' : 'Adding the answer key', async () => {
await ghChange((had ? 'Replace' : 'Add') + ' answer key: ' + to.slice(STUDY.length), async () => [{ path: to, b64 }].concat(had && w.key.id !== to ? [{ path: w.key.id, sha: null }] : []));
return 'Answer key ' + (had ? 'replaced' : 'added') + ' for "' + w.name + '".';
});
}
async function adminAct(d, t) {
const doc = d.path && DOCS.find(x => x.id === d.path);
const game = d.id && toPack(d.id);
switch (d.act) {
case 'adm-tab': A.tab = d.t; A.arm = null; A.edit = null; if (d.t === 'activity') A.log = null, A.logErr = ''; if (d.t === 'stats' && A.st.data && !A.st.busy && Date.now() - A.st.data.at > 6e4) loadStats(); return renderMain(true);
case 'adm-cancel': A.edit = null; A.arm = null; return renderMain(true);
case 'adm-recheck': admOk = null; return renderMain(true);
case 'adm-publish': return aRun('Publishing', publishSite);
case 'adm-dupost': {
const text = String(A.vals.dutext || '').trim();
if (!text) return aSay('Write the update first.', 'err');
const u = { id: 'u' + Date.now().toString(36), at: new Date().toISOString(), kind: A.vals.dukind || 'looking', text };
return aRun('Posting update', async () => { await quickSite(x => { x.down.updates = [u].concat(x.down.updates.filter(y => y.id !== u.id)).slice(0, 40); }, 'Status update: ' + text.slice(0, 60)); A.vals.dutext = ''; return 'Posted! People see it within about a minute.'; });
}
case 'adm-dudel': {
if (!armed('dnu:' + d.id)) return;
return aRun('Deleting update', async () => { await quickSite(x => { x.down.updates = x.down.updates.filter(y => y.id !== d.id); }, 'Delete a status update'); return 'Deleted.'; });
}
case 'adm-discard': S.draft = clone(SITE); A.msg = { text: 'Changes discarded.', cls: '' }; applySite(); return renderMain(true);
case 'adm-savetok': { const v = ((root.querySelector('[data-tok]') || {}).value || '').trim(); if (!v) return aSay('Paste the key first.', 'err'); store.set('admintoken', v); A.msg = { text: 'Key saved on this computer. Click "Test the key" to check it.', cls: 'ok' }; return renderMain(true); }
case 'adm-forget': try { localStorage.removeItem('classdash_admintoken'); } catch (err) {} A.msg = { text: 'Key removed, so Admin is locked on this computer.', cls: '' }; renderMain(true); return focusTok();
case 'adm-testkey': return aRun('Testing the key', async () => { await ghHead(); return 'The key works and can see the repo.'; });
case 'adm-lock': store.set('admin', false); paintAdminLink(); S.draft = null; applySite(); return go(isCanvas ? 'home' : 'games');
case 'adm-json': try { S.draft = fixSite(JSON.parse(root.querySelector('[data-sitejson]').value)); A.msg = { text: 'Applied. Publish to save it for everyone.', cls: 'ok' }; } catch (err) { return aSay("That isn't valid JSON: " + err.message, 'err'); } applySite(); return renderMain(true);
case 'adm-logrefresh': A.log = null; A.logErr = ''; return renderMain(true);
case 'adm-strange': if (A.st.range !== d.r) { A.st.range = d.r; A.st.data = null; A.st.err = ''; A.st.more = {}; loadStats(); } return renderMain(true);
case 'adm-strefresh': if (!A.st.busy) loadStats(); return renderMain(true);
case 'adm-stmetric': A.st.metric = d.m; return renderMain(true);
case 'adm-stgsort': A.st.gsort = d.s; return renderMain(true);
case 'adm-stmore': A.st.more[d.k] = !A.st.more[d.k]; return renderMain(true);
// Study
case 'adm-addto': A.up = Object.assign({}, A.up, { cat: d.dir, kind: 'file' }); renderMain(true); { const z = root.querySelector('.adrop'); if (z) { z.scrollIntoView({ block: 'center', behavior: P.motion ? 'smooth' : 'auto' }); z.classList.add('pulse'); } } return;
case 'adm-upload': {
const up = A.up, cats = studyCats().filter(c => c.dir);
const pick = up.cat && (up.cat === '__new' || cats.some(c => c.dir === up.cat)) ? up.cat : (cats[0] ? cats[0].dir : '__new');
const cat = cleanSeg(pick === '__new' ? up.newcat : pick);
if (!cat) return aSay('Pick a category, or type a name for the new one.', 'err');
let entries = [];
if (up.kind === 'link') {
const url = (up.url || '').trim();
if (!/^https?:\/\/\S+$/i.test(url)) return aSay('Paste a full web address starting with https://', 'err');
let name = (up.name || '').trim(); if (!name) { try { name = new URL(url).hostname.replace(/^www\./, ''); } catch (e) { name = 'Link'; } }
entries.push({ path: STUDY + cat + '/' + cleanSeg(name) + '.url', b64: b64enc('[InternetShortcut]\r\nURL=' + url + '\r\n'), name });
} else {
const input = root.querySelector('[data-upfile]'), files = input && input.files ? [...input.files] : [];
const kin = root.querySelector('[data-upkey]'), keyFile = kin && kin.files && kin.files[0];
if (!files.length) return aSay(keyFile ? 'Choose the worksheet too, in the box above the key.' : 'Choose at least one file first.', 'err');
if (keyFile && files.length > 1) return aSay('Add an answer key with one worksheet at a time.', 'err');
if (keyFile && keyFile.size > 25 * 1024 * 1024) return aSay('"' + keyFile.name + '" is over 25 MB, which is too big.', 'err');
const big = files.find(f => f.size > 25 * 1024 * 1024);
if (big) return aSay('"' + big.name + '" is over 25 MB, which is too big.', 'err');
aSay('Reading ' + (files.length === 1 ? 'the file' : files.length + ' files') + '…', '');
try {
for (const f of files) entries.push({ path: STUDY + cat + '/' + (cleanSeg(f.name.replace(/\.[^.]+$/, '')) || 'file') + '.' + (extOf(f.name) || 'bin'), b64: await fileB64(f), name: f.name.replace(/\.[^.]+$/, '') });
if (keyFile) entries.push({ path: entries[0].path.replace(/\.[^./]+$/, '') + '.key.' + (extOf(keyFile.name) || 'bin'), b64: await fileB64(keyFile), key: true });
}
catch (e) { return aSay(e.message, 'err'); }
}
const withKey = entries.some(e => e.key);
return aRun('Adding to Study', async () => {
await ghChange((withKey ? 'Add study resource with answer key: ' + cat + '/' + entries[0].path.split('/').pop() : entries.length === 1 ? 'Add study resource: ' + cat + '/' + entries[0].path.split('/').pop() : 'Add ' + entries.length + ' study resources to ' + cat),
async files => entries.map(e => ({ path: e.path, b64: e.b64 })).concat(files.filter(f => f.path === STUDY + cat + '/.keep').map(f => ({ path: f.path, sha: null }))));
A.up = { kind: up.kind, cat };
return (withKey ? 'Added "' + pretty(entries[0].path.split('/').pop().replace(/\.[^.]+$/, '')) + '" with its answer key' : entries.length === 1 ? 'Added "' + pretty(entries[0].path.split('/').pop().replace(/\.[^.]+$/, '')) + '"' : 'Added ' + entries.length + ' files') + ' to ' + pretty(cat) + '. Everyone can see it in Study now.';
});
}
case 'adm-newcat': {
const cat = cleanSeg(A.vals.newcat);
if (!cat) return aSay('Type a name for the new category first.', 'err');
return aRun('Creating category', async () => {
await ghChange('Add study category: ' + cat, async files => { if (taken(files, STUDY + cat)) throw new Error('There is already a category called ' + pretty(cat) + '.'); return [{ path: STUDY + cat + '/.keep', b64: b64enc('Classboard study category\n') }]; });
A.vals.newcat = ''; A.up = { kind: 'file', cat };
return 'Created ' + pretty(cat) + '. Add files to it whenever you like.';
});
}
case 'adm-catedit': A.edit = 'cat:' + d.dir; A.vals.edit = pretty(d.dir); A.arm = null; return renderMain(true);
case 'adm-catsave': {
const to = cleanSeg(A.vals.edit);
if (!to) return aSay('Type a name first.', 'err');
return aRun('Renaming category', async () => {
await ghChange('Rename study category: ' + d.dir + ' to ' + to, async files => { if (to !== d.dir && taken(files, STUDY + to)) throw new Error('There is already a category called ' + pretty(to) + '.'); return moveFiles(files, STUDY + d.dir, STUDY + to); });
if (S.scls === pretty(d.dir)) S.scls = 'All';
return 'Renamed to ' + pretty(to) + '.';
});
}
case 'adm-catdel':
if (!armed('cat:' + d.dir)) return;
return aRun('Deleting category', async () => { await ghChange('Delete study category: ' + d.dir, async files => dropFiles(files, STUDY + d.dir)); return 'Deleted ' + pretty(d.dir) + '.'; });
case 'adm-docopen': if (doc) openDoc(doc.id); return;
case 'adm-docedit': A.edit = 'doc:' + d.path; A.vals.edit = doc ? doc.name : ''; A.arm = null; return renderMain(true);
case 'adm-docsave': {
if (!doc) return;
const name = cleanSeg(A.vals.edit);
if (!name) return aSay('Type a name first.', 'err');
const folder = /\/index\.html?$/i.test(doc.id) && doc.id.slice(STUDY.length).split('/').length === 3;
return aRun('Renaming', async () => { await ghChange('Rename study resource: ' + doc.name + ' to ' + pretty(name), async files => docMove(files, doc, null, folder ? name : name + (doc.ext ? '.' + doc.ext : '')).concat(doc.key ? docMove(files, doc.key, null, name + '.key.' + (doc.key.ext || 'bin')) : [])); return 'Renamed to ' + pretty(name) + '.'; });
}
case 'adm-linkedit':
A.edit = 'link:' + d.path; A.vals.edit = ''; A.arm = null; renderMain(true);
docLinkUrl(d.path).then(u => { if (A.edit === 'link:' + d.path) { A.vals.edit = u || ''; const i = root.querySelector('[data-av="edit"]'); if (i && !i.value) i.value = A.vals.edit; } }).catch(() => {});
return;
case 'adm-linksave': {
const url = (A.vals.edit || '').trim();
if (!/^https?:\/\/\S+$/i.test(url)) return aSay('Paste a full web address starting with https://', 'err');
return aRun('Saving link', async () => { await ghChange('Update study link: ' + d.path.slice(STUDY.length), async () => [{ path: d.path, b64: b64enc('[InternetShortcut]\r\nURL=' + url + '\r\n') }]); return 'Link updated.'; });
}
case 'adm-docdel':
if (!doc || !armed('doc:' + d.path)) return;
return aRun('Deleting', async () => {
await ghChange('Remove study resource: ' + d.path.slice(STUDY.length), async files => {
const folder = /\/index\.html?$/i.test(doc.id) && doc.id.slice(STUDY.length).split('/').length === 3;
const out = (folder ? dropFiles(files, doc.id.replace(/\/index\.html?$/i, '')) : dropFiles(files, doc.id, true)).concat(doc.key ? dropFiles(files, doc.key.id, true) : []);
return out.concat(keepFolder(files, doc.dir, out));
});
return 'Deleted "' + doc.name + '"' + (doc.key ? ' and its answer key.' : '.');
});
case 'adm-keyopen': if (doc) openDoc(doc.id, true); return;
case 'adm-keypick': { A.keyFor = d.path; const inp = root.querySelector('[data-akey]'); if (inp) { inp.value = ''; inp.click(); } return; }
case 'adm-keydel':
if (!doc || !doc.key || !armed('key:' + d.path)) return;
return aRun('Removing the answer key', async () => { await ghChange('Remove answer key: ' + doc.key.id.slice(STUDY.length), async files => dropFiles(files, doc.key.id, true)); return 'Removed the answer key from "' + doc.name + '".'; });
// Games
case 'adm-gmore': A.gshow += 100; return renderMain(true);
case 'adm-gplay': return playGame(d.id);
case 'adm-gedit': A.edit = 'game:' + d.id; A.vals.edit = game ? game.name : ''; A.arm = null; return renderMain(true);
case 'adm-gsave': {
const name = cleanSeg(A.vals.edit);
if (!name) return aSay('Type a name first.', 'err');
return aRun('Renaming game', async () => {
let newId = '';
await ghChange('Rename game: ' + game.name + ' to ' + pretty(name), async files => {
const g = gameFiles(files, d.id);
if (g.dir) { const to = DIR + name; if (taken(files, to)) throw new Error('A game with that name already exists.'); newId = to + '/index.html'; return moveFiles(files, g.dir, to); }
const to = DIR + name;
if (files.some(f => f.path === to + '.html' || f.path === to + '.htm')) throw new Error('A game with that name already exists.');
newId = to + d.id.slice(g.stem.length);
return g.list.flatMap(f => [{ path: to + f.path.slice(g.stem.length), sha: f.sha, mode: f.mode }, { path: f.path, sha: null }]);
});
const s = curSite();
if (s.featured.includes(d.id) || s.hiddenGames.includes(d.id)) await quickSite(x => { x.featured = x.featured.map(i => i === d.id ? newId : i); x.hiddenGames = x.hiddenGames.map(i => i === d.id ? newId : i); }, 'Keep game settings after rename');
store.set('recent', store.get('recent', []).map(k => k === 'pack:' + d.id ? 'pack:' + newId : k));
return 'Renamed to ' + pretty(name) + '. It can take a few minutes to start working under the new name.';
});
}
case 'adm-grepo': {
const onPages = !repoGame(d.id), mk = pagesMarker(d.id);
return aRun(onPages ? 'Switching to the repo' : 'Switching to GitHub Pages', async () => {
await ghChange((onPages ? 'Load from the repo: ' : 'Load from GitHub Pages: ') + game.name, async files => onPages ? files.filter(f => f.path === mk).map(f => ({ path: f.path, sha: null }))
: [{ path: mk, b64: b64enc('This game loads from GitHub Pages instead of straight from the repo.\nDelete this file to load it from the repo again.\n') }]);
return onPages ? game.name + ' loads straight from the repo again.' : game.name + ' now loads from GitHub Pages. New changes to it take a few minutes to show up.';
});
}
case 'adm-gcover': { A.coverFor = d.id; const inp = root.querySelector('[data-acover]'); if (inp) { inp.value = ''; inp.click(); } return; }
case 'adm-gfeat': {
const on = curSite().featured.includes(d.id);
return aRun(on ? 'Unfeaturing' : 'Featuring', async () => { await quickSite(x => { x.featured = on ? x.featured.filter(i => i !== d.id) : [d.id, ...x.featured.filter(i => i !== d.id)]; }, (on ? 'Unfeature game: ' : 'Feature game: ') + game.name); return on ? game.name + ' is no longer featured.' : game.name + ' is now featured at the top of the library.'; });
}
case 'adm-ghide': {
const on = curSite().hiddenGames.includes(d.id);
return aRun(on ? 'Showing' : 'Hiding', async () => { await quickSite(x => { x.hiddenGames = on ? x.hiddenGames.filter(i => i !== d.id) : [...x.hiddenGames.filter(i => i !== d.id), d.id]; }, (on ? 'Show game: ' : 'Hide game: ') + game.name); return on ? game.name + ' is back in the library.' : game.name + ' is hidden. It stays in the repo, so you can show it again anytime.'; });
}
case 'adm-gdel':
if (!armed('game:' + d.id)) return;
return aRun('Deleting game', async () => {
await ghChange('Remove game: ' + game.name, async files => { const g = gameFiles(files, d.id); return g.dir ? dropFiles(files, g.dir) : g.list.map(f => ({ path: f.path, sha: null })); });
const s = curSite();
if (s.featured.includes(d.id) || s.hiddenGames.includes(d.id)) await quickSite(x => { x.featured = x.featured.filter(i => i !== d.id); x.hiddenGames = x.hiddenGames.filter(i => i !== d.id); }, 'Clean up game settings');
return 'Deleted ' + game.name + '.';
});
case 'adm-gupload': {
const input = root.querySelector('[data-gfile]'), files = input && input.files ? [...input.files] : [];
if (!files.length) return aSay('Choose at least one .html game file first.', 'err');
const bad = files.find(f => !/\.html?$/i.test(f.name));
if (bad) return aSay('"' + bad.name + '" isn\'t an .html file.', 'err');
const big = files.find(f => f.size > 50 * 1024 * 1024);
if (big) return aSay('"' + big.name + '" is over 50 MB, which is too big to add from here.', 'err');
aSay('Reading ' + (files.length === 1 ? 'the file' : files.length + ' files') + '…', '');
const entries = [];
try { for (const f of files) entries.push({ path: DIR + (cleanSeg(f.name.replace(/\.html?$/i, '')) || 'game') + '.html', b64: await fileB64(f) }); }
catch (e) { return aSay(e.message, 'err'); }
return aRun('Adding games', async () => {
await ghChange(entries.length === 1 ? 'Add game: ' + entries[0].path.slice(DIR.length) : 'Add ' + entries.length + ' games', async () => entries);
NEWG = { at: Date.now(), ids: [...new Set([...newSet(), ...entries.map(e => e.path)])] }; store.set('newGames', NEWG);
if (S.lib.added) { entries.forEach(e => { S.lib.added[e.path] = new Date().toISOString(); }); store.set('lib', S.lib); }
return (entries.length === 1 ? 'Added ' + pretty(entries[0].path.slice(DIR.length).replace(/\.html$/, '')) : 'Added ' + entries.length + ' games') + '. Give GitHub Pages a few minutes before playing.';
});
}
}
}
async function uploadCover(file) {
const id = A.coverFor; A.coverFor = null;
if (!id || !file) return;
if (!/^image\//.test(file.type)) return aSay('Pick an image file (PNG, JPG, WebP or GIF).', 'err');
if (file.size > 5 * 1024 * 1024) return aSay('That image is over 5 MB. Pick a smaller one.', 'err');
const ext = (extOf(file.name) || 'png').replace('jpeg', 'jpg');
let b64;
try { b64 = await fileB64(file); } catch (e) { return aSay(e.message, 'err'); }
const g0 = toPack(id);
return aRun('Saving cover', async () => {
await ghChange('Set cover image: ' + g0.name, async files => {
const g = gameFiles(files, id);
const base = g.dir ? g.dir + '/cover' : g.stem;
const old = files.filter(f => IMG.test(f.path) && (g.dir ? new RegExp('^' + g.dir.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '/(cover|preview)\\.', 'i').test(f.path) : f.path.replace(IMG, '') === g.stem));
return old.filter(f => f.path !== base + '.' + ext).map(f => ({ path: f.path, sha: null })).concat([{ path: base + '.' + ext, b64 }]);
});
return 'Cover saved for ' + g0.name + '.';
});
}
root.addEventListener('input', e => {
const t = e.target;
if (t.matches('[data-av]')) { A.vals[t.dataset.av] = t.value; return; }
if (t.matches('[data-agq]')) { A.gq = t.value; A.gshow = 80; renderMain(true); const b = root.querySelector('[data-agq]'); if (b) { b.focus(); b.setSelectionRange(b.value.length, b.value.length); } return; }
const s = S.draft;
if (!s) return;
if (t.matches('[data-site]')) { s[t.dataset.site] = t.value; applySite(); paintDraftBar(); }
else if (t.matches('[data-af]')) {
const a = s.alert, f = t.dataset.af;
if (!a.on && !a.title && !a.text && (f === 'title' || f === 'text') && t.value.trim()) { a.on = true; root.querySelectorAll('[data-aon]').forEach(b => b.classList.toggle('on', b.dataset.aon === 'true')); }
a[f] = t.value; paintDraftBar();
}
else if (t.matches('[data-df]')) { s.down[t.dataset.df] = t.value; if (t.dataset.df === 'title' || t.dataset.df === 'text' || t.dataset.df === 'button') { const pv = root.querySelector('.dnpv'); if (pv) renderMain(true); } paintDraftBar(); }
else if (t.matches('[data-dtog]')) { s.down[t.dataset.dtog] = t.checked; paintDraftBar(); }
else if (t.matches('[data-dpage]')) {
const all = downPages().map(x => x[0]);
let on = (s.down.pages.length ? s.down.pages : all).filter(x => x !== t.dataset.dpage);
if (t.checked) on.push(t.dataset.dpage);
if (!on.length) { t.checked = true; return aSay('Keep at least one page ticked, or turn maintenance mode off.', 'err'); }
s.down.pages = all.every(x => on.includes(x)) ? [] : all.filter(x => on.includes(x));
paintDraftBar();
}
else if (t.matches('[data-bf]')) {
const [i, f] = t.dataset.bf.split(':');
if (s.banners[i]) {
  const limit = BANNER_LIMITS[f];
  if (limit) {
    const count = t.value.length, counter = t.closest('.abfield')?.querySelector('[data-bcount]');
    if (counter) { counter.textContent = count + '/' + limit; counter.dataset.limitState = count > limit ? 'over' : count === limit ? 'full' : ''; }
    t.setAttribute('aria-invalid', String(count > limit));
  }
  s.banners[i][f] = t.value;
}
paintBanners(); paintDraftBar();
}
else if (t.matches('[data-shide]')) { const v = t.dataset.shide; s.hidden = s.hidden.filter(x => x !== v); if (!t.checked) s.hidden.push(v); paintChrome(); paintDraftBar(); }
else if (t.matches('[data-upcat]')) { A.up.cat = t.value; renderMain(true); }
else if (t.matches('[data-up]')) A.up[t.dataset.up] = t.value;
});
// The "Unpublished changes" bar appears without re-rendering (so typing isn't interrupted)
function paintDraftBar() {
if (S.view !== 'admin') return;
const has = !!root.querySelector('.adraft');
if (has === dirty()) return;
if (has) root.querySelector('.adraft').remove();
else { const tabs = root.querySelector('.atabs'); if (tabs) tabs.insertAdjacentHTML('afterend', DRAFT_BAR); }
}
root.addEventListener('change', e => {
const t = e.target;
if (t.matches('[data-amove]') && t.value) {
const p = DOCS.find(x => x.id === t.dataset.amove), dir = t.value;
if (p) aRun('Moving', async () => { await ghChange('Move study resource: ' + p.name + ' to ' + dir, async files => { const out = docMove(files, p, dir).concat(p.key ? docMove(files, p.key, dir) : []); return out.concat(keepFolder(files, p.dir, out)); }); return 'Moved "' + p.name + '" to ' + pretty(dir) + '.'; });
}
else if (t.matches('[data-upfile],[data-gfile],[data-upkey]')) { const n = [...(t.files || [])].map(f => f.name); const out = t.closest('.adrop') && t.closest('.adrop').querySelector('.afiles'); if (out) out.textContent = n.length ? n.length + ' chosen: ' + n.slice(0, 4).join(', ') + (n.length > 4 ? '…' : '') : ''; }
else if (t.matches('[data-acover]')) uploadCover(t.files && t.files[0]);
else if (t.matches('[data-akey]')) uploadKey(t.files && t.files[0]);
});
root.addEventListener('click', e => {
const t = e.target.closest('[data-sicon],[data-saccent],[data-bwhere],[data-bcolor],[data-bicon],[data-akind],[data-awhere],[data-aon],[data-dnon],[data-gton],[data-dwhere],[data-dcolor],[data-dicon],[data-dukind],[data-upkind],[data-banner],[data-bclose],[data-act^="adm-"]');
if (!t) return;
const d = t.dataset, s = S.draft;
if (d.banner) { const b = curSite().banners.find(x => x.id === d.banner); if (b) { stat('banner.click'); openLink(b.link); } return; }
if (d.bclose) { stat('banner.close'); if (!S.draft) store.set('bannersClosed', [...store.get('bannersClosed', []).filter(x => x !== d.bclose), d.bclose].slice(-50)); paintBanners(); return; }
if (d.act && d.act.startsWith('adm-') && !['adm-addb', 'adm-rmb', 'adm-bup', 'adm-bdup', 'adm-apv', 'adm-aagain', 'adm-dpv', 'adm-addl', 'adm-rml', 'adm-lup'].includes(d.act)) { if (!/del$/.test(d.act)) A.arm = null; adminAct(d, t); return; }
if (!s) return;
const pair = v => { const k = v.indexOf(':'); return [Number(v.slice(0, k)), v.slice(k + 1)]; };
if (d.sicon) s.icon = d.sicon;
else if (d.saccent) s.accent = d.saccent;
else if (d.bwhere) { const [i, v] = pair(d.bwhere); s.banners[i].where = v; }
else if (d.bcolor) { const [i, v] = pair(d.bcolor); s.banners[i].color = v; }
else if (d.bicon) { const [i, v] = pair(d.bicon); s.banners[i].icon = v; }
else if (d.akind) s.alert.level = d.akind;
else if (d.awhere) s.alert.where = d.awhere;
else if (d.aon) s.alert.on = d.aon === 'true';
else if (d.dnon) s.down.on = d.dnon === 'true';
else if (d.gton) s.gate.on = d.gton === 'true';
else if (d.dwhere) s.down.where = d.dwhere;
else if (d.dcolor != null) s.down.color = d.dcolor;
else if (d.dicon) s.down.icon = d.dicon;
else if (d.dukind) A.vals.dukind = d.dukind;
else if (d.act === 'adm-dpv') { S.downPv = true; const first = shownNav().map(n => n[0]).find(v => !s.down.pages.length || s.down.pages.includes(v)) || (s.down.pages.includes('settings') ? 'settings' : 'home'); return go(first); }
else if (d.act === 'adm-apv') { const a = s.alert; if (!a.title && !a.text) return aSay('Write a title or message first, then preview it.', 'err'); return showAlert(a, true); }
else if (d.act === 'adm-aagain') { s.alert.id = ''; aSay('Publish to show the alert again to everyone.', ''); }
else if (d.upkind) A.up.kind = d.upkind;
else if (d.act === 'adm-addb') s.banners.push(NEW_BANNER());
else if (d.act === 'adm-bdup') { const b = s.banners[Number(d.i)]; if (b) s.banners.splice(Number(d.i) + 1, 0, Object.assign(clone(b), { id: 'b' + Date.now().toString(36) })); }
else if (d.act === 'adm-bup') { const i = Number(d.i); if (i > 0) { const b = s.banners.splice(i, 1)[0]; s.banners.splice(i - 1, 0, b); } }
else if (d.act === 'adm-addl') {
const v = String(A.vals.newlink || '').trim(), o = originOf(/^[a-z]+:\/\//i.test(v) ? v : 'https://' + v);
if (!v || !o) return aSay('Type a link like https://new-name.vercel.app', 'err');
if (s.links.includes(o)) return aSay('That link is already on the list.', 'err');
s.links.push(o); A.vals.newlink = ''; aSay('Added. Publish to show it to everyone.', '');
}
else if (d.act === 'adm-rml') { const i = Number(d.i), u = s.links[i]; if (!u || !i || !armed('lnk:' + u)) return; s.links.splice(i, 1); }
else if (d.act === 'adm-lup') { const i = Number(d.i); if (i > 1) { const u = s.links.splice(i, 1)[0]; s.links.splice(i - 1, 0, u); } }
else if (d.act === 'adm-rmb') { const b = s.banners[Number(d.i)]; if (!b || !armed('ban:' + b.id)) return; s.banners.splice(Number(d.i), 1); }
applySite(); renderMain(true);
});
// ---- Updates ----
let pendingUpdate = null;
// "Check for updates" in the sidebar: download the newest bookmarklet.js and compare it with the installed copy
async function checkUpdates() {
const btn = $('[data-act="checkupd"]');
if (btn.dataset.busy) return;
const lbl = btn.querySelector('.cul') || btn;
btn.dataset.busy = '1'; lbl.textContent = 'Checking…';
const get = u => fetch(u + '?t=' + Date.now(), { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); });
const inst = store.get('installed', null);
let msg;
try {
const code = await get(RAW + 'bookmarklet.js').catch(() => get(PAGES + 'bookmarklet.js'));
if (!inst || !inst.code) msg = "Can't check on this page";
else if (code === inst.code || behind(code) > 0) msg = "You're up to date";
else {
try { new Function(code); pendingUpdate = { code }; runUpdate(); msg = 'Updating…'; } catch (e) { msg = 'The newest version has an error'; }
}
} catch (e) { msg = "Couldn't check right now"; }
lbl.textContent = msg;
setTimeout(() => { lbl.textContent = 'Check for updates'; delete btn.dataset.busy; }, 3500);
}
function paintVer() {
const inst = store.get('installed', null);
$('.ver').textContent = 'v' + VERSION + ' · ' + (inst && inst.at ? 'Version installed ' + new Date(inst.at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : "Can't check for updates on this page");
}
paintVer();
const still = () => !P.motion || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
function upToDate(note) {
const t = document.createElement('div'); t.className = 'cd-toast'; t.setAttribute('role', 'status');
t.innerHTML = `<span>${I.refresh}</span><span><b>Classboard is up to date: v${VERSION}</b>${esc(note || '')}</span>`;
$('.win').appendChild(t); setTimeout(() => t.remove(), 5800);
}
// ---- Update screen: shown in the main pane like a game's loading screen, with a progress bar ----
// self: this running code is the new version (opened as an update), so it finishes here instead of restarting
async function runUpdate(self) {
if (!pendingUpdate || S.updating) return;
S.updating = true;
const m = pendingUpdate.code.match(/const WHATSNEW = (['"])(.*?)\1;/);
const ov = document.createElement('div');
ov.className = 'upd-ov';
ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Updating Classboard');
ov.innerHTML = `<div class="upd-logo">${I.board}</div><div class="upd-t">Updating Classboard</div>${m && m[2] ? `<p class="upd-new">${esc(m[2])}</p>` : ''}
<div class="upd-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="upd-fill"></div></div>
<div class="upd-row"><span class="upd-step"></span> · <span class="upd-pct">0%</span></div>`;
const bd = $('.bd');
bd.classList.add('updating');
$('.mn').appendChild(ov);
const bar = ov.querySelector('.upd-bar'), fill = ov.querySelector('.upd-fill'), pctEl = ov.querySelector('.upd-pct'), stepEl = ov.querySelector('.upd-step');
const set = (pct, text) => { pct = Math.round(pct); fill.style.width = pct + '%'; pctEl.textContent = pct + '%'; bar.setAttribute('aria-valuenow', pct); if (text) stepEl.textContent = text; };
const wait = ms => new Promise(r => setTimeout(r, still() ? Math.min(ms, 150) : ms));
const fail = async msg => {
ov.classList.add('err'); stepEl.textContent = msg;
await wait(2600);
ov.classList.add('out'); setTimeout(() => ov.remove(), 200);
bd.classList.remove('updating');
S.updating = false;
};
// 1. download the newest copy (with real progress); if GitHub can't be reached, use the copy the update check already got
set(2, 'Downloading the newest version…');
let code = pendingUpdate.code;
const t1 = Date.now();
try {
const res = await fetch(RAW + 'bookmarklet.js?t=' + Date.now(), { cache: 'no-store' });
if (!res.ok || !res.body) throw new Error(res.status);
const rd = res.body.getReader(), parts = [], est = Math.max(pendingUpdate.code.length, Number(res.headers.get('content-length')) || 0);
let got = 0;
for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; set(2 + 58 * Math.min(1, got / est)); }
const all = new Uint8Array(got); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; }
const txt = new TextDecoder().decode(all);
if (txt.length > 1000 && behind(txt) < behind(pendingUpdate.code)) code = txt;
} catch (e) {}
set(60); await wait(Math.max(0, 600 - (Date.now() - t1)));
// 2. make sure it runs before switching to it
set(60, 'Checking the new version…');
let run;
try { run = new Function(code); } catch (e) {
try { run = new Function(pendingUpdate.code); code = pendingUpdate.code; } catch (e2) { return fail("This update has an error, so you're staying on your current version."); }
}
await wait(350);
// 3. install (settings, saves and flashcards stay in this browser)
set(82, 'Installing…');
store.set('installed', { code, at: Date.now() });
await wait(350);
if (self === true && code === pendingUpdate.code) {
set(100, 'Done');
await wait(450);
ov.classList.add('out'); setTimeout(() => ov.remove(), 200);
bd.classList.remove('updating');
S.updating = false; pendingUpdate = null;
paintVer();
upToDate(WHATSNEW);
return;
}
const nm = code.match(/const WHATSNEW = (['"])(.*?)\1;/);
store.set('justUpdated', { at: Date.now(), note: nm && nm[2] ? nm[2] : '' });
set(100, 'Starting the new version…');
await wait(450);
close();
window.__classDashPinned = true;
run();
}
// ---- Address bar: search everything, or type an address like study.ecology-study / games.2048 ----
const slug = s => String(s || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const ALIAS = { overview: 'home', 'to-do': 'todo', todos: 'todo', class: 'classes', game: 'games', calender: 'calendar', bell: 'schedule', 'hall-pass': 'hallpass', pass: 'hallpass', securly: 'hallpass', request: 'study', setting: 'settings', options: 'settings', preferences: 'settings', prefs: 'settings', theme: 'settings' };
// Smart search, all in the browser: capitals, accents, apostrophes and symbols don't matter, words can come in any
// order, and a squashed phrase ("hallpass"), first letters ("ss" for Social Studies), a shortened word ("govt") or a
// small typo ("geomtry") still finds it. Little words like "the" or "my" are skipped when nothing has them.
const smNorm = t => String(t || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/['’‘`´]/g, '').replace(/&/g, ' and ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const SM_MEMO = new Map(), SM_SKIP = new Set(['a', 'an', 'the', 'my', 'of', 'to', 'for', 'in', 'on', 'at', 'and', 'is', 'with']);
function smPrep(t) {
let f = SM_MEMO.get(t);
if (f) return f;
const n = smNorm(t), w = n ? n.split(' ') : [];
f = { n, w, c: w.join(''), i: w.map(x => x[0]).join('') };
if (SM_MEMO.size > 8000) SM_MEMO.clear();
SM_MEMO.set(t, f);
return f;
}
// letters added, dropped, changed or swapped between two words, giving up once it's past max
function smDist(a, b, max) {
if (Math.abs(a.length - b.length) > max) return max + 1;
let pp = null, p = Array.from({ length: b.length + 1 }, (_, j) => j);
for (let i = 1; i <= a.length; i++) {
const r = [i];
let low = i;
for (let j = 1; j <= b.length; j++) {
let v = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
if (pp && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, pp[j - 2] + 1);
r.push(v); if (v < low) low = v;
}
if (low > max) return max + 1;
pp = p; p = r;
}
return p[b.length];
}
const smIn = (t, w) => { let k = 0; for (let i = 0; i < w.length && k < t.length; i++) if (w[i] === t[k]) k++; return k === t.length; };
// how well one typed word fits: 1 = the same word, then the start of a word, a squashed phrase, first letters, a typo
function smWord(t, f) {
let best = 0;
for (const w of f.w) {
if (w === t) return 1;
if (w.startsWith(t)) best = Math.max(best, t.length > 1 ? .9 : .7);
else if (t.length > 2 && w.includes(t)) best = Math.max(best, .6);
}
if (best >= .9) return best;
if (t.length > 3 && f.c.includes(t)) return .85;
if (best) return best;
if (t.length > 1 && t.length < 6 && f.w.length > 1 && f.i.includes(t)) return .75;
if (t.length > 3) {
const max = t.length > 7 ? 2 : 1;
for (const w of f.w) {
if (w.length < 3) continue;
if (smDist(t, w, max) <= max) return .55;
if (w.length > t.length && smDist(t, w.slice(0, t.length), max) <= max) best = .5;
}
if (best) return best;
}
if (t.length > 2) for (const w of f.w) if (w[0] === t[0] && w.length > t.length && t.length >= w.length * .4 && smIn(t, w)) return .45;
return 0;
}
// a score for a name (and, counting a bit less, other words about it) against what was typed; 0 = not a match
function smScore(q, name, more) {
const Q = typeof q === 'string' ? smPrep(q) : q;
if (!Q.w.length) return 0;
const N = smPrep(name), M = more ? smPrep(more) : null;
let sum = 0, inName = 0;
const kept = [];
for (const t of Q.w) {
const a = smWord(t, N), b = M ? smWord(t, M) * .8 : 0;
if (!a && !b) { if (SM_SKIP.has(t) && Q.w.length > 1) continue; return 0; }
sum += Math.max(a, b); kept.push(t); if (a >= b) inName++;
}
if (!kept.length) return 0;
const used = kept.length, ph = kept.join(' ');
let sc = 100 + 100 * sum / used;
if (N.n === ph || N.c === kept.join('')) sc += 250;
else if (N.n.startsWith(ph)) sc += 200;
else if (N.n.includes(ph)) sc += 80;
if (inName === used) sc += 20;
return sc;
}
// the search box sits in the sidebar, so it shows its placeholder (not where you are) until you type
function currentAddr() { return ''; }
// ---- Links: every address the website is on, so there's another one to try if one gets blocked ----
// ---- Classboard AI (the AI page): chat, photos and files, and pictures. The server side is api/ai.js (Cloudflare Workers AI).
// Chats stay in this browser (IndexedDB "classboard-ai"), never synced. Files are read right here: photos get shrunk,
// PDFs go through PDF.js (scanned pages become pictures), Word/PowerPoint/Excel/text through fileShow, so only text and
// small JPEGs are sent.
const AI_API = 'https://educationalcanvas.vercel.app/api/ai';
const AI_PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/';
const AI_LIMIT = { c: 60, p: 8 }, AI_DOC_MAX = 60000, AI_BODY_MAX = 4e6, AI_KEEP = 50;
const AI_PIC_RE = /^\s*(?:hey\s+|ok(?:ay)?\s+)?(?:please\s+|pls\s+)?(?:(?:can|could|would|will)\s+you\s+(?:please\s+)?)?(?:(?:draw|paint|sketch|illustrate)\b|(?:make|create|generate|design|show)\s+(?:me\s+)?(?:an?\s+|the\s+|some\s+|another\s+)?(?:[\w'-]+\s+){0,3}(?:image|picture|pic|photo|drawing|painting|illustration|artwork|wallpaper|poster|logo|icon|portrait|cartoon|meme|sticker)s?\b)/i;
const AI_SUGS = () => [
{ i: I.bulb, t: 'Explain a topic', s: 'Any subject, broken down step by step', f: 'Explain how photosynthesis works like I’m in 9th grade.' },
{ i: I.clip, t: 'Check my work', s: 'Attach a photo of your worksheet', f: 'Check my work and explain anything I got wrong.', att: 1 },
isCanvas && !LIB ? { i: I.cal, t: 'What’s due this week?', s: 'Looks at your Canvas to-do list', f: 'What do I have due this week, and what should I work on first?', cv: 1 } : { i: I.quiz, t: 'Quiz me', s: 'Practice questions on any unit', f: 'Make me a 10-question practice quiz on ' },
{ i: I.pic, t: 'Make a picture', s: 'Describe it and Classboard draws it', f: 'A cozy library on a rainy night with glowing lamps, digital art', pic: 1 }
];
const aiRid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
function aiS() {
if (!S.ai) S.ai = { chats: [], cur: null, loaded: false, loading: false, draft: '', att: [], attErr: '', pic: false, think: false, canvas: !!store.get('aiCanvas', false), run: null, left: null, hist: false, delArm: null };
return S.ai;
}
const aiCur = () => { const A = aiS(); return A.chats.find(c => c.id === A.cur) || null; };
function aiId() {
let v = store.get('vid', null);
if (v && typeof v.id === 'string' && /^[A-Za-z0-9]{16,24}$/.test(v.id)) return v.id;
const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', r = crypto.getRandomValues(new Uint8Array(20));
v = { id: [...r].map(x => abc[x % 62]).join(''), f: pacDay(), l: '' };
store.set('vid', v);
return v.id;
}
// chats live in IndexedDB (photos and pictures are too big for localStorage)
let aiDbP = null;
const aiDb = () => aiDbP || (aiDbP = new Promise(ok => {
try { const r = indexedDB.open('classboard-ai', 1); r.onupgradeneeded = () => r.result.createObjectStore('chats', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); r.onblocked = () => ok(null); } catch (e) { ok(null); }
}));
const aiTx = (mode, fn) => aiDb().then(db => db && new Promise(ok => { try { const t = db.transaction('chats', mode), r = fn(t.objectStore('chats')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => ok(null); } catch (e) { ok(null); } }));
function aiSave(ch) {
const copy = { id: ch.id, title: ch.title, at: ch.at, msgs: ch.msgs.filter(m => !m.pending).map(m => { const o = Object.assign({}, m); delete o.pending; return o; }) };
aiTx('readwrite', s => s.put(copy));
}
async function aiInit() {
const A = aiS();
if (A.loaded || A.loading) return;
A.loading = true;
const all = (await aiTx('readonly', s => s.getAll())) || [];
all.sort((a, b) => b.at - a.at);
all.slice(AI_KEEP).forEach(c => aiTx('readwrite', s => s.delete(c.id)));
const have = new Set(A.chats.map(c => c.id));
A.chats = A.chats.concat(all.slice(0, AI_KEEP).filter(c => !have.has(c.id) && Array.isArray(c.msgs)));
A.chats.sort((a, b) => b.at - a.at);
A.loaded = true; A.loading = false;
if (S.view === 'ai') renderMain(true);
aiCall({ o: 'left' }).then(r => r.json()).then(j => { if (j && j.left) aiLeft(j.left); }).catch(() => {});
}
const aiCall = (body, signal) => fetch(AI_API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(Object.assign({ v: aiId() }, body)), credentials: 'omit', cache: 'no-store', signal });
function aiLeft(l) {
const A = aiS();
A.left = Object.assign({}, A.left || {}, ...Object.keys(l).filter(k => l[k] != null).map(k => ({ [k]: l[k] })));
aiPaintUse();
}
// when Cloudflare's free allowance comes back (midnight UTC), in the student's own time
function aiBack() {
const d = new Date(); d.setUTCHours(24, 0, 0, 0);
const t = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
return 'at ' + t + (d.toDateString() !== new Date().toDateString() ? ' tomorrow' : ' today');
}
function aiErrText(m) {
const pic = !!m.pic;
return ({
out: 'Classboard AI has used up the free AI it shares with everyone for now. It comes back a little at a time over the next few hours, so try again later.',
you: pic ? `You’ve made all ${AI_LIMIT.p} of today’s pictures. You can make more ${aiBack()}.` : `You’ve used all ${AI_LIMIT.c} of today’s messages. You get more ${aiBack()}.`,
net: `Your network has used up today’s AI. It’s back ${aiBack()}.`,
busy: 'The AI is really busy right now. Try again in a minute.',
big: 'That was too much to send at once. Try fewer photos, or a shorter file.',
setup: 'Classboard AI isn’t set up yet.',
blocked: m.why || 'That picture isn’t something Classboard can make. Try a different idea!',
offline: 'You’re offline. Check your internet and try again.',
stopped: 'Stopped.',
cut: 'The answer got cut off. Try again.'
})[m.e] || 'Something went wrong. Try again.';
}
const aiNote = () => 'Classboard AI can make mistakes, so check important answers.';
// Usage limits, like Claude's: a ring by the send button fills up as today's messages get used, and opens a panel
// with how many messages and pictures are left out of the day's amount. They reset every day at 00:00 UTC.
function aiUse() {
const l = aiS().left || {};
const used = k => l[k] == null ? 0 : Math.max(0, Math.min(100, Math.round((AI_LIMIT[k] - l[k]) / AI_LIMIT[k] * 100)));
return { c: used('c'), p: used('p') };
}
function aiResetAt() {
const d = new Date(); d.setUTCHours(24, 0, 0, 0);
const t = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
return d.toDateString() === new Date().toDateString() ? 'Resets at ' + t : 'Resets ' + d.toLocaleDateString([], { weekday: 'short' }) + ' ' + t;
}
const aiUseCol = v => v >= 100 ? 'var(--bad)' : v >= 80 ? 'var(--wn)' : 'var(--ac)';
const aiLeftOf = k => { const l = aiS().left || {}; return l[k] == null ? null : l[k]; };
function aiRing() {
const A = aiS(), v = aiUse().c, n = aiLeftOf('c'), C = 2 * Math.PI * 7;
return `<button class="aiuse${A.use ? ' on' : ''}" data-act="aiuse" data-tip="Usage limits" aria-label="Usage limits${n == null ? '' : `, ${n} of ${AI_LIMIT.c} messages left today`}" aria-expanded="${!!A.use}"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7" fill="none" stroke="var(--p3)" stroke-width="2.6"/>${v ? `<circle cx="10" cy="10" r="7" fill="none" stroke="${aiUseCol(v)}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="${(C * v / 100).toFixed(2)} ${C.toFixed(2)}" transform="rotate(-90 10 10)"/>` : ''}</svg></button>`;
}
function aiUsePanel() {
const u = aiUse();
const row = (name, k) => { const n = aiLeftOf(k); return `<div class="aiur"><div class="aiul"><span>${name}</span><span class="sub">${n == null ? `${AI_LIMIT[k]} a day` : `${n} of ${AI_LIMIT[k]} left`}<b>${n == null ? '—' : u[k] + '%'}</b></span></div><div class="aiub"><i style="width:${u[k]}%;background:${aiUseCol(u[k])}"></i></div></div>`; };
return `<div class="aiusep" role="dialog" aria-label="Usage limits"><div class="aiuh"><span>Usage limits</span><span>${aiResetAt()}</span></div>${row('Messages', 'c')}${row('Pictures', 'p')}<p class="aiun">Long messages, like ones with a file, a study guide or Think harder, count as more than one.</p></div>`;
}
function aiPaintUse() {
const r = aiEl('.aiuse'), p = aiEl('.aiusep');
if (r) r.outerHTML = aiRing();
if (p) p.outerHTML = aiUsePanel();
}
function aiUseOpen(on) {
const A = aiS();
A.use = on;
if (on && Date.now() - (A.useAt || 0) > 1e4) { A.useAt = Date.now(); aiCall({ o: 'left' }).then(r => r.json()).then(j => { if (j && j.left) aiLeft(j.left); }).catch(() => {}); }
renderMain(true);
}
// LaTeX the model slips in anyway, turned into plain text math (never inside code)
const AI_SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
const AI_SUB = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
const AI_SYM = { times: '×', cdot: '·', div: '÷', pm: '±', mp: '∓', le: '≤', leq: '≤', ge: '≥', geq: '≥', neq: '≠', ne: '≠', approx: '≈', pi: 'π', theta: 'θ', alpha: 'α', beta: 'β', gamma: 'γ', Delta: 'Δ', delta: 'δ', infty: '∞', degree: '°', circ: '°', rightarrow: '→', to: '→', Rightarrow: '⇒', leftarrow: '←', sigma: 'σ', Sigma: 'Σ', mu: 'μ', lambda: 'λ', omega: 'ω', Omega: 'Ω', phi: 'φ', angle: '∠', perp: '⊥', parallel: '∥', cong: '≅', sim: '∼', therefore: '∴', sqrt: '√' };
function aiMath(s) {
return s.replace(/\$\$([\s\S]+?)\$\$/g, '$1').replace(/\$(?=\S)([^$\n]*?[\\^_=][^$\n]*?)(?<=\S)\$/g, '$1').replace(/\\\(|\\\)|\\\[|\\\]/g, '')
.replace(/\\[dt]?frac\{([^{}]+)\}\{([^{}]+)\}/g, (m, a, b) => (/^[\w.]+$/.test(a) ? a : '(' + a + ')') + '/' + (/^[\w.]+$/.test(b) ? b : '(' + b + ')'))
.replace(/\\sqrt\{([^{}]+)\}/g, '√($1)').replace(/\\(?:text|mathrm|mathbf|operatorname|textbf)\{([^{}]*)\}/g, '$1')
.replace(/\^\{?(-?\d+)\}?/g, (m, d) => [...d].map(c => AI_SUP[c]).join('')).replace(/\^\{([^{}]+)\}/g, '^($1)')
.replace(/([A-Za-z)])_\{?(\d+)\}?/g, (m, a, d) => a + [...d].map(c => AI_SUB[c]).join(''))
.replace(/\\([A-Za-z]+)\b/g, (m, w) => AI_SYM[w] || m).replace(/\\left|\\right/g, '').replace(/\\[,;!]/g, ' ');
}
const aiNoPics = s => { let p; do { p = s; s = s.replace(/!\[[^\]]*\]\([^)]*\)/g, ''); } while (s !== p); return s; };
const aiMd = t => fvMd(aiNoPics(String(t || '')).split(/(```[\s\S]*?(?:```|$)|`[^`\n]*`)/).map((p, i) => i % 2 ? p : aiMath(p)).join('')).inner;
const aiAttHtml = (att, big) => {
const imgs = att.filter(a => a.k === 'img'), docs = att.filter(a => a.k === 'doc');
return (imgs.length ? `<div class="aiuatt">${imgs.map(a => `<img src="${esc(a.url)}" alt="${esc(a.name)}" data-act="ailb" title="${esc(a.name)}">`).join('')}</div>` : '') +
docs.map(a => `<div class="aidoc">${I.doc}<span class="grow"><b>${esc(a.name)}</b><span class="sub">${esc(a.info || '')}</span></span></div>`).join('');
};
function aiBody(m, last) {
if (m.img) return `<figure class="aiimg"><img src="${esc(m.img.url)}" alt="${esc(m.img.prompt)}" data-act="ailb"><figcaption><button class="lnk" data-act="aidl" data-id="${m.id}">${I.down} Download</button><button class="lnk" data-act="aiagain" data-id="${m.id}">${I.refresh} Make another</button></figcaption></figure>`;
let h = '';
if (m.pending && !m.t) h = `<div class="aiwait"><span class="aidots"><i></i><i></i><i></i></span>${m.pic ? 'Making your picture… this takes about 10 seconds' : m.th ? 'Thinking it through…' : esc(m.st || '')}</div>`;
else if (m.t) {
let k = 0, at = 0, i = 0, j = 0, x;
const t = m.t, parts = [];
AI_BLOCK_RE.lastIndex = 0;
while ((x = AI_BLOCK_RE.exec(t))) { if (x.index > at) parts.push(`<div class="aimd">${aiMd(t.slice(at, x.index))}</div>`); parts.push(/quiz/i.test(x[1]) ? aiQzCard(m, j++, aiQzParse(x[2])) : aiFcCard(m, i++, aiFcParse(x[2]))); at = x.index + x[0].length; if (++k > 5) break; }
if (at < t.length && t.slice(at).trim()) parts.push(`<div class="aimd">${aiMd(t.slice(at))}</div>`);
h = parts.join('');
}
if (m.cut && !m.pending) h += `<div class="aierr soft">The answer hit the length limit. Say “keep going” to get the rest.</div>`;
if (m.e === 'stopped' && !m.pending) h += `<div class="aistopped">Stopped</div>`;
else if (m.e && !m.pending) h += `<div class="aierr"><span class="grow">${esc(aiErrText(m))}</span>${last && !['you', 'net', 'out', 'setup', 'blocked'].includes(m.e) ? `<button class="btn sm" data-act="airetry">Try again</button>` : ''}</div>`;
if (!m.pending && m.t) h += `<div class="aitools"><button class="lnk" data-act="aicopy" data-id="${m.id}">${I.copy} Copy</button>${last ? `<button class="lnk" data-act="airetry">${I.refresh} Try again</button>` : ''}</div>`;
return h;
}
function aiMsg(m, last) {
if (m.r === 'u') return `<div class="aim u" data-aim="${m.id}">${aiAttHtml(m.att || [])}${m.t ? `<div class="aib">${esc(m.t)}</div>` : ''}</div>`;
return `<div class="aim a${last ? ' last' : ''}" data-aim="${m.id}"><div class="aiav">${I.ai}</div><div class="aibody">${aiBody(m, last)}</div></div>`;
}
function aiEmpty() {
return `<div class="aiempty"><div class="logo">${I.ai}</div><h3>What can I help with?</h3><p>Ask a question, attach a photo of your homework or a file, or make a picture.</p>
<div class="aisug">${AI_SUGS().map((x, i) => `<button data-act="aisug" data-i="${i}">${x.i}<span><b>${x.t}</b><span>${x.s}</span></span></button>`).join('')}</div>
<div class="sub wrap aiterms">Classboard AI can make mistakes, so check important answers. Keep it school-appropriate and don’t share personal info. Your chats stay in this browser.</div></div>`;
}
const aiCompAtts = () => aiS().att.map((a, i) => a.k === 'wait' ? `<div class="aiac doc"><span class="aispin"></span><span class="grow"><b>${esc(a.name)}</b><span class="sub">Reading…</span></span></div>`
: a.k === 'img' ? `<div class="aiac img"><img src="${a.url}" alt="${esc(a.name)}" title="${esc(a.name)}"><button class="x" data-act="aiattx" data-i="${i}" aria-label="Remove">×</button></div>`
: `<div class="aiac doc">${I.doc}<span class="grow"><b>${esc(a.name)}</b><span class="sub">${esc(a.info || '')}</span></span><button class="x" data-act="aiattx" data-i="${i}" aria-label="Remove">×</button></div>`).join('');
function aiCompBar() {
const A = aiS(), canvas = isCanvas && !LIB;
const tg = (act, on, icon, label, tip) => `<button class="aitg${on ? ' on' : ''}" data-act="${act}" data-tip="${tip}" aria-pressed="${on}">${icon}<span>${label}</span></button>`;
return `<button class="aiic" data-act="aiattach" data-tip="Attach photos or files">${I.clip}</button>` +
tg('aipic', A.pic, I.pic, 'Picture', 'Make a picture instead of a reply') +
(A.pic ? '' : tg('aithink', A.think, I.bulb, 'Think harder', 'Slower, but better at hard problems')) +
(canvas && !A.pic ? tg('aicanvas', A.canvas, I.book, 'Use my Canvas', 'Lets the AI see your to-dos, grades, calendar, announcements and assignments') : '') +
`<span class="grow"></span>` + aiRing() + (A.run ? `<button class="aisend stop" data-act="aistop" aria-label="Stop">${I.stop}</button>` : `<button class="aisend" data-act="aisend" aria-label="Send">${I.up}</button>`);
}
function aiComposer() {
const A = aiS();
return `<div class="aicomp"><div class="aibox${A.pic ? ' pic' : ''}${A.use ? ' useon' : ''}">${A.use ? aiUsePanel() : ''}<div class="aiatts">${aiCompAtts()}</div>${A.attErr ? `<div class="aiaerr">${esc(A.attErr)}</div>` : ''}<textarea class="aiin" data-aiin data-keep="aiin" rows="1" placeholder="${A.pic ? 'Describe the picture you want…' : 'Ask anything, or attach a photo or file…'}">${esc(A.draft)}</textarea><div class="aibar">${aiCompBar()}</div></div><div class="ainote">${aiNote()}</div><input type="file" data-aifile multiple hidden accept="image/*,.pdf,.doc,.docx,.rtf,.odt,.pptx,.odp,.xlsx,.xls,.ods,.csv,.tsv,.txt,.md,.html,.htm,.json,.xml,.epub,.js,.py,.java,.c,.cpp,.cs,.ts,.css,.sql"></div>`;
}
function vAi() {
const A = aiS();
if (!A.loaded) aiInit();
const ch = aiCur(), msgs = ch ? ch.msgs : [];
const hist = A.hist ? `<div class="aihbg" data-act="aihist"></div><div class="aihist">${A.chats.length ? A.chats.map(c => `<div class="aihr${c.id === A.cur ? ' on' : ''}"><button class="go" data-act="aichat" data-id="${c.id}"><b>${esc(c.title || 'New chat')}</b><span class="sub">${esc(fmtDue(new Date(c.at).toISOString()))}</span></button><button class="del${A.delArm === c.id ? ' arm' : ''}" data-act="aidel" data-id="${c.id}">${A.delArm === c.id ? 'Delete?' : I.x}</button></div>`).join('') : empty('No chats yet.')}</div>` : '';
return `<div class="aiw"><div class="aitop"><button class="btn sm" data-act="aihist">${I.hist} Chats</button><div class="aitt">${esc(ch ? ch.title || 'New chat' : '')}</div><button class="btn sm" data-act="ainew">${I.plus} New chat</button></div>${hist}${A.use ? '<div class="aihbg" data-act="aiuse"></div>' : ''}
<div class="aimsgs"><div class="aicol">${!A.loaded && !msgs.length ? '<div class="spin"></div>' : msgs.length ? msgs.map((m, i) => aiMsg(m, i === msgs.length - 1)).join('') : aiEmpty()}</div></div>${aiComposer()}</div>`;
}
const aiEl = sel => S.view === 'ai' && !S.downShown ? root.querySelector(sel) : null;
const aiAtBottom = () => { const b = aiEl('.aimsgs'); return !b || b.scrollHeight - b.scrollTop - b.clientHeight < 80; };
function aiScroll(force) {
const b = aiEl('.aimsgs');
if (!b) return;
const go = () => { b.scrollTop = b.scrollHeight; };
go();
const end = b.scrollHeight;
b.querySelectorAll('img').forEach(im => { if (!im.complete) im.addEventListener('load', () => { if (force || b.scrollTop + b.clientHeight >= end - 80) go(); }, { once: true }); });
}
function aiGrow() { const t = aiEl('[data-aiin]'); if (!t) return; t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight + 2, 220) + 'px'; }
function aiAfter(y) {
const b = aiEl('.aimsgs');
if (b) { if (y == null) aiScroll(true); else b.scrollTop = y; }
aiGrow();
}
const aiFocus = () => { const t = aiEl('[data-aiin]'); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } };
function aiPaintList() {
const b = aiEl('.aicol'), ch = aiCur();
if (!b) return;
const msgs = ch ? ch.msgs : [];
b.innerHTML = msgs.length ? msgs.map((m, i) => aiMsg(m, i === msgs.length - 1)).join('') : aiEmpty();
const tt = aiEl('.aitt');
if (tt) tt.textContent = ch ? ch.title || 'New chat' : '';
}
function aiPaintMsg(m) {
const ch = aiCur();
if (!ch || !ch.msgs.includes(m)) return;
const el = aiEl(`[data-aim="${m.id}"] .aibody`);
if (!el) return aiPaintList();
const stick = aiAtBottom();
el.innerHTML = aiBody(m, ch.msgs[ch.msgs.length - 1] === m);
if (stick) aiScroll();
}
let aiRaf = 0;
const aiPaintSoon = m => { if (!aiRaf) aiRaf = requestAnimationFrame(() => { aiRaf = 0; aiPaintMsg(m); }); };
function aiPaintComp() {
const box = aiEl('.aibox');
if (!box) return;
const A = aiS();
box.classList.toggle('pic', A.pic);
box.classList.toggle('useon', !!A.use);
box.querySelector('.aiatts').innerHTML = aiCompAtts();
let er = box.querySelector('.aiaerr');
if (A.attErr && !er) { er = document.createElement('div'); er.className = 'aiaerr'; box.querySelector('.aiatts').after(er); }
if (er) { if (A.attErr) er.textContent = A.attErr; else er.remove(); }
box.querySelector('.aibar').innerHTML = aiCompBar();
const t = box.querySelector('[data-aiin]');
t.placeholder = A.pic ? 'Describe the picture you want…' : 'Ask anything, or attach a photo or file…';
const n = aiEl('.ainote');
if (n) n.innerHTML = aiNote();
}
// ---- reading attachments
const aiJpeg = cv => { let q = .86, u = cv.toDataURL('image/jpeg', q); while (u.length > 1.1e6 && q > .4) { q -= .12; u = cv.toDataURL('image/jpeg', q); } return u; };
async function aiShrink(blob, max) {
max = max || 1400;
let src = null, w = 0, h = 0, url = null;
try { src = await createImageBitmap(blob); w = src.width; h = src.height; }
catch (e) {
url = URL.createObjectURL(blob);
src = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('Couldn’t open that picture.')); im.src = url; }).finally(() => setTimeout(() => URL.revokeObjectURL(url), 1000));
w = src.naturalWidth || 1200; h = src.naturalHeight || 900;
}
const s = Math.min(1, max / Math.max(w, h)), cv = document.createElement('canvas');
cv.width = Math.max(1, Math.round(w * s)); cv.height = Math.max(1, Math.round(h * s));
const c = cv.getContext('2d');
c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.drawImage(src, 0, 0, cv.width, cv.height);
if (src.close) src.close();
return aiJpeg(cv);
}
function aiText(html) {
const d = new DOMParser().parseFromString(html || '', 'text/html');
d.querySelectorAll('script,style,noscript,template,head').forEach(x => x.remove());
d.querySelectorAll('br').forEach(x => x.replaceWith('\n'));
d.querySelectorAll('li').forEach(x => x.prepend('• '));
d.querySelectorAll('td,th').forEach(x => x.append('\t'));
d.querySelectorAll('p,div,li,tr,h1,h2,h3,h4,h5,h6,section,article,table,pre,blockquote,dt,dd,figcaption,header,footer').forEach(x => x.append('\n'));
return (d.body ? d.body.textContent : '').replace(/ /g, ' ').replace(/[ \t]+\n/g, '\n').replace(/[ ]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
}
function aiDocAtt(name, text, pages, max = AI_DOC_MAX) {
const cut = text.length > max, t = cut ? text.slice(0, max) : text, words = (t.match(/\S+/g) || []).length;
return { k: 'doc', name, text: t, info: (pages ? pages + ' page' + (pages === 1 ? '' : 's') + ' · ' : '') + words.toLocaleString() + ' words' + (cut ? ' (the first part)' : '') };
}
let aiPdfLib = null;
const aiPdfjs = () => aiPdfLib || (aiPdfLib = import(AI_PDFJS + 'pdf.min.mjs').then(m => { m.GlobalWorkerOptions.workerSrc = AI_PDFJS + 'pdf.worker.min.mjs'; return m; }).catch(() => { aiPdfLib = null; throw new Error('Couldn’t load the PDF reader. Check your internet and try again.'); }));
async function aiPdf(buf, name) {
const lib = await aiPdfjs();
let doc;
try { doc = await lib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise; }
catch (e) { throw new Error(/password/i.test(e && e.name || '') ? name + ' is locked with a password.' : 'Couldn’t open ' + name + '.'); }
try {
const n = doc.numPages, parts = [];
let chars = 0;
for (let p = 1; p <= Math.min(n, 200) && chars < AI_DOC_MAX; p++) {
const tc = await (await doc.getPage(p)).getTextContent();
let s = '', y0 = null;
tc.items.forEach(it => {
if (typeof it.str !== 'string') return;
const y = it.transform ? it.transform[5] : y0;
if (y0 != null && Math.abs(y - y0) > 2 && !s.endsWith('\n')) s += '\n';
else if (s && !/\s$/.test(s) && it.str && !/^\s/.test(it.str)) s += ' ';
s += it.str;
if (it.hasEOL) s += '\n';
y0 = y;
});
s = s.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
parts.push(s); chars += s.length;
}
const real = parts.join('').replace(/\s/g, '').length;
if (real >= Math.min(300, 80 * parts.length)) return aiDocAtt(name, parts.map((s, i) => n > 1 ? `[Page ${i + 1}]\n${s}` : s).join('\n\n'), n);
// a scan (pictures of pages): send the first pages as pictures instead
const out = [];
for (let p = 1; p <= Math.min(n, 4); p++) {
const page = await doc.getPage(p), v1 = page.getViewport({ scale: 1 }), vp = page.getViewport({ scale: Math.min(3, 1500 / Math.max(v1.width, v1.height)) });
const cv = document.createElement('canvas');
cv.width = Math.round(vp.width); cv.height = Math.round(vp.height);
const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height);
await page.render({ canvasContext: c, viewport: vp }).promise;
out.push({ k: 'img', name: name + (n > 1 ? ' (page ' + p + ')' : ''), url: aiJpeg(cv) });
}
if (n > 4) aiS().attErr = name + ' is a scan, so only its first 4 pages were added as pictures.';
return out;
} finally { doc.destroy(); }
}
async function aiRead(f) {
const name = f.name || 'Pasted image.png', type = (f.type || '').toLowerCase(), e = extOf(name.toLowerCase());
if (/^(heic|heif)$/.test(e) || /heic|heif/.test(type)) throw new Error('iPhone HEIC photos can’t be read here. Take a screenshot of it, or share it as a JPG.');
if (f.size > 80e6) throw new Error(name + ' is too big (80 MB max).');
if (/^image\//.test(type) || /^(jpe?g|png|gif|webp|bmp|avif|svg|ico)$/.test(e)) return { k: 'img', name, url: await aiShrink(f) };
const buf = await f.arrayBuffer(), u = new Uint8Array(buf);
if (u[0] === 0x25 && u[1] === 0x50 && u[2] === 0x44 && u[3] === 0x46) return aiPdf(buf, name);
const out = await fileShow(buf, name, type).catch(() => null);
try {
if (out && out.html) { const t = aiText(out.html); if (t.replace(/\s/g, '').length) return aiDocAtt(name, t); }
if (out && out.as === 'image' && out.url) return { k: 'img', name, url: await aiShrink(await (await fetch(out.url)).blob()) };
} finally { if (out && out.url) URL.revokeObjectURL(out.url); }
throw new Error('Classboard AI can’t read ' + name + '. Try a photo, PDF, Word, PowerPoint, Excel or text file.');
}
async function aiAddFiles(files) {
const A = aiS();
A.attErr = '';
for (const f of files) {
if (A.att.length >= 10) { A.attErr = 'That’s the most files for one message.'; break; }
const slot = { k: 'wait', name: f.name || 'Pasted image' };
A.att.push(slot); aiPaintComp();
let got;
try { got = await aiRead(f); } catch (e) { got = null; A.attErr = (A.attErr ? A.attErr + ' ' : '') + (e.message || 'Couldn’t read ' + slot.name + '.'); }
const i = A.att.indexOf(slot);
if (i >= 0) A.att.splice(i, 1, ...(got ? [].concat(got) : []));
aiPaintComp();
}
stat('ai.file', files.length);
}
// ---- Everything else Classboard knows, for Classboard AI: the time, the bell schedule and which class is which
// period, study progress, and how Classboard itself works. It's all on this computer and short, so a summary goes
// with every message; the longer parts (the whole week's schedules, the guide to Classboard, game time) only go when
// a message is about them, to save the day's free AI allowance. Canvas things stay behind Use my Canvas (aiCtx).
const AI_WEEK_RE = /\b(schedules?|bell|block|late start|tomorrow|week|weekly|mondays?|tuesdays?|wednesdays?|thursdays?|fridays?|every day|each day|other lunch|(?:1st|2nd|first|second) lunch|homeroom|flex|ivision)\b/i;
const AI_HOW_RE = /\b(classboard|dashboard|sidebar|pages?|tabs?|buttons?|settings?|features?|versions?|updates?|updated|changelog|what'?s new|hall ?pass|links?|calendar app|google calendar|apple calendar|outlook|gpa|weighted|save code|sync|theme|dark mode|light mode|accent|text size|community|game library|my periods|bookmark|to-?do list|overview|hide grades)\b/i;
const AI_GAME_RE = /\b(games?|play|played|playing|gaming)\b/i;
const AI_NEWS_RE = /\b(versions?|updates?|updated|changelog|what'?s new|new in classboard|new features?)\b/i;
const AI_GUIDE = {
home: 'Overview: a hello with today’s date, average grade, estimated GPA (its Weighted switch adds +1 for AP and Honors classes), what’s due this week, how many are overdue, Up next, announcements from the last 3 weeks, classes and recent grades. The Classboard AI box is here too.',
todo: 'To-Do: Canvas to-dos grouped Overdue, Today, Next 7 days, Later and Done & submitted. They can type their own to-dos into the box at the top. Checking something off only hides it in Classboard; it doesn’t turn anything in on Canvas.',
grades: 'Grades: every class’s grade and teacher, average, GPA, highest and lowest class, and recently graded work. Clicking a class opens it.',
classes: 'Classes: a card per class with its grade and what’s late or due soon. Opening one shows its Overview, Modules, Announcements, Discussions, Pages, Quizzes, Files, Syllabus and People inside Classboard; assignments can be turned in and discussions replied to from there.',
calendar: 'Calendar: three weeks of due dates (done ones are faded). “Add to my calendar” puts every Canvas due date into Google, Apple or Outlook Calendar.',
schedule: 'Schedule: today’s bell schedule with a live countdown, the Mon · Thu · Fri, Tuesday and Wednesday schedules, a 1st lunch / 2nd lunch switch, and My periods, where they type which class is which period.',
hallpass: 'Hall Pass: opens the school’s hall pass site in its own window.',
study: 'Study: study guides, worksheets (some with answer keys) and practice tests for their classes, Continue studying, My flashcards, Community (practice quizzes and flashcards other students shared from Classboard AI), a way to request material for a class that has nothing yet, and a save code to move study progress to another computer.',
ai: 'AI (this chat): Use my Canvas, Think harder, pictures (the picture button or start with “Draw”), photos and files, flashcards, practice quizzes, Share + add to Study; assignment pages have Ask AI and Grade my work, study guides have Make a quiz.',
games: 'Games: the game library (search, Random, New this week, Jump back in). Games open inside Classboard or in a new tab.',
links: 'Links: other web addresses for the same Classboard website, to use if one gets blocked. Progress comes along.'
};
function aiSchedText(full) {
const now = new Date(), m = nowMin(now), dow = now.getDay(), L = [], lunch = S.lunch === 2 ? '2nd' : '1st';
const named = n => { const c = classFor(n); return c ? n + ' (' + c + ')' : n; };
const row = (p, live) => '- ' + named(p.name) + ': ' + hm(p.a) + '–' + ampm(p.b) + (!live ? '' : m >= p.b ? ', over' : m >= p.a ? ', NOW (' + span(p.b - m) + ' left)' : '');
const key = DAY_SCHED[dow], list = key ? periodsFor(key) : [];
const nextDay = () => { let d = 1; while (!DAY_SCHED[(dow + d) % 7]) d++; const k = DAY_SCHED[(dow + d) % 7]; return { k, day: d === 1 ? 'tomorrow (' + new Date(now.getTime() + DAY).toLocaleDateString('en-US', { weekday: 'long' }) + ')' : new Date(now.getTime() + d * DAY).toLocaleDateString('en-US', { weekday: 'long' }) }; };
if (key) {
L.push('Today’s bell schedule (' + SCHEDULES[key].name + ', ' + lunch + ' lunch):');
list.forEach(p => L.push(row(p, true)));
const st = dayStatus(now);
L.push('Right now: ' + st.label + ' (' + st.sub + ').');
}
if (!key || m >= list[list.length - 1].b) {
const n = nextDay();
L.push((key ? 'School is over for today. ' : 'No school today (' + now.toLocaleDateString('en-US', { weekday: 'long' }) + '). ') + 'Next school day is ' + n.day + ', ' + SCHEDULES[n.k].name + ' (' + lunch + ' lunch):');
periodsFor(n.k).forEach(p => L.push(row(p, false)));
}
if (full) {
const one = list => list.map(([n, a, b]) => named(n) + ' ' + hm(toMin(a)) + '–' + ampm(toMin(b))).join(', ');
L.push('Every bell schedule (the same each week):');
Object.keys(SCHEDULES).forEach(k => { const s = SCHEDULES[k]; L.push('- ' + s.name + ', ' + s.days + ': ' + one(s.first) + '; then with 1st lunch: ' + one(s.l1) + ', or with 2nd lunch: ' + one(s.l2) + '; then ' + one(s.last)); });
L.push('The student has ' + lunch + ' lunch (the switch on the Schedule page).');
}
const set = PERIOD_KEYS.filter(k => String(S.periods[k] || '').trim());
L.push(set.length ? 'Which class is which period (they set this in Schedule → My periods): ' + set.map(k => k + ' = ' + String(S.periods[k]).trim()).join(', ') + '.'
: 'They haven’t filled in My periods on the Schedule page' + (LIB ? ' (in Classboard on Canvas)' : '') + ', so Classboard doesn’t know which class is which period. If they ask, tell them to set it there.');
L.push('The bell schedule doesn’t know about holidays, breaks, assemblies or other special days.');
return L.join('\n');
}
function aiBoardStudy() {
const L = [], rd = recentDocs().slice(0, 4);
if (rd.length) L.push('Continue studying (study resources they opened last): ' + rd.map(x => x.p.name + ' (' + x.p.cls + ')').join('; ') + '.');
const qd = Object.entries(qzDone()).sort((a, b) => (b[1].at || 0) - (a[1].at || 0)).map(([id, r]) => [cmMeta(id), r]).filter(([x]) => x && x.k !== 'f').slice(0, 5);
if (qd.length) L.push('Community practice quizzes they took (best score, last score): ' + qd.map(([x, r]) => '"' + x.t + '" (' + x.c + '): best ' + r.b + '%, last ' + r.l + '%').join('; ') + '.');
const sets = fcSets();
L.push(sets.length ? 'They have ' + sets.length + ' flashcard set' + (sets.length === 1 ? '' : 's') + ' in My flashcards.' : 'They have no flashcard sets yet.');
return L.join('\n');
}
function aiGamesText() {
const name = id => { const p = PACK.find(x => x.id === id); return p ? p.name : String(id).split('/').pop().replace(/\.html?$/i, ''); };
const mins = ms => Math.round(ms / 6e4) + ' min';
const t = playStats(), all = Object.entries(store.get('playAll', {}) || {}).sort((a, b) => b[1] - a[1]).slice(0, 5);
const td = Object.entries(t.games || {}).sort((a, b) => b[1] - a[1]).slice(0, 5);
return 'Games: ' + (t.ms ? mins(t.ms) + ' played today (' + td.map(([id, ms]) => name(id) + ' ' + mins(ms)).join(', ') + ')' : 'none played today')
+ (all.length ? '; most played overall: ' + all.map(([id, ms]) => name(id) + ' ' + mins(ms)).join(', ') : '') + '. Classboard keeps this only on this computer.';
}
// The bell schedule, study progress and how-to guide only go with questions that need them (or the one right after),
// since they'd otherwise be sent with every message. The time, Canvas status and version line always go: they're short.
const AI_DAY_RE = /\b(class(?:es)?|periods?|\d(?:st|nd|rd|th) (?:period|hour|block)|lunch|passing|advisory|today|tonight|right now|next (?:class|period|block|bell)|what time|time is it|time left|how long|how much time|minutes? left|when (?:does|do|is)|school (?:starts?|ends?|over|out|day)|day off|early release|dismissal|weekend|bus)\b/i;
function aiBoard(ch, um, cv) {
const now = new Date(), L = [], prev = ch.msgs.filter(m => m.r === 'u' && m !== um).slice(-1)[0];
const text = um.t || '', cue = text + '\n' + (prev && prev.t || '');
L.push('It is ' + now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) + ', ' + ampm(Math.floor(nowMin(now))) + ' on the student’s computer.');
if (AI_DAY_RE.test(cue) || AI_WEEK_RE.test(cue)) L.push(aiSchedText(AI_WEEK_RE.test(text)));
const st = (AI_STUDY_RE.test(cue) || AI_HOW_RE.test(cue)) && aiBoardStudy();
if (st) L.push(st);
if (AI_GAME_RE.test(text)) L.push(aiGamesText());
L.push(cv ? 'Use my Canvas is on, so their Canvas info is below too.'
: LIB || !isCanvas ? 'Classboard is website-only. The Canvas bookmarklet is retired, so it can’t see their to-dos, grades, calendar or announcements.'
: 'Use my Canvas is off, so you can’t see their to-dos, grades, calendar or announcements. If they ask about those, tell them to turn on “Use my Canvas” (the button under the message box) and ask again.');
if (AI_HOW_RE.test(cue)) {
const pages = shownNav().map(n => AI_GUIDE[n[0]]).filter(Boolean);
L.push('How Classboard works. The sidebar pages:\n' + pages.map(p => '- ' + p).join('\n') + '\n- At the bottom of the sidebar: Settings (theme, accent colour, text size, animations, 12- or 24-hour clock, reset) and the Changelog. Classboard updates itself when a new version comes out.\nOnly describe what is listed here; if they ask about something Classboard doesn’t have, say so; they can request study material with the request box at the bottom of Study, or a game at the bottom of Games.');
}
L.push('Classboard version: v' + VERSION + '.' + (AI_NEWS_RE.test(text) ? ' Latest updates, newest first:\n' + CHANGELOG.slice(0, 4).map(([n, d, t]) => '- v' + verOf(n) + ' (' + d + '): ' + t).join('\n') : ''));
return L.join('\n\n');
}
// ---- sending
const AI_ANN_RE = /\b(announcements?|announced|posted|news|teacher (?:said|says|posted|wrote|sent)|message from)\b/i;
const AI_CAL_RE = /\b(calendar|next week|this week|month|weeks|weekend|mondays?|tuesdays?|wednesdays?|thursdays?|fridays?|saturdays?|sundays?|tomorrow|upcoming|coming up|later|plan|planner|due dates?|break)\b/i;
function aiCtx(text) {
text = text || '';
const now = Date.now(), soon = now + 14 * DAY, lines = [], s = stats(), byDue = (a, b) => new Date(a.due) - new Date(b.due);
const work = S.work.filter(x => x.due && status(x)[1] !== 'Done' && !x.submitted && new Date(x.due) < soon && (x.missing || new Date(x.due) > now - 2 * DAY)).sort(byDue).slice(0, 30);
lines.push('Due soon (next 2 weeks, not turned in yet):');
work.forEach(x => lines.push(`- ${x.title} (${x.courseName}): due ${fmtDue(x.due)}${x.missing ? ', MISSING' : ''}${x.points ? ', ' + x.points + ' points' : ''}`));
if (!work.length) lines.push('- nothing');
lines.push(`To-Do page counts: ${s.overdue.length} overdue, ${s.today.length} due today, ${s.week.length} due in the next 7 days.`);
const undated = S.work.filter(x => x.mine && x.open && !x.due);
if (undated.length) lines.push('Their own to-dos with no date: ' + undated.slice(0, 12).map(x => x.title).join('; ') + '.');
if (AI_CAL_RE.test(text)) {
const later = S.work.filter(x => x.due && x.open && new Date(x.due) >= soon).sort(byDue).slice(0, 25);
lines.push('Later (2 to 6 weeks out, from the Calendar):');
later.forEach(x => lines.push(`- ${x.title} (${x.courseName}): due ${new Date(x.due).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}${x.points ? ', ' + x.points + ' points' : ''}`));
if (!later.length) lines.push('- nothing on Canvas yet');
const fin = S.work.filter(x => x.due && !x.open && new Date(x.due) > now - DAY && new Date(x.due) < soon).sort(byDue).slice(0, 15);
if (fin.length) lines.push('Already turned in or checked off, due in the next 2 weeks: ' + fin.map(x => x.title + ' (' + x.courseName + ')').join('; ') + '.');
}
if (S.courses.length) {
lines.push('Their classes (teacher, current grade):');
S.courses.forEach(c => lines.push(`- ${c.name}${c.teachers && c.teachers.length ? ' (' + c.teachers.join(', ') + ')' : ''}: ${c.score == null ? (c.hidden ? 'grade hidden by the teacher' : 'no grade yet') : c.score + '%' + (c.grade ? ' (' + c.grade + ')' : '')}`));
}
if (s.avg != null) lines.push(`Average across graded classes: ${s.avg.toFixed(1)}%. Classboard’s estimated GPA: ${s.gpa.toFixed(2)} unweighted, ${s.gpaW.toFixed(2)} weighted (+1 for AP and Honors${s.boosted.length ? ': ' + s.boosted.map(c => c.name).join(', ') : '; none found'}). It’s an estimate from the class percentages, not the school’s official GPA.`);
const gs = S.grades.slice(0, 8);
if (gs.length) { lines.push('Recently graded:'); gs.forEach(g => lines.push(`- ${g.title} (${g.course ? g.course.name : ''}): ${fmtNum(g.score)}${g.points ? '/' + fmtNum(g.points) : ''}`)); }
if (S.ann.length) {
const full = AI_ANN_RE.test(text), as = S.ann.slice(0, full ? 10 : 4);
lines.push(full ? 'Announcements from the last 3 weeks, newest first:' : 'Latest announcements (titles only; ask about announcements for the text):');
as.forEach(a => lines.push(`- ${a.title} (${a.course ? a.course.name : ''}${a.author ? ', ' + a.author : ''}, ${new Date(a.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })})${full && a.text ? ': ' + a.text : ''}`));
}
return lines.join('\n');
}
// Every assignment in every class, with its instructions and rubric, so Classboard AI can help with any of them.
// Loaded from Canvas the first time the AI needs it and kept on this page for 15 minutes. Only the assignments a
// question is about go to the AI in full (instructions, rubric, rubric scores, teacher comments): sending all of
// them with every message would use up the day's free AI allowance fast.
let AI_ASG = null;
const AI_SUBS = {}, AI_CTX_MAX = 20000;
function aiAsgLoad() {
if (!isCanvas || LIB || !S.courses.length || !sidxMe()) return Promise.resolve(null);
const me = sidxMe();
if (AI_ASG && AI_ASG.me === me && (AI_ASG.run || Date.now() - AI_ASG.at < SIDX_AGE)) return AI_ASG.run || Promise.resolve(AI_ASG);
const st = { me, at: Date.now(), list: [], run: null }, todo = S.courses.slice();
const one = c => api('/api/v1/courses/' + c.id + '/assignments?per_page=100&include[]=submission&order_by=due_at', 6).catch(() => [])
.then(xs => (Array.isArray(xs) ? xs : []).forEach(a => { if (a && a.name && a.published !== false) st.list.push({ key: c.id + ':' + a.id, c, a }); }));
st.run = Promise.all([0, 1, 2].map(async () => { while (todo.length) await one(todo.shift()); })).then(() => { st.run = null; st.at = Date.now(); return st; });
AI_ASG = st;
return st.run;
}
// the student's own submission with rubric scores and comments (only fetched for assignments that were turned in or graded)
function aiSubOf(key, a) {
const sb = a.submission || {}, c = S.asgCache[key];
if (c && c.s && c.s.rubric_assessment !== undefined) return Promise.resolve(c.s);
if (!(sb.submitted_at || sb.score != null || sb.workflow_state === 'graded')) return Promise.resolve(sb);
const [cid, aid] = key.split(':');
return AI_SUBS[key] || (AI_SUBS[key] = api('/api/v1/courses/' + cid + '/assignments/' + aid + '/submissions/self?include[]=submission_comments&include[]=rubric_assessment').then(x => Object.assign({}, sb, x)).catch(() => { delete AI_SUBS[key]; return sb; }));
}
// one assignment written out for the AI: when it's due, how to turn it in, the instructions, the rubric, how the
// student did on each part and what the teacher said (no names: "Teacher" or "Student")
function aiAsgText(a, s, c) {
s = s || a.submission || {};
const pts = a.points_possible != null ? fmtNum(a.points_possible) : '';
const st = s.excused ? 'excused' : s.score != null ? 'graded, ' + fmtNum(s.score) + (pts ? '/' + pts : '') + (s.grade && !/^[\d.]+$/.test(String(s.grade)) ? ' (' + s.grade + ')' : '')
: s.missing ? 'MISSING, not turned in' : s.submitted_at ? 'turned in ' + fmtDue(s.submitted_at) : 'not turned in yet';
const L = ['### ' + a.name + (c ? ' (' + c.name + ')' : ''),
'Due: ' + (a.due_at ? fmtDue(a.due_at) : 'no due date') + (a.lock_at ? ', closes ' + fmtDue(a.lock_at) : '') + (pts ? ' · ' + pts + ' points' : '') + ' · Status: ' + st + (s.late ? ' (late)' : '')];
const kinds = { online_upload: 'file upload', online_text_entry: 'typing in a text box', online_url: 'a website link', online_quiz: 'a Canvas quiz', discussion_topic: 'a discussion post', media_recording: 'an audio or video recording', on_paper: 'on paper', external_tool: 'an outside tool', student_annotation: 'marking up a document' };
const how = (a.submission_types || []).filter(t => t !== 'none' && t !== 'not_graded').map(t => (kinds[t] || t.replace(/_/g, ' ')) + (t === 'online_upload' && (a.allowed_extensions || []).length ? ' (' + a.allowed_extensions.join(', ') + ')' : ''));
if (how.length) L.push('Turn in by: ' + how.join(', '));
const desc = aiText(cleanHtml(a.description || '')).trim();
L.push('Instructions:\n' + (desc ? (desc.length > 6000 ? desc.slice(0, 6000) + '…' : desc) : '(none written in Canvas)'));
if ((a.rubric || []).length) {
const ra = s.rubric_assessment || {}, total = a.rubric.reduce((t, cr) => t + (cr.points || 0), 0);
L.push('Rubric (' + fmtNum(total) + ' points):');
a.rubric.forEach(cr => {
const r = ra[cr.id] || {};
L.push('- ' + (cr.description || 'Criterion') + ' (' + fmtNum(cr.points || 0) + ' pts)' + (cr.long_description ? ': ' + String(cr.long_description).replace(/\s+/g, ' ').trim() : ''));
(cr.ratings || []).forEach(rt => L.push('  • ' + fmtNum(rt.points) + ' pts: ' + (rt.description || '') + (rt.long_description ? ', ' + String(rt.long_description).replace(/\s+/g, ' ').trim() : '')));
if (r.points != null || r.comments) L.push('  → The student got ' + (r.points != null ? fmtNum(r.points) : '?') + '/' + fmtNum(cr.points || 0) + (r.comments ? '. Teacher: "' + String(r.comments).trim() + '"' : ''));
});
}
const body = s.body ? aiText(cleanHtml(s.body)).trim() : '', files = (s.attachments || []).map(f => f && f.display_name).filter(Boolean);
if (body) L.push('What the student typed in for this assignment:\n' + (body.length > 5000 ? body.slice(0, 5000) + '…' : body));
if (files.length) L.push('Files the student turned in: ' + files.join(', ') + ' (to grade them, the student can attach them to the chat)');
const me = S.me && S.me.id, cms = (s.submission_comments || []).filter(m => m && m.comment).slice(-8);
if (cms.length) L.push('Comments on the submission:\n' + cms.map(m => '- ' + (me != null && m.author_id === me ? 'Student' : 'Teacher') + ': ' + String(m.comment).trim()).join('\n'));
const t = L.join('\n');
return t.length > 9000 ? t.slice(0, 9000) + '…' : t;
}
// which assignments a message is about. Words of an assignment's name that few assignments share count most, so
// "help with my dbq" finds "Unit 3 DBQ Essay"; naming the class ("bio lab") favours that class.
const AI_ASK_WORDS = new Set(['help', 'what', 'whats', 'when', 'how', 'does', 'need', 'about', 'due', 'this', 'that', 'next', 'week', 'today', 'tonight', 'tomorrow', 'assignment', 'assignments', 'homework', 'class', 'rubric', 'points', 'grade', 'can', 'you', 'please', 'should', 'have', 'did', 'get', 'got', 'why', 'work', 'with', 'from', 'it', 'me', 'i', 'im', 'do']);
const AI_CUE_RE = /\b(my|help|rubric|due|points?|grades?|graded|score|assignment|quiz|test|essay|lab|worksheet|project|hw|homework|turn|submit|finish|lose|lost|teacher|instructions)\b/;
// words that say what kind of thing it is ("quiz", "unit", "study guide"), not what it's about: they can match, but
// they're never enough on their own to pick something
const AI_KIND_WORDS = new Set(['unit', 'units', 'module', 'chapter', 'topic', 'week', 'lesson', 'section', 'part', 'quiz', 'quizzes', 'test', 'exam', 'final', 'practice', 'review', 'study', 'guide', 'worksheet', 'notes', 'slides', 'vocab', 'vocabulary', 'key', 'answer', 'answers', 'homework', 'assignment', 'project', 'lab', 'essay', 'reading', 'packet', 'sheet']);
function aiPickAsg(text, list, o = {}) {
text = String(text || '').replace(/\b(quiz|test|drill)\s+(me|us)\b/gi, ' ');
const Q = smPrep(text), qw = Q.w.filter(t => !SM_SKIP.has(t) && !AI_ASK_WORDS.has(t));
if (!qw.length || !list.length) return [];
const QF = { w: qw, c: qw.join(''), i: '' }, cue = o.cue === true || (o.cue instanceof RegExp ? o.cue : AI_CUE_RE).test(Q.n), now = Date.now();
const isNum = t => /^\d+$/.test(t), numsOf = n => smPrep(n).w.filter(isNum), qn = qw.filter(isNum);
// a class counts as named when a word matches, but "algebra 1" never means Algebra 2
const classes = o.classes || S.courses.map(c => ({ id: c.id, n: c.name + ' ' + (c.course_code || '') }));
const named = classes.filter(c => { const C = smPrep(c.n), cn = C.w.filter(isNum); if (qn.length && cn.length && !cn.some(w => qn.includes(w))) return false; return qw.some(t => t.length > 2 && C.w.some(w => w.length > 2 && (w.startsWith(t) || t.startsWith(w)))); });
const cls = new Set(named.map(c => c.id)), clsWords = new Set(classes.flatMap(c => smPrep(c.n).w));
// numbers that name a class ("algebra 2") aren't unit numbers; the rest have to agree, so "unit 4" never picks Unit 3
const cnums = new Set(named.flatMap(c => numsOf(c.n))), qnum = qn.filter(t => !cnums.has(t)), nums = qnum.length > 0;
const clsNums = new Map(classes.map(c => [c.id, numsOf(c.n)]));
const df = new Map(), names = list.map(x => { const w = [...new Set(smPrep(x.a.name).w.filter(t => !SM_SKIP.has(t)))]; w.forEach(t => df.set(t, (df.get(t) || 0) + 1)); return w; });
const n = list.length, rare = t => t.length > 2 && !isNum(t) && !AI_KIND_WORDS.has(t) && !clsWords.has(t) && df.get(t) <= Math.max(2, n * .02), common = t => n > 20 && df.get(t) > n * .15;
const out = [];
list.forEach((x, i) => {
const own = clsNums.get(x.c.id) || [], nn = names[i].filter(t => isNum(t) && !own.includes(t));
if (qnum.length && nn.length && !nn.some(t => qnum.includes(t))) return;
let all = 0, got = 0, strong = false, real = false, kind = false, kstrong = false;
names[i].forEach(t => {
let fit = smWord(t, QF);
if (fit < .85 && t.length > 3) qw.forEach(q => { if (q.length > 2 && t.startsWith(q)) fit = Math.max(fit, q.length >= 4 ? .85 : .7); });
// numbers the question doesn't have, and words most assignments share ("unit"), don't count against a name
if (fit < .5 && ((isNum(t) && !nums) || common(t))) return;
const idf = Math.log(1 + n / df.get(t));
all += idf;
if (fit >= .5) { got += idf * fit; if (fit >= .7 && rare(t)) strong = true; if (!AI_KIND_WORDS.has(t) && !clsWords.has(t)) real = true; else if (AI_KIND_WORDS.has(t)) { kind = true; if (fit >= .7 && df.get(t) <= Math.max(2, n * .02)) kstrong = true; } }
});
// it has to match something besides "quiz" or the class name: a topic word, the right unit number, or a kind of
// work in the class the message names ("bio lab")
if (!got || !(real || (kind && cls.has(x.c.id)))) return;
const ratio = got / all, inCls = cls.has(x.c.id);
// "bio lab": the one lab in the class the message names
if (kstrong && inCls) strong = true;
// a question that doesn't sound like it's about an assignment ("explain photosynthesis") has to name nearly all of one
if (ratio >= (!cue ? .8 : inCls ? .3 : .5) || (cue && strong && ratio >= .2)) {
const away = x.a.due_at ? Math.abs(new Date(x.a.due_at) - now) / DAY : 999;
out.push({ key: x.key, c: x.c.id, sc: got * ratio * (strong ? 1.5 : 1) * (inCls ? 1.6 : cls.size ? .6 : 1) * (away < 10 ? 1.3 : away < 30 ? 1.1 : 1) });
}
});
out.sort((a, b) => b.sc - a.sc);
const keep = out.filter(x => x.sc >= out[0].sc * .4).slice(0, 3);
return o.scored ? keep : keep.map(x => x.key);
}
const aiNamedClasses = text => {
const qw = smPrep(text).w.filter(t => !SM_SKIP.has(t) && !AI_ASK_WORDS.has(t)), qn = qw.filter(t => /^\d+$/.test(t));
return S.courses.filter(c => { const C = smPrep(c.name + ' ' + (c.course_code || '')), cn = C.w.filter(w => /^\d+$/.test(w)); if (qn.length && cn.length && !cn.some(w => qn.includes(w))) return false; return qw.some(t => t.length > 2 && C.w.some(w => w.length > 2 && (w.startsWith(t) || t.startsWith(w)))); });
};
const AI_DUE_RE = /\b(due|this week|tomorrow|tonight|today|upcoming|coming up|missing|late|work on|to-?do|homework|hw|assignments?|rubric)\b/i;
// "Grade math": what each score on an assignment would make the class grade, worked out like Canvas does (only graded
// work counts, categories weighted when the class weights them, dropped low scores), then lined up with the grade
// Canvas shows. Sent with questions about grades so the AI answers "what if I get a 40?" with real numbers.
const AI_GRP = {}, AI_GRADE_RE = /\b(grades?|graded|grading|scores?|points?|pts|percent|percentage|what if|meets?|meeting|passing|pass|fail|failing|letter|average|gpa)\b|%|\b(an?|get|got|keep|reach|need) [abcdf][+-]?(?=$|[\s.,!?])|\bwould\b[^.?!]{0,60}\b(get|earn|receive)\b|\bhow (did|would|will) i do\b/i;
function aiGroups(cid) {
return AI_GRP[cid] || (AI_GRP[cid] = api('/api/v1/courses/' + cid + '/assignment_groups?per_page=100', 2).then(x => Array.isArray(x) ? x : []).catch(() => { delete AI_GRP[cid]; return []; }));
}
function aiCalc(c, list, groups, key, w) {
const G = new Map(groups.map(g => [String(g.id), { g, xs: [] }]));
list.forEach(x => {
const a = x.a, sb = a.submission || {};
if (x.c.id !== c.id || a.omit_from_final_grade || a.grading_type === 'not_graded') return;
const sc = x.key === key ? w : sb.excused ? null : sb.score;
if (sc == null) return;
const id = String(a.assignment_group_id);
if (!G.has(id)) G.set(id, { g: {}, xs: [] });
G.get(id).xs.push({ s: +sc, p: +a.points_possible || 0, id: String(a.id) });
});
let E = 0, P = 0, ws = 0, wt = 0;
G.forEach(({ g, xs }) => {
const r = g.rules || {}, keep = new Set((r.never_drop || []).map(String));
const can = xs.filter(y => y.p > 0 && !keep.has(y.id)).sort((a, b) => a.s / a.p - b.s / b.p);
const lo = Math.min(r.drop_lowest | 0, Math.max(0, can.length - 1)), hi = Math.min(r.drop_highest | 0, Math.max(0, can.length - lo - 1));
const drop = new Set(can.slice(0, lo).concat(hi ? can.slice(can.length - hi) : []));
let e = 0, p = 0;
xs.forEach(y => { if (!drop.has(y)) { e += y.s; p += y.p; } });
E += e; P += p;
if (p > 0) { const gw = +g.group_weight || 0; ws += e / p * gw; wt += gw; }
});
if (c.weighted) return wt > 0 ? ws / Math.min(100, wt) * 100 : null;
return P > 0 ? E / P * 100 : null;
}
const aiPct = v => fmtNum(Math.round(v * 10) / 10) + '% ' + letterOf(v)[1];
async function aiGradeMath(keys, list) {
const xs = keys.map(k => list.find(y => y.key === k)).filter(Boolean), out = [];
for (const c of S.courses.filter(c => xs.some(x => x.c.id === c.id))) {
if (c.hidden) { out.push(c.name + ' hides its total grade in Canvas, so there is no class grade math for it.'); continue; }
const groups = await Promise.race([aiGroups(c.id), new Promise(r => setTimeout(() => r([]), 4000))]);
const now = aiCalc(c, list, groups, null), shown = c.score != null ? +c.score : null;
const off = now != null && shown != null ? shown - now : 0;
const gw = c.weighted ? groups.filter(g => +g.group_weight).map(g => g.name + ' ' + fmtNum(+g.group_weight) + '%') : [];
const H = ['Grade math for ' + c.name + ': ' + (shown != null ? 'Canvas shows ' + aiPct(shown) + ' now. ' : now == null ? 'Nothing is graded in this class yet, so for now the class grade would be just this work. ' : '')
+ (gw.length ? 'The grade is weighted by category: ' + gw.join(', ') + '.' : 'The grade is total points earned out of total points.')
+ (Math.abs(off) > 1.5 ? ' Classboard’s own math came out ' + aiPct(now) + ', so the teacher has settings it can’t see (like grading periods); the numbers below are lined up with Canvas, so call them close estimates.' : '')];
xs.filter(x => x.c.id === c.id).forEach(x => {
const a = x.a, P = +a.points_possible || 0, sb = a.submission || {}, nm = '"' + a.name + '"';
if (a.omit_from_final_grade || a.grading_type === 'not_graded') return H.push('- ' + nm + ' does not count toward the class grade.');
if (!P) return H.push('- ' + nm + ' is worth 0 points, so any points on it are extra credit.');
const g = v => { const r = aiCalc(c, list, groups, x.key, v); return r == null ? null : r + off; };
const top = g(P), bot = g(0);
if (top == null) return;
const grp = groups.find(y => String(y.id) === String(a.assignment_group_id));
const pts = v => fmtNum(Math.round(v * 10) / 10) + '/' + fmtNum(P);
const rows = [1, .9, .8, .7, .6, .5, 0].map(f => pts(P * f) + ' → ' + aiPct(g(P * f)));
const need = [];
let over = null;
LETTERS.forEach(([cut, lt]) => {
if (cut < 0) return;
if (top < cut - 1e-9) { over = lt + ' (' + cut + '%)'; return; }
if (bot >= cut) return;
let lo = 0, hi = Math.ceil(P);
while (lo < hi) { const m = (lo + hi) >> 1; if (g(m) >= cut - 1e-9) hi = m; else lo = m + 1; }
need.push(lt + ' (' + cut + '%) needs at least ' + pts(Math.min(lo, P)));
});
H.push('- ' + nm + ' (' + fmtNum(P) + ' pts' + (grp ? ', in "' + grp.name + '"' + (c.weighted && +grp.group_weight ? ', ' + fmtNum(+grp.group_weight) + '% of the grade' : '') : '')
+ (sb.excused ? '; excused now' : sb.score != null ? '; graded ' + pts(+sb.score) + ' now, so these are what a regrade or redo would do' : '; not graded yet') + '). Class grade with each score: ' + rows.join(' · ') + '.'
+ (need.length ? ' To get a class grade of ' + need.slice(0, 6).join('; ') + '.' : '') + (over ? ' ' + over + ' isn’t reachable with this assignment alone.' : ''));
});
out.push(H.join('\n'));
}
return out.join('\n\n');
}
// what goes with a message when "Use my Canvas" is on: the short summary, then the assignments it's about in full
async function aiCtxFor(ch, um) {
const text = um.t || '', base = aiCtx(text);
const st = await Promise.race([aiAsgLoad(), new Promise(r => setTimeout(() => r(null), 8000))]).catch(() => null);
const list = st && st.list || [];
if (!list.length) return base;
const shown = new Set(ch.msgs.flatMap(m => (m.att || []).filter(a => a.asg).map(a => a.asg)));
const picks = aiPickAsg(text, list).filter(k => !shown.has(k));
ch.asgs = [...new Set(picks.concat(ch.asgs || []))].filter(k => !shown.has(k)).slice(0, 4);
let keys = ch.asgs.slice(0, 3);
if (!picks.length && !shown.size && AI_DUE_RE.test(text)) {
const now = Date.now();
list.filter(x => { const sb = x.a.submission || {}, d = x.a.due_at ? new Date(x.a.due_at).getTime() : 0; return d && !sb.submitted_at && sb.score == null && !sb.excused && (d > now - DAY || sb.missing) && d < now + 7 * DAY; })
.sort((a, b) => new Date(a.a.due_at) - new Date(b.a.due_at)).slice(0, 3).forEach(x => { if (keys.length < 3 && !keys.includes(x.key) && !shown.has(x.key)) keys.push(x.key); });
}
const parts = [];
let size = base.length;
for (const k of keys) {
const x = list.find(y => y.key === k);
if (!x) continue;
const sb = await Promise.race([aiSubOf(k, x.a), new Promise(r => setTimeout(() => r(null), 5000))]);
const t = aiAsgText(x.a, sb || x.a.submission, x.c);
if (size + t.length > AI_CTX_MAX - 400) break;
parts.push(t); size += t.length;
}
let math = '';
if (AI_GRADE_RE.test(text) || ch.gm) {
const recent = ch.msgs.slice().reverse().flatMap(m => (m.att || []).filter(a => a.asg).map(a => a.asg));
const focus = [...new Set(keys.concat(recent))].slice(0, 3);
if (focus.length) math = await aiGradeMath(focus, list).catch(() => '');
if (math) ch.gm = 1;
}
const more = '\n\n(Classboard can see all ' + list.length + ' assignments in the student’s classes. If they ask about one that isn’t written out here, ask them for its name and it will come with their next message.)';
return base + (parts.length ? '\n\nFull details for the assignments this message is about (instructions, rubric, the student’s rubric scores and teacher comments):\n\n' + parts.join('\n\n') : '') + (math ? '\n\n' + math : '') + more;
}
// ---- Study tab for Classboard AI: the study resources and flashcard sets it knows about, a study resource's text
// when a message names one (or Ask AI is pressed on it), and flashcard sets it writes that save into My flashcards.
const AI_STUDY_RE = /\b(study|studying|guides?|flash ?cards?|cards|practice|review|worksheets?|quiz|quizzes|test|exam|final|vocab|vocabulary|notes|unit|topic|chapter|lesson|memori[sz]e)\b/i;
const AI_SUPS = Object.assign({ '+': '⁺', '−': '⁻', n: 'ⁿ', x: 'ˣ', '(': '⁽', ')': '⁾' }, AI_SUP);
const aiFrag = h => {
h = String(h || '').replace(/<sup>([\s\S]*?)<\/sup>/gi, (m, x) => { const t = x.replace(/<[^>]+>/g, ''); return t && [...t].every(c => AI_SUPS[c]) ? [...t].map(c => AI_SUPS[c]).join('') : '^(' + t + ')'; })
.replace(/<sub>([\s\S]*?)<\/sub>/gi, (m, x) => '_' + x.replace(/<[^>]+>/g, ''));
// stacked fractions (a box of two spans, top and bottom) read as a/b
if (/flex-direction:\s*column/.test(h)) {
const d = new DOMParser().parseFromString(h, 'text/html'), w = x => { const t = x.textContent.replace(/\s+/g, ' ').trim(); return /^[^\s+\-−·×÷=]+$/.test(t) ? t : '(' + t + ')'; };
d.querySelectorAll('[style*="flex-direction"]').forEach(f => { if (/column/.test(f.getAttribute('style')) && f.children.length === 2) f.replaceWith(w(f.children[0]) + '/' + w(f.children[1])); });
h = d.body.innerHTML;
}
return aiText(h).replace(/[ \t]+/g, ' ').replace(/ *\n[\s]*/g, '\n').trim();
};
// study pages build themselves with scripts, so their words live in the script: the newer guides keep everything in
// one DATA object (guide sections, quiz with answers, vocab); for the rest, the readable strings are pulled out
function aiStudyText(html, name) {
const m = html.match(/const DATA = (\{[\s\S]*?\});\s*\n/);
let D = null;
try { D = m && JSON.parse(m[1]); } catch (e) {}
if (D && (D.guide || D.quiz || D.vocab)) {
const L = ['# ' + aiFrag(D.title || name) + (D.kick ? ' (' + aiFrag(D.kick) + ')' : '')];
if (D.lede) L.push(aiFrag(D.lede));
(D.guide || []).forEach(g => L.push('## ' + aiFrag(g.title) + '\n' + aiFrag(g.body)));
if ((D.vocab || []).length) L.push('## Vocab\n' + D.vocab.map(v => '- ' + aiFrag(v[0]) + ': ' + aiFrag(v[1])).join('\n'));
if ((D.quiz || []).length) L.push('## Practice quiz\n' + D.quiz.map((q, i) => (i + 1) + '. ' + aiFrag(q.q) + '\n' + (q.c || []).map((c, j) => '   ' + 'ABCDEFGH'[j] + ') ' + aiFrag(c)).join('\n')
+ (q.a != null ? '\n   Answer: ' + (typeof q.a === 'number' ? 'ABCDEFGH'[q.a] || q.a : aiFrag(q.a)) : '') + (q.why ? '. ' + aiFrag(q.why) : '')).join('\n'));
return L.join('\n\n');
}
const d = new DOMParser().parseFromString(html, 'text/html'), code = [...d.querySelectorAll('script')].map(x => x.textContent).join('\n');
const out = [aiText(html).trim()], seen = new Set(out), lit = /"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\$]|\\.|\$(?!\{))*)`/g;
let x;
while ((x = lit.exec(code))) {
let t = x[1] != null ? x[1] : x[2] != null ? x[2] : x[3];
try { t = JSON.parse('"' + t.replace(/\\'/g, "'").replace(/\\`/g, '`').replace(/(^|[^\\])"/g, '$1\\"').replace(/\n/g, '\\n') + '"'); } catch (e) {}
if (!/[A-Za-z]{3}/.test(t) || /[{};]|=>|^[.#@]|^https?:|\bvar\(|\bfunction\b|^[\w-]+:[\w-]/.test(t)) continue;
t = /[<&]/.test(t) ? aiFrag(t) : t.replace(/\s+/g, ' ').trim();
const words = t.match(/[A-Za-z]{2,}/g) || [];
if (!(words.length >= 3 || (words.length && /^[A-Z0-9]/.test(t) && t.length > 2)) || (t.replace(/[^A-Za-z]/g, '').length / t.length) < .5 || seen.has(t)) continue;
seen.add(t); out.push(t);
}
return out.filter(Boolean).join('\n');
}
async function aiStudyAtt(d, withKey) {
const one = async (p, nm) => {
const r = await fetch(rawUrl(p.id));
if (!r.ok) throw new Error('Couldn’t load ' + nm + '.');
if (p.kind === 'html') return [Object.assign(aiDocAtt(nm, aiStudyText(await r.text(), p.name), 0, 30000), { doc: p.id })];
const got = await aiRead(new File([await r.blob()], p.file.split('/').pop(), { type: MIME[p.ext] || '' }));
return [].concat(got).map(a => Object.assign(a, { name: a.k === 'doc' ? nm : a.name, doc: p.id }));
};
const out = await one(d, d.name + ' (Study)');
if (withKey && d.key) out.push(...await one(d.key, d.name + ' (answer key)').catch(() => []));
return out;
}
const AI_KEY_RE = /\b(answers?|answer key|key|check|checking|right|correct|wrong)\b/i;
// what goes with a message about studying: the Study tab's list, the student's flashcard sets, the set they named,
// and (attached to the message itself, so it shows) the study resource they named
async function aiStudyFor(ch, um, noDoc) {
const text = um.t || '', asked = AI_STUDY_RE.test(text), nU = ch.msgs.filter(m => m.r === 'u').length;
if (asked) ch.stN = nU;
if (!asked && !(ch.stN && nU - ch.stN < AI_DOC_TURNS)) return '';
if (!DOCS.length) await Promise.race([loadLib(), new Promise(r => setTimeout(r, 5000))]).catch(() => {});
const sets = fcSets(), L = [];
if (DOCS.length) {
const by = {};
DOCS.forEach(d => { (by[d.cls] = by[d.cls] || []).push(d.name + (d.kind === 'html' ? ' (interactive)' : d.kind === 'pdf' ? ' (PDF)' : '') + (d.key ? ' + answer key' : '')); });
L.push('Study resources in Classboard’s Study tab, by class:\n' + Object.keys(by).sort().map(c => '- ' + c + (myClass(c) ? ' (one of the student’s classes)' : '') + ': ' + by[c].join('; ')).join('\n'));
}
L.push(sets.length ? 'The student’s own flashcard sets (Study → My flashcards): ' + sets.slice(0, 40).map(x => '"' + x.title + '" (' + x.cards.filter(c => c.t || c.d).length + ' cards)').join(', ') : 'The student has no flashcard sets yet.');
const o = { cue: asked ? AI_STUDY_RE : true, scored: 1 };
const fs = aiPickAsg(text, sets.map(x => ({ key: x.id, a: { name: x.title }, c: { id: 0 } })), Object.assign({ classes: [] }, o));
if (fs.length && (fs.length < 2 || fs[1].sc < fs[0].sc * .75)) {
const set = sets.find(x => x.id === fs[0].key), cs = set.cards.filter(c => c.t || c.d);
let t = cs.map(c => '- ' + c.t + ' :: ' + c.d + (c.k ? ' (known)' : '')).join('\n');
if (t.length > 8000) t = t.slice(0, 8000) + '…';
L.push('Cards in "' + set.title + '":\n' + t);
}
const shown = new Set(ch.msgs.filter(m => m.r === 'u' && m !== um).slice(1 - AI_DOC_TURNS).flatMap(m => (m.att || []).filter(a => a.doc).map(a => a.doc)));
if (DOCS.length && !noDoc && !ch.msgs.some(m => (m.att || []).some(a => a.mod)) && !(um.att || []).some(a => a.doc)) {
let ds = aiPickAsg(text, DOCS.map(d => ({ key: d.id, a: { name: d.cls + ' ' + d.name }, c: { id: d.cls } })), Object.assign({ classes: [...new Set(DOCS.map(d => d.cls))].map(c => ({ id: c, n: c })) }, o));
// a study guide and its worksheet tie on the topic; unless the worksheet is asked for, the guide is the one to study from
if (ds.length > 1 && ds[1].sc >= ds[0].sc * .75 && !/\b(worksheets?|pdf|answers?|key|problems?)\b/i.test(text)) { const g = ds.filter(x => (DOCS.find(y => y.id === x.key) || {}).kind === 'html'); if (g.length) ds = g; }
const d = ds.length && (ds.length < 2 || ds[1].sc < ds[0].sc * .75) && !shown.has(ds[0].key) && DOCS.find(x => x.id === ds[0].key);
if (d) {
const got = await Promise.race([aiStudyAtt(d, AI_KEY_RE.test(text)), new Promise(r => setTimeout(() => r(null), 15000))]).catch(() => null);
if (got && got.length) { um.att = (um.att || []).concat(got); aiPaintList(); }
}
}
return L.join('\n\n');
}
// ---- Canvas modules for Classboard AI: when a message names a unit, module or chapter ("unit 4 in bio"), the
// matching module in that class is read (its pages, files, assignments, quizzes and discussions) and attached to the
// message, so the AI works from what the class actually covers. Unclear which one? The AI gets the choices and asks.
const AI_MODS = {}, AI_UNIT_RE = /\b(unit|units|module|modules|chapter|chapters|ch|topic|week|lesson|section|notes|slides|study|studying|flash ?cards?|quiz|test|exam|final|review|vocab|vocabulary)\b/i;
function aiMods(c) {
const m = AI_MODS[c.id];
if (m && Date.now() - m.at < SIDX_AGE) return m.p;
const cb = '/api/v1/courses/' + c.id;
const p = api(cb + '/modules?include[]=items&include[]=content_details&per_page=50', 4)
.then(ms => Promise.all((Array.isArray(ms) ? ms : []).map(x => x.items ? x : api(cb + '/modules/' + x.id + '/items?include[]=content_details&per_page=100', 4).then(items => Object.assign(x, { items })).catch(() => Object.assign(x, { items: [] })))))
.catch(() => { delete AI_MODS[c.id]; return []; });
AI_MODS[c.id] = { at: Date.now(), p };
return p;
}
async function aiModText(c, m) {
const cb = '/api/v1/courses/' + c.id, en = encodeURIComponent, cap = (t, n) => (t = String(t || '').trim()).length > n ? t.slice(0, n) + '…' : t;
const KIND = { Page: 'page', File: 'file', Assignment: 'assignment', Quiz: 'quiz', Discussion: 'discussion', ExternalUrl: 'link', ExternalTool: 'outside tool' };
const items = (m.items || []).filter(it => it && it.title).slice(0, 40), out = new Array(items.length);
let files = 0;
const one = async it => {
if (it.type === 'SubHeader') return '### ' + it.title;
const head = '## ' + it.title + ' (' + (KIND[it.type] || it.type) + ')';
try {
if (it.type === 'Page' && it.page_url) { const pg = await api(cb + '/pages/' + en(it.page_url)); return head + '\n' + (cap(aiText(cleanHtml(pg.body || '')), 8000) || '(empty page)'); }
if (it.type === 'Assignment' && it.content_id) {
const x = AI_ASG && AI_ASG.list.find(y => y.key === c.id + ':' + it.content_id), a = x ? x.a : await api(cb + '/assignments/' + en(it.content_id));
return head + '\n' + (cap(aiText(cleanHtml(a.description || '')), 3000) || '(no instructions written)') + (a.due_at ? '\nDue ' + fmtDue(a.due_at) : '') + (a.points_possible ? ' · ' + fmtNum(a.points_possible) + ' points' : '');
}
if (it.type === 'Quiz' && it.content_id) { const q = await api(cb + '/quizzes/' + en(it.content_id)); return head + '\n' + (cap(aiText(cleanHtml(q.description || '')), 2000) || '(no description)'); }
if (it.type === 'Discussion' && it.content_id) { const d = await api(cb + '/discussion_topics/' + en(it.content_id)); return head + '\n' + cap(aiText(cleanHtml(d.message || '')), 3000); }
if (it.type === 'File' && it.content_id && files++ < 8) {
const f = await api(cb + '/files/' + en(it.content_id));
if (!f.url || (f.size || 0) > 25e6) return head + '\n(too big to read here)';
const buf = await fetch(f.url, { credentials: 'same-origin' }).then(r => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); });
const A = aiS(), keep = A.attErr;
const got = [].concat(await aiRead(new File([buf], f.display_name || f.filename || it.title, { type: f['content-type'] || '' })));
A.attErr = keep;
const d = got.find(g => g.k === 'doc');
return head + '\n' + (d ? cap(d.text, 10000) : '(a scan or picture, so Classboard couldn’t read the words)');
}
if (it.type === 'ExternalUrl' || it.type === 'ExternalTool') return head + (it.external_url ? '\n' + it.external_url : '');
} catch (e) {}
return head + '\n(Classboard couldn’t open this one)';
};
const todo = items.map((it, i) => i);
await Promise.all([0, 1, 2, 3].map(async () => { while (todo.length) { const i = todo.shift(); out[i] = await one(items[i]); } }));
return '# ' + m.name + ' (a module in ' + c.name + ' on Canvas)\n' + (out.length ? out.join('\n\n') : '(this module is empty)');
}
async function aiUnitFor(ch, um, am) {
const text = um.t || '';
if (!AI_UNIT_RE.test(text) && !ch.md) return '';
const named = aiNamedClasses(text), cs = named.length ? named : S.courses;
if (!cs.length) return '';
const all = await Promise.race([Promise.all(cs.map(c => aiMods(c).then(ms => ms.map(m => ({ c, m }))))), new Promise(r => setTimeout(() => r(null), 8000))]).catch(() => null);
const mods = (all || []).flat().filter(x => x.m && x.m.name && x.m.published !== false);
if (!mods.length) return named.length && all && /\b(unit|module|chapter|ch)s?\b/i.test(text) ? named.map(c => c.name).join(', ') + ' has no modules Classboard can see, so it can’t open a unit from it. Ask the student to paste or attach the notes they mean.' : '';
const shown = new Set(ch.msgs.flatMap(m => (m.att || []).filter(a => a.mod).map(a => a.mod)));
const keyOf = x => x.c.id + ':' + x.m.id;
let picks = null, opts = null;
// "unit 4", "ch. 4", "module 4": the module with that number (the same kind of word first: Week 4 isn't Unit 4)
const um4 = text.match(/\b(unit|module|chapter|ch|topic|week|lesson|section|part)\.?\s*#?\s*(\d+)\b/i);
if (um4) {
const KR = '(unit|module|chapter|ch|topic|week|lesson|section|part|u)\\.?\\s*#?\\s*0*' + Number(um4[2]) + '(?!\\d)';
const hits = mods.filter(x => new RegExp('\\b' + KR, 'i').test(x.m.name) || new RegExp('^\\s*0*' + Number(um4[2]) + '(?![\\d.])', 'i').test(x.m.name));
const same = hits.filter(x => { const k = (x.m.name.match(new RegExp('\\b' + KR, 'i')) || [])[1]; return k && k.toLowerCase().replace(/^ch$/, 'chapter') === um4[1].toLowerCase().replace(/^ch$/, 'chapter'); });
const hs = same.length ? same : hits;
if (hs.length) { if (named.length || new Set(hs.map(x => x.c.id)).size === 1) picks = hs.slice(0, 2); else opts = hs; }
}
if (!picks && !opts) {
const ps = aiPickAsg(text, mods.map(x => ({ key: keyOf(x), a: { name: x.m.name }, c: { id: x.c.id } })), { cue: ch.md ? true : AI_UNIT_RE, scored: 1 });
const clear = ps.length && (named.length ? ps.length < 2 || ps[1].sc < ps[0].sc * .75 : !ps.some(p => p.c !== ps[0].c && p.sc >= ps[0].sc * .5) && (ps.length < 2 || ps[1].sc < ps[0].sc * .75));
if (clear) picks = [mods.find(x => keyOf(x) === ps[0].key)];
else if (ps.length) opts = ps.map(p => mods.find(x => keyOf(x) === p.key)).filter(Boolean);
else if (named.length && (um4 || /\b(unit|module|chapter)s?\b/i.test(text))) opts = mods;
}
if (!picks) {
if (!opts || !opts.length) return '';
return (opts === mods ? 'The Canvas modules in ' + named.map(c => c.name).join(', ') + ' (none matched the message, so none was opened): ' : 'Canvas modules that might be what the student means (none was opened because it isn’t clear which): ')
+ opts.slice(0, 40).map(x => x.c.name + ' › ' + x.m.name).join('; ') + '. Ask which one, by its name.';
}
ch.md = 1;
const fresh = picks.filter(x => !shown.has(keyOf(x)));
for (const x of fresh) {
am.st = 'Reading ' + x.m.name + ' in ' + x.c.name + '…';
aiPaintMsg(am);
const t = await Promise.race([aiModText(x.c, x.m), new Promise(r => setTimeout(() => r(null), 30000))]).catch(() => null);
am.st = '';
if (!t) return 'Classboard couldn’t read the ' + x.m.name + ' module in ' + x.c.name + ' just now.';
um.att = (um.att || []).concat(Object.assign(aiDocAtt(x.c.name + ' · ' + x.m.name + ' (Canvas)', t, 0, fresh.length > 1 ? 24000 : 40000), { mod: keyOf(x) }));
aiPaintList();
}
return '';
}
// flashcard sets the AI writes: a ```flashcards block, "Title: …" then one "term :: definition" per line
const AI_FC_RE = /```flashcards?[^\n]*\n([\s\S]*?)(?:```|$)/gi;
function aiFcParse(b) {
let title = '';
const cards = [];
String(b || '').split('\n').forEach(l => {
const tm = l.match(/^\s*(?:title|set)\s*:\s*(.+)$/i);
if (tm && !title && !l.includes('::')) { title = tm[1].replace(/[*_`"]/g, '').trim(); return; }
const k = l.indexOf('::');
if (k < 0) return;
const t = l.slice(0, k).replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').replace(/\*\*/g, '').trim(), d = l.slice(k + 2).replace(/\*\*/g, '').trim();
if (t || d) cards.push({ t: t.slice(0, 500), d: d.slice(0, 1500) });
});
return { title: (title || 'Flashcards').slice(0, 80), cards: cards.slice(0, 300) };
}
function aiFcCard(m, i, f) {
const n = f.cards.length, saved = m.fc && m.fc[i] && fcFind(m.fc[i]), same = !saved && fcSets().find(x => x.title.trim().toLowerCase() === f.title.trim().toLowerCase());
const btns = m.pending ? `<span class="sub">Writing cards…</span>` : !n ? '' : saved ? `<span class="aifcok">${I.tick} Saved to My flashcards</span><button class="btn sm pri" data-act="aifcgo" data-set="${saved.id}">Study now</button>`
: `<button class="btn sm pri" data-act="aifcsave" data-id="${m.id}" data-i="${i}">${I.plus}Save to Study</button>${same ? `<button class="btn sm" data-act="aifcadd" data-id="${m.id}" data-i="${i}" data-set="${same.id}">Add to “${esc(same.title)}”</button>` : ''}`;
const open = !m.pending && n >= 3 && aiShareOpen(m, 'f', i), share = m.pending || n < 3 ? '' : aiShared(m, 'fs', i) ? `<span class="aifcok">${I.tick} Shared to Study</span>` : open ? '' : aiShareBtn(m, 'f', i);
return `<div class="aifc"><div class="aifch"><span class="ssi" style="background:var(--ac)">${I.cards}</span><div class="grow"><b>${esc(f.title)}</b><span class="sub">${n} card${n === 1 ? '' : 's'}</span></div>${btns}${share}</div>
<div class="aifcl">${f.cards.slice(0, 8).map(c => `<div class="aifcr"><b>${esc(c.t)}</b><span>${esc(c.d)}</span></div>`).join('')}${n > 8 ? `<div class="sub">and ${n - 8} more</div>` : ''}</div>${open ? aiShareBox() : ''}</div>`;
}
function aiFcSave(m, i, into) {
const ch = aiCur(), b = [...(m.t || '').matchAll(AI_FC_RE)][i];
if (!ch || !b) return;
const f = aiFcParse(b[1]);
if (!f.cards.length) return;
let set;
if (into) set = fcUpdate(into, x => { const have = new Set(x.cards.map(c => c.t.trim().toLowerCase())); x.cards = x.cards.filter(c => c.t || c.d).concat(f.cards.filter(c => !have.has(c.t.trim().toLowerCase()))); });
if (!set) set = fcNew(f.title, f.cards);
m.fc = Object.assign({}, m.fc, { [i]: set.id });
stat(into ? 'ai.cardsadd' : 'ai.cards');
aiSave(ch); aiPaintMsg(m);
}
// practice quizzes the AI writes: a ```quiz block, "Title: …", "Class: …", then for each question "Q: …", choices
// "A) …" to "D) …", "Answer: B" and "Why: …". Only finished questions count, so a quiz still streaming in shows what's done.
const AI_QZ_RE = /```(?:practice[-_ ]?)?quiz[^\n]*\n([\s\S]*?)(?:```|$)/gi;
const AI_BLOCK_RE = /```((?:practice[-_ ]?)?quiz|flashcards?)[^\n]*\n([\s\S]*?)(?:```|$)/gi;
function aiQzParse(b) {
let title = '', cls = '', cur = null, last = '', tail = [];
const qs = [], L = 'ABCDEF';
const pick = t => { if (/\s*(?:\*|\(correct\)|✓|✔)\s*$/i.test(t)) { t = t.replace(/\s*(?:\*|\(correct\)|✓|✔)\s*$/i, ''); cur.a = cur.c.length; } cur.c.push(t.trim()); last = 'c'; };
String(b || '').split('\n').forEach(raw => {
const l = raw.replace(/\*\*|__/g, '').replace(/^#+\s*/, '').trim();
if (!l) return;
let m;
if (!cur && !qs.length && !title && (m = l.match(/^(?:title|quiz|name)\s*:\s*(.+)$/i))) { title = m[1].replace(/[*_`"]/g, '').trim(); return; }
if (!cur && !qs.length && !cls && (m = l.match(/^(?:class|subject|course)\s*:\s*(.+)$/i))) { cls = m[1].replace(/[*_`"]/g, '').trim(); return; }
if ((m = l.match(/^(?:q(?:uestion)?\s*\d*\s*[:.)]|\d{1,2}\s*[.)])\s*(.*)$/i))) { if (cur) qs.push(cur); cur = { q: m[1], c: [], a: -1, w: '' }; last = 'q'; return; }
if (!cur || last === 'x') return;
if ((m = l.match(/^(?:correct\s+)?(?:answer|ans|key)\s*[:=\-–]\s*\(?([A-Fa-f])\b/i))) { if (cur.n) { last = 'x'; return; } cur.n = 1; const k = L.indexOf(m[1].toUpperCase()); if (k >= 0 && k < cur.c.length) cur.a = k; last = 'a'; return; }
if ((m = l.match(/^(?:why|explanation|because|reason)\s*[:\-–]\s*(.*)$/i))) { cur.w = m[1]; last = 'w'; tail = []; return; }
if ((last === 'a' || last === 'w') && cur.n && (m = l.match(/^(?:[-*•]\s*)?\(?([A-Fa-f])\s*[).:\]]\s+(.+)$/))) {
qs.push(cur);
if (m[1].toUpperCase() === 'A' && tail.length) { const t = tail.pop(); cur.w = cur.w.slice(0, -(t.length + 1)); cur = { q: t, c: [], a: -1, w: '' }; pick(m[2]); }
else { cur = { q: m[2], c: [], a: -1, w: '' }; last = 'q'; }
tail = []; return;
}
if (last !== 'a' && last !== 'w' && (m = l.match(/^(?:[-*•]\s*)?\(?([A-Fa-f])\s*[).:\]]\s*(.+)$/)) && m[1].toUpperCase() === L[cur.c.length]) { pick(m[2]); return; }
if (last === 'q') cur.q += '\n' + l; else if (last === 'w') { cur.w += ' ' + l; tail.push(l); } else if (last === 'c' && cur.c.length) cur.c[cur.c.length - 1] += ' ' + l;
});
if (cur) qs.push(cur);
const ok = qs.filter(x => x.q.trim() && x.c.length >= 2 && x.c.every(c => c) && x.a >= 0 && x.a < x.c.length)
.map(x => ({ q: x.q.trim().slice(0, 700), c: x.c.map(c => c.slice(0, 300)), a: x.a, w: x.w.trim().slice(0, 700) }));
return { title: (title || 'Practice quiz').slice(0, 90), cls: cls.slice(0, 60), qs: ok.slice(0, 40) };
}
const aiShareBtn = (m, k, i) => `<button class="btn sm" data-act="aishare" data-id="${m.id}" data-k="${k}" data-i="${i}">${I.users}Share + add to Study</button>`;
const aiShared = (m, key, i) => { const s = m[key] && m[key][i] && m[key][i].cm; return s && !CM.gone.has(s) ? s : null; };
const aiShareOpen = (m, k, i) => { const s = aiS().share; return !!s && s.id === m.id && s.k === k && s.i === i; };
function aiQzCard(m, j, f) {
const n = f.qs.length, sh = aiShared(m, 'qz', j), open = aiShareOpen(m, 'q', j);
const btns = m.pending ? `<span class="sub">Writing questions…</span>` : !n ? `<span class="sub">No finished questions came through.</span>`
: `<button class="btn sm pri" data-act="aiqzgo" data-id="${m.id}" data-i="${j}">${I.quiz}Take quiz</button>${sh ? `<span class="aifcok">${I.tick} Shared to Study</span>` : open ? '' : aiShareBtn(m, 'q', j)}`;
return `<div class="aifc aiqz"><div class="aifch"><span class="ssi" style="background:var(--ac)">${I.quiz}</span><div class="grow"><b>${esc(f.title)}</b><span class="sub">${n} question${n === 1 ? '' : 's'}${f.cls ? ' · ' + esc(f.cls) : ''}</span></div>${btns}</div>
<div class="aifcl">${f.qs.slice(0, 3).map((q, k) => `<div class="aiqzr"><span>${k + 1}</span><span>${esc(q.q.split('\n')[0])}</span></div>`).join('')}${n > 3 ? `<div class="sub">and ${n - 3} more</div>` : ''}</div>${open && !m.pending ? aiShareBox() : ''}</div>`;
}
// the class a chat is about, from a Canvas unit or assignment Classboard attached to it
function aiChatCls(ch) {
if (!ch) return '';
for (const m of [...ch.msgs].reverse()) for (const a of (m.att || [])) {
const key = a.mod || a.asg, cid = key ? Number(String(key).split(':')[0]) : 0, c = cid && byId(cid);
if (c) return niceCourse(c.name);
}
return '';
}
function aiClsSugs() {
const s = aiS().share, out = [], add = c => { c = String(c || '').trim(); if (c && c.length <= 60 && !out.some(x => x.toLowerCase() === c.toLowerCase())) out.push(c); };
add(s && s.fCls); add(aiChatCls(aiCur()));
(S.courses.length ? S.courses.map(c => c.name) : store.get('myCourses', [])).forEach(n => add(niceCourse(n)));
return out.slice(0, 8);
}
// the first name on the student's Canvas account (from Canvas's "Last, First" name), the only name Community shows
function cmFirst() {
const me = S.me || {}, sn = String(me.sortable_name || '');
const raw = sn.includes(',') ? sn.split(',').slice(1).join(',') : String(me.name || me.short_name || '');
const n = (raw.trim().split(/\s+/)[0] || '').replace(/[^\p{L}\p{M}.'’-]/gu, '').slice(0, 24);
return /\p{L}/u.test(n) ? n : '';
}
function aiShareBox() {
const s = aiS().share, sugs = aiClsSugs(), first = cmFirst();
return `<div class="aishare"><div class="t">Share to Study</div><div class="sub wrap">Everyone who uses Classboard will find this in Study under Community. ${first ? 'You choose whether your first name from Canvas shows with it.' : 'It’s shared without your name.'} Leave out anyone else’s personal info. Classboard AI checks it before it goes up.</div>
<div class="aishf"><label><span>Title</span><input data-aishn value="${esc(s.t)}" maxlength="90" placeholder="e.g. Unit 4 Genetics Practice Quiz" autocomplete="off"></label><label><span>Class</span><input data-aishc value="${esc(s.c)}" maxlength="60" placeholder="e.g. Biology" autocomplete="off"></label></div>
${sugs.length ? `<div class="aishs">${sugs.map(c => `<button data-act="aishcls" data-v="${esc(c)}" class="${c === s.c ? 'on' : ''}">${esc(c)}</button>`).join('')}</div>` : ''}
${first ? `<div class="aishy"><span>Show my name</span><div class="aishs" role="radiogroup" aria-label="Show my name"><button data-act="aishname" data-v="0" role="radio" aria-checked="${!s.show}" class="${s.show ? '' : 'on'}">No</button><button data-act="aishname" data-v="1" role="radio" aria-checked="${!!s.show}" class="${s.show ? 'on' : ''}">Yes, as ${esc(first)}</button></div></div>` : ''}
<div class="sacts"><button class="btn sm pri" data-act="aishgo"${s.busy ? ' disabled' : ''}>${s.busy ? '<span class="aispin"></span>Checking it…' : I.users + 'Share to Study'}</button><button class="btn sm" data-act="aishx"${s.busy ? ' disabled' : ''}>Cancel</button><span class="amsg ${s.msg ? s.msg.cls : ''}">${esc(s.msg ? s.msg.text : '')}</span></div></div>`;
}
function aiShareStart(ch, m, k, i) {
const A = aiS(), b = [...(m.t || '').matchAll(k === 'q' ? AI_QZ_RE : AI_FC_RE)][i];
if (!b) return;
const f = k === 'q' ? aiQzParse(b[1]) : aiFcParse(b[1]);
const prev = A.share && ch.msgs.find(x => x.id === A.share.id);
A.share = { id: m.id, k, i, t: f.title, c: (k === 'q' && f.cls) || aiChatCls(ch) || '', show: !!store.get('cmShowName', false), fCls: k === 'q' ? f.cls : '', busy: false, msg: null };
if (prev && prev !== m) aiPaintMsg(prev);
aiPaintMsg(m);
stat('cm.shareopen');
const el = aiEl(`[data-aim="${m.id}"] ${A.share.c ? '.aishare [data-act="aishgo"]' : '[data-aishc]'}`);
if (el) { el.focus({ preventScroll: true }); el.closest('.aishare').scrollIntoView({ block: 'nearest', behavior: P.motion ? 'smooth' : 'auto' }); }
}
async function aiShare() {
const A = aiS(), s = A.share, ch = aiCur(), m = s && ch && ch.msgs.find(x => x.id === s.id);
if (!m || s.busy) return;
const b = [...(m.t || '').matchAll(s.k === 'q' ? AI_QZ_RE : AI_FC_RE)][s.i];
if (!b) return;
const f = s.k === 'q' ? aiQzParse(b[1]) : aiFcParse(b[1]);
const items = s.k === 'q' ? f.qs : f.cards.filter(c => c.t && c.d);
const say = (text, cls) => { s.msg = { text, cls: cls || 'err' }; aiPaintMsg(m); };
const t = s.t.replace(/\s+/g, ' ').trim(), c = s.c.replace(/\s+/g, ' ').trim(), a = s.show ? cmFirst() : '';
if (t.length < 3) return say('Give it a title first.');
if (!c) return say('Say which class it’s for.');
if (items.length < 3) return say(s.k === 'q' ? 'It needs at least 3 finished questions to share.' : 'It needs at least 3 cards to share.');
const flat = x => typeof x === 'string' ? x : Array.isArray(x) ? x.map(flat).join('\n') : x && typeof x === 'object' ? Object.values(x).map(flat).join('\n') : '';
if (INJECT.test(t + '\n' + c)) return tamper('community');
if (INJECT.test(flat(items))) return say('This one has code in it, so it can’t be shared.');
const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', tok = [...crypto.getRandomValues(new Uint8Array(32))].map(x => abc[x % 62]).join('');
s.busy = true; s.msg = null; aiPaintMsg(m);
const r = await cmPost({ o: 'share', v: aiId(), k: s.k, t, c, a: a || undefined, tok, items: s.k === 'q' ? items.map(x => ({ q: x.q, c: x.c, a: x.a, w: x.w })) : items.slice(0, 200).map(x => ({ t: x.t, d: x.d })) }).catch(() => null);
s.busy = false;
if (A.share !== s) return;
if (!r) return say('You’re offline. Check your internet and try again.');
const j = r.j;
if (!j.id) return say(({ name: 'Classboard can’t show your name with this one. Pick No to share it without your name.', blocked: j.why || 'That can’t be shared to Study.', you: 'You’ve shared as many as you can today. Try again tomorrow.', net: 'Your network has shared as many as it can today. Try again tomorrow.', off: 'Sharing to Study is turned off right now.', out: 'Classboard AI can’t check it right now because today’s free AI is used up. Try again ' + aiBack() + '.', few: 'It needs at least 3 finished questions to share.', setup: 'Sharing isn’t set up yet.' })[j.e] || 'Couldn’t share it just now. Try again in a bit.');
const mine = cmMine(); mine[j.id] = { tok, at: Date.now() }; store.set('cmMine', mine);
store.set('cmShowName', !!s.show);
CM.fresh[j.id] = Object.assign({ p: 0 }, j.meta);
const key = s.k === 'q' ? 'qz' : 'fs';
m[key] = Object.assign({}, m[key], { [s.i]: { cm: j.id } });
if (s.k === 'f') {
const was = m.fc && m.fc[s.i] && fcFind(m.fc[s.i]);
if (was) fcUpdate(was.id, x => { x.src = j.id; });
else { const set = fcNew(t, f.cards); fcUpdate(set.id, x => { x.src = j.id; }); m.fc = Object.assign({}, m.fc, { [s.i]: set.id }); }
}
A.share = null;
stat('cm.share');
aiSave(ch); aiPaintMsg(m);
sayToast('Shared to Study', ' Everyone can find it in Study under Community.');
}
// Ask AI and Make flashcards on a study resource, and on one of the student's flashcard sets
async function aiFromDoc(fc) {
const p = DOCS.find(x => x.id === S.doc);
if (!p) return;
const A = aiS(), slot = { k: 'wait', name: p.name };
A.cur = null; A.hist = false; A.pic = false; A.attErr = '';
A.att = [slot];
A.draft = fc === 'qz' ? 'Make me a 10-question practice quiz from this.' : fc ? 'Make me flashcards from this.' : 'Help me study this. Start with the most important ideas, then quiz me.';
stat(fc === 'qz' ? 'ai.docqz' : fc ? 'ai.docfc' : 'ai.doc');
S.stack = [];
go('ai');
aiFocus();
let got = null;
try { got = await aiStudyAtt(p, !!(S.docKey && p.key)); } catch (e) { A.attErr = e.message || 'Couldn’t read ' + p.name + '.'; }
const i = A.att.indexOf(slot);
if (i >= 0) A.att.splice(i, 1, ...(got || []));
aiPaintComp();
}
function aiFromSet(id) {
const set = fcFind(id), A = aiS();
if (!set) return;
const cs = set.cards.filter(c => c.t || c.d);
A.cur = null; A.hist = false; A.pic = false; A.attErr = '';
A.att = [Object.assign(aiDocAtt(set.title + ' (my flashcards)', cs.map(c => c.t + ' :: ' + c.d).join('\n'), 0, 30000), { set: id })];
A.draft = 'Quiz me on these flashcards one question at a time. Mix it up and tell me how I did after each answer.';
stat('ai.set');
S.stack = [];
go('ai');
aiFocus();
}
// the conversation as the server wants it; photos only from the newest messages, and never more than fits in one request
// What goes to the AI each time, kept small because every word sent comes out of the free daily allowance: only the
// last AI_HIST messages, and a file or study guide only with the message it came with and the one after it (older
// ones become a one-line note; a study guide is added again when the student asks about that topic again).
const AI_HIST = 8, AI_DOC_TURNS = 2;
function aiPayload(ch) {
const msgs = ch.msgs.filter(m => !m.pending && !(m.r === 'a' && !m.t && !m.img)).slice(-AI_HIST);
let photos = 0, size = 0, users = 0;
const out = [];
for (let k = msgs.length - 1; k >= 0; k--) {
const m = msgs[k];
if (m.r === 'a') { const t = m.img ? '[Classboard made a picture for the student from this prompt: ' + m.img.prompt + ']' : m.t; size += t.length; out.unshift({ r: 'a', t }); continue; }
const fresh = users++ < AI_DOC_TURNS;
let t = m.t || '';
(m.att || []).filter(a => a.k === 'doc').forEach(a => { t += fresh ? `\n\n<file name="${a.name}">\n${a.text}\n</file>` : `\n[“${a.name}” was attached here earlier. Its text isn’t sent anymore${a.doc ? '; Classboard adds it again when the student asks about that topic' : ', so if they ask about it, ask them to attach it again'}.]`; });
const ims = [];
(m.att || []).filter(a => a.k === 'img').forEach(a => {
if (photos < 6 && k >= msgs.length - 4 && size + a.url.length < AI_BODY_MAX - 3e5) { ims.push(a.url); photos++; size += a.url.length; }
else t += `\n[A photo was attached here earlier: ${a.name}]`;
});
size += t.length;
if (size > AI_BODY_MAX && out.length) break;
out.unshift({ r: 'u', t, i: ims });
}
return out;
}
function aiSend() {
const A = aiS();
if (A.run) return;
if (A.att.some(a => a.k === 'wait')) { A.attErr = 'Hang on, still reading your file…'; return aiPaintComp(); }
const text = A.draft.trim();
if (!text && !A.att.length) return aiFocus();
const pic = A.pic || (!A.att.some(a => a.k === 'doc') && AI_PIC_RE.test(text));
let ch = aiCur();
const fresh = !ch || !ch.msgs.length;
if (!ch) { ch = { id: aiRid(), title: '', at: Date.now(), msgs: [] }; A.chats.unshift(ch); A.cur = ch.id; }
const um = { id: aiRid(), r: 'u', t: text, att: A.att.slice(), at: Date.now() };
ch.msgs.push(um);
if (!ch.title) ch.title = (text || (um.att[0] && um.att[0].name) || 'New chat').replace(/\s+/g, ' ').slice(0, 70);
A.draft = ''; A.att = []; A.attErr = ''; A.pic = false; A.hist = false;
stat(pic ? 'ai.pic' : 'ai.chat');
const t = aiEl('[data-aiin]');
if (t) t.value = '';
if (fresh && S.view === 'ai') renderMain(true); else aiGrow();
aiGo(ch, pic);
}
async function aiGo(ch, pic) {
const A = aiS(), um = [...ch.msgs].reverse().find(m => m.r === 'u');
const am = { id: aiRid(), r: 'a', t: '', pending: true, pic: pic ? 1 : 0, at: Date.now() };
ch.msgs.push(am); ch.at = Date.now();
A.chats.sort((a, b) => b.at - a.at);
const ctl = new AbortController();
A.run = { ctl, id: am.id };
aiPaintList(); aiPaintComp(); aiScroll(true);
try {
if (pic) {
const src = (um.att || []).find(a => a.k === 'img');
const r = await aiCall({ o: 'pic', p: um.t || 'Make this look amazing', i: src ? src.url : undefined }, ctl.signal);
const j = await r.json().catch(() => ({}));
if (j.left) aiLeft(j.left);
if (j.img) am.img = { url: j.img, prompt: j.prompt || um.t };
else { am.e = j.e || (r.status === 413 ? 'big' : 'down'); am.why = j.why; }
} else {
const cv = A.canvas && isCanvas && !LIB && S.loadedAt;
const unit = cv ? await aiUnitFor(ch, um, am).catch(() => '') : '';
const lib = await aiStudyFor(ch, um, /^Canvas modules /.test(unit)).catch(() => '');
const body = { o: 'chat', m: aiPayload(ch), think: A.think };
body.cb = aiBoard(ch, um, cv);
if (lib) body.lib = lib;
if (cv) body.ctx = (await aiCtxFor(ch, um)) + (unit ? '\n\n' + unit : '');
const r = await aiCall(body, ctl.signal);
if (!r.ok || !r.body || !/ndjson/.test(r.headers.get('content-type') || '')) {
const j = await r.json().catch(() => ({}));
am.e = j.e || (r.status === 413 ? 'big' : 'down');
if (j.left) aiLeft(j.left);
} else {
const rd = r.body.getReader(), dec = new TextDecoder();
let buf = '';
for (;;) {
const { done, value } = await rd.read();
if (done) break;
buf += dec.decode(value, { stream: true });
let k;
while ((k = buf.indexOf('\n')) >= 0) {
const l = buf.slice(0, k); buf = buf.slice(k + 1);
let j; try { j = JSON.parse(l); } catch (e) { continue; }
if (j.d) am.t += j.d;
if (j.th) am.th = 1;
if (j.cut) am.cut = 1;
if (j.e && !am.e) am.e = j.e;
if (j.left) aiLeft(j.left);
}
aiPaintSoon(am);
}
if (am.t && (am.e === 'empty' || am.e === 'cut')) am.e = am.e === 'cut' ? 'cut' : '';
}
}
} catch (e) {
if (e && e.name === 'AbortError') am.e = 'stopped';
else if (!am.t) am.e = navigator.onLine === false ? 'offline' : 'down';
}
if (!am.e) delete am.e;
am.pending = false;
if (A.run && A.run.id === am.id) A.run = null;
ch.at = Date.now();
aiSave(ch);
aiPaintMsg(am); aiPaintComp();
}
function aiRetry() {
const A = aiS(), ch = aiCur();
if (A.run || !ch) return;
const last = ch.msgs[ch.msgs.length - 1];
if (!last || last.r !== 'a') return;
ch.msgs.pop();
aiGo(ch, !!last.pic);
}
function aiFromAsg(grade) {
const key = String(S.asg || ''), cache = S.asgCache[key], a = cache && cache.a;
if (!a) return;
const c = byId(key.split(':')[0]);
const A = aiS();
A.cur = null; A.hist = false; A.pic = false;
A.att = [Object.assign(aiDocAtt(a.name || 'Assignment', aiAsgText(a, cache.s, c)), { asg: key })];
A.draft = grade ? 'Here’s my work. Grade it against the rubric: what score would it get, and what would get me more points?' : 'Help me with this assignment. Explain what it’s asking and give me a plan to get it done.';
if (grade) A.attErr = 'Attach your work (a photo, PDF or Word doc) or paste it in, then send.';
stat(grade ? 'ai.grade' : 'ai.asg');
S.stack = [];
go('ai');
aiFocus();
}
function aiAct(d, t) {
const A = aiS(), ch = aiCur(), msg = d.id && ch && ch.msgs.find(m => m.id === d.id);
const act = d.act;
if (act === 'aisend') return aiSend();
if (act === 'aistop') { if (A.run) A.run.ctl.abort(); return; }
if (act === 'aiattach') { const f = root.querySelector('[data-aifile]'); if (f) f.click(); return; }
if (act === 'aiattx') { A.att.splice(Number(d.i), 1); A.attErr = ''; aiPaintComp(); return aiFocus(); }
if (act === 'aipic' || act === 'aithink' || act === 'aicanvas') {
if (act === 'aipic') A.pic = !A.pic;
else if (act === 'aithink') A.think = !A.think;
else { A.canvas = !A.canvas; store.set('aiCanvas', A.canvas); if (A.canvas) aiAsgLoad(); }
aiPaintComp(); return aiFocus();
}
if (act === 'ainew') { A.cur = null; A.hist = false; A.att = []; A.attErr = ''; A.draft = ''; renderMain(); return aiFocus(); }
if (act === 'aihist') { A.hist = !A.hist; A.delArm = null; A.use = false; return renderMain(true); }
if (act === 'aiuse') return aiUseOpen(!A.use);
if (act === 'aichat') { A.cur = d.id; A.hist = false; A.delArm = null; return renderMain(); }
if (act === 'aidel') {
if (A.delArm !== d.id) { A.delArm = d.id; return renderMain(true); }
if (A.run && A.cur === d.id) A.run.ctl.abort();
A.chats = A.chats.filter(c => c.id !== d.id);
aiTx('readwrite', s => s.delete(d.id));
if (A.cur === d.id) A.cur = null;
A.delArm = null;
return renderMain(true);
}
if (act === 'aisug') {
const x = AI_SUGS()[Number(d.i)];
if (!x) return;
A.draft = x.f; A.pic = !!x.pic;
if (x.cv) { A.canvas = true; store.set('aiCanvas', true); }
const ta = aiEl('[data-aiin]');
if (ta) ta.value = A.draft;
aiPaintComp(); aiGrow(); aiFocus();
if (x.att) { const f = root.querySelector('[data-aifile]'); if (f) f.click(); }
return;
}
if (act === 'airetry') return aiRetry();
if (act === 'aiagain' && msg) {
const i = ch.msgs.indexOf(msg), um = ch.msgs.slice(0, i).reverse().find(m => m.r === 'u');
if (A.run || !um) return;
ch.msgs.push({ id: aiRid(), r: 'u', t: um.t, att: (um.att || []).slice(), at: Date.now() });
return aiGo(ch, true);
}
if (act === 'aicopy' && msg) {
const done = () => { t.innerHTML = I.tick + ' Copied'; setTimeout(() => { if (t.isConnected) t.innerHTML = I.copy + ' Copy'; }, 1600); };
if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(msg.t).then(done, () => {}); return;
}
if (act === 'aidl' && msg && msg.img) {
const a = document.createElement('a'), ext = (/^data:image\/(\w+)/.exec(msg.img.url) || [, 'jpeg'])[1];
a.href = msg.img.url; a.download = 'classboard-picture-' + new Date().toISOString().slice(0, 10) + '.' + (ext === 'jpeg' ? 'jpg' : ext);
document.body.appendChild(a); a.click(); a.remove();
stat('ai.dl'); return;
}
if (act === 'ailb' && t.src) {
const ov = document.createElement('div');
ov.className = 'ailb';
const im = document.createElement('img'); im.src = t.src; im.alt = t.alt || '';
ov.appendChild(im);
ov.addEventListener('click', () => ov.remove());
$('.win').appendChild(ov);
return;
}
if (act === 'aiasg' || act === 'aigrade') return aiFromAsg(act === 'aigrade');
if (act === 'aidoc' || act === 'aidocfc' || act === 'aidocqz') return aiFromDoc(act === 'aidocfc' ? 'fc' : act === 'aidocqz' ? 'qz' : '');
if (act === 'aiset') return aiFromSet(d.set);
if (act === 'aifcnew') { A.cur = null; A.hist = false; A.pic = false; A.att = []; A.attErr = ''; A.draft = 'Make me flashcards on '; S.stack = []; go('ai'); return aiFocus(); }
if (act === 'aifcsave' || act === 'aifcadd') { if (msg) aiFcSave(msg, Number(d.i), act === 'aifcadd' ? d.set : null); return; }
if (act === 'aifcgo') return fcGo(d.set, 'study');
if (act === 'aiqzgo' && msg) {
const b = [...(msg.t || '').matchAll(AI_QZ_RE)][Number(d.i)], f = b && aiQzParse(b[1]);
if (!f || !f.qs.length) return;
stat('ai.qzgo');
return qzFromChat({ k: 'q', t: f.title, c: f.cls, items: f.qs }, { ch: ch.id, m: msg.id, i: Number(d.i), cm: aiShared(msg, 'qz', d.i) });
}
if (act === 'aishare' && msg) return aiShareStart(ch, msg, d.k === 'f' ? 'f' : 'q', Number(d.i));
if (act === 'aishx' || act === 'aishcls' || act === 'aishname') {
const m2 = A.share && ch && ch.msgs.find(x => x.id === A.share.id);
if (act === 'aishx') A.share = null; else if (A.share && !A.share.busy) { if (act === 'aishname') { A.share.show = d.v === '1'; A.share.msg = null; } else A.share.c = d.v; }
if (m2) aiPaintMsg(m2);
return;
}
if (act === 'aishgo') return aiShare();
if (act === 'aiqznew') { A.cur = null; A.hist = false; A.pic = false; A.att = []; A.attErr = ''; A.draft = 'Make me a 10-question practice quiz on '; S.stack = []; go('ai'); return aiFocus(); }
if (act === 'aihgo') return aiHome();
if (act === 'aiopen') { go('ai'); return aiFocus(); }
if (act === 'aihclip' || act === 'aicheck' || act === 'aidue' || act === 'aidraw' || act === 'aiquiz') {
const F = aiFresh();
if (!F) { go('ai'); return; }
if (act === 'aicheck' && !F.draft) F.draft = 'Check my work and explain anything I got wrong.';
if (act === 'aidue') { F.canvas = true; store.set('aiCanvas', true); F.draft = F.draft || 'What do I have due this week, and what should I work on first?'; }
if (act === 'aidraw') F.pic = true;
if (act === 'aiquiz' && !F.draft) F.draft = 'Make me a 10-question practice quiz on ';
stat('ai.home');
go('ai');
if (act === 'aidue') return aiSend();
if (act === 'aihclip' || act === 'aicheck') { const f = root.querySelector('[data-aifile]'); if (f) f.click(); }
aiGrow(); return aiFocus();
}
}
// The "Classboard is now AI-powered" part at the top of the Overview: ask right here, or jump into the AI page with a
// shortcut. "AI-powered" uses the website's italic serif (Newsreader) and its violet-to-pink gradient.
function aiHero() {
if (!shownNav().some(n => n[0] === 'ai')) return '';
const chips = [['aidue', I.cal, 'What’s due this week?'], ['aicheck', I.clip, 'Check my work'], ['aidraw', I.pic, 'Make a picture'], ['aiquiz', I.quiz, 'Quiz me']];
return `<div class="aihero"><div class="aihl"><div class="aik">${I.ai}<span>New in Classboard</span></div><h3>Classboard is now <em>AI-powered.</em></h3><p>Ask anything, snap a photo of your homework, drop in a PDF or Word file, or make a picture.</p></div>
<div class="aihr2"><div class="aiask"><button class="aiic" data-act="aihclip" data-tip="Attach a photo or file">${I.clip}</button><input data-aihome data-keep="aihome" maxlength="4000" value="${esc(S.aiHome || '')}" placeholder="Ask Classboard AI anything…" autocomplete="off" aria-label="Ask Classboard AI"><button class="aisend" data-act="aihgo" aria-label="Ask">${I.up}</button></div>
<div class="aichips">${chips.map(([a, i, t]) => `<button data-act="${a}">${i}<span>${t}</span></button>`).join('')}<button class="go" data-act="aiopen"><span>Open AI</span><b>→</b></button></div></div></div>`;
}
// a new chat for a shortcut from the Overview; whatever was typed in the Overview box comes along
function aiFresh() {
const A = aiS();
if (A.run) return null;
A.cur = null; A.hist = false; A.pic = false; A.attErr = ''; A.delArm = null;
A.draft = (S.aiHome || '').trim(); S.aiHome = '';
return A;
}
function aiHome() {
const A = aiS();
if (!(S.aiHome || '').trim() || A.run) { go('ai'); return aiFocus(); }
if (!aiFresh()) return;
go('ai');
stat('ai.home');
aiSend();
}
function vLinks() {
const here = LIB ? location.origin : '', list = curSite().links;
return `<div class="card lks-card"><h2>Classboard links<span>${list.length} ${list.length === 1 ? 'link' : 'links'}</span></h2>
<p class="sub wrap">These are links to the Classboard website. Your games and study progress come with you.</p>
<div class="lks">${list.map(u => `<div class="lk"><span class="lkic">${I.link}</span><div class="grow"><b>${esc(u.replace(/^https?:\/\//, ''))}</b><div class="sub">${u === here ? 'You’re on this one' : u === list[0] ? 'Main link' : 'Same Classboard'}</div></div>
<button class="btn sm" data-lcopy="${esc(u)}/library.html">Copy</button><a class="btn sm pri" href="${esc(u)}/library.html" target="_blank" rel="noopener">${I.ext}Open</a></div>`).join('')}</div></div>`;
}
async function copyLink(b) {
stat('link.copy');
const u = b.dataset.lcopy, t = document.createElement('textarea');
t.value = u; t.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; root.appendChild(t); t.select();
let ok = false;
try { ok = document.execCommand('copy'); } catch (e) {}
t.remove();
if (!ok && navigator.clipboard) { try { await Promise.race([navigator.clipboard.writeText(u), new Promise((y, n) => setTimeout(n, 1500))]); ok = true; } catch (e) {} }
b.textContent = ok ? 'Copied' : 'Couldn’t copy'; setTimeout(() => { if (b.isConnected) b.textContent = 'Copy'; }, 1500);
}
// ---- Settings page (personal, saved in this browser) ----
const SIZES = { small: 0.9, normal: 1, large: 1.12 };
function applyPrefs() {
const bd = $('.bd');
bd.classList.toggle('th-light', P.theme === 'light');
bd.classList.toggle('th-mid', P.theme === 'midnight');
bd.classList.toggle('cd-full', !!P.full);
bd.classList.toggle('cd-still', !P.motion);
bd.classList.toggle('glass', P.glass !== false);
bd.classList.toggle('cd-blur', !!P.blurGrades);
bd.classList.toggle('tl-s', P.tiles === 'small');
bd.classList.toggle('tl-l', P.tiles === 'large');
bd.style.setProperty('--z', SIZES[P.size] || 1);
applySite();
snowSync();
}
function setPref(k, v) {
P[k] = v;
store.set('prefs', P);
S.setMsg = null; S.resetArm = false;
applyPrefs();
tick();
paintChrome();
renderMain(true);
}
// Changelog: every update so far, newest first, under a heading for each month
function vChangelog() {
const list = CHANGELOG.length && CHANGELOG[0][0] === RELEASE ? CHANGELOG : [[RELEASE, '', WHATSNEW]].concat(CHANGELOG);
let month = '';
const rows = list.map(([n, d, t, lv]) => {
const at = /^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) : null;
const m = at ? at.toLocaleDateString([], { month: 'long', year: 'numeric' }) : '';
const head = m && m !== month ? `<li class="clm">${esc(m)}</li>` : '';
if (m) month = m;
return head + `<li${n === RELEASE ? ' class="cur"' : ''}><span class="cv">v${verOf(n)}</span><div class="grow"><div class="clt">${lv === 0 ? `<span class="cbig">${n === 1 ? 'First version' : 'Big update'}</span>` : ''}${esc(t)}</div>${at ? `<div class="sub">${at.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}</div>` : ''}</div>${n === RELEASE ? '<span class="cnow">You’re on this one</span>' : ''}</li>`;
}).join('');
return `<div class="card clog"><div class="clhd"><span class="logo">${I.hist}</span><div class="grow"><div class="t">Classboard v${VERSION}</div><div class="sub wrap">Every update so far, newest first. The whole number only goes up for big updates, the first decimal for medium ones, and the later decimals for smaller ones and fixes.</div></div></div><ol class="clist">${rows}</ol></div>`;
}
function vSettings() {
const seg = (k, opts) => `<div class="seg mini">${opts.map(([v, l]) => `<button type="button" data-pref="${k}" data-val="${esc(v)}" class="${P[k] === v ? 'on' : ''}">${l}</button>`).join('')}</div>`;
const row = (label, sub, ctl) => `<div class="srow"><div class="grow"><div class="t">${label}</div>${sub ? `<div class="sub wrap">${sub}</div>` : ''}</div>${ctl}</div>`;
const tog = (k, label, sub) => `<label class="stog"><span class="grow"><span class="t">${label}</span>${sub ? `<span class="sub wrap">${sub}</span>` : ''}</span><input type="checkbox" data-ptog="${k}"${P[k] ? ' checked' : ''}><i></i></label>`;
const themes = [['dark', 'Dark', ['#121018', '#1a1721', '#252130']], ['light', 'Light', ['#ffffff', '#eef1f6', '#e1e6ef']], ['midnight', 'Midnight', ['#0b0c10', '#13151b', '#000000']]];
const ac = hexOk(P.accent) ? P.accent.toLowerCase() : '';
const siteAc = hexOk(SITE.accent) ? SITE.accent : '#a78bfa';
const starts = shownNav().filter(n => n[0] !== 'hallpass').map(n => [n[0], n[1]]).concat([['last', 'Last page I had open']]);
const m = S.setMsg;
return `<div class="card adm sset-c"><h2>Appearance<span>saved in this browser · stays when Classboard updates</span></h2>
${row('Theme', '', `<div class="thms">${themes.map(([k, l, c]) => `<button type="button" class="thc${P.theme === k ? ' on' : ''}" data-pref="theme" data-val="${k}"><div class="pv" style="background:${c[2]}">${c.slice(0, 2).map(x => `<i style="background:${x}"></i>`).join('')}<i style="background:${ac || siteAc};flex:.3"></i></div><span>${l}</span></button>`).join('')}</div>`)}
${row('Accent colour', 'Buttons, highlights and links', `<div class="sws"><button type="button" class="btn${ac ? '' : ' pri'}" data-pacc="" style="padding:4px 10px;font-size:12px">Default</button>${COLOR_CHOICES.map(c => `<button type="button" class="sw${ac === c ? ' on' : ''}" style="background:${c}" data-pacc="${c}" title="${c}"></button>`).join('')}<input type="color" data-pcolor value="${ac || siteAc}" title="Pick any colour"></div>`)}
${row('Text size', 'Makes everything in Classboard bigger or smaller', seg('size', [['small', 'Small'], ['normal', 'Normal'], ['large', 'Large']]))}
${tog('full', 'Fill the whole screen', 'Use the full browser window instead of a floating box')}
${tog('glass', 'Liquid Glass', 'See-through glass panels over a soft colour background. Turn off for the classic look, or if Classboard feels slow.')}
${tog('motion', 'Animations', 'Turn off to stop things sliding and fading')}
${WINTER ? tog('snow', 'Snow', 'Gentle snow over Classboard this winter. It stays off games, study guides and the AI chat.') : ''}</div>
<div class="card adm sset-c"><h2>General</h2>
${row('Clock', '', seg('clock24', [[false, '12-hour'], [true, '24-hour']]))}
${tog('seconds', 'Show seconds on the clock')}
</div>
<div class="card adm sset-c"><h2>Games</h2>
${row('Game tile size', '', seg('tiles', [['small', 'Small'], ['medium', 'Medium'], ['large', 'Large']]))}
${tog('gameMute', 'Start games with the sound off', 'Use the Sound button above a game to turn it on')}
${tog('recent', 'Show "Jump back in"', 'Your recently played games at the top of the library')}</div>
<div class="card adm sset-c"><h2>Reset</h2><div class="sacts">
<button type="button" class="btn" data-act="pclear">Clear recently played</button>
<button type="button" class="btn" data-act="preset">${S.resetArm ? 'Click again to reset everything' : 'Reset all settings'}</button>
<span class="amsg ${m ? m.cls : ''}">${m ? esc(m.text) : ''}</span></div></div>`;
}
// ---- Everything in your classes for search: every assignment, quiz, discussion, announcement, page, file and module.
// Loaded the first time you open search on Canvas, kept for this tab only (sessionStorage, never synced), refreshed after 15 minutes.
const SIDX_KEY = 'classdash_sidx', SIDX_AGE = 15 * 6e4;
let SIDX = null, SIDX_NEW = null;
const sidxMe = () => S.me && S.me.id != null ? String(S.me.id) + '@' + location.host : '';
function sidxCur() {
if (!SIDX) { try { const j = JSON.parse(sessionStorage.getItem(SIDX_KEY) || 'null'); if (j && Array.isArray(j.items)) SIDX = j; } catch (e) {} }
return SIDX && SIDX.me === sidxMe() ? SIDX : null;
}
function sidxDrop() { SIDX = null; try { sessionStorage.removeItem(SIDX_KEY); } catch (e) {} }
async function spotIndex() {
if (!isCanvas || LIB || SIDX_NEW || !S.courses.length || !sidxMe()) return;
const cur = sidxCur();
if (cur && Date.now() - cur.at < SIDX_AGE) return;
const run = SIDX_NEW = { me: sidxMe(), at: Date.now(), items: [], done: 0, total: S.courses.length };
const one = async c => {
const got = (path, n) => api('/api/v1/courses/' + c.id + path, n || 4).then(x => Array.isArray(x) ? x : []).catch(() => []);
const [asg, topics, anns, pages, quizzes, files, mods] = await Promise.all([got('/assignments?per_page=100&include[]=submission&order_by=due_at', 6), got('/discussion_topics?per_page=100'),
got('/discussion_topics?only_announcements=true&per_page=100', 2), got('/pages?per_page=100&sort=title'), got('/quizzes?per_page=100'), got('/files?per_page=100&sort=updated_at&order=desc', 3), got('/modules?include[]=items&per_page=50')]);
const out = [], seenA = new Set(), seenQ = new Set(), seenD = new Set();
asg.forEach(a => {
const sb = a.submission || {}, done = !!(sb.submitted_at || sb.workflow_state === 'graded' || sb.excused), q = a.quiz_id && !a.discussion_topic;
const g = sb.score != null ? fmtNum(sb.score) + (a.points_possible ? '/' + fmtNum(a.points_possible) : '') : '';
seenA.add(String(a.id)); if (a.quiz_id) seenQ.add(String(a.quiz_id)); if (a.discussion_topic) seenD.add(String(a.discussion_topic.id));
out.push({ t: q ? 'q' : 'a', n: a.name, c: c.id, i: String(q ? a.quiz_id : a.id), u: a.html_url, d: a.due_at || '', x: sb.missing ? 'Missing' : done ? 'Done' : '', g });
});
quizzes.forEach(z => { if (!seenQ.has(String(z.id))) out.push({ t: 'q', n: z.title, c: c.id, i: String(z.id), u: z.html_url, d: z.due_at || '' }); });
topics.forEach(t => { if (!seenD.has(String(t.id)) && !(t.assignment_id && seenA.has(String(t.assignment_id)))) out.push({ t: 'd', n: t.title, c: c.id, i: String(t.id), u: t.html_url, d: t.last_reply_at || t.posted_at || '' }); });
anns.forEach(t => out.push({ t: 'n', n: t.title, c: c.id, i: String(t.id), u: t.html_url, d: t.posted_at || '' }));
pages.forEach(pg => out.push({ t: 'p', n: pg.title, c: c.id, i: pg.url, u: pg.html_url, d: pg.updated_at || '' }));
files.forEach(f => out.push({ t: 'f', n: f.display_name || f.filename, c: c.id, i: String(f.id), u: '', d: f.updated_at || '' }));
mods.forEach(m => {
out.push({ t: 'm', n: m.name, c: c.id, i: String(m.id), u: '', d: '' });
(m.items || []).forEach(it => { if (/^(ExternalUrl|ExternalTool)$/.test(it.type)) out.push({ t: 'l', n: it.title, c: c.id, i: String(it.id), u: it.html_url || it.external_url || '', d: '', m: m.name }); });
});
run.items.push(...out.filter(x => x.n));
run.done++;
if (!$('.spot').hidden) paintOmni();
};
const list = S.courses.slice();
await Promise.all([0, 1].map(async () => { while (list.length) await one(list.shift()); }));
if (SIDX_NEW !== run) return;
SIDX_NEW = null;
SIDX = { me: run.me, at: run.at, items: run.items };
try { sessionStorage.setItem(SIDX_KEY, JSON.stringify(SIDX)); } catch (e) {}
if (!$('.spot').hidden) paintOmni();
}
// what each kind of class thing is called in search, which page opens it, and how high it ranks
const SIDX_KIND = { a: ['Assignment', I.check], q: ['Quiz', I.quiz], d: ['Discussion', I.talk], n: ['Announcement', I.news], p: ['Canvas page', I.doc], f: ['File', I.file], m: ['Module', I.folder], l: ['Link', I.link] };
function sidxItems() {
const src = SIDX_NEW && (!sidxCur() || SIDX_NEW.items.length > sidxCur().items.length) ? SIDX_NEW : sidxCur();
if (!src) return [];
const have = new Set(S.work.filter(x => x.course && x.aid).map(x => x.course.id + ':a:' + x.aid).concat(S.work.filter(x => x.course && x.type === 'quiz' && x.pid).map(x => x.course.id + ':q:' + x.pid)).concat(S.ann.filter(a => a.course).map(a => a.course.id + ':n:' + a.id)));
const now = Date.now();
return src.items.filter(x => !have.has(x.c + ':' + x.t + ':' + x.i)).map(x => {
const c = byId(x.c), k = SIDX_KIND[x.t] || SIDX_KIND.a, due = x.d ? new Date(x.d) : null, soon = due && due > now && due - now < 14 * DAY;
const when = (x.t === 'a' || x.t === 'q') && due ? 'due ' + due.toLocaleDateString([], { month: 'short', day: 'numeric' }) : '';
const kind = [k[0] + (x.x === 'Done' && x.t !== 'q' ? ' · done' : ''), c ? c.name : '', x.m || '', x.g || x.x || when].filter(Boolean).join(' · ');
const w = x.t === 'a' || x.t === 'q' ? (soon && x.x !== 'Done' ? 14 : due && due > now ? 9 : 4) : x.t === 'd' || x.t === 'n' ? 3 : 1;
const key = x.c + ':' + x.i, open = x.t === 'a' ? () => openAsg(key, x.u) : x.t === 'm' ? () => openCourse(x.c, 'modules')
: () => openCv({ q: 'quiz', d: 'disc', n: 'ann', p: 'page', f: 'file', l: 'item' }[x.t] + ':' + key, x.u || undefined);
return { kind, name: x.n, icon: k[1], color: c ? c.color : '', w, open };
});
}
// every setting on the Settings page, found by its name; opening one scrolls to it and lights it up
let SET_NAMES = null;
function setItems() {
if (!SET_NAMES) { try { SET_NAMES = [...new DOMParser().parseFromString(vSettings(), 'text/html').querySelectorAll('.srow .t, .stog .t')].map(el => el.textContent.trim()).filter(Boolean); } catch (e) { SET_NAMES = []; } }
return SET_NAMES.map(name => ({ kind: 'Setting', name, icon: I.gear, w: 6, open: () => {
go('settings');
setTimeout(() => { const el = [...root.querySelectorAll('.srow .t, .stog .t')].find(x => x.textContent.trim() === name), r = el && el.closest('.srow,.stog'); if (r) { r.scrollIntoView({ block: 'center', behavior: P.motion ? 'smooth' : 'auto' }); r.classList.add('sflash'); setTimeout(() => r.classList.remove('sflash'), 2200); } }, 80);
} }));
}
function omniItems() {
const out = shownNav().map(([v, label, icon]) => ({ kind: 'Page', name: label, addr: v, icon, w: 40, open: () => go(v) }));
out.push({ kind: 'Page', name: 'Settings', addr: 'settings', icon: I.gear, w: 35, open: () => go('settings') });
out.push({ kind: 'Page', name: 'Changelog', addr: 'changelog', icon: I.hist, w: 30, open: () => go('changelog') });
const classes = {};
DOCS.forEach(p => { classes[p.cls] = classes[p.cls] || p; });
Object.keys(classes).forEach(cls => out.push({ kind: 'Study class', name: cls, addr: 'study.' + slug(cls), icon: classes[cls].icon, color: classes[cls].color, w: 30,
open: () => { S.scls = cls; S.sq = ''; go('study'); } }));
DOCS.forEach(p => out.push({ kind: 'Study · ' + p.cls, name: p.name, addr: 'study.' + slug(p.cls) + '.' + slug(p.name), alt: 'study.' + slug(p.name), icon: p.icon, color: p.color, w: 25,
open: () => openDoc(p.id) }));
PACK.forEach(p => out.push({ kind: 'Game', name: p.name, addr: 'games.' + slug(p.name), icon: (p.theme && p.theme[2] ? svg(p.theme[2]) : I.game), w: 20,
open: () => playGame(p.id) }));
if (isCanvas && !LIB) {
S.courses.forEach(c => out.push({ kind: 'Class', name: c.name, addr: 'classes.' + slug(c.name), icon: I.book, color: c.color, w: 25,
open: () => openCourse(c.id) }));
S.work.forEach(x => x.url && out.push({ kind: (x.done || x.submitted ? 'Done · ' : 'Assignment · ') + x.courseName, name: x.title, icon: I.check, w: x.open ? 10 : 0,
open: () => openWork(x) }));
S.ann.forEach(a => a.course && out.push({ kind: 'Announcement · ' + a.course.name, name: a.title || 'Announcement', icon: I.news, w: 5,
open: () => a.id ? openCv('ann:' + a.course.id + ':' + Number(a.id), a.url) : null }));
S.grades.slice(0, 40).forEach(g => g.course && g.aid && out.push({ kind: 'Grade · ' + (g.score != null ? fmtNum(g.score) + (g.points ? '/' + fmtNum(g.points) : '') : g.grade || ''), name: g.title, icon: I.chart, w: 4,
open: () => openAsg(g.course.id + ':' + Number(g.aid), g.url) }));
S.work.forEach(x => x.mine && out.push({ kind: x.doneAt ? 'Your to-do · done' : 'Your to-do', name: x.title, icon: I.check, w: x.doneAt ? 2 : 10, open: () => go('todo') }));
out.push(...sidxItems());
out.push({ kind: 'Action', name: 'Refresh Canvas', addr: 'refresh', icon: I.refresh, w: 8, open: () => { S.courseCache = {}; S.asgCache = {}; S.cvCache = {}; S.ctCache = {}; sidxDrop(); load(); } });
}
fcSets().forEach(f => out.push({ kind: 'Flashcards · ' + ((f.cards || []).length) + ' cards', name: f.title || 'Flashcards', icon: I.cards, w: 8, open: () => fcGo(f.id, 'study') }));
out.push(...setItems());
if (!LIB) out.push({ kind: 'Action', name: 'Check for updates', addr: 'update', icon: I.down, w: 8, open: () => checkUpdates() });
out.push({ kind: 'Action', name: P.theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode', addr: 'theme', alt: 'dark light mode', icon: I.display || I.gear, w: 8, open: () => setPref('theme', P.theme === 'light' ? 'dark' : 'light') });
return out;
}
function omniSearch(raw) {
let q = raw.trim().toLowerCase();
if (!q) return omniItems().filter(x => x.kind === 'Page');
const head = q.split('.')[0];
if (ALIAS[head]) q = q.replace(head, ALIAS[head]);
const Q = smPrep(raw.replace(/\./g, ' '));
const res = omniItems().map(x => {
const addrs = [x.addr, x.alt].filter(Boolean);
let s = 0;
if (addrs.includes(q)) s = 1000;
else if (addrs.some(a => a.startsWith(q))) s = 600;
else s = smScore(Q, x.name, x.kind + ' ' + addrs.join(' '));
return s ? Object.assign({ s: s + x.w }, x) : null;
}).filter(Boolean).sort((a, b) => b.s - a.s || a.name.localeCompare(b.name)).slice(0, 18);
// nothing in Classboard has it: offer to ask Classboard AI instead (nothing is sent unless it's picked)
if (!res.length && shownNav().some(n => n[0] === 'ai')) res.push({ kind: 'Ask Classboard AI', name: raw.trim(), icon: I.ai, open: () => { S.aiHome = raw.trim(); aiHome(); } });
return res;
}
// ---- Search: a Spotlight-style glass bar over the middle of Classboard (click the sidebar Search, or Ctrl/⌘ K) ----
const SPOT_GROUPS = [[/^Page$/, 'Classboard'], [/^Action$/, 'Actions'], [/^Class$/, 'Classes'], [/^(Assignment|Done)/, 'Assignments'], [/^Your to-do/, 'To-dos'], [/^Quiz/, 'Quizzes'], [/^Grade/, 'Grades'], [/^Discussion/, 'Discussions'], [/^Announcement/, 'Announcements'], [/^Canvas page/, 'Pages'], [/^Module/, 'Modules'], [/^File/, 'Files'], [/^Link/, 'Links'], [/^Study/, 'Study'], [/^Flashcards/, 'Flashcards'], [/^Game$/, 'Games'], [/^Setting$/, 'Settings'], [/^Ask Classboard AI$/, 'Classboard AI']];
const spotGroup = x => (SPOT_GROUPS.find(g => g[0].test(x.kind)) || [0, x.kind])[1];
function paintOmni() {
const box = $('[data-omni]'), drop = $('.spres');
if (!box || $('.spot').hidden) return;
const q = box.value, res = q.trim() ? omniSearch(q) : [], order = [], groups = {};
res.slice(1).forEach(x => { const g = spotGroup(x); if (!groups[g]) { groups[g] = []; order.push(g); } groups[g].push(x); });
S.omni = res.length ? [res[0]].concat(...order.map(g => groups[g])) : [];
if (S.omniSel >= S.omni.length) S.omniSel = 0;
let i = 0;
const row = (x, top) => { const n = i++; return `<div class="oit${top ? ' top' : ''}${n === S.omniSel ? ' on' : ''}" data-oi="${n}" role="option" aria-selected="${n === S.omniSel}"><span class="oic"${x.color ? ` style="background:${esc(x.color)};color:#0b0a10"` : ''}>${x.icon || I.search}</span>
<div class="grow"><div class="t">${esc(x.name)}</div><div class="sub">${esc(x.kind)}</div></div>${x.addr && x.kind !== 'Action' ? `<span class="addr">${esc(x.addr)}</span>` : ''}${top ? '<span class="kbd">↵</span>' : ''}</div>`; };
drop.innerHTML = S.omni.length ? `<div class="ohd">Top hit</div>${row(S.omni[0], true)}` + order.map(g => `<div class="ohd">${esc(g)}</div>${groups[g].map(x => row(x)).join('')}`).join('')
: q.trim() ? `<div class="ohint">${SIDX_NEW && !sidxCur() ? 'Still looking through your classes…' : `Nothing in Classboard matches “${esc(q.trim())}”.`}</div>` : '';
if (SIDX_NEW && q.trim() && S.omni.length) drop.innerHTML += `<div class="ohint sload"><span class="aspin"></span>Looking through your classes… ${SIDX_NEW.done} of ${SIDX_NEW.total}</div>`;
$('.spw').classList.toggle('has', !!drop.innerHTML);
}
function spotOpen() {
const sp = $('.spot');
if (!sp.hidden) { omniBox.focus(); omniBox.select(); return; }
sp.hidden = false; S.omniSel = 0; omniBox.value = '';
loadLib(); spotIndex(); paintOmni();
omniBox.focus({ preventScroll: true });
}
function spotClose() {
const sp = $('.spot');
if (sp.hidden) return;
clearTimeout(searchT.o);
sp.hidden = true; $('.spres').innerHTML = ''; $('.spw').classList.remove('has');
if (root.activeElement === omniBox) omniBox.blur();
}
function omniOpen(i) {
const x = S.omni && S.omni[i];
if (!x) return;
spotClose();
x.open();
}
function omniClose() { spotClose(); }
const omniBox = $('[data-omni]');
$('.sb .omni').addEventListener('click', spotOpen);
omniBox.addEventListener('input', () => { S.omniSel = 0; paintOmni(); statSearch('o', omniBox.value, (S.omni || []).length); });
omniBox.addEventListener('blur', () => setTimeout(() => { if (root.activeElement !== omniBox && document.hasFocus()) spotClose(); }, 0));
$('.spot').addEventListener('mousedown', e => {
if (e.target === e.currentTarget) { e.preventDefault(); spotClose(); }
else if (e.target !== omniBox) e.preventDefault();
});
$('.spres').addEventListener('click', e => { const it = e.target.closest('[data-oi]'); if (it) omniOpen(Number(it.dataset.oi)); });
$('.spres').addEventListener('mousemove', e => {
const it = e.target.closest('[data-oi]');
if (it && Number(it.dataset.oi) !== S.omniSel) { S.omniSel = Number(it.dataset.oi); root.querySelectorAll('.spres .oit').forEach((el, i) => { el.classList.toggle('on', i === S.omniSel); el.setAttribute('aria-selected', i === S.omniSel); }); }
});
function omniKey(e) {
if (e.type !== 'keydown') return;
const n = (S.omni || []).length;
if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
e.preventDefault();
if (n) { S.omniSel = (S.omniSel + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; paintOmni(); const on = root.querySelector('.spres .oit.on'); if (on) on.scrollIntoView({ block: 'nearest' }); }
} else if (e.key === 'Enter') {
e.preventDefault();
const v = omniBox.value, sel = S.omniSel || 0;
clearTimeout(searchT.o);
sealed(v).then(ok => { if (ok) { spotClose(); openAdmin(); } else omniOpen(sel); });
}
else if (e.key === 'Escape') { e.preventDefault(); if (omniBox.value) { omniBox.value = ''; S.omniSel = 0; paintOmni(); } else spotClose(); }
else if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); spotClose(); }
}
root.addEventListener('click', e => {
if (e.target === $('.bd')) return LIB || !P.outside ? null : close();
const gm = root.querySelector('.gmenu');
if (gm && !gm.hidden && !e.target.closest('[data-act="gmore"]')) gm.hidden = true;
const why = e.target.closest('[data-why]');
if (why) { S.rep.why = why.dataset.why; root.querySelectorAll('[data-why]').forEach(b => b.classList.toggle('on', b === why)); return; }
const lk = e.target.closest('a[href]');
if (lk && !lk.hasAttribute('data-ext') && !lk.hasAttribute('data-asg') && !lk.hasAttribute('data-cv') && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) && lk.closest('.ct')) {
const r = canvasRoute(lk.getAttribute('href'));
if (r) { e.preventDefault(); routeTo(r, lk.href); return; }
}
const t = e.target.closest('[data-go],[data-course],[data-done],[data-tddel],[data-asg],[data-cv],[data-ctab],[data-cfold],[data-seg],[data-cat],[data-scls],[data-sfold],[data-skind],[data-reqcls],[data-reqtopic],[data-sched],[data-lunch],[data-pack],[data-docnew],[data-dockey],[data-dockeyview],[data-rstar],[data-doc],[data-cm],[data-pref],[data-pacc],[data-act]');
if (!t) return;
const d = t.dataset;
if (d.act && ST_ACTS[d.act]) stat(ST_ACTS[d.act]);
if (d.asg && !d.act) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); openAsg(d.asg, t.getAttribute('href')); return; }
if (d.cv && !d.act) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); openCv(d.cv, t.getAttribute('href')); return; }
const toReq = sel => { const el = root.querySelector(sel) || root.querySelector('[data-req="scls"]'); if (el) { el.scrollIntoView({ block: 'center', behavior: P.motion ? 'smooth' : 'auto' }); el.focus({ preventScroll: true }); } };
if (d.docnew) {
const p = DOCS.find(x => x.id === d.docnew);
store.set('recentDocs', [{ id: d.docnew, at: Date.now() }, ...store.get('recentDocs', []).filter(x => x.id !== d.docnew)].slice(0, 6));
if (p && openBlank(p)) { statDoc(d.docnew); stat('doc.newtab'); } else openDoc(d.docnew);
}
else if (d.dockey) openDoc(d.dockey, true);
else if (d.cm && !d.act) cmOpen(d.cm);
else if (d.rstar) { S.rate = { id: S.doc, stars: Number(d.rstar), text: S.rate && S.rate.id === S.doc ? S.rate.text : '', focus: !(S.rate && S.rate.stars) }; paintRate(); }
else if (d.dockeyview != null) { S.docKey = d.dockeyview === '1'; renderMain(true); }
else if (d.skind) { S.skind = d.skind; renderMain(true); }
else if (d.reqcls) { S.req.scls = d.reqcls; if (!(S.req.steacher || '').trim()) S.req.steacher = teacherFor(d.reqcls) || ''; S.reqMsg.study = null; renderMain(true); toReq(S.req.steacher ? '[data-req="stopic"]' : '[data-req="steacher"]'); }
else if (d.reqtopic) { S.req.stopic = S.sq.trim(); if (S.scls !== 'All') S.req.scls = S.scls; S.reqMsg.study = null; renderMain(true); toReq(S.req.scls ? '[data-req="stopic"]' : '[data-req="scls"]'); }
else if (d.pref) setPref(d.pref, d.val === 'true' ? true : d.val === 'false' ? false : d.val);
else if (d.pacc != null) setPref('accent', d.pacc);
else if (d.act === 'settings') go('settings');
else if (d.act === 'teachers') go('teachers');
else if (d.act === 'tcopy') teachCopy(t);
else if (d.act === 'tfull') window.open(GATE_HOME + '/teachers.html', '_blank', 'noopener');
else if (d.act === 'gamesre') gamesRetry();
else if (d.act === 'changelog') go('changelog');
else if (d.act && d.act.startsWith('fc')) fcAct(d);
else if (d.act && d.act.startsWith('xfer')) xferAct(d);
else if (d.act && d.act.startsWith('cmx')) cmAdmAct(d);
else if (d.act && d.act.startsWith('lkx')) lkAdmAct(d);
else if (d.act && d.act.startsWith('cm')) cmAct(d, t);
else if (d.act && d.act.startsWith('qz')) qzAct(d);
else if (d.act && d.act.startsWith('ai')) aiAct(d, t);
else if (d.act === 'gmore') { const m = root.querySelector('.gmenu'); if (m) m.hidden = !m.hidden; }
else if (d.act === 'report') { const b = root.querySelector('.rep'); if (b) b.hidden = !b.hidden; const m = root.querySelector('.gmenu'); if (m) m.hidden = true; }
else if (d.act === 'reportsend') sendReport();
else if (d.act === 'altsrc') altSource();
else if (d.act === 'bnrall') { S.bnrAll = true; paintBanners(); }
else if (d.act === 'admin') openAdmin();
else if (d.act === 'qswitch') quickSwitch();
else if (d.act === 'tdadd') addMine();
else if (d.act && /^(tin|drep)/.test(d.act)) postAct(d);
else if (d.act === 'asgback' || d.act === 'pgback') pageBack();
else if (d.act === 'qsrec') { S.qsRec = !S.qsRec; renderMain(true); }
else if (d.act === 'qsclear') { S.qsRec = false; setPref('qsKey', null); }
else if (d.act === 'sound') { S.soundOn = !S.soundOn; const gf = root.querySelector('.gframe'); try { if (gf && gf.contentWindow) gf.contentWindow.postMessage({ cdMute: !S.soundOn }, '*'); } catch (err) {} paintSound(); }
else if (d.act === 'pclear') { store.set('recent', []); S.setMsg = { text: 'Recently played cleared.', cls: 'ok' }; renderMain(true); }
else if (d.act === 'preset') {
if (!S.resetArm) { S.resetArm = true; S.setMsg = null; renderMain(true); return; }
P = Object.assign({}, PREF_DEFAULT); store.set('prefs', P);
applyPrefs(); tick(); paintChrome();
S.resetArm = false; S.setMsg = { text: 'Settings reset to the defaults.', cls: 'ok' }; renderMain(true);
}
else if (d.ctab) { S.ctab = d.ctab; renderMain(); }
else if (d.cfold) { S.cfolder[S.courseId] = d.cfold; renderMain(); }
else if (d.go) { S.stack = []; go(d.go); }
else if (d.course) openCourse(d.course);
else if (d.tddel) delMine(d.tddel);
else if (d.done && d.done.startsWith('mine:')) toggleMine(d.done.slice(5));
else if (d.done) {
if (S.done.has(d.done)) S.done.delete(d.done); else S.done.add(d.done);
store.set('done', [...S.done]);
refreshOpen();
renderMain(true);
}
else if (d.seg) { S.seg = d.seg; renderMain(true); }
else if (d.cat) { S.cat = d.cat; renderMain(true); }
else if (d.scls) { S.scls = d.scls; renderMain(true); }
else if (d.sfold) { const sec = t.closest('.cpan'); if (sec && !sec.classList.contains('nofold')) { const from = still() ? null : studySpots(), m = store.get('studyFold', {}); m[d.sfold] = !sec.classList.contains('shut'); store.set('studyFold', m); filterStudy(); if (from) slideStudy(from, sec.classList.contains('shut') ? null : sec); } }
else if (d.doc) openDoc(d.doc);
else if (d.sched) { S.schedKey = d.sched; renderMain(true); }
else if (d.lunch) { S.lunch = Number(d.lunch); store.set('lunch', S.lunch); paintSched(); renderMain(true); }
else if (d.pack) playGame(d.pack);
else if (d.act === 'random') { const v = visibleTiles(); if (v.length) v[Math.floor(Math.random() * v.length)].click(); }
else if (d.act === 'license') showLicense($('.ct'));
else if (d.act === 'newtab') openBlank();
else if (d.act === 'besttab') { const p = PACK.find(x => x.id === S.game); if (p) openBlank(p); }
else if (d.act === 'tabnoteclose') { const n = root.querySelector('.tabnote'); if (n) n.remove(); }
else if (d.act === 'ratesend') sendRating();
else if (d.act === 'ratehide') hideRate();
else if (d.act === 'rateedit') { const was = store.get('ratings', {})[S.doc]; S.rate = { id: S.doc, stars: was ? was.s : 0, text: '' }; paintRate(); }
else if (d.act === 'libtab') openLibraryTab();
else if (d.act === 'full') { const f = root.querySelector('.gframe'); if (f && f.requestFullscreen) f.requestFullscreen(); }
else if (d.act === 'reload') renderMain();
else if (d.act === 'close') close();
else if (d.act === 'zlater') { S.zqLater = true; zqBar(); }
else if (d.act === 'zconnect') zqConnect();
else if (d.act === 'alrok' || d.act === 'alrclose' || d.act === 'alrgo') alertAct(d.act);
else if (d.act === 'hallpass') openHallPass();
else if (d.act === 'checkupd') checkUpdates();
else if (d.act === 'calsub') { S.calSub = !S.calSub; renderMain(true); }
else if (d.act === 'calcopy') calCopy();
else if (d.act === 'downretry') { stat('down.retry'); downRetry(); }
else if (d.act === 'downpvx') { S.downPv = false; go('admin'); }
else if (d.act === 'refresh') { if (usesLib(S.view)) loadLib(true); else { sidxDrop(); S.courseCache = {}; S.asgCache = {}; S.cvCache = {}; S.ctCache = {}; load(); } }
});
root.addEventListener('input', e => {
const t = e.target;
if (t.matches('[data-fct]')) fcUpdate(S.fc.id, x => { x.title = t.value; });
else if (t.matches('[data-fcc]')) { const [i, f] = t.dataset.fcc.split(':'); fcUpdate(S.fc.id, x => { if (x.cards[i]) x.cards[i][f] = t.value; }); }
else if (t.matches('[data-fcimp]')) S.fc.imp = t.value;
else if (t.matches('[data-xin]')) S.xfer.inCode = t.value;
else if (t.matches('[data-tdin]')) S.tdDraft = t.value;
else if (t.matches('[data-tddate]')) S.tdDate = t.value;
else if (t.matches('[data-aiin]')) { aiS().draft = t.value; aiGrow(); }
else if (t.matches('[data-aihome]')) S.aiHome = t.value;
else if (t.matches('[data-aishn]')) { if (aiS().share) aiS().share.t = t.value; }
else if (t.matches('[data-aishc]')) { if (aiS().share) aiS().share.c = t.value; }
});
root.addEventListener('change', e => {
const t = e.target;
if (t.matches('[data-ptog]')) setPref(t.dataset.ptog, t.checked);
else if (t.matches('[data-pstart]')) setPref('start', t.value);
else if (t.matches('[data-pcolor]') && hexOk(t.value)) setPref('accent', t.value.toLowerCase());
});
root.addEventListener('input', e => {
if (e.target.matches('[data-pcolor]') && hexOk(e.target.value)) $('.bd').style.setProperty('--ac', e.target.value);
});
root.addEventListener('contextmenu', e => { if (holdEl(e)) e.preventDefault(); });
root.addEventListener('input', e => {
const t = e.target;
if (t.matches('[data-tin]')) {
const key = String(S.asg || ''), o = tinOf(key);
o[t.dataset.tin] = t.value;
draftKeep('asg:' + key, o);
if (t.dataset.tin === 'text') { const wc = $('[data-tinwc]'); if (wc) wc.textContent = wordCount(t.value); }
} else if (t.matches('[data-drep]')) {
const ck = String(S.cv || ''), r = drepOf(ck, t.dataset.drep);
r.text = t.value;
draftKeep('rep:' + ck + '|' + t.dataset.drep, { text: r.text });
} else if (t.matches('[data-dq]')) {
dui(String(S.cv || '')).q = t.value;
clearTimeout(dqTimer); dqTimer = setTimeout(() => { if (S.view === 'cpage') renderMain(true); }, 160);
}
});
root.addEventListener('change', e => {
if (e.target.matches('[data-tinfile]')) { tinAdd(Array.from(e.target.files || [])); e.target.value = ''; }
else if (e.target.matches('[data-aifile]')) { const fs = Array.from(e.target.files || []); e.target.value = ''; aiAddFiles(fs); }
else if (e.target.matches('[data-dfile]')) { const f = e.target.files && e.target.files[0]; if (f) { const r = drepOf(String(S.cv || ''), e.target.dataset.dfile); r.file = f; r.err = ''; renderMain(true); } e.target.value = ''; }
});
const tinZone = e => S.view === 'asg' && e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files') ? $('.tdrop:not(.off)') : null;
root.addEventListener('dragover', e => { const z = tinZone(e); if (!z) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; z.classList.add('over'); });
root.addEventListener('dragleave', e => { const z = $('.tdrop.over'); if (z && (!e.relatedTarget || !root.contains(e.relatedTarget))) z.classList.remove('over'); });
root.addEventListener('drop', e => { const z = tinZone(e); if (!z) return; e.preventDefault(); z.classList.remove('over'); tinAdd(Array.from(e.dataTransfer.files || [])); });
const aiZone = e => S.view === 'ai' && e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files') ? $('.aibox') : null;
root.addEventListener('dragover', e => { const z = aiZone(e); if (!z) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; z.classList.add('drag'); });
root.addEventListener('dragleave', e => { const z = $('.aibox.drag'); if (z && (!e.relatedTarget || !root.contains(e.relatedTarget))) z.classList.remove('drag'); });
root.addEventListener('drop', e => { const z = aiZone(e); if (!z) return; e.preventDefault(); z.classList.remove('drag'); aiAddFiles(Array.from(e.dataTransfer.files || [])); });
root.addEventListener('paste', e => { if (!(e.target.matches && e.target.matches('[data-aiin]')) || !e.clipboardData) return; const fs = Array.from(e.clipboardData.files || []); if (!fs.length) return; e.preventDefault(); aiAddFiles(fs); });
root.addEventListener('submit', e => {
if (e.target.closest && e.target.closest('[data-unlock]')) { e.preventDefault(); unlockAdmin(); return; }
const f = e.target.closest && e.target.closest('[data-reqform]');
if (!f) return;
e.preventDefault();
sendReq(f.dataset.reqform);
});
root.addEventListener('input', e => {
if (e.target.matches('[data-req]')) {
S.req[e.target.dataset.req] = e.target.value;
if (e.target.dataset.req === 'scls' && !(S.req.steacher || '').trim()) { const t = teacherFor(e.target.value); const ti = root.querySelector('[data-req="steacher"]'); if (t && ti) { S.req.steacher = t; ti.value = t; } }
return;
}
if (e.target.matches('[data-period]')) {
const k = e.target.dataset.period, v = e.target.value.trim();
if (v) S.periods[k] = v; else delete S.periods[k];
store.set('periods', S.periods);
paintSched();
return;
}
if (!e.target.matches('[data-search]')) return;
if (S.view === 'study') { S.sq = e.target.value; statSearch('s', S.sq, filterStudy()); } else { S.q = e.target.value; statSearch('g', S.q, filterGames()); }
});
function onKey(e) {
const down = e.type === 'keydown', study = S.view === 'study';
if (gateOv) {
e.stopPropagation();
if (e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab' || /^F\d+$/.test(e.key)) return;
e.preventDefault();
if (!down || e.repeat) return;
if (e.key === 'Escape') close();
else if ((e.key === 'Enter' || e.key === ' ') && gateOv.classList.contains('off') && !gateOv.classList.contains('lk')) { const f = root.activeElement; if (f && f.closest && f.closest('.cin-ov') && f.matches('button:not([disabled])')) f.click(); else gateRetry(); }
return;
}
if (S.updating) { e.preventDefault(); e.stopPropagation(); return; }
if (S.alr) {
e.stopPropagation();
if (e.key === 'Tab') return;
e.preventDefault();
if (!down || e.repeat) return;
if (e.key === 'Escape') alertAct('alrclose');
else if (e.key === ' ' || e.key === 'Enter') { const f = root.activeElement; if (f && f.closest && f.closest('.alr-ov') && f.matches('button:not([disabled])')) f.click(); else alertAct('alrok'); }
return;
}
if (S.qsRec) {
e.preventDefault(); e.stopPropagation();
if (!down || ['Shift', 'Control', 'Alt', 'Meta', 'OS', 'AltGraph', 'CapsLock'].includes(e.key)) return;
S.qsRec = false;
if (e.key === 'Escape') return renderMain(true);
if (e.key === 'Backspace' || e.key === 'Delete') return setPref('qsKey', null);
return setPref('qsKey', keyOf(e));
}
if (down && !e.repeat && P.qsKey && keyMatch(keyOf(e), P.qsKey)) { e.preventDefault(); e.stopPropagation(); quickSwitch(); return; }
if (down && S.view === 'cards' && S.fc.mode === 'study' && !(root.activeElement && root.activeElement.matches('input,textarea,select'))) {
const act = { ' ': 'fcflip', ArrowRight: 'fcnext', ArrowLeft: 'fcprev', '1': 'fcno', '2': 'fcyes' }[e.key];
if (act) { e.preventDefault(); e.stopPropagation(); fcAct({ act }); return; }
}
if (down && S.view === 'quiz' && S.qz && S.qz.src && S.qz.src.k !== 'f' && !S.qz.done && !S.qz.rep && !e.ctrlKey && !e.metaKey && !e.altKey && !(root.activeElement && root.activeElement.matches('input,textarea,select'))) {
const Z = S.qz, i = Math.min(Z.i, Z.run.length - 1), perm = Z.perm[i], n = /^[1-6]$/.test(e.key) ? Number(e.key) - 1 : /^[a-fA-F]$/.test(e.key) ? e.key.toUpperCase().charCodeAt(0) - 65 : -1;
if (n >= 0 && n < perm.length && Z.pick[i] == null) { e.preventDefault(); e.stopPropagation(); qzAct({ act: 'qzpick', c: String(perm[n]) }); return; }
if ((e.key === 'Enter' || e.key === 'ArrowRight') && Z.pick[i] != null) { e.preventDefault(); e.stopPropagation(); qzAct({ act: 'qznext' }); return; }
}
if (down && e.key === 'Enter' && root.activeElement && root.activeElement.matches('[data-aishn],[data-aishc]')) { e.preventDefault(); e.stopPropagation(); aiShare(); return; }
if (root.activeElement === omniBox) { omniKey(e); e.stopPropagation(); return; }
if (down && (e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); e.stopPropagation(); spotOpen(); return; }
if (down && e.key === 'Enter' && root.activeElement && root.activeElement.matches('[data-rtext]')) { e.preventDefault(); e.stopPropagation(); sendRating(); return; }
if (down && e.key === 'Enter' && root.activeElement && root.activeElement.matches('[data-xin]')) { e.preventDefault(); e.stopPropagation(); xferAct({ act: 'xferload' }); return; }
if (down && e.key === 'Enter' && root.activeElement && (root.activeElement.matches('input[data-tin]') || ((e.ctrlKey || e.metaKey) && root.activeElement.matches('[data-tin],[data-drep]')))) { e.preventDefault(); e.stopPropagation(); const f = root.activeElement; if (f.matches('[data-drep]')) drepGo(f.dataset.drep); else tinGo(String(S.asg || '')); return; }
if (down && e.key === 'Enter' && root.activeElement && root.activeElement.matches('[data-tdin],[data-tddate]')) { e.preventDefault(); e.stopPropagation(); addMine(); return; }
if (down && e.key === 'Enter' && !e.shiftKey && !e.isComposing && root.activeElement && root.activeElement.matches('[data-aiin]')) { e.preventDefault(); e.stopPropagation(); aiSend(); return; }
if (down && e.key === 'Enter' && !e.isComposing && root.activeElement && root.activeElement.matches('[data-aihome]')) { e.preventDefault(); e.stopPropagation(); aiHome(); return; }
if (down && e.key === 'Escape' && S.view === 'ai' && ($('.ailb') || aiS().hist || aiS().use)) { e.preventDefault(); e.stopPropagation(); const lb = $('.ailb'); if (lb) lb.remove(); else { aiS().hist = false; aiS().use = false; renderMain(true); } return; }
if (down && e.key === 'Enter' && root.activeElement && root.activeElement.matches('[data-unlock] [data-tok]')) { e.preventDefault(); e.stopPropagation(); unlockAdmin(); return; }
if (down && (e.key === 'Enter' || e.key === ' ') && root.activeElement && root.activeElement.matches('.rr,.ccard,.cph[data-sfold]')) { e.preventDefault(); e.stopPropagation(); root.activeElement.click(); return; }
const box = usesLib(S.view) && $('[data-search]'), typing = box && root.activeElement === box;
const q = study ? S.sq : S.q;
const inField = root.activeElement && root.activeElement.matches('input,textarea,select');
if (down && inField && !typing && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); root.activeElement.blur(); return; }
if (down && box && e.key === '/' && !typing && !inField) { e.preventDefault(); e.stopPropagation(); box.focus(); return; }
if (down && typing && e.key === 'Enter') {
const v = study ? visibleDocs() : visibleTiles(), k = q.trim().toLowerCase();
const pick = v.find(t => t.dataset.name === k) || v.find(t => t.dataset.name.startsWith(k)) || v[0];
if (pick) pick.click();
e.stopPropagation(); return;
}
if (down && typing && e.key === 'Escape' && q) {
e.preventDefault(); e.stopPropagation(); box.value = '';
if (study) { S.sq = ''; filterStudy(); } else { S.q = ''; filterGames(); }
return;
}
if (down && e.key === 'Escape') {
e.preventDefault(); e.stopPropagation();
if (S.view === 'play') go('games'); else if (S.view === 'read' || S.view === 'cards') go('study'); else if (S.view === 'quiz') qzAct({ act: 'qzback' }); else if (PAGEV.includes(S.view)) pageBack(); else if (!LIB) close();
return;
}
e.stopPropagation();
}
const tick = () => {
const n = new Date();
if (document.visibilityState === 'visible') ST.t++;
if (S.view === 'play' && S.game && document.visibilityState === 'visible') {
playPending += 1000;
if (playPending >= 15000) { flushPlay(); const el = root.querySelector('.gbar .ptime'); if (el) el.textContent = ptimeText(); }
}
$('.clock').textContent = fmtTime(n, P.seconds);
$('.date').textContent = n.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
paintSched();
if (S.view === 'schedule' && n.getSeconds() === 0 && !(root.activeElement && root.activeElement.matches('[data-period]'))) renderMain(true);
};
const clockT = setInterval(tick, 1000);
const oldOverflow = document.documentElement.style.overflow;
document.documentElement.style.overflow = 'hidden';
function onMsg(e) {
const gf = S.view === 'play' && root.querySelector('.gframe'), d = e.data;
if (!gf || e.source !== gf.contentWindow || !d || typeof d !== 'object') return;
if (d.cdReady) { try { gf.contentWindow.postMessage({ cdMute: !S.soundOn }, '*'); } catch (err) {} }
else if (d.cdKey) { if (keyMatch(d.cdKey, P.qsKey)) quickSwitch(); }
else if (d.cdSave && typeof d.cdSave === 'object' && S.game) saveGame(S.game, d.cdSave);
else if (d.cdFail) autoAlt(d.cdFail);
}
window.addEventListener('keydown', onKey, true);
window.addEventListener('keyup', onKey, true);
window.addEventListener('message', onMsg);
window.addEventListener('message', onDocMsg);
root.addEventListener('input', e => { if (e.target.matches && e.target.matches('[data-rtext]') && S.rate) S.rate.text = e.target.value; });
function close() {
clearInterval(siteT);
document.removeEventListener('visibilitychange', siteShown);
flushPlay();
statStop();
if (zqSync) zqSync.closed();
clearTimeout(refreshT);
window.removeEventListener('storage', onStorage);
document.removeEventListener('visibilitychange', onShown);
if (window.__classDashRefresh === refreshFromStore) window.__classDashRefresh = null;
window.removeEventListener('message', onMsg);
window.removeEventListener('message', onDocMsg);
clearInterval(clockT);
window.removeEventListener('keydown', onKey, true);
window.removeEventListener('keyup', onKey, true);
document.documentElement.style.overflow = oldOverflow;
host.remove();
}
host.__close = close;
// ---- Sync with the website ----
// Classboard here keeps the same progress as the Classboard website (library.html on ZQ_HOME explains the store).
// Connect opens ZQ_HOME/library.html#zqc=<this site> in a small window, which sends back the website's id for this browser.
// From then on every classdash_* value except per-computer ones (ZQ_LOCAL) goes to the store with the time it
// changed, and what changed on the website comes back; the newest change wins. On the very first sync what was
// here and what the website has are combined (like importing a file), since neither is newer. One copy runs per
// page (window.__zqSync), however often Classboard is opened and closed on it. Not in library mode: the website
// page runs its own.
const ZQ_HOME = 'https://cb-sync-x5rru.web.app';
const ZQ_LINKS = [ZQ_HOME].concat(LINKS_DEFAULT);
function zqEngine() {
const API = ['https://educationalcanvas.vercel.app/api/zq'];
const ZQ_LOCAL = ['code', 'installed', 'admintoken', 'admin', 'lib', 'site', 'newGames', 'justUpdated', 'assignPool', 'noticeDone', 'gameSrc', 'lastView', 'seenDocs', 'streak', 'drafts', 'lk', 'akf'];
const SAVE = /^classdash_(save|docsave):/, DAY = 864e5, ZK = 'zq.s';
const parse = s => { try { return JSON.parse(s); } catch (e) { return undefined; } };
const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
const nameOf = k => k.slice(10).split(':')[0];
const cur = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const syncKey = k => typeof k === 'string' && k.length <= 420 && /^classdash_[A-Za-z]+(:|$)/.test(k) && !ZQ_LOCAL.includes(nameOf(k));
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + '.' + s.length; };
const later = (ms, v) => new Promise(r => setTimeout(() => r(v), ms));
const limit = ms => { if (typeof AbortController !== 'function') return undefined; const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; };
const dayNum = s => { const m = String(s || '').match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); return m ? Date.UTC(+m[1], m[2] - 1, +m[3]) : 0; };
const addNums = (a, b, again) => { const o = Object.assign({}, a); Object.keys(b).forEach(k => { const x = Number(o[k]) || 0, y = Number(b[k]) || 0; o[k] = again ? Math.max(x, y) : x + y; }); return o; };
// a = what's here, b = what the website has (both parsed): the same rules as importing a file on the website
function merge(name, a, b) {
const A = Array.isArray(a), B = Array.isArray(b);
if (name === 'cards' && A && B) {
const sets = {};
a.concat(b).forEach(x => { if (x && typeof x.id === 'string' && (!sets[x.id] || (Number(x.at) || 0) > (Number(sets[x.id].at) || 0))) sets[x.id] = x; });
return Object.values(sets).sort((x, y) => (y.at || 0) - (x.at || 0));
}
if (name === 'recentDocs' && A && B) {
const all = a.concat(b).filter(r => r && typeof r.id === 'string').sort((x, y) => (y.at || 0) - (x.at || 0));
return all.filter((r, i) => all.findIndex(x => x.id === r.id) === i).slice(0, 6);
}
if (name === 'recent' && A && B) return a.concat(b).filter((k, i, l) => typeof k === 'string' && l.indexOf(k) === i).slice(0, 7);
if (name === 'playAll' && isObj(a) && isObj(b)) return addNums(a, b, true);
if (name === 'playtime' && isObj(a) && isObj(b)) {
if (dayNum(a.day) !== dayNum(b.day)) return dayNum(b.day) > dayNum(a.day) ? b : a;
return { day: a.day, ms: Math.max(a.ms || 0, b.ms || 0), games: addNums(a.games || {}, b.games || {}, true) };
}
if (name === 'ratings' && isObj(a) && isObj(b)) {
const r = Object.assign({}, a);
Object.keys(b).forEach(id => { if (isObj(b[id]) && (!r[id] || (b[id].at || 0) > (r[id].at || 0))) r[id] = b[id]; });
return r;
}
if (name === 'prefs' && isObj(a) && isObj(b)) return Object.assign({}, a, b);
if (A && B) { const seen = {}; return a.concat(b).filter(x => { const j = JSON.stringify(x); return seen[j] ? false : (seen[j] = true); }); }
if (isObj(a) && isObj(b)) return Object.assign({}, b, a);
return a;
}
function blend(k, mine, theirs) {
if (SAVE.test(k)) return mine.length >= theirs.length ? mine : theirs;
const a = parse(mine), b = parse(theirs);
if (a === undefined || a === null) return theirs;
if (b === undefined || b === null) return mine;
return JSON.stringify(merge(nameOf(k), a, b));
}
let Z = parse(cur(ZK));
if (!isObj(Z)) Z = {};
if (!isObj(Z.m)) Z.m = {}; // key -> [hash, time it changed]
if (!isObj(Z.d)) Z.d = {}; // key -> time it changed, not sent yet
const saveZ = () => { try { localStorage.setItem(ZK, JSON.stringify(Z)); } catch (e) {} };
const unsent = () => Object.keys(Z.d).length;
const joined = () => !!(Z.i && Z.h);
const homed = () => joined() && Z.h === ZQ_HOME;
const last = {};
let lastPush = 0, lastPull = 0, fails = 0, pushing = null, pulling = null, apiAt = 0, started = false, live = false, applied = 0, hiddenAt = 0;
// notes values that changed here since the last look; boot = the first look on this page
function scan(boot) {
const now = Date.now(), t = boot ? (Z.a ? Z.a + 1 : 1) : now;
try {
for (let i = 0; i < localStorage.length; i++) {
const k = localStorage.key(i);
if (!syncKey(k)) continue;
const v = localStorage.getItem(k);
if (v == null || last[k] === v) continue;
const h = hash(v), m = Z.m[k];
if (!m || m[0] !== h) { Z.m[k] = [h, t]; Z.d[k] = t; }
last[k] = v;
}
} catch (e) {}
Z.a = now;
saveZ();
}
// big values travel gzipped ("z" + base64), everything else as it is ("r")
const gz = typeof CompressionStream === 'function' && typeof DecompressionStream === 'function' && typeof Response === 'function';
const squeeze = (data, stream) => new Response(new Blob([data]).stream().pipeThrough(stream)).arrayBuffer().then(b => new Uint8Array(b));
const toB64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
const fromB64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
const halfChar = /[\ud800-\udbff](?![\udc00-\udfff])|(^|[^\ud800-\udbff])[\udc00-\udfff]/;
const pack = (v, quick) => quick || !gz || v.length < 200 || halfChar.test(v) ? Promise.resolve('r' + v)
: squeeze(v, new CompressionStream('gzip')).then(u => { const z = 'z' + toB64(u); return z.length < v.length ? z : 'r' + v; }, () => 'r' + v);
function unpack(e) {
if (typeof e !== 'string') return Promise.resolve(null);
if (e.charAt(0) === 'r') return Promise.resolve(e.slice(1));
if (e.charAt(0) !== 'z' || !gz) return Promise.resolve(null);
return squeeze(fromB64(e.slice(1)), new DecompressionStream('gzip')).then(u => new TextDecoder().decode(u), () => null);
}
function call(body, quick) {
const text = JSON.stringify(body);
let tries = 0;
const go = i => fetch(API[i], { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: text, cache: 'no-store', credentials: 'omit', keepalive: !!quick && text.length < 60000, signal: limit(25000) })
.then(r => r.json().catch(() => ({})).then(j => { if (!r.ok) throw new Error(j.error || r.status); return j; }))
.then(j => { apiAt = i; return j; }, e => { if (++tries >= API.length) throw e; return go((i + 1) % API.length); });
return go(apiAt);
}
// this browser's progress lives under another id now: send all of it there again (anything older there just loses)
function adopt(id) {
Z.i = id; Z.s = 0; Z.x = 0;
Object.keys(Z.m).forEach(k => { if (Z.d[k] == null) Z.d[k] = Z.m[k][1]; });
saveZ();
}
// one value from a pull: [key, time it changed, packed value]
function take(row) {
const k = row[0], t = Number(row[1]) || 0;
if (!syncKey(k) || typeof row[2] !== 'string' || (!SAVE.test(k) && INJECT.test(row[2]))) return Promise.resolve();
const c = cur(k);
if (c != null && c !== last[k]) { const now = Date.now(); Z.m[k] = [hash(c), now]; Z.d[k] = now; last[k] = c; return Promise.resolve(); }
const mine = Z.d[k], first = !!Z.j && mine != null && mine <= 1;
if (mine != null && mine > t && !first) return Promise.resolve();
return unpack(row[2]).then(v => {
if (v == null) return;
const out = mine != null && mine <= 1 && (t <= 1 || first) && c != null && c !== v ? blend(k, c, v) : v;
if (out !== c) { try { localStorage.setItem(k, out); } catch (e) { return; } applied++; }
last[k] = out;
if (out === v) { Z.m[k] = [hash(out), t]; delete Z.d[k]; }
else { const w = first ? Date.now() : 2; Z.m[k] = [hash(out), w]; Z.d[k] = w; }
});
}
function pull(depth) {
if (!Z.i) return Promise.resolve(false);
if (!depth && pulling) return pulling;
const n = depth || 0;
const run = call({ o: 'g', id: Z.i, since: Z.s || 0 }).then(j => {
if (j.alias) { if (n > 4) return false; adopt(j.alias); return pull(n + 1); }
const rows = Array.isArray(j.k) ? j.k : [];
return rows.reduce((p, r) => p.then(() => take(r)), Promise.resolve()).then(() => {
const top = Number(j.top) || 0;
Z.s = j.more ? top : Math.max(0, top - 60000);
lastPull = Date.now();
if (!j.more) delete Z.j;
saveZ();
return j.more && n < 60 ? pull(n + 1) : true;
});
});
if (n) return run;
pulling = run.then(ok => { pulling = null; if (applied) { applied = 0; if (api.onChange) api.onChange(); } return ok; }, () => { pulling = null; return false; });
return pulling;
}
function push(quick) {
if (pushing) return pushing;
if (!Z.i || !unsent()) return Promise.resolve(true);
const items = [], packed = [];
let size = 0;
Object.keys(Z.d).forEach(k => {
const v = cur(k);
if (v == null || !syncKey(k)) { delete Z.d[k]; return; }
items.push([k, Z.d[k], v]);
size += v.length;
});
if (size > 50000) quick = false;
let fresh = !Z.x || Date.now() - Z.x > 30 * DAY;
const run = items.reduce((p, x) => p.then(() => pack(x[2], quick).then(e => { if (e.length <= 3.4e6) packed.push([x[0], x[1], e]); else delete Z.d[x[0]]; })), Promise.resolve()).then(() => {
const groups = [];
let g = [], n = 0;
packed.forEach(x => {
const s = x[0].length + x[2].length + 40;
if (g.length && (n + s > 9e5 || g.length >= 300)) { groups.push(g); g = []; n = 0; }
g.push(x); n += s;
});
if (g.length) groups.push(g);
return groups.reduce((p, grp) => p.then(() => call({ o: 'p', id: Z.i, e: fresh ? 1 : 0, k: grp }, quick).then(j => {
if (j.alias) { adopt(j.alias); throw new Error('moved'); }
if (fresh) Z.x = Date.now();
fresh = false;
grp.forEach(x => { if (Z.d[x[0]] === x[1]) delete Z.d[x[0]]; });
saveZ();
})), Promise.resolve());
}).then(() => { fails = 0; lastPush = Date.now(); return true; }, e => {
if (e && e.message === 'moved') return 'moved';
fails++; lastPush = Date.now(); saveZ(); return false;
});
pushing = run.then(r => { pushing = null; return r === 'moved' ? pull().then(() => push()) : r; });
return pushing;
}
// gets this page ready; arrived = the website's id from Connect
function prepare(arrived) {
scan(true);
if (arrived) {
if (!Z.i) { Z.i = arrived; Z.s = 0; Z.j = 1; }
else if (arrived !== Z.i) Z.l = arrived;
Z.h = ZQ_HOME;
}
saveZ();
if (!Z.l || Z.l === Z.i) { delete Z.l; return Promise.resolve(); }
return call({ o: 'l', a: Z.i, b: Z.l }).then(j => { delete Z.l; if (j.id && j.id !== Z.i) adopt(j.id); else saveZ(); }, () => {});
}
const flush = () => { if (!joined()) return; scan(); if (unsent()) push(true); };
function start(arrived) {
const first = !started;
started = true;
const done = prepare(arrived).then(() => pull()).then(() => push());
if (first) {
setInterval(() => {
if (document.hidden) return;
scan();
const now = Date.now();
if (unsent() && now - lastPush >= 180000 * Math.min(4, 1 + fails)) push();
else if (live && now - lastPull >= 900000 && !pushing) pull();
}, 15000);
// back on this tab while Classboard is open: bring in what the website tabs changed (a moment later, so what they
// sent as this tab came up has arrived)
document.addEventListener('visibilitychange', () => {
if (document.hidden) { hiddenAt = Date.now(); flush(); }
else if (live && joined() && Date.now() - hiddenAt >= 5000 && Date.now() - lastPull >= 30000) setTimeout(() => { if (!pulling) pull(); }, 1500);
});
window.addEventListener('pagehide', flush);
}
return done;
}
const api = {
joined,
ui: null,
onChange: null,
// Classboard was opened on this page: get what the website and its tabs have now (it only keeps checking while it's open)
opened() { live = true; if (!joined()) return; if (!started) start(null); else pull().then(() => push()); },
closed() { live = false; api.onChange = null; flush(); },
// Connect opens by itself the first time (and again a week after someone closes it without connecting)
// also once more after the sync window moved, so the new one learns this browser's id (it closes by itself on Canvas)
canAsk() { return !homed() && !(Z.ask && Date.now() - Z.ask < (joined() ? DAY : 7 * DAY)); },
id: () => Z.i || '',
asked() { Z.ask = Date.now(); saveZ(); }
};
window.addEventListener('message', e => {
if (!ZQ_LINKS.includes(e.origin) || !e.data || typeof e.data.zq !== 'string' || !/^[A-Za-z0-9]{24}$/.test(e.data.zq)) return;
const was = joined();
start(e.data.zq).then(() => { if (api.ui) api.ui(!was); });
if (api.ui) api.ui(false);
});
return api;
}
const zqSync = LIB ? null : (window.__zqSync || (window.__zqSync = zqEngine()));
function zqBar(justDone) {
const b = $('.zbar');
if (!b) return;
b.hidden = !zqSync || zqSync.joined() || !!S.zqLater;
if (justDone) {
stat('sync.done');
const t = document.createElement('div'); t.className = 'cd-toast'; t.setAttribute('role', 'status');
t.innerHTML = `<span>${I.refresh}</span><span><b>Classboard is synced</b>Your progress is the same here and on the Classboard website.</span>`;
$('.win').appendChild(t); setTimeout(() => t.remove(), 5800);
}
}
function zqConnect(auto) {
const id = zqSync.id(), w = window.open(ZQ_HOME + '/library.html#zqc=' + encodeURIComponent(location.origin) + (id ? '&i=' + id : ''), 'zqconnect', 'popup,width=460,height=600');
if (w && auto) zqSync.asked();
const sub = $('.zbar .sub');
if (!w && !auto && sub) sub.textContent = 'Your browser blocked the window. Allow pop-ups for this site, then click Connect again.';
}
// Another tab (or the website, through syncing) changed what's saved here: reload it and redraw. Game saves and
// study progress are read when they open, so they don't need it; a game, a study page or a box being typed in
// isn't redrawn under you, and a hidden tab waits until it's shown.
let refreshT = 0, refreshLater = false;
function refreshFromStore() {
clearTimeout(refreshT);
refreshT = setTimeout(() => {
if (!host.isConnected) return;
if (document.hidden) { refreshLater = true; return; }
refreshLater = false;
P = Object.assign({}, PREF_DEFAULT, store.get('prefs', {}));
S.done = new Set(store.get('done', []));
if (S.loadedAt) S.work = S.work.filter(x => !x.mine).concat(mineItems());
refreshOpen();
S.lunch = store.get('lunch', 1); S.periods = store.get('periods', {});
SEEN = store.get('seenDocs', null);
applyPrefs();
const a = root.activeElement;
if (S.view === 'play' || S.view === 'read' || S.view === 'admin' || S.view === 'settings' || S.view === 'ai' || (a && a.matches('input,textarea,select'))) return paintChrome();
renderMain(true);
}, 400);
}
const QUIET_KEYS = /^classdash_(save|docsave):|^classdash_(playtime|playAll|lastView|code|installed|justUpdated|admintoken|admin|site|lib|newGames)$/;
const onStorage = e => { if (e.storageArea === localStorage && (e.key === null || (/^classdash_/.test(e.key) && !QUIET_KEYS.test(e.key)))) refreshFromStore(); };
const onShown = () => { if (!document.hidden && refreshLater) refreshFromStore(); };
window.addEventListener('storage', onStorage);
document.addEventListener('visibilitychange', onShown);
if (LIB) window.__classDashRefresh = refreshFromStore;
root.addEventListener('click', e => { const b = e.target.closest('[data-lcopy]'); if (b) copyLink(b); });
{
const hideTip = () => { const t = root.querySelector('.sttip'); if (t) t.hidden = true; };
root.addEventListener('mouseover', e => {
const el = e.target.closest && e.target.closest('[data-tip]');
if (!el) return hideTip();
let t = root.querySelector('.sttip');
if (!t) { t = document.createElement('div'); t.className = 'sttip'; t.setAttribute('role', 'tooltip'); $('.bd').appendChild(t); }
const m = el.classList.contains('sbw') && el.querySelector('i') && el.querySelector('i').offsetHeight ? el.querySelector('i') : el, r = m.getBoundingClientRect();
t.textContent = el.dataset.tip; t.hidden = false;
t.style.left = Math.min(innerWidth - 120, Math.max(120, r.left + r.width / 2)) + 'px'; t.style.top = r.top + 'px';
});
root.addEventListener('scroll', hideTip, true);
}
if (zqSync) {
zqSync.ui = zqBar; zqSync.onChange = refreshFromStore; zqSync.opened();
// opening the bookmark counts as a click, so the Connect window can open by itself on Canvas
// after the first check-in gets through, so a closed Classboard never opens the Connect window
Promise.all([gateFirst, lockFirst]).then(([r, l]) => { if (!l && r.ok && host.isConnected && isCanvas && zqSync.canAsk() && (!navigator.userActivation || navigator.userActivation.isActive)) zqConnect(true); });
}
if (LIB) S.view = startView();
else if (S.view !== 'games' && !shownNav().some(n => n[0] === S.view)) S.view = isCanvas ? 'home' : 'games';
statOpen(S.view);
tick();
applyPrefs();
glassFx();
snowInit();
paintAdminLink();
loadSite().then(siteSync);
siteT = setInterval(siteTick, 30000);
document.addEventListener('visibilitychange', siteShown);
renderMain();
zqBar();
load();
if (autoUpdate) { pendingUpdate = { code: autoUpdate }; runUpdate(true); }
else {
const ju = store.get('justUpdated', null);
if (ju && Date.now() - ju.at < 30000) { store.set('justUpdated', null); upToDate(ju.note); }
}
})();
