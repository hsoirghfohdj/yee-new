(() => {
const ID = 'class-dash-root';
const prev = document.getElementById(ID);
if (prev) { if (prev.__close) prev.__close(); else prev.remove(); return; }
const ENV = window.ENV || {};
const isCanvas = !!(ENV.current_user_id || ENV.current_user) || /(^|\.)instructure\.com$/.test(location.hostname);
const LIB = window.__classDashMode === 'library';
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
const PREF_DEFAULT = { theme: 'dark', accent: '', size: 'normal', full: false, motion: true, start: 'home', clock24: false, seconds: false, outside: true, blurGrades: false, gameOpen: 'here', recent: true, tiles: 'medium', gameMute: true, streakIntro: true, qsKey: { code: 'KeyQ', alt: true, ctrl: false, shift: false, meta: false } };
let P = Object.assign({}, PREF_DEFAULT, store.get('prefs', {}));
const VIEWS = ['home', 'todo', 'grades', 'classes', 'calendar', 'schedule', 'hallpass', 'study', 'games', 'browser'];
const CANVAS_VIEWS = ['home', 'todo', 'grades', 'classes', 'calendar'];
function startView() {
if (LIB) return window.__classDashStart === 'study' ? 'study' : 'games';
let v = P.start === 'last' ? store.get('lastView', 'home') : P.start;
if (!VIEWS.includes(v)) v = 'home';
return !isCanvas && CANVAS_VIEWS.includes(v) ? 'games' : v;
}
const NEW_SITE = 'https://clsbrdlibrary.vercel.app/';
// What's new in this version (shown in the update prompt). Change it when you publish an update.
const WHATSNEW ='The “How accurate was this to your class?” bar on study resources now has an X, so you can hide it.';
const S = {
view: startView(), back: 'classes', seg: 'all',
loading: false, error: null, loadedAt: null,
me: null, courses: [], work: [], grades: [], ann: [],
done: new Set(store.get('done', [])), courseCache: {}, courseId: null,
game: null,
lib: store.get('lib', null), libLoading: false, libError: null, libTried: 0, q: '', cat: 'All',
lunch: store.get('lunch', 1), schedKey: null,
doc: null, sq: '', scls: 'All', skind: 'all',
periods: store.get('periods', {}),
req: {}, reqMsg: {},
delArm: null,
resetArm: false, setMsg: null,
fc: { id: null, mode: 'study' }, rep: { open: false, why: '' },
xfer: { open: null, code: '', info: '', msg: null, copied: false, inCode: '' }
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
x: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
board: svg('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><path d="M12 3.5v17M3.5 12h17"/><path d="M12 3.5h3.5a5 5 0 0 1 5 5V12H12z" fill="currentColor" stroke="none"/>'),
cap: svg('<path d="M22 10 12 5 2 10l10 5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>'),
search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
shuffle: svg('<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>'),
ext: svg('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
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
tick: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>'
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
.omni{position:relative;flex:1;max-width:580px;margin:0 auto;display:flex;align-items:center;gap:8px;height:38px;padding:0 8px 0 12px;border-radius:11px;background:var(--p2);border:1px solid var(--ln);color:var(--mu);transition:border-color .12s,box-shadow .12s}
.omni:focus-within{border-color:var(--ac);box-shadow:0 0 0 3px color-mix(in srgb,var(--ac) 18%,transparent);background:var(--bg)}
.omni .oi{display:grid}
.omni input{all:unset;flex:1;min-width:0;color:var(--tx);font-size:14px}
.omni input::placeholder{color:var(--mu)}
.omni:not(:focus-within) input{color:var(--mu);font-family:ui-monospace,monospace;font-size:13px}
.omni:focus-within>.kbd{display:none}
.odrop{position:absolute;left:-1px;right:-1px;top:calc(100% + 6px);background:var(--p1);border:1px solid var(--ln);border-radius:12px;box-shadow:0 18px 40px rgba(0,0,0,.5);padding:6px;z-index:20;max-height:min(440px,62vh);overflow:auto}
.odrop[hidden]{display:none}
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
.sb .odrop{right:auto;width:min(440px,calc(100vw / var(--z,1) - 40px))}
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
.cbx{width:18px;flex:none}
.calh,.cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px}
.calh{font-size:12px;color:var(--mu);font-weight:650;text-transform:uppercase;letter-spacing:.07em;margin-bottom:6px;padding-left:4px}
.cal{margin-bottom:8px}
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
.ares.dim .t{opacity:.55}
.ares .grow .chip{flex:none}
a.ares:hover .t{color:var(--act)}
.gthumb{width:34px;height:34px;border-radius:9px;overflow:hidden;flex:none;display:grid;place-items:center;font-weight:800;color:#fff;font-size:14px}
.gthumb img{width:100%;height:100%;object-fit:cover}
.asteps{margin:10px 0 4px 20px;display:flex;flex-direction:column;gap:6px;font-size:13px}
.asteps a{color:var(--act);text-decoration:underline}
.bd.lib{background:var(--bg);backdrop-filter:none;animation:none}
.bd.lib .win{width:calc(100vw / var(--z,1));height:calc(100vh / var(--z,1));border:0;border-radius:0;box-shadow:none;animation:none}
.bd.lib [data-act="close"],.bd.lib [data-act="checkupd"],.bd.lib .ver,.bd.lib .qsw,.bd.lib .stkb{display:none}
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
.sb .omni{flex:1 0 150px;margin:0 6px 0 0;height:34px}.sb .odrop{position:fixed;top:52px;left:8px;right:8px;width:auto}
.due{min-width:0}.ct{padding:16px}
}
.ib.stkb{position:relative;color:var(--mu)}
.ib.stkb svg{width:17px;height:17px;transition:transform .2s}
.ib.stkb b{position:absolute;right:-3px;bottom:-3px;min-width:15px;height:15px;padding:0 3px;box-sizing:border-box;border-radius:8px;background:var(--p3);color:var(--tx);font:700 9.5px/15px Geist,system-ui,sans-serif;text-align:center}
.ib.stkb b:empty{display:none}
.ib.stkb:not(.lit)::after{content:"";position:absolute;top:3px;right:3px;width:7px;height:7px;border-radius:50%;background:#ff8a3d;box-shadow:0 0 0 0 rgba(255,138,61,.7);animation:stkping 1.8s infinite}
.ib.stkb.lit{color:#ff8a3d;background:color-mix(in srgb,#ff8a3d 14%,var(--p2))}
.ib.stkb.lit svg{filter:drop-shadow(0 0 5px rgba(255,138,61,.75))}
.ib.stkb.lit b{background:linear-gradient(135deg,#ff8a3d,#e36bd6);color:#fff}
.ib.stkb:hover svg{transform:scale(1.15) rotate(-6deg)}
@keyframes stkping{70%{box-shadow:0 0 0 7px rgba(255,138,61,0)}100%{box-shadow:0 0 0 0 rgba(255,138,61,0)}}
.win{position:relative}
.stk-ov,.upd-ov{position:absolute;inset:0;z-index:40;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:24px;box-sizing:border-box;text-align:center;overflow:auto;background:var(--bg);color:var(--tx);animation:cdfade .22s ease both}
.stk-ov.out,.upd-ov.out{animation:cdfade .2s ease reverse both}
@keyframes cdfade{from{opacity:0}to{opacity:1}}
.stk-x{all:unset;cursor:pointer;position:absolute;top:14px;right:14px;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;color:var(--mu);background:var(--p2)}
.stk-x:hover{color:var(--tx);background:var(--p3)}
.stk-x:focus-visible{outline:2px solid var(--ac)}
.stk-fw{width:104px;height:130px;margin-bottom:6px}
.stk-fl{width:100%;height:100%;display:block;overflow:visible;transform-origin:50% 90%}
.stk-fl:not(.lit) .f-out{fill:var(--p3)}
.stk-fl:not(.lit) .f-mid{fill:color-mix(in srgb,var(--p3) 65%,var(--mu))}
.stk-fl:not(.lit) .f-core{fill:var(--mu);opacity:.4}
.stk-fl.lit{filter:drop-shadow(0 8px 24px rgba(255,138,61,.4))}
.stk-fl.lit .f-out,.stk-fl.lit .f-mid{transform-origin:50% 95%;animation:stkflick 2.4s ease-in-out infinite}
.stk-fl.lit .f-mid{animation-duration:1.7s;animation-direction:reverse}
@keyframes stkflick{50%{transform:scaleY(1.04) scaleX(.98)}}
.stk-ov.igniting .stk-fl{animation:stkpop .6s cubic-bezier(.3,1.6,.5,1)}
@keyframes stkpop{0%{transform:scale(.85)}60%{transform:scale(1.1)}100%{transform:scale(1)}}
.stk-num{font:800 60px/1 Geist,system-ui,sans-serif;letter-spacing:-.03em;font-variant-numeric:tabular-nums;color:var(--mu)}
.stk-ov.done .stk-num{color:#ff8a3d}
.stk-num.bump{animation:stkbump .45s cubic-bezier(.3,1.6,.5,1)}
@keyframes stkbump{50%{transform:scale(1.18)}}
.stk-unit{font-size:17px;font-weight:700;margin-top:-2px}
.stk-msg{margin:2px 0 8px;max-width:380px;font-size:14px;line-height:1.5;color:var(--mu);min-height:1.5em}
.stk-week{display:flex;gap:4px;padding:12px 12px 10px;border-radius:14px;background:var(--p1);border:1px solid var(--ln);margin-bottom:14px}
.stk-day{display:grid;justify-items:center;gap:6px;width:34px}
.stk-dn{font:600 11px Geist,system-ui,sans-serif;color:var(--mu)}
.stk-day.today .stk-dn{color:var(--tx)}
.stk-dot{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--p3);color:transparent}
.stk-dot svg{width:12px;height:14px}
.stk-day.on .stk-dot{background:#ff8a3d;color:#fff}
.stk-day.today:not(.on) .stk-dot{box-shadow:inset 0 0 0 2px #ff8a3d}
.stk-day.pop .stk-dot{animation:stkbump .45s .15s cubic-bezier(.3,1.6,.5,1) both}
.stk-cta{display:flex;flex-direction:column;align-items:center;gap:6px}
.stk-btn{all:unset;cursor:pointer;min-width:220px;text-align:center;padding:13px 26px;border-radius:14px;font:700 15px Geist,system-ui,sans-serif;letter-spacing:.02em;color:#fff;background:#ff8a3d;box-shadow:0 4px 0 #c45d1c;transition:transform .08s,box-shadow .08s}
.stk-btn:hover{filter:brightness(1.06)}
.stk-btn:active{transform:translateY(3px);box-shadow:0 1px 0 #c45d1c}
.stk-btn:focus-visible{outline:3px solid var(--tx);outline-offset:3px}
.stk-skip{all:unset;cursor:pointer;font-size:13px;color:var(--mu);padding:4px 10px;border-radius:8px}
.stk-skip:hover,.stk-skip:focus-visible{color:var(--tx)}
.stk-best{margin:6px 0 0;font-size:12px;color:var(--mu);min-height:1em}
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
`;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plain = html => { try { return new DOMParser().parseFromString(html || '', 'text/html').body.textContent.replace(/\s+/g, ' ').trim(); } catch (e) { return ''; } };
const sod = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const fmtTime = (d, sec) => d.toLocaleTimeString([], Object.assign({ hour: 'numeric', minute: '2-digit', hour12: !P.clock24 }, sec ? { second: '2-digit' } : {}));
const fmtNum = n => Math.round(n * 100) / 100;
const fmtDue = iso => {
if (!iso) return 'No due date';
const d = new Date(iso), diff = Math.round((sod(d) - sod(new Date())) / DAY);
const day = diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : diff === -1 ? 'Yesterday'
: diff > 1 && diff < 7 ? d.toLocaleDateString([], { weekday: 'long' }) : d.toLocaleDateString([], { month: 'short', day: 'numeric' });
return day + ', ' + fmtTime(d);
};
const rel = iso => {
if (!iso) return '';
const ms = new Date(iso) - Date.now(), a = Math.abs(ms), h = a / 36e5;
const s = h < 1 ? Math.max(1, Math.round(a / 6e4)) + 'm' : h < 48 ? Math.round(h) + 'h' : Math.round(h / 24) + 'd';
return ms < 0 ? s + ' ago' : 'in ' + s;
};
const link = (url, cls, inner) => url ? `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener">${inner}</a>` : `<div class="${cls}">${inner}</div>`;
const empty = t => `<div class="empty">${t}</div>`;
const LETTERS = [[93, 'A', 4], [90, 'A-', 3.7], [87, 'B+', 3.3], [83, 'B', 3], [80, 'B-', 2.7], [77, 'C+', 2.3], [73, 'C', 2], [70, 'C-', 1.7], [67, 'D+', 1.3], [63, 'D', 1], [60, 'D-', 0.7], [-1e9, 'F', 0]];
const letterOf = s => LETTERS.find(l => s >= l[0]);
const scoreColor = s => s == null ? 'var(--mu)' : s >= 90 ? 'var(--gd)' : s >= 80 ? 'var(--ac)' : s >= 70 ? 'var(--wn)' : 'var(--bad)';
const PAL = ['#a78bfa', '#3ecf8e', '#f5b546', '#f2637a', '#7c9cff', '#4cc9f0', '#ff8f5a', '#e46fd0'];
const TYPE = { assignment: 'Assignment', quiz: 'Quiz', discussion_topic: 'Discussion', wiki_page: 'Page', planner_note: 'Note' };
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
const pool = isCanvas && !LIB && S.loadedAt ? assignPool() : store.get('assignPool', []);
const url = pool.length ? pool[Math.floor(Math.random() * pool.length)].u : isCanvas && !LIB ? location.origin + '/' : store.get('canvasHome', '');
if (!LIB) close();
if (url) location.href = url;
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
color: colors['course_' + c.id] || PAL[Number(c.id) % PAL.length], hidden: !!c.hide_final_grades
};
}
function refreshOpen() {
S.work.forEach(x => {
x.local = S.done.has(x.key);
x.done = x.cdone || x.local;
x.open = !x.submitted && !x.excused && !x.graded && !x.done;
});
}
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
cdone: !!(p.planner_override && p.planner_override.marked_complete)
});
});
missing.forEach(a => {
const k = 'assignment:' + a.id;
const same = work.get(k) || [...work.values()].find(w => w.title === a.name && w.course && w.course.id === Number(a.course_id));
if (same) { same.missing = true; return; }
const c = byId(a.course_id);
if (c) work.set(k, { key: k, title: a.name, type: 'assignment', due: a.due_at, url: a.html_url, course: c, courseName: c.name, points: a.points_possible, missing: true });
});
S.work = [...work.values()];
refreshOpen();
S.grades = stream.filter(s => s.type === 'Submission' && s.score != null && byId(s.course_id)).map(s => ({
title: (s.assignment && s.assignment.name) || s.title, course: byId(s.course_id), score: s.score,
points: s.assignment && s.assignment.points_possible, grade: s.grade, url: s.html_url, at: s.graded_at || s.updated_at
})).sort((a, b) => new Date(b.at) - new Date(a.at));
S.ann = ann.map(a => ({
title: a.title, text: plain(a.message).slice(0, 220), at: a.posted_at, url: a.html_url,
author: a.author && a.author.display_name, course: byId((a.context_code || '').replace('course_', ''))
})).sort((a, b) => new Date(b.at) - new Date(a.at));
S.loadedAt = new Date();
if (!LIB) { store.set('assignPool', assignPool()); store.set('canvasHome', location.origin + '/'); }
} catch (e) {
S.error = e.message || String(e);
}
S.loading = false;
paintChrome();
if (!['games', 'play', 'read', 'settings'].includes(S.view)) renderMain(true);
}
function loadCourse(id) {
S.courseCache[id] = { loading: true };
api('/api/v1/courses/' + id + '/assignments?include[]=submission&order_by=due_at&per_page=100')
.then(list => { S.courseCache[id] = { list }; })
.catch(e => { S.courseCache[id] = { error: e.message }; })
.then(() => { if (S.view === 'course' && S.courseId === id) renderMain(true); });
}
// Classboard on Canvas is deprecated. Outside the library the bookmark opens the usual window with a single tab,
// Notice. The first time, it packs everything Classboard saved in this browser into a file (about 15 s, then sets
// classdash_noticeDone); after that it just shows the download button. The website's import screen
// (index.html#import on NEW_SITE) reads the file.
if (!LIB) { notice(); return; }
function notice() {
const SKIP = ['code', 'installed', 'admintoken', 'admin', 'lib', 'site', 'newGames', 'justUpdated', 'assignPool', 'noticeDone'];
const collect = () => {
const out = {};
try {
for (let i = 0; i < localStorage.length; i++) {
const k = localStorage.key(i);
if (!k || !k.startsWith('classdash_') || SKIP.includes(k.slice(10).split(':')[0])) continue;
const v = localStorage.getItem(k);
if (v != null) out[k] = v;
}
} catch (e) {}
return out;
};
const data = collect(), keys = Object.keys(data), any = keys.length > 0;
const json = k => { try { return JSON.parse(data[k]); } catch (e) { return null; } };
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const games = keys.filter(k => k.startsWith('classdash_save:')).length;
const pages = keys.filter(k => k.startsWith('classdash_docsave:')).length;
const cards = json('classdash_cards'), sets = Array.isArray(cards) ? cards.length : 0;
const stk = json('classdash_streak') || {};
const mins = Math.round(Object.values(json('classdash_playAll') || {}).reduce((a, b) => a + (Number(b) || 0), 0) / 6e4);
const MAIN = ['save', 'docsave', 'cards', 'playAll', 'playtime', 'streak', 'prefs'];
const others = keys.filter(k => !MAIN.includes(k.slice(10).split(':')[0])).length;
const ROWS = [
['Study progress', pages ? plural(pages, 'study page') : 'Nothing saved'],
['Game saves', games ? plural(games, 'game') : 'Nothing saved'],
['Flashcards', sets ? plural(sets, 'set') : 'None'],
['Play time and streak', [mins ? (mins >= 60 ? Math.floor(mins / 60) + ' h ' + (mins % 60) + ' m' : mins + ' m') + ' played' : '', stk.best ? 'best streak ' + stk.best : ''].filter(Boolean).join(' · ') || 'Nothing yet'],
['Settings', data.classdash_prefs ? 'Your settings' : 'Default settings'],
['Everything else', others ? 'Recent games, ratings and more' : 'Nothing else']
];
// [label above the bar, seconds, checklist row it fills in]; adds up to 15 s
const STEPS = [['Looking for your Classboard data', 1.4, -1], ['Packing your study progress', 3, 0], ['Packing your game saves', 4, 1], ['Packing your flashcards', 1.8, 2], ['Packing your play time and streak', 1.8, 3], ['Packing your settings', 1, 4], ['Packing everything else', 1.2, 5], ['Making your file', 0.8, -1]];
const TOTAL = STEPS.reduce((a, x) => a + x[1], 0);
const pad = n => String(n).padStart(2, '0'), d0 = new Date();
const fileName = 'classboard-data-' + d0.getFullYear() + '-' + pad(d0.getMonth() + 1) + '-' + pad(d0.getDate()) + '.json';
const pack = () => { const o = collect(); return new Blob([JSON.stringify({ type: 'classboard-data', v: 1, at: Date.now(), counts: { games, pages, sets, streak: stk.best || 0, minutes: mins }, data: o })], { type: 'application/json' }); };
const blobSize = pack().size;
const size = blobSize < 1024 ? blobSize + ' B' : blobSize < 1048576 ? Math.max(1, Math.round(blobSize / 1024)) + ' KB' : (blobSize / 1048576).toFixed(1) + ' MB';
const save = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(pack()); a.download = fileName; root.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); };
const repeat = !!store.get('noticeDone', 0);
const QMARK = svg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .9c0 1.8-2.5 2.3-2.5 3.9"/><path d="M12 17.2h.01"/>');
const TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const DLICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';
const FILEICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>';
const NCSS = `
.ntc{max-width:600px;margin:0 auto;padding:14px 0 28px;animation:pop .45s cubic-bezier(.2,.8,.2,1)}
.ntag{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:3px 9px;border-radius:999px;color:var(--wn);background:color-mix(in srgb,var(--wn) 12%,transparent);border:1px solid color-mix(in srgb,var(--wn) 35%,transparent);margin-bottom:12px}
.ntc h2{font-size:26px;line-height:1.2;font-weight:700;letter-spacing:-.015em;margin-bottom:8px}
.nlead{color:var(--mu);font-size:14.5px;margin-bottom:20px}
.npan{background:var(--p1);border:1px solid var(--ln);border-radius:16px;padding:18px 18px 6px}
.nph{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:9px;font-size:13.5px}
.nph b{font-weight:600}
.npct{font-variant-numeric:tabular-nums;color:#22c55e;font-weight:650}
.nbar{height:10px;border-radius:999px;background:var(--p3);overflow:hidden}
.nfill{position:relative;height:100%;width:0;border-radius:inherit;overflow:hidden;background:linear-gradient(90deg,#15a34a,#22c55e 65%,#4ade80);box-shadow:0 0 14px rgba(74,222,128,.4)}
.nfill::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.32),transparent);transform:translateX(-100%);animation:nsheen 1.5s linear infinite}
.ndone{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:13px;background:color-mix(in srgb,#22c55e 10%,var(--p1));border:1px solid color-mix(in srgb,#22c55e 35%,transparent);animation:fd .3s ease}
.nok{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#22c55e;color:#04130a;flex:none}
.nok svg{width:16px;height:16px}
.ndone div b,.nfile div b{display:block;font-weight:650;font-size:14.5px}
.ndone div span,.nfile div span{display:block;font-size:12.5px;color:var(--mu);word-break:break-word}
.ndone.none{background:var(--p2);border-color:var(--ln)}
.ndone.none .nok{background:var(--p3);color:var(--mu)}
.nagain{all:unset;margin-left:auto;flex:none;font-size:13px;font-weight:600;color:#22c55e;cursor:pointer;padding:4px 2px}
.nagain:hover{text-decoration:underline}
.nlist{list-style:none;margin-top:14px}
.nlist li{display:flex;align-items:center;gap:11px;padding:9px 0;border-top:1px solid var(--ln);font-size:14px;color:var(--mu);transition:color .25s}
.ndot{width:18px;height:18px;border-radius:50%;border:1.6px solid var(--p3);flex:none;display:grid;place-items:center;transition:background .25s,border-color .25s}
.ndot svg{width:11px;height:11px;opacity:0;transform:scale(.4);transition:opacity .2s,transform .25s}
.nlist li.on{color:var(--tx)}
.nlist li.on .ndot{border-color:#4ade80;animation:npulse 1s ease-in-out infinite}
.nlist li.ok{color:var(--tx)}
.nlist li.ok .ndot{background:#22c55e;border-color:#22c55e;color:#04130a}
.nlist li.ok .ndot svg{opacity:1;transform:none}
.ndt{margin-left:auto;font-size:12.5px;color:var(--mu);text-align:right;opacity:0;transition:opacity .25s}
.nlist li.ok .ndt{opacity:1}
.nnext{margin-top:20px;animation:fd .3s ease}
.nnext ol{list-style:none;counter-reset:n;display:grid;gap:8px;margin-bottom:16px;font-size:14px;color:var(--mu)}
.nnext li{counter-increment:n;display:flex;gap:10px;align-items:flex-start}
.nnext li::before{content:counter(n);flex:none;width:21px;height:21px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:700;background:var(--p2);color:#22c55e;margin-top:1px}
.nnext b{color:var(--tx);font-weight:600}
.ngo,.nalt{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;gap:8px;height:46px;padding:0 20px;border-radius:12px;font-weight:700;font-size:15px;cursor:pointer;transition:background .15s,transform .15s}
.ngo{background:#22c55e;color:#04130a}
.ngo:hover{background:#3ad374}
.nalt{background:var(--p2);color:var(--tx);border:1px solid var(--ln);font-weight:600}
.nalt:hover{background:var(--p3)}
.ngo:active,.nalt:active{transform:scale(.985)}
.ngo svg,.nalt svg{width:18px;height:18px}
.ngo:focus-visible,.nalt:focus-visible,.nagain:focus-visible{outline:2px solid #4ade80;outline-offset:2px}
.nnext .ngo{width:100%}
.nrep{padding:18px}
.nfile{display:flex;align-items:center;gap:12px;margin-bottom:16px}
.nfi{width:40px;height:40px;border-radius:11px;display:grid;place-items:center;background:color-mix(in srgb,#22c55e 14%,var(--p2));color:#22c55e;flex:none}
.nfi svg{width:20px;height:20px}
.nbtns{display:flex;gap:10px;flex-wrap:wrap}
.nbtns>*{flex:1 1 200px}
.nmsg{margin-top:12px;font-size:13.5px;color:var(--mu)}
.nmsg b{color:var(--tx)}
.hd .nsp{flex:1}
.ntc [hidden]{display:none!important}
@keyframes nsheen{to{transform:translateX(100%)}}
@keyframes npulse{50%{box-shadow:0 0 0 4px rgba(74,222,128,.16)}}
.cd-still .ntc,.cd-still .nfill::after,.cd-still .nlist li.on .ndot{animation:none}
@media (prefers-reduced-motion:reduce){.ntc,.nfill::after,.nlist li.on .ndot,.ndone,.nnext{animation:none}}
@media (max-width:780px){.ntc{padding-top:4px}.ntc h2{font-size:22px}}
`;
const lead = 'Classboard on Canvas isn’t getting updates anymore. The games and study guides live on the Classboard website now.';
const steps = `<ol><li><span>Go to the new site.</span></li><li><span>Click <b>Choose file</b>.</span></li><li><span>Pick <b>${fileName}</b> from your Downloads.</span></li></ol>`;
const goBtn = (cls, hash) => `<a class="${cls}" href="${NEW_SITE}${hash ? '#import' : ''}" target="_blank" rel="noopener">Go to the new site ${ARROW}</a>`;
const summary = [games && plural(games, 'game'), pages && plural(pages, 'study page'), sets && plural(sets, 'flashcard set')].filter(Boolean).join(' · ') || 'Settings and more';
const body = repeat
? `<p class="nlead">${lead} Download your progress and bring it to the new site.</p>
<div class="npan nrep">${any
? `<div class="nfile"><span class="nfi">${FILEICO}</span><div><b>Your Classboard data</b><span>${summary} · ${size}</span></div></div>
<div class="nbtns"><button class="ngo" data-dl>${DLICO}Download your data</button>${goBtn('nalt', true)}</div><p class="nmsg" hidden></p>`
: `<div class="nfile"><span class="nfi">${FILEICO}</span><div><b>Nothing to bring over</b><span>Classboard doesn’t have anything saved in this browser.</span></div></div><div class="nbtns">${goBtn('ngo', false)}</div>`}</div>`
: `<p class="nlead">${lead} Hang on while we save your progress to a file so you can bring it with you.</p>
<div class="npan"><div class="nprog" role="progressbar" aria-label="Saving your Classboard data" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="nph"><b class="nlbl">${STEPS[0][0]}…</b><span class="npct">0%</span></div><div class="nbar"><div class="nfill"></div></div></div>
<div class="ndone" hidden></div>
<ul class="nlist">${ROWS.map(r => `<li><span class="ndot">${TICK}</span><span>${r[0]}</span><span class="ndt">${r[1]}</span></li>`).join('')}</ul></div>
<div class="nnext" hidden></div>`;
if (!document.getElementById('classboard-font')) { const fl = document.createElement('link'); fl.id = 'classboard-font'; fl.rel = 'stylesheet'; fl.href = 'https://fonts.googleapis.com/css2?family=Geist:wght@400..700&display=swap'; (document.head || document.documentElement).appendChild(fl); }
const host = document.createElement('div');
host.id = ID;
host.style.cssText = 'position:fixed;inset:0;z-index:2147483647';
const root = host.attachShadow({ mode: 'open' });
root.innerHTML = `<style>${CSS}${NCSS}</style><div class="bd"><div class="win">
<aside class="sb"><div class="brand"><span class="logo">${I.board}</span><span class="bname">Classboard</span></div><nav class="nav"><button class="on" aria-current="page">${QMARK}Notice</button></nav><div class="sbf"><div class="clock"></div><div class="date"></div></div></aside>
<main class="mn"><header class="hd"><h1>Notice</h1><span class="nsp"></span><button class="ib" data-act="close" title="Close (Esc)" aria-label="Close">${I.x}</button></header>
<div class="ct"><div class="ntc"><span class="ntag">Deprecated</span><h2>Classboard is deprecated</h2>${body}</div></div></main></div></div>`;
const $ = s => root.querySelector(s), bd = $('.bd');
const site = store.get('site', null) || {}, hex = c => /^#[0-9a-f]{6}$/i.test(c || '');
bd.style.setProperty('--ac', hex(P.accent) ? P.accent : hex(site.accent) ? site.accent : '#a78bfa');
bd.style.setProperty('--z', { small: 0.9, normal: 1, large: 1.12 }[P.size] || 1);
bd.classList.toggle('th-light', P.theme === 'light');
bd.classList.toggle('th-mid', P.theme === 'midnight');
bd.classList.toggle('cd-still', !P.motion);
const oldOverflow = document.documentElement.style.overflow;
document.documentElement.style.overflow = 'hidden';
(document.body || document.documentElement).appendChild(host);
const tickClock = () => { const n = new Date(); $('.clock').textContent = fmtTime(n, P.seconds); $('.date').textContent = n.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }); };
tickClock();
const clockT = setInterval(tickClock, 1000);
let raf = 0;
function finish() {
$('.nprog').hidden = true;
const done = $('.ndone');
done.hidden = false;
if (any) {
done.innerHTML = `<span class="nok">${TICK}</span><div><b>Your data is downloaded</b><span>${fileName} · ${size}</span></div><button class="nagain" data-dl>Download again</button>`;
save();
} else {
done.className = 'ndone none';
done.innerHTML = `<span class="nok">${TICK}</span><div><b>Nothing to bring over</b><span>Classboard didn’t have anything saved in this browser.</span></div>`;
}
store.set('noticeDone', Date.now());
const next = $('.nnext');
next.hidden = false;
next.innerHTML = (any ? steps : '') + goBtn('ngo', any);
}
if (!repeat) {
const t0 = performance.now(), rows = [...root.querySelectorAll('.nlist li')];
const frame = now => {
const t = Math.min(TOTAL, (now - t0) / 1000);
let acc = 0, i = 0;
while (i < STEPS.length - 1 && t >= acc + STEPS[i][1]) acc += STEPS[i++][1];
const f = Math.min(1, (t - acc) / STEPS[i][1]), eased = 1 - Math.pow(1 - f, 1.6);
const p = t >= TOTAL ? 1 : (acc + eased * STEPS[i][1]) / TOTAL, pc = Math.floor(p * 100);
$('.nfill').style.width = (p * 100).toFixed(2) + '%';
$('.npct').textContent = pc + '%';
$('.nprog').setAttribute('aria-valuenow', pc);
$('.nlbl').textContent = STEPS[i][0] + '…';
rows.forEach((r, n) => { const st = STEPS.findIndex(x => x[2] === n); r.className = t >= TOTAL || st < i ? 'ok' : st === i ? 'on' : ''; });
if (t >= TOTAL) return finish();
raf = requestAnimationFrame(frame);
};
raf = requestAnimationFrame(frame);
}
function onKey(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } }
function close() {
cancelAnimationFrame(raf);
clearInterval(clockT);
window.removeEventListener('keydown', onKey, true);
document.documentElement.style.overflow = oldOverflow;
host.remove();
}
window.addEventListener('keydown', onKey, true);
root.addEventListener('click', e => {
if (e.target.closest('[data-act="close"]')) close();
else if (e.target.closest('[data-dl]')) {
save();
const m = $('.nmsg');
if (m) { m.hidden = false; m.innerHTML = `Downloaded <b>${fileName}</b>. On the new site, click <b>Choose file</b> and pick it from your Downloads.`; }
}
});
host.__close = close;
}
const flameIco = '<svg width="18" height="18" viewBox="0 0 120 150" aria-hidden="true"><path fill="currentColor" d="M60 4C71 30 99 48 101 87C103 123 83 146 60 146C37 146 17 123 19 89C21 64 39 55 44 34C52 47 54 57 58 64C63 45 61 23 60 4Z"/></svg>';
const host = document.createElement('div');
host.id = ID;
host.style.cssText = 'position:fixed;inset:0;z-index:2147483647';
const root = host.attachShadow({ mode: 'open' });
root.innerHTML = `<style>${CSS}</style><div class="bd${LIB ? ' lib' : ''}"><div class="win">
<aside class="sb"><div class="brand"><span class="logo">${I.board}</span><span class="bname">Classboard</span></div><nav class="nav"></nav><div class="sbf"><div class="clock"></div><div class="date"></div><div class="sched" data-go="schedule" title="Open the bell schedule"></div><div class="sbl"><button class="cupd" data-act="settings" title="Settings (saved in this browser)">${I.gear.replace('width="18" height="18"', 'width="13" height="13"')}Settings</button><button class="cupd" data-act="checkupd">Check for updates</button><button class="cupd" data-act="admin" hidden title="Admin (only shows on your computers)">${I.key.replace('width="18" height="18"', 'width="13" height="13"')}Admin</button></div><div class="ver"></div></div></aside>
<main class="mn"><header class="hd"><h1></h1>
<div class="omni"><span class="oi">${I.search}</span><input data-omni placeholder="Search Classboard, or go to study.ecology-study" autocomplete="off" spellcheck="false" aria-label="Search or go to"><span class="kbd">Ctrl K</span><div class="odrop" hidden></div></div><span class="upd"></span>
<button class="ib stkb" data-act="streak" title="Daily streak">${flameIco}<b></b></button><button class="ib qsw" data-act="qswitch" title="Jump to a Canvas assignment">${I.brief}</button><button class="ib" data-act="refresh" title="Refresh">${I.refresh}</button><button class="ib sset" data-act="settings" title="Settings">${I.gear}</button><button class="ib" data-act="close" title="Close (Esc)">${I.x}</button></header>
<div class="bnrs"></div>
<div class="ubar" hidden><span class="uic">${I.refresh}</span><div class="grow"><div class="t">Update available</div><div class="sub unote"></div></div>
<button class="btn" data-act="later">Later</button><button class="btn pri" data-act="update">Update now</button></div>
<div class="ct"></div></main></div></div>`;
document.body.appendChild(host);
if (!document.getElementById('classboard-font')) { const fl = document.createElement('link'); fl.id = 'classboard-font'; fl.rel = 'stylesheet'; fl.href = 'https://fonts.googleapis.com/css2?family=Geist:wght@400..700&display=swap'; (document.head || document.documentElement).appendChild(fl); }
const $ = s => root.querySelector(s);
if (LIB) $('.sb').insertBefore($('.omni'), $('.nav'));
const NAV = [['home', 'Overview', I.home], ['todo', 'To-Do', I.check], ['grades', 'Grades', I.chart], ['classes', 'Classes', I.book], ['calendar', 'Calendar', I.cal], ['schedule', 'Schedule', I.clock], ['hallpass', 'Hall Pass', I.pass], ['study', 'Study', I.study], ['games', 'Games', I.game], ['browser', 'Browser', I.globe]];
const navOf = v => v === 'course' ? 'classes' : v === 'play' ? 'games' : v === 'read' || v === 'cards' ? 'study' : v;
const usesLib = v => v === 'games' || v === 'study';
function paintChrome() {
const overdue = S.work.filter(x => x.open && x.due && new Date(x.due) < Date.now()).length;
$('.nav').innerHTML = shownNav().map(([v, label, icon]) => `<button data-go="${v}" class="${navOf(S.view) === v ? 'on' : ''}">${icon}${label}${v === 'todo' && overdue ? `<span class="badge">${overdue}</span>` : ''}</button>`).join('');
const c = S.view === 'course' && byId(S.courseId), g = S.view === 'play' && PACK.find(x => x.id === S.game), dc = S.view === 'read' && DOCS.find(x => x.id === S.doc);
$('.hd h1').textContent = c ? c.name : g ? g.name : dc ? dc.name : S.view === 'admin' ? 'Admin' : S.view === 'settings' ? 'Settings' : S.view === 'cards' ? ((fcFind(S.fc.id) || {}).title || 'Flashcards') : (NAV.find(n => n[0] === S.view) || [, ''])[1];
root.querySelectorAll('[data-act="settings"]').forEach(b => b.classList.toggle('on', S.view === 'settings'));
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
const ct = $('.ct'), top = ct.scrollTop, v = S.view;
paintChrome();
if (v === 'games' || v === 'study') {
// keep the cursor in the search box or a request box when the list re-renders
const a = root.activeElement, keep = a && a.matches('[data-search],[data-req]') ? (a.matches('[data-search]') ? '[data-search]' : `[data-req="${a.dataset.req}"]`) : null;
ct.innerHTML = v === 'games' ? vGames() : vStudy();
if (v === 'games') filterGames(); else filterStudy();
const box = keep && $(keep);
if (box) { box.focus(); if (box.setSelectionRange) box.setSelectionRange(box.value.length, box.value.length); }
loadLib();
}
else if (v === 'browser') ct.innerHTML = vBrowser();
else if (v === 'hallpass') ct.innerHTML = vHallPass();
else if (v === 'admin') ct.innerHTML = S.draft ? vAdmin() : empty('Nothing here.');
else if (v === 'settings') ct.innerHTML = vSettings();
else if (v === 'cards') ct.innerHTML = vCards();
else if (v === 'play') { ct.innerHTML = vPlay(); startPack(ct); }
else if (v === 'read') { ct.innerHTML = vRead(); startDoc(ct, S.doc); }
else if (v === 'schedule') ct.innerHTML = vSchedule();
else if (!isCanvas) ct.innerHTML = vNoCanvas();
else if (!S.loadedAt) ct.innerHTML = S.error ? vError() : '<div class="spin"></div>';
else ct.innerHTML = { home: vHome, todo: vTodo, grades: vGrades, classes: vClasses, calendar: vCal, course: vCourse }[v]();
ct.scrollTop = keepScroll ? top : 0;
}
const BROWSER_URL = 'https://invisiproxyltsl.onrender.com/mycs?cache=943449902';
const vBrowser = () => `<div class="browser-page"><div class="browser-bar"><span class="sub">InvisiProxy</span><a href="${BROWSER_URL}" target="_blank" rel="noopener noreferrer">${I.ext} Open in new tab</a></div><iframe class="browser-frame" title="InvisiProxy Browser" src="${BROWSER_URL}" allow="fullscreen; clipboard-read; clipboard-write" referrerpolicy="no-referrer"></iframe></div>`;
const go = v => { if (S.stk) closeStreak(); if (S.view === 'play') flushPlay(); S.view = v; if (VIEWS.includes(v)) store.set('lastView', v); renderMain(); };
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
return `<div class="row">${box}<span class="dot" style="background:${x.course ? esc(x.course.color) : 'var(--mu)'}"></span>
${link(x.url, 'grow', `<div class="t">${esc(x.title)}</div><div class="sub">${esc(x.courseName)}${x.points ? ' · ' + fmtNum(x.points) + ' pts' : ''}</div>`)}
<span class="chip ${st[0]}">${st[1]}</span><div class="due">${fmtDue(x.due)}<div class="sub">${rel(x.due)}</div></div></div>`;
}
const gradeRow = g => {
const pct = g.points ? g.score / g.points * 100 : null;
return link(g.url, 'row', `<span class="dot" style="background:${esc(g.course.color)}"></span><div class="grow"><div class="t">${esc(g.title)}</div><div class="sub">${esc(g.course.name)} · ${rel(g.at)}</div></div>
<div class="gr"><div class="t" style="color:${scoreColor(pct)}">${fmtNum(g.score)}${g.points ? '/' + fmtNum(g.points) : ''}</div><div class="sub">${pct == null ? esc(g.grade || '') : Math.round(pct) + '%'}</div></div>`);
};
const annRow = a => link(a.url, 'row ann', `<span class="dot" style="background:${a.course ? esc(a.course.color) : 'var(--mu)'}"></span><div class="grow"><div class="t">${esc(a.title)}</div><div class="sub">${esc(a.course ? a.course.name : '')}${a.author ? ' · ' + esc(a.author) : ''} · ${rel(a.at)}</div><div class="sub" style="margin-top:2px">${esc(a.text)}</div></div>`);
function stats() {
const now = Date.now(), open = S.work.filter(x => x.open);
const overdue = open.filter(x => x.due && new Date(x.due) < now);
const week = open.filter(x => x.due && new Date(x.due) >= now && new Date(x.due) - now < 7 * DAY);
const today = open.filter(x => x.due && new Date(x.due) >= now && sod(x.due).getTime() === sod(now).getTime());
const graded = S.courses.filter(c => c.score != null);
const avg = graded.length ? graded.reduce((a, c) => a + c.score, 0) / graded.length : null;
const gpa = graded.length ? graded.reduce((a, c) => a + letterOf(c.score)[2], 0) / graded.length : null;
return { open, overdue, week, today, graded, avg, gpa };
}
function vHome() {
const s = stats(), hr = new Date().getHours();
const hi = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
const name = S.me ? (S.me.short_name || S.me.name || '').split(' ')[0] : '';
const line = s.overdue.length ? `${s.overdue.length} overdue · ${s.today.length} due today` : s.today.length ? `${s.today.length} thing${s.today.length > 1 ? 's' : ''} due today` : s.week.length ? 'Nothing due today' : "You're all caught up";
const next = sortWork(s.open).slice(0, 7);
const classes = S.courses.map(c => `<div class="row click" data-course="${c.id}"><span class="dot" style="background:${esc(c.color)}"></span><div class="grow"><div class="t">${esc(c.name)}</div><div class="bar" style="margin-top:6px"><i style="width:${c.score == null ? 0 : Math.min(100, c.score)}%;background:${scoreColor(c.score)}"></i></div></div><div class="gr"><div class="t" style="color:${scoreColor(c.score)}">${c.score == null ? '—' : esc(c.grade || '')}</div><div class="sub">${c.score == null ? '' : c.score + '%'}</div></div></div>`).join('');
return `<div class="hello"><div class="h">${hi}${name ? ', ' + esc(name) : ''}</div><div class="sub">${new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })} · ${line}</div></div>
<div class="tiles">
${tile('Average grade', s.avg == null ? '—' : s.avg.toFixed(1) + '%', s.graded.length + ' of ' + S.courses.length + ' classes graded', scoreColor(s.avg), 1)}
${tile('Estimated GPA', s.gpa == null ? '—' : s.gpa.toFixed(2), 'unweighted, 4.0 scale', '', 1)}
${tile('Due this week', s.week.length, s.week.length ? 'next: ' + esc(sortWork(s.week)[0].title) : 'nothing due', s.week.length ? 'var(--wn)' : 'var(--tx)')}
${tile('Overdue', s.overdue.length, s.overdue.length ? 'needs your attention' : 'all caught up', s.overdue.length ? 'var(--bad)' : 'var(--gd)')}
</div>
<div class="cols"><div class="stack">
<div class="card"><h2>Up next <a data-go="todo">See all</a></h2>${next.map(x => workRow(x)).join('') || empty('Nothing to do. Nice!')}</div>
<div class="card"><h2>Announcements <span>last 3 weeks</span></h2>${S.ann.slice(0, 4).map(annRow).join('') || empty('No recent announcements')}</div>
</div><div class="stack">
<div class="card"><h2>Classes <a data-go="grades">Grades</a></h2>${classes || empty('No active classes')}</div>
<div class="card"><h2>Recent grades</h2>${S.grades.slice(0, 5).map(gradeRow).join('') || empty('No recent grades')}</div>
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
return `<div class="seg">${segs.map(([k, l, n]) => `<button data-seg="${k}" class="${S.seg === k ? 'on' : ''}">${l}<b>${n}</b></button>`).join('')}</div>
<div class="card">${body || empty(S.seg === 'done' ? 'Nothing finished yet' : 'Nothing here. Enjoy the free time!')}</div>
<p class="note" style="margin-top:12px">Checking something off only hides it on this dashboard. It doesn't submit anything in Canvas.</p>`;
}
function vGrades() {
const s = stats();
const rows = S.courses.map(c => `<div class="row click" data-course="${c.id}"><span class="dot" style="background:${esc(c.color)}"></span><div class="grow"><div class="t">${esc(c.name)}</div><div class="sub">${esc(c.teachers.join(', ') || c.code || '')}</div><div class="bar" style="margin-top:8px"><i style="width:${c.score == null ? 0 : Math.min(100, c.score)}%;background:${scoreColor(c.score)}"></i></div></div>
<div class="gr"><div class="big" style="color:${scoreColor(c.score)}">${c.score == null ? '—' : esc(c.grade || '')}</div><div class="sub">${c.score == null ? (c.hidden ? 'hidden' : 'no grade yet') : c.score + '%'}</div></div></div>`).join('');
return `<div class="tiles">
${tile('Average', s.avg == null ? '—' : s.avg.toFixed(1) + '%', 'across graded classes', scoreColor(s.avg), 1)}
${tile('Estimated GPA', s.gpa == null ? '—' : s.gpa.toFixed(2), 'unweighted, 4.0 scale', '', 1)}
${tile('Highest', s.graded.length ? Math.max(...s.graded.map(c => c.score)) + '%' : '—', s.graded.length ? esc(s.graded.reduce((a, c) => c.score > a.score ? c : a).name) : '', 'var(--gd)', 1)}
${tile('Lowest', s.graded.length ? Math.min(...s.graded.map(c => c.score)) + '%' : '—', s.graded.length ? esc(s.graded.reduce((a, c) => c.score < a.score ? c : a).name) : '', s.graded.length ? scoreColor(Math.min(...s.graded.map(c => c.score))) : '', 1)}
</div>
<div class="cols"><div class="card"><h2>Current grades <span>click a class for details</span></h2>${rows || empty('No active classes')}</div>
<div class="card"><h2>Recently graded</h2>${S.grades.slice(0, 12).map(gradeRow).join('') || empty('No recent grades')}</div></div>`;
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
const base = '/courses/' + c.id;
const links = [['Home', ''], ['Modules', '/modules'], ['Assignments', '/assignments'], ['Grades', '/grades'], ['Announcements', '/announcements'], ['Discussions', '/discussion_topics'], ['Files', '/files'], ['Syllabus', '/assignments/syllabus'], ['People', '/users']]
.map(([l, p]) => `<a class="btn" href="${base + p}" target="_blank" rel="noopener">${l}</a>`).join('');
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
return `<div class="row">${link(a.html_url, 'grow', `<div class="t">${esc(a.name)}</div><div class="sub">${fmtDue(a.due_at)}${a.points_possible ? ' · ' + fmtNum(a.points_possible) + ' pts' : ''}</div>`)}
<span class="chip ${st[0]}">${st[1]}</span><div class="gr"><div class="t" style="color:${scoreColor(pct)}">${s.score != null ? fmtNum(s.score) + (a.points_possible ? '/' + fmtNum(a.points_possible) : '') : '—'}</div><div class="sub">${pct == null ? '' : Math.round(pct) + '%'}</div></div></div>`;
};
const up = A.filter(a => !a.due_at || new Date(a.due_at) >= now).sort((a, b) => (a.due_at ? +new Date(a.due_at) : 9e15) - (b.due_at ? +new Date(b.due_at) : 9e15));
const past = A.filter(a => a.due_at && new Date(a.due_at) < now).sort((a, b) => new Date(b.due_at) - new Date(a.due_at));
list = (up.length ? `<div class="grp">Upcoming</div><div>${up.map(row).join('')}</div>` : '') + (past.length ? `<div class="grp">Past</div><div>${past.map(row).join('')}</div>` : '') || empty('No assignments posted');
extra = `<div class="sub">${graded.length} of ${A.length} assignments graded${possible ? ' · <span class="pts">' + fmtNum(earned) + ' / ' + fmtNum(possible) + ' points</span>' : ''}</div>`;
}
const ann = S.ann.filter(a => a.course === c).slice(0, 5);
const todo = sortWork(S.work.filter(x => x.open && x.course === c)).slice(0, 6);
return `<button class="btn" data-go="${S.back}">← Back</button>
<div class="card ch" style="border-left-color:${esc(c.color)}"><div class="grow"><div class="t" style="font-size:20px">${esc(c.name)}</div>
<div class="sub">${esc([c.code, c.term, c.teachers.join(', ')].filter(Boolean).join(' · '))}</div>${extra}</div>
<div class="gr"><div class="big" style="font-size:38px;color:${scoreColor(c.score)}">${c.score == null ? '—' : esc(c.grade || '')}</div><div class="sub">${c.score == null ? 'no grade yet' : c.score + '%'}</div></div></div>
<div class="links">${links}</div>
<div class="cols"><div class="card"><h2>Assignments</h2>${list}</div><div class="stack">
<div class="card"><h2>Needs work</h2>${todo.map(x => workRow(x)).join('') || empty('Nothing due for this class')}</div>
<div class="card"><h2>Announcements</h2>${ann.map(annRow).join('') || empty('No recent announcements')}</div></div></div>`;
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
${items.map(x => link(x.url, 'ev' + (x.open ? '' : ' dn2'), esc(x.title)).replace('class="ev', `title="${esc(x.title + ' — ' + x.courseName + ', ' + fmtDue(x.due))}" style="border-left-color:${x.course ? esc(x.course.color) : 'var(--mu)'}" class="ev`)).join('')}</div>`);
}
return `<div class="calh">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => `<div>${d}</div>`).join('')}</div><div class="cal">${days.join('')}</div>
<p class="note" style="margin-top:8px">Faded and crossed out = already done. Hover an item for details.</p>`;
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
if (!gamePaths.includes(INTERSTELLAR_GAME)) gamePaths.push(INTERSTELLAR_GAME);
PACK = gamePaths.filter(p => !hiddenG.has(p)).map(toPack).sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
DOCS = pairKeys((S.lib && S.lib.study || []).map(toDoc)).sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
};
setPack();
function libFrom(files) {
files = files.filter(p => p.startsWith(DIR) || p.startsWith(STUDY));
const imgs = {}, pics = {};
files.filter(p => IMG.test(p)).forEach(p => { imgs[p.replace(IMG, '').toLowerCase()] = p; });
const paths = files.filter(isGame);
if (!paths.includes(WEB_DASHERS_GAME)) paths.push(WEB_DASHERS_GAME);
if (!paths.includes(INTERSTELLAR_GAME)) paths.push(INTERSTELLAR_GAME);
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
S.altTried = S.game; S.altWhy = why || '';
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
const VERCEL = 'https://clsbrdlibrary.vercel.app/';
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
return panel(p.name, (p.ext ? p.ext.toUpperCase() + ' files' : 'These files') + " can't be shown here, but you can download it.", url, 'Download', p.id.split('/').pop());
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
<button class="btn" data-act="newtab">New tab</button><button class="btn" data-act="full">Full screen</button></div>
${rateBar(p)}<div class="frame"><div class="spin"></div></div></div>`;
};
// ---- My flashcards (saved in this browser; shared with a code that holds the whole set) ----
const fcSets = () => store.get('cards', []);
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
if (!cards.length) throw new Error('empty');
return { title: String(j.t || 'Shared set').slice(0, 80), cards };
}
function fcPanel() {
const sets = fcSets(), F = S.fc;
const imp = F.impOpen || F.msg ? `<div class="fcimp"><input data-fcimp placeholder="Paste a flashcard code here (starts with CD1-)" value="${esc(F.imp || '')}" autocomplete="off" spellcheck="false"><button class="btn" data-act="fcimport">Import</button><span class="amsg ${F.msg ? F.msg.cls : ''}">${esc(F.msg ? F.msg.text : '')}</span></div>` : '';
if (!sets.length) return `<div class="fcslim"><span class="ssi" style="background:var(--ac)">${I.cards}</span><div class="grow"><b>Make your own flashcards</b> <span class="sub">Saved in this browser. Share them with a code.</span></div><button class="btn sm pri" data-act="fcnew">${I.plus}New set</button><button class="btn sm" data-act="fcimpopen">Import a code</button>${imp}</div>`;
return `<div class="card fcp"><div class="fch"><span class="ssi" style="background:var(--ac)">${I.cards}</span><div class="grow"><div class="t">My flashcards</div><div class="sub">${sets.length ? sets.length + ' ' + (sets.length === 1 ? 'set' : 'sets') + ' · saved in this browser' : 'Make your own sets, study them, and share them with a code'}</div></div>
<button class="btn pri" data-act="fcnew">${I.plus}New set</button></div>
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
<button class="btn${F.shuffle ? ' pri' : ''}" data-act="fcshuffle">${I.shuffle}Shuffle</button><button class="btn${F.learning ? ' pri' : ''}" data-act="fclearn">Only still learning</button><button class="btn" data-act="fcedit" data-set="${s.id}">Edit</button></div>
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
// ---- Study page layout ----
const STUDY_KINDS = [['all', 'All', null], ['html', 'Practice & quizzes', I.quiz], ['pdf', 'PDFs', I.doc], ['link', 'Links', I.chain], ['image', 'Images', I.pic], ['file', 'Files', I.file]];
const kindIcon = p => ({ html: I.quiz, pdf: I.doc, link: I.chain, image: I.pic })[p.kind] || I.file;
const docLabel = p => p.kind === 'html' ? (/test|quiz|exam|practice|study|review/i.test(p.name) ? 'Practice & quizzes' : 'Interactive page')
: p.kind === 'pdf' ? 'PDF' : p.kind === 'link' ? 'Website link' : p.kind === 'image' ? 'Image' : (p.ext ? p.ext.toUpperCase() + ' file' : 'File');
const recentDocs = () => store.get('recentDocs', []).map(r => ({ r, p: DOCS.find(d => d.id === r.id) })).filter(x => x.p);
function openDoc(id, key) {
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
if (!x || typeof x.id !== 'string' || !Array.isArray(x.cards)) return;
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
${state}${n ? `<div class="spans">${list.map(g => { const shut = !S.sq.trim() && S.scls === 'All' && foldOf(g.cls, g.mine), fresh = g.docs.filter(isNewDoc).length;
return `<section class="cpan${shut ? ' shut' : ''}" data-sec="${esc(g.cls)}" data-mine="${g.mine ? 1 : 0}" style="--c:${g.color}"><div class="cph" data-sfold="${esc(g.cls)}" role="button" tabindex="0" aria-expanded="${!shut}" title="Show or hide ${esc(g.cls)}"><span class="ssi">${g.icon}</span>
<div class="grow"><div class="t">${esc(g.cls)}</div><div class="sub">${g.docs.length} ${g.docs.length === 1 ? 'resource' : 'resources'}</div></div>${fresh ? `<span class="chip new">${fresh} new</span>` : ''}${g.mine ? '<span class="chip ac" title="You take this class">Yours</span>' : ''}<span class="fch">${I.chev}</span></div>
${sortDocs(g.docs).map(resRow).join('')}</section>`; }).join('')}</div>
<div class="snone" hidden><div class="t">Nothing matches</div><div class="sub wrap nmtxt"></div><button class="btn pri" data-reqtopic="1">${I.send}Request it</button></div>` : ''}
<div class="sreq"><div class="grp">Can't find what you need?</div>${missing.length && n ? `<div class="sneed"><span class="t">Nothing yet for</span>${missing.map(c => `<button data-reqcls="${esc(niceCourse(c.name))}" title="Request study help for ${esc(niceCourse(c.name))}">${I.plus}${esc(niceCourse(c.name))}</button>`).join('')}</div>` : ''}
${reqCard('study')}</div>`;
};
function filterStudy() {
const ct = $('.ct'), q = S.sq.trim().toLowerCase();
let shown = 0;
const free = !q && S.scls === 'All';
ct.querySelectorAll('.cpan').forEach(sec => {
const inCls = !!q || S.scls === 'All' || sec.dataset.sec === S.scls;
const shut = free && foldOf(sec.dataset.sec, sec.dataset.mine === '1');
let inSec = 0;
sec.querySelectorAll('.rr').forEach(t => {
const hit = inCls && (S.skind === 'all' || t.dataset.kind === S.skind) && (!q || q.split(/\s+/).every(w => t.dataset.name.includes(w)));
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
packStudy();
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
<input data-req="stopic" maxlength="100" placeholder="Unit or topic (optional)" value="${esc(r.stopic || '')}" autocomplete="off">`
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
fields = { Request: 'Study resource', Class: c, Teacher: tch, Topic: (r.stopic || '').trim() || '-', Details: 'Sent from the Classboard study page' }; subject = 'Classboard request: ' + c + ' (' + tch + ')';
}
if (Date.now() - store.get('reqAt', 0) < 30000) return reqSay(kind, 'Thanks! Give it a few seconds before sending another.', 'err');
reqSay(kind, 'Sending…', '');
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
var go = function () { var p = c.pool || []; var u = p.length ? p[Math.floor(Math.random() * p.length)].u : c.home; if (u) location.href = u; };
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
S.soundOn = !P.gameMute;
S.rep = { open: false, why: '' };
addRecent('pack:' + id);
S.game = id;
const p = PACK.find(x => x.id === id);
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
const ct = $('.ct'), q = S.q.trim().toLowerCase();
let shown = 0;
ct.querySelectorAll('.tgrid.all .gt').forEach(t => { t.hidden = !!q && !t.dataset.name.includes(q); if (!t.hidden) shown++; });
ct.querySelectorAll('.rec').forEach(rec => { rec.hidden = !!q; });
const nm = ct.querySelector('.nomatch');
if (nm) { nm.hidden = !q || shown > 0; nm.textContent = 'No games match "' + S.q.trim() + '".'; }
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
const SITE_DEFAULT = { name: 'Classboard', icon: 'board', accent: '#a78bfa', banners: [], hidden: [], hallpass: PASS, featured: [], hiddenGames: [], alert: ALERT_DEFAULT };
const clone = o => JSON.parse(JSON.stringify(o));
const hexOk = c => /^#[0-9a-f]{6}$/i.test(c || '');
function fixSite(j) {
const s = Object.assign(clone(SITE_DEFAULT), j && typeof j === 'object' && !Array.isArray(j) ? j : {});
if (!Array.isArray(s.banners)) s.banners = [];
if (!Array.isArray(s.hidden)) s.hidden = [];
if (!Array.isArray(s.featured)) s.featured = [];
if (!Array.isArray(s.hiddenGames)) s.hiddenGames = [];
s.alert = Object.assign(clone(ALERT_DEFAULT), s.alert && typeof s.alert === 'object' && !Array.isArray(s.alert) ? s.alert : {});
if (s.alert.level !== 'critical') s.alert.level = 'normal';
if (!['dashboard', 'library', 'both'].includes(s.alert.where)) s.alert.where = 'both';
s.banners = s.banners.filter(b => b && typeof b === 'object').map(b => Object.assign({ id: 'b' + Math.random().toString(36).slice(2, 8), title: '', text: '', button: '', link: '', color: '#3ecf8e', icon: 'news', where: 'both', start: '', end: '' }, b));
return s;
}
var SITE = fixSite(store.get('site', null));
const curSite = () => S.draft || SITE;
function shownNav() { const h = curSite().hidden || []; return NAV.filter(n => !h.includes(n[0]) && (!LIB || n[0] === 'study' || n[0] === 'games')); }
const inWindow = b => { const now = Date.now(), a = b.start ? new Date(b.start).getTime() : -Infinity, z = b.end ? new Date(b.end).getTime() : Infinity; return now >= a && now < z; };
function paintBanners() {
const s = curSite(), gone = store.get('bannersClosed', []);
const list = LIB ? [] : s.banners.filter(b => (b.title || b.text) && b.where !== 'website' && inWindow(b) && (S.draft || !gone.includes(b.id)));
const shown = S.bnrAll ? list : list.slice(0, 1);
$('.bnrs').innerHTML = shown.map(b => `<div class="bnr" style="--bc:${hexOk(b.color) ? b.color : '#3ecf8e'}"><span class="bic">${I[b.icon] || I.news}</span>
<div class="grow wrap">${b.title ? `<b>${esc(b.title)}</b> ` : ''}${esc(b.text)}</div>
${b.button && b.link ? `<button class="btn" data-banner="${esc(b.id)}">${esc(b.button)}</button>` : ''}<button class="ib bx" data-bclose="${esc(b.id)}" title="Hide this">${I.x}</button></div>`).join('')
+ (list.length > shown.length ? `<button class="bmore" data-act="bnrall">Show ${list.length - shown.length} more ${list.length - shown.length === 1 ? 'message' : 'messages'}</button>` : '');
}
function applySite() {
const s = curSite();
setPack();
$('.bd').style.setProperty('--ac', !S.draft && hexOk(P.accent) ? P.accent : hexOk(s.accent) ? s.accent : '#a78bfa');
const nm = !s.name || /^class dash$/i.test(s.name) ? 'Classboard' : s.name;
$('.brand .logo').innerHTML = I[s.icon] || I.board;
$('.bname').textContent = nm;
$('[data-omni]').placeholder = LIB ? 'Search' : 'Search ' + nm + ', or go to study.ecology-study';
paintBanners();
}
function loadSite() {
return fetch(RAW + 'site.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => {
if (!j) return;
const s = fixSite(j);
if (JSON.stringify(s) === JSON.stringify(SITE)) return;
SITE = s; store.set('site', j);
if (!S.draft) { applySite(); paintChrome(); if (usesLib(S.view)) renderMain(true); }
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
// ---- Alert box: one message from Admin that pops up the next time people open Classboard ----
// "normal" can be closed any way; "critical" is red and only closes with "I understand" (or its button).
// Each person sees an alert once (classdash_alertSeen = its id); publishing a changed alert gives it a new id.
const alertLive = a => !!(a && a.on && a.id && (a.title || a.text) && (a.where === 'both' || a.where === (LIB ? 'library' : 'dashboard')));
function maybeAlert() {
const a = SITE.alert;
if (S.updating || !alertLive(a) || store.get('alertSeen', '') === a.id || (S.alr && S.alr.a.id === a.id)) return;
showAlert(a);
}
function showAlert(a, preview) {
if (S.alr) { S.alr.ov.remove(); S.alr = null; }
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
const A = { tab: 'study', msg: null, busy: '', arm: null, edit: null, vals: {}, gq: '', gshow: 80, up: { kind: 'file', cat: '' }, log: null, logErr: '', coverFor: null };
const hasKey = () => !!store.get('admintoken', '');
const dirty = () => !!S.draft && JSON.stringify(S.draft) !== JSON.stringify(SITE);
function paintAdminLink() { const b = $('.sbl [data-act="admin"]'); if (b) b.hidden = !store.get('admin', false); }
function openAdmin() { store.set('admin', true); paintAdminLink(); S.draft = clone(SITE); A.msg = null; A.arm = null; A.edit = null; go('admin'); applySite(); loadLib(); }
const NEW_BANNER = () => ({ id: 'b' + Date.now().toString(36), title: '', text: '', button: '', link: '', color: '#3ecf8e', icon: 'news', where: 'both', start: '', end: '' });
const ATABS = [['study', 'Study', I.study], ['games', 'Games', I.game], ['look', 'Look', I.star], ['banners', 'Banners', I.news], ['alert', 'Alert', I.bell], ['pages', 'Pages & links', I.book], ['activity', 'Activity', I.clock], ['advanced', 'Advanced', I.code], ['key', 'GitHub key', I.key]];
const DRAFT_BAR = `<div class="adraft"><span class="grow wrap"><b>Unpublished changes</b> to the look, banners, alert or pages. Only you can see them until you publish.</span><button class="btn" data-act="adm-discard">Discard</button><button class="btn pri" data-act="adm-publish">Publish for everyone</button></div>`;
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
if (draft.alert.on && (!draft.alert.id || alertSig(draft.alert) !== alertSig(SITE.alert))) draft.alert.id = 'a' + Date.now().toString(36);
await ghChange('Update site settings', async () => [{ path: 'site.json', b64: b64enc(JSON.stringify(draft, null, 2) + '\n') }]);
SITE = fixSite(draft); store.set('site', SITE);
if (S.draft) S.draft.alert.id = draft.alert.id;
return 'Published! Everyone gets it within about 5 minutes.';
}
// ---- Admin page ----
function vAdmin() {
if (!hasKey()) return vLock();
const m = A.msg || { text: '', cls: '' }, key = hasKey();
const head = `<div class="card adm atop"><div class="ahd"><span class="logo">${I.gear}</span><div class="grow"><div class="t" style="font-size:17px">Admin</div>
<div class="sub wrap">Changes here are for everyone. Study and Games changes save to GitHub as soon as you make them.</div></div>
${key ? '<span class="chip gd">GitHub key saved</span>' : '<button class="btn pri" data-act="adm-tab" data-t="key">Add GitHub key</button>'}</div>
<div class="amsg ${m.cls}">${A.busy ? '<span class="aspin"></span>' : ''}${esc(m.text)}</div></div>`;
const tabs = `<div class="atabs">${ATABS.map(([k, l, ic]) => `<button data-act="adm-tab" data-t="${k}" class="${A.tab === k ? 'on' : ''}">${ic}${l}${k === 'key' && !key ? ' <span class="badge">!</span>' : ''}</button>`).join('')}</div>`;
const draftBar = dirty() ? DRAFT_BAR : '';
const body = { study: aStudy, games: aGames, look: aLook, banners: aBanners, alert: aAlert, pages: aPages, activity: aActivity, advanced: aAdvanced, key: aKey }[A.tab] || aStudy;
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
<div class="arow"><input data-bf="${i}:title" value="${esc(b.title)}" placeholder="Bold start (e.g. Taking Bio?)" maxlength="60"><input class="wide" data-bf="${i}:text" value="${esc(b.text)}" placeholder="Message" maxlength="240"></div>
<div class="arow"><input data-bf="${i}:button" value="${esc(b.button)}" placeholder="Button text (optional)" maxlength="40"><input class="wide" data-bf="${i}:link" value="${esc(b.link)}" placeholder="Button link: https://…, study/Biology/file.html, or study.biology"></div>
<div class="arow"><span class="alab">Show on</span><div class="seg mini">${[['dashboard', 'Dashboard'], ['website', 'Website'], ['both', 'Both']].map(([k, l]) => `<button data-bwhere="${i}:${k}" class="${b.where === k ? 'on' : ''}">${l}</button>`).join('')}</div>
<span class="alab">From</span><input type="datetime-local" data-bf="${i}:start" value="${esc(b.start)}"><span class="alab">Until</span><input type="datetime-local" data-bf="${i}:end" value="${esc(b.end)}"></div>
<div class="arow"><span class="alab">Colour</span><div class="sws">${sw(b.color, c => `data-bcolor="${i}:${c}"`)}</div></div>
<div class="arow"><span class="alab">Icon</span><div class="icons">${icons(b.icon, k => `data-bicon="${i}:${k}"`)}</div></div></div>`).join('') || '<p class="sub">No banners yet.</p>'}
<div class="arow"><button class="btn" data-act="adm-addb">${I.plus}Add banner</button></div></div>`;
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
<p class="sub wrap" style="margin-top:14px">Each person sees it once, the next time they open Classboard. If you change it and publish again, everyone sees the new one, even people who closed the old one.</p>
${live && a.on ? `<div class="arow"><button class="btn sm" data-act="adm-aagain">Show it again to everyone</button></div>` : ''}</div>`;
}
function aPages() {
const s = S.draft;
return `<div class="card adm"><h2>Pages<span>untick to hide a page from the sidebar</span></h2>
${NAV.map(([v, label]) => `<label class="chk"><input type="checkbox" data-shide="${v}"${(s.hidden || []).includes(v) ? '' : ' checked'}>${esc(label)}</label>`).join('')}</div>
<div class="card adm" style="margin-top:16px"><h2>Links</h2><label class="alab" style="margin-top:0">Hall pass link</label><input data-site="hallpass" value="${esc(s.hallpass)}" style="width:100%;max-width:460px"></div>`;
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
<div class="alkf"><button class="lnk" data-go="${isCanvas && !LIB ? 'home' : 'games'}">Back</button><button class="lnk" data-act="adm-lock">Hide the Admin button here</button></div></div>`;
}
async function unlockAdmin() {
const inp = root.querySelector('[data-unlock] [data-tok]'), v = ((inp && inp.value) || '').trim();
if (A.busy) return;
if (!v) { A.msg = { text: 'Paste the key first.', cls: 'err' }; renderMain(true); return focusTok(); }
A.busy = 'Checking the key'; A.msg = null; renderMain(true);
let err = '';
try {
const r = await fetch(GH, { cache: 'no-store', headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + v } });
if (r.status === 401) err = "GitHub didn't accept that key. Check you copied all of it, or make a new one.";
else if (!r.ok) err = ghErr(r.status);
else { const j = await r.json().catch(() => ({})); if (j && j.permissions && j.permissions.push === false) err = "That key works, but it can't change yee-new. Give it Contents: Read and write."; }
} catch (e) { err = "Couldn't reach GitHub. Check you're online, then try again."; }
A.busy = '';
if (err) { A.msg = { text: err, cls: 'err' }; renderMain(true); return focusTok(); }
store.set('admintoken', v);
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
case 'adm-tab': A.tab = d.t; A.arm = null; A.edit = null; if (d.t === 'activity') A.log = null, A.logErr = ''; return renderMain(true);
case 'adm-cancel': A.edit = null; A.arm = null; return renderMain(true);
case 'adm-publish': return aRun('Publishing', publishSite);
case 'adm-discard': S.draft = clone(SITE); A.msg = { text: 'Changes discarded.', cls: '' }; applySite(); return renderMain(true);
case 'adm-savetok': { const v = ((root.querySelector('[data-tok]') || {}).value || '').trim(); if (!v) return aSay('Paste the key first.', 'err'); store.set('admintoken', v); A.msg = { text: 'Key saved on this computer. Click "Test the key" to check it.', cls: 'ok' }; return renderMain(true); }
case 'adm-forget': try { localStorage.removeItem('classdash_admintoken'); } catch (err) {} A.msg = { text: 'Key removed, so Admin is locked on this computer.', cls: '' }; renderMain(true); return focusTok();
case 'adm-testkey': return aRun('Testing the key', async () => { await ghHead(); return 'The key works and can see the repo.'; });
case 'adm-lock': store.set('admin', false); paintAdminLink(); S.draft = null; applySite(); return go(isCanvas ? 'home' : 'games');
case 'adm-json': try { S.draft = fixSite(JSON.parse(root.querySelector('[data-sitejson]').value)); A.msg = { text: 'Applied. Publish to save it for everyone.', cls: 'ok' }; } catch (err) { return aSay("That isn't valid JSON: " + err.message, 'err'); } applySite(); return renderMain(true);
case 'adm-logrefresh': A.log = null; A.logErr = ''; return renderMain(true);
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
else if (t.matches('[data-bf]')) { const [i, f] = t.dataset.bf.split(':'); if (s.banners[i]) s.banners[i][f] = t.value; paintBanners(); paintDraftBar(); }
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
const t = e.target.closest('[data-sicon],[data-saccent],[data-bwhere],[data-bcolor],[data-bicon],[data-akind],[data-awhere],[data-aon],[data-upkind],[data-banner],[data-bclose],[data-act^="adm-"]');
if (!t) return;
const d = t.dataset, s = S.draft;
if (d.banner) { const b = curSite().banners.find(x => x.id === d.banner); if (b) openLink(b.link); return; }
if (d.bclose) { if (!S.draft) store.set('bannersClosed', [...store.get('bannersClosed', []).filter(x => x !== d.bclose), d.bclose].slice(-50)); paintBanners(); return; }
if (d.act && d.act.startsWith('adm-') && !['adm-addb', 'adm-rmb', 'adm-bup', 'adm-bdup', 'adm-apv', 'adm-aagain'].includes(d.act)) { if (!/del$/.test(d.act)) A.arm = null; adminAct(d, t); return; }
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
else if (d.act === 'adm-apv') { const a = s.alert; if (!a.title && !a.text) return aSay('Write a title or message first, then preview it.', 'err'); return showAlert(a, true); }
else if (d.act === 'adm-aagain') { s.alert.id = ''; aSay('Publish to show the alert again to everyone.', ''); }
else if (d.upkind) A.up.kind = d.upkind;
else if (d.act === 'adm-addb') s.banners.push(NEW_BANNER());
else if (d.act === 'adm-bdup') { const b = s.banners[Number(d.i)]; if (b) s.banners.splice(Number(d.i) + 1, 0, Object.assign(clone(b), { id: 'b' + Date.now().toString(36) })); }
else if (d.act === 'adm-bup') { const i = Number(d.i); if (i > 0) { const b = s.banners.splice(i, 1)[0]; s.banners.splice(i - 1, 0, b); } }
else if (d.act === 'adm-rmb') { const b = s.banners[Number(d.i)]; if (!b || !armed('ban:' + b.id)) return; s.banners.splice(Number(d.i), 1); }
applySite(); renderMain(true);
});
// ---- Update prompt ----
let pendingUpdate = !LIB && window.__classDashUpdate;
window.__classDashUpdate = null;
function showUpdate(code) {
pendingUpdate = { code };
const m = code.match(/const WHATSNEW = (['"])(.*?)\1;/);
$('.unote').textContent = m && m[2] ? "What's new: " + m[2] : 'A newer version of Classboard is on GitHub.';
$('.ubar').hidden = false;
}
if (pendingUpdate) showUpdate(pendingUpdate.code);
// "Check for updates" in the sidebar: download the newest bookmarklet.js and compare it with the installed copy
async function checkUpdates() {
const btn = $('[data-act="checkupd"]');
if (btn.dataset.busy) return;
btn.dataset.busy = '1'; btn.textContent = 'Checking…';
const get = u => fetch(u + '?t=' + Date.now(), { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); });
const inst = store.get('installed', null);
let msg;
try {
const code = await get(RAW + 'bookmarklet.js').catch(() => get(PAGES + 'bookmarklet.js'));
if (!inst || !inst.code) msg = "Can't check on this page";
else if (code === inst.code) msg = "You're up to date";
else {
try { new Function(code); showUpdate(code); msg = 'Update found!'; } catch (e) { msg = 'The newest version has an error'; }
}
} catch (e) { msg = "Couldn't check right now"; }
btn.textContent = msg;
setTimeout(() => { btn.textContent = 'Check for updates'; delete btn.dataset.busy; }, 3500);
}
{
const inst = store.get('installed', null);
$('.ver').textContent = inst && inst.at ? 'Version installed ' + new Date(inst.at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : "Can't check for updates on this page";
}
function applyUpdate() {
if (!pendingUpdate) return;
try { new Function(pendingUpdate.code); } catch (e) { $('.unote').textContent = "The new version has an error, so you're staying on this one."; return; }
runUpdate();
}
const still = () => !P.motion || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
// ---- Daily streak: open Classboard and ignite the flame once a day to keep it going ----
const dkey = d => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
const dayShift = n => { const x = new Date(); return new Date(x.getFullYear(), x.getMonth(), x.getDate() + n); };
function streakNow() {
const s = Object.assign({ count: 0, best: 0, last: '', days: [] }, store.get('streak', null) || {});
const today = dkey(new Date()), lit = s.last === today, alive = lit || s.last === dkey(dayShift(-1));
return { s, today, lit, shown: alive ? s.count : 0, next: lit ? s.count : alive ? s.count + 1 : 1, broke: !alive && s.count > 1 ? s.count : 0 };
}
const STK_MILE = { 3: 'Three days in a row!', 5: 'Five days strong!', 7: 'One whole week!', 10: 'Ten days!', 14: 'Two weeks straight!', 21: 'Three weeks!', 30: 'A whole month!', 50: 'Fifty days!', 75: 'Seventy-five!', 100: 'One hundred days!!', 150: '150 days!', 200: '200 days!', 365: 'A FULL YEAR!!!' };
const FLAME = `<svg class="stk-fl" viewBox="0 0 120 150" aria-hidden="true"><defs>
<linearGradient id="cdstkA" x1="0" y1="1" x2=".3" y2="0"><stop offset="0" stop-color="#7c5cff"/><stop offset=".45" stop-color="#e36bd6"/><stop offset="1" stop-color="#ff8fb0"/></linearGradient>
<linearGradient id="cdstkB" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff4d6d"/><stop offset=".6" stop-color="#ff8a3d"/><stop offset="1" stop-color="#ffd166"/></linearGradient>
<radialGradient id="cdstkC" cx=".5" cy=".7" r=".6"><stop offset="0" stop-color="#fffbe8"/><stop offset=".55" stop-color="#ffe08a"/><stop offset="1" stop-color="#ffb347"/></radialGradient></defs>
<path class="f-out" fill="url(#cdstkA)" d="M60 4C71 30 99 48 101 87C103 123 83 146 60 146C37 146 17 123 19 89C21 64 39 55 44 34C52 47 54 57 58 64C63 45 61 23 60 4Z"/>
<path class="f-mid" fill="url(#cdstkB)" d="M62 38C71 57 87 72 87 99C87 125 75 138 60 138C45 138 33 125 33 103C33 86 45 79 48 65C54 75 56 81 58 88C64 73 64 55 62 38Z"/>
<path class="f-core" fill="url(#cdstkC)" d="M60 76C67 89 75 98 75 113C75 127 68 134 60 134C52 134 45 127 45 115C45 104 54 97 60 76Z"/></svg>`;
function paintStreakChip() {
const b = $('[data-act="streak"]'); if (!b) return;
const st = streakNow();
b.classList.toggle('lit', st.lit);
b.querySelector('b').textContent = st.shown || '';
b.title = st.lit ? st.s.count + '-day streak · lit today' : st.shown ? 'Light today\'s flame to keep your ' + st.shown + '-day streak' : 'Start a daily streak';
}
function openStreak() {
if (S.stk || S.updating) return;
if (S.alr) { S.alrNext = openStreak; return; }
const st = streakNow();
const ov = document.createElement('div');
ov.className = 'stk-ov' + (st.lit ? ' done' : '');
ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Daily streak');
ov.innerHTML = `<button class="stk-x" data-act="stkclose" aria-label="Close">${I.x}</button><div class="stk-fw">${FLAME}</div>
<div class="stk-num">${st.lit ? st.s.count : st.shown}</div><div class="stk-unit">day streak</div>
<p class="stk-msg"></p><div class="stk-week"></div><div class="stk-cta"></div><p class="stk-best"></p>`;
$('.mn').appendChild(ov);
S.stk = { ov, st, lit: st.lit };
if (st.lit) ov.querySelector('.stk-fl').classList.add('lit');
paintStreak(st.lit ? (STK_MILE[st.s.count] || 'Lit for today. Come back tomorrow to keep it going.') : st.broke ? `Your ${st.broke}-day streak went out. Ignite a new one!` : st.shown ? `Day ${st.next} is waiting. Ignite it to keep your streak going.` : 'Ignite your first flame. Open Classboard every day to keep it going.');
}
// fills in the message, the week of flames, and the buttons
function paintStreak(msg, popToday) {
const S2 = S.stk; if (!S2) return;
const { ov, st } = S2, s = st.s;
ov.querySelector('.stk-msg').textContent = msg;
ov.querySelector('.stk-week').innerHTML = [...Array(7)].map((_, i) => { const d = dayShift(i - 6), k = dkey(d), on = (s.days || []).includes(k); return `<div class="stk-day${on ? ' on' : ''}${k === st.today ? ' today' : ''}${popToday && k === st.today ? ' pop' : ''}"><span class="stk-dn">${'SMTWTFS'[d.getDay()]}</span><span class="stk-dot">${flameIco}</span></div>`; }).join('');
ov.querySelector('.stk-cta').innerHTML = S2.lit ? `<button class="stk-btn" data-act="stkclose">Continue</button>` : `<button class="stk-btn" data-act="stkignite">Ignite</button><button class="stk-skip" data-act="stkclose">Not now</button>`;
ov.querySelector('.stk-best').textContent = s.best > 1 ? 'Best streak: ' + s.best + ' days' : '';
const b = ov.querySelector('.stk-btn'); if (b) b.focus({ preventScroll: true });
}
function igniteStreak() {
const S2 = S.stk; if (!S2 || S2.lit) return;
const { ov, st } = S2, s = st.s, n = st.next, calm = still();
S2.lit = true;
s.count = n; s.best = Math.max(s.best || 0, n); s.last = st.today;
s.days = [...new Set([...(s.days || []), st.today])].filter(k => k >= dkey(dayShift(-60)));
store.set('streak', s);
ov.classList.add('done');
if (!calm) { ov.classList.add('igniting'); setTimeout(() => ov.classList.remove('igniting'), 700); }
ov.querySelector('.stk-fl').classList.add('lit');
const num = ov.querySelector('.stk-num');
num.textContent = n;
if (!calm) { num.classList.remove('bump'); void num.offsetWidth; num.classList.add('bump'); }
paintStreak(STK_MILE[n] || (n === 1 ? 'Streak started! Come back tomorrow for day 2.' : `Day ${n}! Your streak is still going.`), !calm);
paintStreakChip();
}
function closeStreak() {
const S2 = S.stk; if (!S2) return;
S.stk = null;
S2.ov.classList.add('out');
setTimeout(() => S2.ov.remove(), still() ? 0 : 200);
paintStreakChip();
}

// ---- Update screen: shown in the main pane like a game's loading screen, with a progress bar ----
async function runUpdate() {
if (!pendingUpdate || S.updating) return;
if (S.stk) closeStreak();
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
if (txt.length > 1000) code = txt;
} catch (e) {}
set(60); await wait(Math.max(0, 600 - (Date.now() - t1)));
// 2. make sure it runs before switching to it
set(60, 'Checking the new version…');
let run;
try { run = new Function(code); } catch (e) {
try { run = new Function(pendingUpdate.code); code = pendingUpdate.code; } catch (e2) { return fail("This update has an error, so you're staying on your current version."); }
}
await wait(350);
// 3. install (settings, streak, saves and flashcards stay in this browser)
set(82, 'Installing…');
store.set('installed', { code, at: Date.now() });
store.set('justUpdated', { at: Date.now(), note: m && m[2] ? m[2] : '' });
await wait(350);
set(100, 'Starting the new version…');
await wait(450);
close();
window.__classDashPinned = true;
run();
}
// ---- Address bar: search everything, or type an address like study.ecology-study / games.2048 ----
const slug = s => String(s || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const ALIAS = { overview: 'home', 'to-do': 'todo', todos: 'todo', class: 'classes', game: 'games', calender: 'calendar', bell: 'schedule', 'hall-pass': 'hallpass', pass: 'hallpass', securly: 'hallpass', request: 'games', setting: 'settings', options: 'settings', preferences: 'settings', prefs: 'settings', theme: 'settings' };
function currentAddr() {
if (LIB) return '';
const v = S.view;
if (v === 'course') { const c = byId(S.courseId); return c ? 'classes.' + slug(c.name) : 'classes'; }
if (v === 'play') { const g = PACK.find(x => x.id === S.game); return g ? 'games.' + slug(g.name) : 'games'; }
if (v === 'read') { const d = DOCS.find(x => x.id === S.doc); return d ? 'study.' + slug(d.cls) + '.' + slug(d.name) : 'study'; }
if (v === 'study' && S.scls !== 'All') return 'study.' + slug(S.scls);
if (v === 'cards') return 'study';
return v === 'admin' ? '' : v;
}
// ---- Settings page (personal, saved in this browser) ----
const SIZES = { small: 0.9, normal: 1, large: 1.12 };
function applyPrefs() {
const bd = $('.bd');
bd.classList.toggle('th-light', P.theme === 'light');
bd.classList.toggle('th-mid', P.theme === 'midnight');
bd.classList.toggle('cd-full', !!P.full);
bd.classList.toggle('cd-still', !P.motion);
bd.classList.toggle('cd-blur', !!P.blurGrades);
bd.classList.toggle('tl-s', P.tiles === 'small');
bd.classList.toggle('tl-l', P.tiles === 'large');
bd.style.setProperty('--z', SIZES[P.size] || 1);
applySite();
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
${tog('motion', 'Animations', 'Turn off to stop things sliding and fading')}</div>
<div class="card adm sset-c"><h2>General</h2>
${row('Start page', 'What opens when you click the bookmark' + (isCanvas ? '' : '. Canvas pages only work on Canvas.'), `<select data-pstart>${starts.map(([v, l]) => `<option value="${v}"${P.start === v ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`)}
${row('Quick switch shortcut', 'Jumps to one of your current Canvas assignments, even from inside a game. The briefcase button at the top does the same.', `<div class="sacts"><button type="button" class="btn${S.qsRec ? ' pri' : ''}" data-act="qsrec">${S.qsRec ? 'Press your keys now…' : esc(keyLabel(P.qsKey))}</button>${P.qsKey && !S.qsRec ? '<button type="button" class="btn" data-act="qsclear">Turn off</button>' : ''}</div>`)}
${row('Clock', '', seg('clock24', [[false, '12-hour'], [true, '24-hour']]))}
${tog('seconds', 'Show seconds on the clock')}
${tog('blurGrades', 'Hide grades', 'Blurs scores and GPA until you hover over them, so people walking by can\'t see')}
${tog('outside', 'Close when clicking outside', 'Turn off so a stray click outside the box doesn\'t close Classboard')}</div>
<div class="card adm sset-c"><h2>Games</h2>
${row('Open games', '', seg('gameOpen', [['here', 'Inside Classboard'], ['tab', 'In a new tab']]))}
${row('Game tile size', '', seg('tiles', [['small', 'Small'], ['medium', 'Medium'], ['large', 'Large']]))}
${tog('gameMute', 'Start games with the sound off', 'Use the Sound button above a game to turn it on')}
${tog('recent', 'Show "Jump back in"', 'Your recently played games at the top of the library')}
${tog('streakIntro', 'Daily streak screen', 'Show the streak flame the first time you open Classboard each day')}</div>
<div class="card adm sset-c"><h2>Reset</h2><div class="sacts">
<button type="button" class="btn" data-act="pclear">Clear recently played</button>
<button type="button" class="btn" data-act="preset">${S.resetArm ? 'Click again to reset everything' : 'Reset all settings'}</button>
<span class="amsg ${m ? m.cls : ''}">${m ? esc(m.text) : ''}</span></div></div>`;
}
function omniItems() {
const out = shownNav().map(([v, label, icon]) => ({ kind: 'Page', name: label, addr: v, icon, w: 40, open: () => go(v) }));
out.push({ kind: 'Page', name: 'Settings', addr: 'settings', icon: I.gear, w: 35, open: () => go('settings') });
const classes = {};
DOCS.forEach(p => { classes[p.cls] = classes[p.cls] || p; });
Object.keys(classes).forEach(cls => out.push({ kind: 'Study class', name: cls, addr: 'study.' + slug(cls), icon: classes[cls].icon, color: classes[cls].color, w: 30,
open: () => { S.scls = cls; S.sq = ''; go('study'); } }));
DOCS.forEach(p => out.push({ kind: 'Study · ' + p.cls, name: p.name, addr: 'study.' + slug(p.cls) + '.' + slug(p.name), alt: 'study.' + slug(p.name), icon: p.icon, color: p.color, w: 25,
open: () => openDoc(p.id) }));
PACK.forEach(p => out.push({ kind: 'Game', name: p.name, addr: 'games.' + slug(p.name), icon: (p.theme && p.theme[2] ? svg(p.theme[2]) : I.game), w: 20,
open: () => playGame(p.id) }));
if (isCanvas) {
S.courses.forEach(c => out.push({ kind: 'Class', name: c.name, addr: 'classes.' + slug(c.name), icon: I.book, color: c.color, w: 25,
open: () => { S.back = 'classes'; S.courseId = c.id; go('course'); } }));
S.work.forEach(x => x.url && out.push({ kind: (x.done || x.submitted ? 'Done · ' : 'Assignment · ') + x.courseName, name: x.title, icon: I.check, w: x.open ? 10 : 0,
open: () => window.open(x.url, '_blank', 'noopener') }));
}
return out;
}
function omniSearch(raw) {
let q = raw.trim().toLowerCase();
if (!q) return omniItems().filter(x => x.kind === 'Page');
const head = q.split('.')[0];
if (ALIAS[head]) q = q.replace(head, ALIAS[head]);
const words = q.split(/[\s.]+/).filter(Boolean);
const qs = slug(q.replace(/\./g, ' ')).replace(/-/g, ' ');
return omniItems().map(x => {
const addrs = [x.addr, x.alt].filter(Boolean);
const name = x.name.toLowerCase(), hay = (name + ' ' + x.kind + ' ' + addrs.join(' ')).toLowerCase();
let s = 0;
if (addrs.includes(q)) s = 1000;
else if (addrs.some(a => a.startsWith(q))) s = 600;
else if (words.every(w => hay.includes(w))) s = 100 + (name.startsWith(qs) ? 200 : name.includes(qs) ? 80 : 0);
return s ? Object.assign({ s: s + x.w }, x) : null;
}).filter(Boolean).sort((a, b) => b.s - a.s || a.name.localeCompare(b.name)).slice(0, 9);
}
function paintOmni() {
const box = $('[data-omni]');
if (!box) return;
if (root.activeElement !== box) { box.value = currentAddr(); return; }
const drop = $('.odrop'), q = box.value;
S.omni = omniSearch(q === S.omniFrom ? '' : q);
if (S.omniSel >= S.omni.length) S.omniSel = 0;
drop.hidden = false;
drop.innerHTML = S.omni.map((x, i) => `<div class="oit${i === S.omniSel ? ' on' : ''}" data-oi="${i}"><span class="oic"${x.color ? ` style="background:${esc(x.color)};color:#0b0a10"` : ''}>${x.icon || I.search}</span>
<div class="grow"><div class="t">${esc(x.name)}</div><div class="sub">${esc(x.kind)}</div></div>${x.addr ? `<span class="addr">${esc(x.addr)}</span>` : ''}</div>`).join('')
+ (S.omni.length ? '' : `<div class="ohint">Nothing matches “${esc(q.trim())}”.</div>`)
+ (q === S.omniFrom || !q.trim() ? (LIB ? `<div class="ohint">Type to search games and study.</div>` : `<div class="ohint">Type to search everything, or jump straight there with <b>study.</b> <b>games.</b> <b>classes.</b></div>`) : '');
}
function omniOpen(i) {
const x = S.omni && S.omni[i];
const box = $('[data-omni]');
if (!x) return;
box.blur();
$('.odrop').hidden = true;
x.open();
}
function omniClose() { $('.odrop').hidden = true; }
const omniBox = $('[data-omni]');
omniBox.addEventListener('focus', () => { S.omniFrom = omniBox.value; S.omniSel = 0; omniBox.select(); loadLib(); paintOmni(); });
omniBox.addEventListener('blur', () => { omniClose(); omniBox.value = currentAddr(); });
omniBox.addEventListener('input', () => { S.omniFrom = null; S.omniSel = 0; paintOmni(); });
$('.odrop').addEventListener('mousedown', e => e.preventDefault());
$('.odrop').addEventListener('click', e => { const it = e.target.closest('[data-oi]'); if (it) omniOpen(Number(it.dataset.oi)); });
$('.odrop').addEventListener('mousemove', e => {
const it = e.target.closest('[data-oi]');
if (it && Number(it.dataset.oi) !== S.omniSel) { S.omniSel = Number(it.dataset.oi); root.querySelectorAll('.oit').forEach((el, i) => el.classList.toggle('on', i === S.omniSel)); }
});
function omniKey(e) {
if (e.type !== 'keydown') return;
const n = (S.omni || []).length;
if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
e.preventDefault();
if (n) { S.omniSel = (S.omniSel + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; paintOmni(); const on = root.querySelector('.oit.on'); if (on) on.scrollIntoView({ block: 'nearest' }); }
} else if (e.key === 'Enter') {
e.preventDefault();
const v = omniBox.value, sel = S.omniSel || 0;
sealed(v).then(ok => { if (ok) { omniBox.blur(); omniClose(); openAdmin(); } else omniOpen(sel); });
}
else if (e.key === 'Escape') { e.preventDefault(); omniBox.blur(); omniClose(); omniBox.value = currentAddr(); }
}
root.addEventListener('click', e => {
if (e.target === $('.bd')) return LIB || !P.outside ? null : close();
const gm = root.querySelector('.gmenu');
if (gm && !gm.hidden && !e.target.closest('[data-act="gmore"]')) gm.hidden = true;
const why = e.target.closest('[data-why]');
if (why) { S.rep.why = why.dataset.why; root.querySelectorAll('[data-why]').forEach(b => b.classList.toggle('on', b === why)); return; }
const t = e.target.closest('[data-go],[data-course],[data-done],[data-seg],[data-cat],[data-scls],[data-sfold],[data-skind],[data-reqcls],[data-reqtopic],[data-sched],[data-lunch],[data-pack],[data-docnew],[data-dockey],[data-dockeyview],[data-rstar],[data-doc],[data-pref],[data-pacc],[data-act]');
if (!t) return;
const d = t.dataset;
const toReq = sel => { const el = root.querySelector(sel) || root.querySelector('[data-req="scls"]'); if (el) { el.scrollIntoView({ block: 'center', behavior: P.motion ? 'smooth' : 'auto' }); el.focus({ preventScroll: true }); } };
if (d.docnew) {
const p = DOCS.find(x => x.id === d.docnew);
store.set('recentDocs', [{ id: d.docnew, at: Date.now() }, ...store.get('recentDocs', []).filter(x => x.id !== d.docnew)].slice(0, 6));
if (!p || !openBlank(p)) openDoc(d.docnew);
}
else if (d.dockey) openDoc(d.dockey, true);
else if (d.rstar) { S.rate = { id: S.doc, stars: Number(d.rstar), text: S.rate && S.rate.id === S.doc ? S.rate.text : '', focus: !(S.rate && S.rate.stars) }; paintRate(); }
else if (d.dockeyview != null) { S.docKey = d.dockeyview === '1'; renderMain(true); }
else if (d.skind) { S.skind = d.skind; renderMain(true); }
else if (d.reqcls) { S.req.scls = d.reqcls; if (!(S.req.steacher || '').trim()) S.req.steacher = teacherFor(d.reqcls) || ''; S.reqMsg.study = null; renderMain(true); toReq(S.req.steacher ? '[data-req="stopic"]' : '[data-req="steacher"]'); }
else if (d.reqtopic) { S.req.stopic = S.sq.trim(); if (S.scls !== 'All') S.req.scls = S.scls; S.reqMsg.study = null; renderMain(true); toReq(S.req.scls ? '[data-req="stopic"]' : '[data-req="scls"]'); }
else if (d.pref) setPref(d.pref, d.val === 'true' ? true : d.val === 'false' ? false : d.val);
else if (d.pacc != null) setPref('accent', d.pacc);
else if (d.act === 'settings') go('settings');
else if (d.act && d.act.startsWith('fc')) fcAct(d);
else if (d.act && d.act.startsWith('xfer')) xferAct(d);
else if (d.act === 'gmore') { const m = root.querySelector('.gmenu'); if (m) m.hidden = !m.hidden; }
else if (d.act === 'report') { const b = root.querySelector('.rep'); if (b) b.hidden = !b.hidden; const m = root.querySelector('.gmenu'); if (m) m.hidden = true; }
else if (d.act === 'reportsend') sendReport();
else if (d.act === 'altsrc') altSource();
else if (d.act === 'bnrall') { S.bnrAll = true; paintBanners(); }
else if (d.act === 'admin') openAdmin();
else if (d.act === 'qswitch') quickSwitch();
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
else if (d.go) go(d.go);
else if (d.course) { S.back = navOf(S.view); S.courseId = Number(d.course); go('course'); }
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
else if (d.act === 'later') $('.ubar').hidden = true;
else if (d.act === 'streak') openStreak();
else if (d.act === 'stkclose') closeStreak();
else if (d.act === 'alrok' || d.act === 'alrclose' || d.act === 'alrgo') alertAct(d.act);
else if (d.act === 'stkignite') igniteStreak();
else if (d.act === 'hallpass') openHallPass();
else if (d.act === 'checkupd') checkUpdates();
else if (d.act === 'update') applyUpdate();
else if (d.act === 'refresh') { if (usesLib(S.view)) loadLib(true); else { S.courseCache = {}; load(); } }
});
root.addEventListener('input', e => {
const t = e.target;
if (t.matches('[data-fct]')) fcUpdate(S.fc.id, x => { x.title = t.value; });
else if (t.matches('[data-fcc]')) { const [i, f] = t.dataset.fcc.split(':'); fcUpdate(S.fc.id, x => { if (x.cards[i]) x.cards[i][f] = t.value; }); }
else if (t.matches('[data-fcimp]')) S.fc.imp = t.value;
else if (t.matches('[data-xin]')) S.xfer.inCode = t.value;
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
if (S.view === 'study') { S.sq = e.target.value; filterStudy(); } else { S.q = e.target.value; filterGames(); }
});
function onKey(e) {
const down = e.type === 'keydown', study = S.view === 'study';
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
if (S.stk) {
e.stopPropagation();
if (e.key === 'Escape' && down) { e.preventDefault(); closeStreak(); }
else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (down && !e.repeat) { const f = root.activeElement; if (f && f.closest && f.closest('.stk-ov') && f.matches('button')) f.click(); else if (S.stk.lit) closeStreak(); else igniteStreak(); } }
else if (e.key === 'Tab') return;
else e.preventDefault();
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
if (root.activeElement === omniBox) { omniKey(e); e.stopPropagation(); return; }
if (down && (e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); e.stopPropagation(); omniBox.focus(); return; }
if (down && e.key === 'Enter' && root.activeElement && root.activeElement.matches('[data-rtext]')) { e.preventDefault(); e.stopPropagation(); sendRating(); return; }
if (down && e.key === 'Enter' && root.activeElement && root.activeElement.matches('[data-xin]')) { e.preventDefault(); e.stopPropagation(); xferAct({ act: 'xferload' }); return; }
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
if (S.view === 'play') go('games'); else if (S.view === 'read' || S.view === 'cards') go('study'); else if (!LIB) close();
return;
}
e.stopPropagation();
}
const tick = () => {
const n = new Date();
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
flushPlay();
window.removeEventListener('message', onMsg);
window.removeEventListener('message', onDocMsg);
clearInterval(clockT);
window.removeEventListener('keydown', onKey, true);
window.removeEventListener('keyup', onKey, true);
document.documentElement.style.overflow = oldOverflow;
host.remove();
}
host.__close = close;
if (S.view !== 'games' && !shownNav().some(n => n[0] === S.view)) S.view = isCanvas && !LIB ? 'home' : 'games';
tick();
applyPrefs();
paintAdminLink();
loadSite().then(maybeAlert);
renderMain();
load();
paintStreakChip();
{
const ju = store.get('justUpdated', null);
if (ju && Date.now() - ju.at < 30000) {
store.set('justUpdated', null);
const t = document.createElement('div'); t.className = 'cd-toast'; t.setAttribute('role', 'status');
t.innerHTML = `<span>${I.refresh}</span><span><b>Classboard is up to date</b>${esc(ju.note || '')}</span>`;
$('.win').appendChild(t); setTimeout(() => t.remove(), 5800);
} else if (!LIB && P.streakIntro !== false && !streakNow().lit) setTimeout(openStreak, 450);
}
})();
