import { esc, mountVideo, ytUrl } from './media.js';

const $ = (s) => document.querySelector(s);
let lb, st = { items: [], i: 0, opener: null };

export function initLightbox() {
  lb = $('#lightbox');
  $('#lbClose').onclick = () => lb.close();
  $('#lbPrev').onclick = () => go(-1);
  $('#lbNext').onclick = () => go(1);
  $('#lbZoom').onclick = toggleZoom;
  $('#lbStage').addEventListener('click', (e) => { if (e.target.tagName === 'IMG') toggleZoom(); });
  lb.addEventListener('close', () => { st.opener && st.opener.focus && st.opener.focus(); });
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', (e) => {
    // RTL layout: the "previous" button sits on the right.
    if (e.key === 'ArrowRight') go(-1);
    if (e.key === 'ArrowLeft') go(1);
  });
  const th = $('#theater');
  th.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') tgo(-1); if (e.key === 'ArrowLeft') tgo(1); });
  $('#thClose').onclick = () => th.close();
  $('#thPrev').onclick = () => tgo(-1);
  $('#thNext').onclick = () => tgo(1);
  th.addEventListener('close', () => { tcur && tcur.destroy(); tcur = null; ts.opener && ts.opener.focus && ts.opener.focus(); });
  th.addEventListener('click', (e) => { if (e.target === th) th.close(); });
}

function toggleZoom() { $('#lbStage').classList.toggle('zoomed'); }

function render() {
  const it = st.items[st.i];
  $('#lbStage').classList.remove('zoomed'); $('#lbStage').scrollTo(0, 0);
  // Full-resolution original; the browser decodes it only when the lightbox opens.
  $('#lbStage').innerHTML = `<img src="img/${it.img}.jpg" alt="${esc(it.title)}: ${esc(it.desc)}">`;
  $('#lbCap').innerHTML = `<b>${esc(it.title)}</b><p>${esc(it.desc)}</p>`;
  $('#lbCount').textContent = `${st.i + 1} من ${st.items.length}`;
  $('#lbPrev').hidden = $('#lbNext').hidden = st.items.length < 2;
}
function go(d) { st.i = (st.i + d + st.items.length) % st.items.length; render(); }
export function openLightbox(items, i, opener) {
  st = { items, i, opener };
  render();
  if (!lb.open) lb.showModal();
  $('#lbClose').focus();
}

/* ---------- theater (one video at a time, in the page) ---------- */
let ts = { items: [], i: 0, opener: null }, tcur = null;
async function trender() {
  const v = ts.items[ts.i];
  tcur && tcur.destroy(); tcur = null;
  const host = $('#thPlayer'), msg = $('#thMsg');
  host.className = 'th-player' + (v.short ? '' : ' wide');
  msg.hidden = true;
  $('#thCap').innerHTML = `<b>${esc(v.title)}</b><p>${esc(v.kind)} · <a href="${ytUrl(v.id)}" target="_blank" rel="noopener">فتح على يوتيوب</a></p>`;
  $('#thCount').textContent = `${ts.i + 1} من ${ts.items.length}`;
  const show = (t) => { msg.hidden = false; msg.innerHTML = `${t} <a href="${ytUrl(v.id)}" target="_blank" rel="noopener">شاهده على يوتيوب</a>`; };
  try {
    tcur = await mountVideo(host, v.id, { autoplay: true, onBlocked: (why) => show(why === 'error' ? 'تعذّر تشغيل الفيديو هنا.' : 'اضغط زر التشغيل داخل المشغّل لبدء الفيديو.') });
  } catch { show('تعذّر تحميل المشغّل.'); }
}
function tgo(d) { ts.i = (ts.i + d + ts.items.length) % ts.items.length; trender(); }
export function openTheater(items, i, opener) {
  ts = { items, i, opener };
  const th = $('#theater');
  if (!th.open) th.showModal();
  trender();
  $('#thClose').focus();
}
