// Counts visits to the homepage and the install page for Classboard's Admin > Stats (api/hx.js): a random id for this
// browser (the same one Classboard uses on this site), the kind of device, time on the page, and clicks on buttons
// marked data-count (data-count-drag for dragging). Nothing about who someone is. Browsers with Admin unlocked are skipped.
(function () {
  if (window.__toLibrary) return;
  var me = document.currentScript, mode = (me && me.getAttribute('data-m')) || 'h';
  var API = window.__hxApi || ((/^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(location.origin) ? location.origin : 'https://educationalcanvas.vercel.app') + '/api/hx');
  try { if (JSON.parse(localStorage.getItem('classdash_admin') || 'false')) return; } catch (e) { return; }
  function day() {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
    catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  function gap(a, b) { return Math.max(0, Math.round((Date.parse(b) - Date.parse(a)) / 864e5)) || 0; }
  function ua() {
    var u = navigator.userAgent || '', touchMac = /Macintosh/.test(u) && navigator.maxTouchPoints > 1;
    var os = /CrOS/.test(u) ? 'chromeos' : /iPhone|iPad|iPod/.test(u) || touchMac ? 'ios' : /Android/.test(u) ? 'android' : /Windows/.test(u) ? 'windows' : /Mac OS X/.test(u) ? 'mac' : /Linux/.test(u) ? 'linux' : 'other';
    var br = /Edg\//.test(u) ? 'edge' : /OPR\/|Opera/.test(u) ? 'opera' : /Firefox\/|FxiOS/.test(u) ? 'firefox' : /SamsungBrowser/.test(u) ? 'samsung' : /Chrome\/|CriOS/.test(u) ? 'chrome' : /Safari\//.test(u) ? 'safari' : 'other';
    var dev = /iPad/.test(u) || touchMac || (os === 'android' && !/Mobile/.test(u)) ? 'tablet' : /Mobi|iPhone|iPod/.test(u) ? 'phone' : 'desktop';
    return dev + '|' + os + '|' + br;
  }
  var d = day(), info = {}, v = null;
  try { v = JSON.parse(localStorage.getItem('classdash_vid') || 'null'); } catch (e) {}
  if (!v || typeof v.id !== 'string' || !/^[A-Za-z0-9]{16,24}$/.test(v.id)) {
    var abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', r = crypto.getRandomValues(new Uint8Array(20)), id = '';
    for (var i = 0; i < r.length; i++) id += abc[r[i] % 62];
    v = { id: id, f: d, l: '' }; info.w = 1;
  }
  if (v.l !== d) {
    info.d = 1; if (v.l) info.g = gap(v.l, d); info.a = gap(v.f || d, d); v.l = d;
    try { localStorage.setItem('classdash_vid', JSON.stringify(v)); } catch (e) {}
  }
  info.h = (location.hostname || '').toLowerCase().slice(0, 80); info.u = ua();
  var c = {}, t = 0, opened = false;
  function send(beacon) {
    var b = { o: 'e', v: v.id, m: mode }, any = false;
    if (!opened) { b.n = info; opened = any = true; }
    if (Object.keys(c).length) { b.c = c; c = {}; any = true; }
    if (t >= 5) { b.t = Math.floor(t); t -= b.t; any = true; }
    if (!any) return;
    var text = JSON.stringify(b);
    try { if (beacon && navigator.sendBeacon && navigator.sendBeacon(API, new Blob([text], { type: 'text/plain' }))) return; } catch (e) {}
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: text, keepalive: true, credentials: 'omit' }).catch(function () {});
  }
  function count(name) { c[name] = (c[name] || 0) + 1; }
  window.cbCount = count;
  send();
  setInterval(function () { if (document.visibilityState === 'visible') t++; }, 1000);
  document.addEventListener('visibilitychange', function () { if (document.hidden) send(true); });
  addEventListener('pagehide', function () { send(true); });
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-count]'); if (a) count(a.getAttribute('data-count')); }, true);
  document.addEventListener('dragstart', function (e) { var a = e.target.closest && e.target.closest('[data-count-drag]'); if (a) count(a.getAttribute('data-count-drag')); }, true);
})();
