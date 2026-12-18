(() => {
if (window.__classDashMode === 'library' && /\/library\.html$/.test(location.pathname)) {
  if (window.__classDashLibraryLoading) return;
  window.__classDashLibraryLoading = true;
  const fetchCode = url => fetch(url + '?t=' + Date.now(), {cache:'no-store'}).then(r => { if (!r.ok) throw new Error('load'); return r.text(); });
  fetchCode('https://raw.githubusercontent.com/hsoirghfohdj/yee-new/main/library-app.js')
    .catch(() => fetchCode('library-app.js'))
    .then(code => { window.__classDashLibraryLoading = false; new Function(code)(); })
    .catch(() => { window.__classDashLibraryLoading = false; const p = document.createElement('p'); p.textContent = 'Could not open Classboard. Refresh the website and try again.'; document.body.appendChild(p); });
  return;
}
const ID = 'class-dash-root';
const previous = document.getElementById(ID);
if (previous) { if (previous.__close) previous.__close(); else previous.remove(); return; }
const finalKey = 'classboard_bookmarklet_final_v5';
const done = () => {
  if (window.__classboardFinalRetirementV5) return true;
  try { return localStorage.getItem(finalKey) === '1'; } catch (e) { return false; }
};
if (done()) return;
const host = document.createElement('div');
host.id = ID;
host.style.cssText = 'all:initial;position:fixed;inset:0;z-index:2147483647;display:block;';
const root = typeof host.attachShadow === 'function' ? host.attachShadow({mode:'open'}) : host;
const el = (tag, text, css) => {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (css) node.style.cssText = css;
  return node;
};
const overlay = el('div', '', 'position:absolute;inset:0;display:grid;place-items:center;padding:20px;box-sizing:border-box;background:rgba(8,7,13,.76);font:15px/1.5 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#f1eef8');
const card = el('section', '', 'width:min(100%,400px);max-height:100%;overflow:auto;box-sizing:border-box;padding:30px;border:1px solid #302b3e;border-radius:18px;background:#15121e;box-shadow:0 20px 70px #0008;text-align:center');
card.setAttribute('role','dialog');
card.setAttribute('aria-label','Classboard is now website-only');
const h = el('h1','Classboard is now website-only.','margin:0 0 18px;font:650 22px/1.3 system-ui,sans-serif;color:#fff');
const paraStyle = 'margin:0 0 18px;color:#c5bdd7';
const reason = el('p','The bookmarklet has been retired because people have been using Classboard for malicious reasons in the ',paraStyle);
reason.appendChild(el('strong','Dade County School District','color:#fb7185;font-weight:750'));
reason.appendChild(document.createTextNode('.'));
const transfer = el('div','','margin-bottom:22px');
transfer.setAttribute('role','status');
transfer.setAttribute('aria-live','polite');
transfer.appendChild(el('p','Your data will download automatically in 15 seconds so you can import it into the website.','margin:0;color:#c5bdd7'));
const button = el('a','Open website','display:flex;align-items:center;justify-content:center;box-sizing:border-box;min-height:46px;padding:12px 16px;border:1px solid #a78bfa;border-radius:11px;background:#a78bfa;color:#191129;font:650 14px/1.4 system-ui,sans-serif;text-decoration:none;cursor:pointer');
button.href = 'https://educationalcanvas.vercel.app/library.html#import';
button.target = '_blank';
button.rel = 'noopener noreferrer';
card.appendChild(h);
card.appendChild(reason);
card.appendChild(transfer);
card.appendChild(button);
overlay.appendChild(card);
root.appendChild(overlay);
host.__close = () => {};
(document.body || document.documentElement).appendChild(host);
const exportData = () => {
  try {
    const deny = new Set(['code','installed','admintoken','admin','lib','site','newGames','justUpdated','assignPool']);
    const data = Object.create(null);
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || key.length >= 500 || !/^classdash_[A-Za-z]+(:.+)?$/.test(key) || deny.has(key.slice(10).split(':')[0])) continue;
      const value = localStorage.getItem(key);
      if (typeof value === 'string') data[key] = value;
    }
    const at = new Date().toISOString();
    const blob = new Blob([JSON.stringify({type:'classboard-data',at,data},null,2)],{type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = el('a','','display:none');
    a.href = url;
    a.download = 'classboard-data-' + at.slice(0,10) + '.json';
    root.appendChild(a);
    try { a.click(); } finally { a.remove(); setTimeout(() => URL.revokeObjectURL(url),60000); }
  } catch (e) { /* Never erase or send original data elsewhere. */ }
};
setTimeout(() => {
  if (done()) { host.remove(); return; }
  window.__classboardFinalRetirementV5 = true;
  window.__classboardFinalRetirementV4 = true;
  window.__classboardFinalRetirementV3 = true;
  window.__classboardBookmarkletRetired = true;
  window.__classboardRetirementNoticeShown = true;
  try {
    [finalKey,'classboard_bookmarklet_final_v4','classboard_bookmarklet_final_v3','classboard_bookmarklet_retired_v1','classboard_bookmarklet_notice_v2'].forEach(key => localStorage.setItem(key,'1'));
  } catch (e) {}
  transfer.textContent = '';
  transfer.appendChild(el('p','Downloading data...','margin:0 0 10px;color:#c5bdd7'));
  const track = el('div','','height:6px;border-radius:999px;background:#312943;overflow:hidden');
  const fill = el('div','','height:100%;width:0;background:#a78bfa;border-radius:inherit;transition:width 4s linear');
  track.setAttribute('aria-hidden','true');
  track.appendChild(fill);
  transfer.appendChild(track);
  if (window.requestAnimationFrame) window.requestAnimationFrame(() => window.requestAnimationFrame(() => fill.style.width = '100%'));
  else fill.style.width = '100%';
  setTimeout(() => host.remove(),4000);
  exportData();
},15000);
})();
