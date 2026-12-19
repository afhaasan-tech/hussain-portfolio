// Director's Mode: a guided, cinematic tour of EVERY work. Images advance on a timer; videos advance only when
// they actually end (YouTube ENDED state) unless the viewer skips. Pause/resume, previous/next, chapters, exit.
import { esc, pic, cover, mountVideo, ytUrl } from './media.js';
import { img as meta } from './data.js';

const $ = (s) => document.querySelector(s);
let seq = [], cur = -1, timer = null, raf = 0, paused = false, t0 = 0, elapsed = 0, vid = null, dlg, chapters = [];

export function initDirector(data) {
  dlg = $('#director');
  const { designs, photos, story, videos, film } = data;
  seq = [{ ch: 'مقدمة', type: 'title', dur: 4200, title: 'الكويت بعدسة حسين', sub: 'جولة المخرج: كل أعمال الفصل بالترتيب', first: true }];
  designs.forEach((d, i) => seq.push({ ch: 'التصميم', type: 'img', img: d.img, dur: 7500, kicker: `${d.kind} · ${i + 1}/${designs.length}`, title: d.title, desc: `لمن؟ ${d.who}. الرسالة: ${d.msg}` }));
  photos.forEach((p, i) => seq.push({ ch: 'التصوير', type: 'img', img: p.img, dur: 7000, kicker: `${p.place} · ${i + 1}/${photos.length}`, title: p.title, desc: p.desc }));
  seq.push({ ch: 'رحلة الخبز', type: 'title', dur: 3500, title: 'رحلة الخبز', sub: 'قصة مصوّرة من مخبز جمعية النزهة' });
  story.forEach((s, i) => seq.push({ ch: 'رحلة الخبز', type: 'img', img: s.img, dur: 6000, kicker: `المرحلة ${i + 1}/${story.length}`, title: s.title, desc: s.desc }));
  seq.push({ ch: 'الفيديو', type: 'title', dur: 3200, title: 'الفيديو', sub: 'سيستمر كل فيديو حتى نهايته' });
  videos.forEach((v) => seq.push({ ch: 'الفيديو', type: 'video', v, kicker: v.kind, title: v.title, desc: 'يتقدّم العرض تلقائياً عند انتهاء الفيديو.' }));
  seq.push({ ch: 'الذكاء الاصطناعي', type: 'video', v: film, kicker: film.kind, title: film.title, desc: film.synopsis });
  seq.push({ ch: 'الختام', type: 'title', dur: 6000, title: 'شكراً لمشاهدتكم', sub: 'حسين عادل الحسن · جامعة الكويت · مهارات الوسائط الرقمية', end: true });
  chapters = [...new Set(seq.map((s) => s.ch))].map((c) => ({ c, i: seq.findIndex((s) => s.ch === c) }));

  // progress segments
  const prog = $('#dirProg');
  prog.innerHTML = seq.map((s) => `<span style="--w:${s.type === 'video' ? 3 : s.dur / 5000}"><i></i></span>`).join('');
  $('#dirChapters').innerHTML = chapters.map((c) => `<button type="button" data-ch="${c.i}">${esc(c.c)}</button>`).join('');

  $('#dirClose').onclick = exit;
  $('#dirNext').onclick = () => show(cur + 1);
  $('#dirPrev').onclick = () => show(Math.max(0, cur - 1));
  $('#dirPlay').onclick = togglePause;
  $('#dirMenu').onclick = () => { const c = $('#dirChapters'); c.hidden = !c.hidden; };
  $('#dirChapters').onclick = (e) => { const b = e.target.closest('[data-ch]'); if (b) { $('#dirChapters').hidden = true; show(+b.dataset.ch); } };
  dlg.addEventListener('close', cleanup);
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(cur + 1);       // RTL: next is to the left
    else if (e.key === 'ArrowRight') show(Math.max(0, cur - 1));
    else if (e.key === ' ' && !e.target.closest('button,iframe')) { e.preventDefault(); togglePause(); }
  });
  dlg.addEventListener('cancel', () => {}); // Esc closes -> 'close' handler cleans up
}

export function startDirector() {
  if (!dlg.open) dlg.showModal();
  paused = false; setPlayIcon();
  show(0);
  $('#dirPlay').focus();
}

function exit() { dlg.close(); }
function cleanup() {
  clearTimeout(timer); cancelAnimationFrame(raf);
  vid && vid.destroy(); vid = null; cur = -1; $('#dirStage').innerHTML = '';
  document.querySelectorAll('.cursor').forEach((c) => c.classList.remove('big'));
}
function setPlayIcon() {
  const b = $('#dirPlay');
  b.innerHTML = `<svg aria-hidden="true"><use href="#${paused ? 'i-play' : 'i-pause'}"/></svg>`;
  b.setAttribute('aria-label', paused ? 'متابعة' : 'إيقاف مؤقت');
}

function segs() { return [...$('#dirProg').children]; }
function paint(i, frac) { const s = segs(); s.forEach((el, k) => { el.firstChild.style.transform = `scaleX(${k < i ? 1 : k === i ? frac : 0})`; }); $('#dirProg').setAttribute('aria-valuenow', String(Math.round(((i + frac) / seq.length) * 100))); }

async function show(i) {
  clearTimeout(timer); cancelAnimationFrame(raf);
  vid && vid.destroy(); vid = null;
  if (i >= seq.length) { exit(); return; }
  cur = i; elapsed = 0; const s = seq[i];
  paint(i, 0);
  $('#dirChap').textContent = s.ch;
  $('#dirCount').textContent = `${i + 1} من ${seq.length}`;
  const stage = $('#dirStage'), cap = $('#dirCap');
  [...$('#dirChapters').children].forEach((b) => b.classList.toggle('on', seq[+b.dataset.ch].ch === s.ch));

  if (s.type === 'title') {
    stage.innerHTML = `<div class="title-card"><h2>${esc(s.title)}</h2><p>${esc(s.sub)}</p>${s.end ? '<button type="button" class="btn btn-ember" id="dirAgain">إعادة الجولة</button><button type="button" class="btn btn-ghost" id="dirDone">إغلاق</button>' : ''}</div>`;
    cap.innerHTML = '';
    if (s.end) { $('#dirAgain').onclick = () => show(0); $('#dirDone').onclick = exit; paint(i, 1); return; }
    runTimer(s.dur);
  } else if (s.type === 'img') {
    const m = meta(s.img);
    stage.innerHTML = `<div class="bgblur" style="background-image:url(img/${s.img}-640.webp)"></div><div class="media"><img src="img/${s.img}.jpg" alt="${esc(s.title)}" width="${m.w}" height="${m.h}"></div>`;
    cap.innerHTML = `<small>${esc(s.kicker)}</small><b>${esc(s.title)}</b><p>${esc(s.desc)}</p>`;
    runTimer(s.dur);
  } else {
    const v = s.v;
    stage.innerHTML = `<div class="bgblur" style="background-image:url(img/${v.cover}.jpg)"></div><div class="media"><div class="ytbox${v.short ? '' : ' wide'}" id="dirYT"></div></div>`;
    cap.innerHTML = `<small>${esc(s.kicker)}</small><b>${esc(s.title)}</b><p>${esc(s.desc)}</p>`;
    // progress for video: poll the real playback position
    const tick = () => {
      if (cur !== i || !vid || !dlg.open) return;
      try { const p = vid && vid.player; if (p && p.getDuration && p.getDuration() > 0) paint(cur, p.getCurrentTime() / p.getDuration()); } catch {}
      raf = requestAnimationFrame(() => setTimeout(tick, 250));
    };
    const msg = (html) => { const d = document.createElement('div'); d.className = 'dir-msg'; d.innerHTML = html; stage.appendChild(d); d.querySelector('[data-play]')?.addEventListener('click', () => { try { vid.player.playVideo(); } catch {} d.remove(); }); d.querySelector('[data-skip]')?.addEventListener('click', () => show(cur + 1)); };
    try {
      vid = await mountVideo($('#dirYT'), v.id, {
        autoplay: true,
        onEnd: () => { if (cur === i && !paused) show(i + 1); else if (cur === i) { /* paused viewer: stay */ } },
        onBlocked: (why) => msg(why === 'error'
          ? `تعذّر تشغيل الفيديو هنا. <a href="${ytUrl(v.id)}" target="_blank" rel="noopener">شاهده على يوتيوب</a> <button class="btn btn-ghost sm" data-skip type="button">تخطّي</button>`
          : `المتصفح منع التشغيل التلقائي. <button class="btn btn-ember sm" data-play type="button">اضغط لبدء الفيديو</button>`),
      });
      if (cur === i) tick(); else vid.destroy();
    } catch { msg(`تعذّر تحميل المشغّل. <a href="${ytUrl(v.id)}" target="_blank" rel="noopener">شاهده على يوتيوب</a> <button class="btn btn-ghost sm" data-skip type="button">تخطّي</button>`); }
  }
}

function runTimer(dur) {
  t0 = performance.now() - elapsed;
  const step = (now) => {
    if (paused) return;
    elapsed = now - t0; const f = Math.min(1, elapsed / dur); paint(cur, f);
    if (f >= 1) { show(cur + 1); return; }
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  seq[cur]._dur = dur;
}

function togglePause() {
  paused = !paused; setPlayIcon();
  const s = seq[cur]; if (!s) return;
  if (s.type === 'video') { try { paused ? vid.player.pauseVideo() : vid.player.playVideo(); } catch {} }
  else if (!paused) runTimer(s._dur || s.dur);
  else cancelAnimationFrame(raf);
}
