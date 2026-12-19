import './styles.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SITE, designs, photos, story, videos, film, tracks, about } from './data.js';
import { pic, cover, esc, mountVideo, ytUrl } from './media.js';
import { initLightbox, openLightbox, openTheater } from './viewer.js';
import { initDirector, startDirector } from './director.js';
import { initGL } from './gl.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches && !/[?&]motion=1/.test(location.search); // ?motion=1 = QA override
const isReview = () => root.classList.contains('review');

/* ====================== RENDER ====================== */
$('#aboutText').textContent = about;
// Portrait: shown only when the student has consented (SITE.PORTRAIT_CONSENT) AND the file is shipped (PORTRAIT=1 at deploy).
if (SITE.PORTRAIT_CONSENT) {
  $('.about-art').innerHTML = '<img class="portrait" src="img/hussain.webp" alt="حسين عادل الحسن" width="900" height="1125" loading="lazy" decoding="async"><p class="sig-name">حسين</p>';
  $('.about-art').removeAttribute('aria-hidden');
}

$('#designCases').innerHTML = designs.map((d, i) => `
 <article class="case" data-reveal style="--tint:${d.tint}">
  <div class="frame" data-tilt>
   <button type="button" data-open-design="${i}" aria-label="تكبير تصميم: ${esc(d.title)}">
    ${pic(d.img, `تصميم «${d.title}» (${d.kind})`, { sizes: '(max-width:900px) 90vw, 55vw', eager: i === 0 })}
   </button>
   <span class="zm" aria-hidden="true"><svg><use href="#i-zoom"/></svg>اضغط للتكبير</span>
  </div>
  <div class="case-body">
   <span class="tag">${esc(d.kind)}</span>
   <h3>${esc(d.title)}</h3>
   <dl>
    <div><dt>لمن؟</dt><dd>${esc(d.who)}</dd></div>
    <div><dt>الرسالة</dt><dd>${esc(d.msg)}</dd></div>
    <div><dt>الأداة</dt><dd>${esc(d.tool)}</dd></div>
   </dl>
   <button type="button" class="btn" data-open-design="${i}"><svg aria-hidden="true"><use href="#i-zoom"/></svg><span>عرض التصميم كاملاً</span></button>
  </div>
 </article>`).join('');

$('#photoGallery').innerHTML = photos.map((p, i) => `
 <figure class="ph" data-reveal>
  <button type="button" data-open-photo="${i}" title="تكبير الصورة"
   ${pic(p.img, `${p.title}: ${p.desc.slice(0, 90)}`, { sizes: '(max-width:760px) 92vw, 33vw' })}
   <figcaption><small>${esc(p.place)}</small><b>${esc(p.title)}</b><span class="more">${esc(p.desc.slice(0, 130))}…</span></figcaption>
  </button>
 </figure>`).join('');

$('#storyList').innerHTML = story.map((s, i) => `
 <article class="step" data-reveal>
  <figure><button type="button" data-open-story="${i}" aria-label="تكبير صورة: ${esc(s.title)}">${pic(s.img, `رحلة الخبز، ${s.title}: ${s.desc}`, { sizes: '(max-width:760px) 92vw, 45vw' })}</button></figure>
  <div><span class="n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><h4>${esc(s.title)}</h4><p>${esc(s.desc)}</p></div>
 </article>`).join('');

$('#storyStage').innerHTML = `
 <div class="ss-media">${story.map((s, i) => `<figure data-i="${i}">${pic(s.img, `رحلة الخبز، ${s.title}`, { sizes: '(max-width:860px) 90vw, 40vw' })}</figure>`).join('')}</div>
 <div class="ss-text"><span class="ss-num" id="ssNum" aria-hidden="true">01</span><h4 class="ss-title" id="ssTitle"></h4><p class="ss-desc" id="ssDesc" aria-live="polite"></p>
  <div class="ss-ticks" role="group" aria-label="مراحل رحلة الخبز">${story.map((s, i) => `<button type="button" data-tick="${i}" aria-label="المرحلة ${i + 1}: ${esc(s.title)}">${i + 1}</button>`).join('')}</div></div>`;

$('#videoRow').innerHTML = videos.map((v, i) => `
 <div class="poster" data-reveal>
  <button type="button" data-open-video="${i}" aria-label="تشغيل الفيديو: ${esc(v.title)}">
   ${cover(v.cover, `لقطة من فيديو «${v.title}»`)}
   <span class="scrim"></span><span class="badge">${esc(v.kind)}</span>
   <span class="pt"><b>${esc(v.title)}</b><span class="play" aria-hidden="true"><svg><use href="#i-play"/></svg></span></span>
  </button>
  <a class="yt" href="${ytUrl(v.id)}" target="_blank" rel="noopener">فتح على يوتيوب</a>
 </div>`).join('');

$('#aiFeature').innerHTML = `
 <div class="cine" id="cine">
  <button type="button" id="cineBtn" aria-label="تشغيل فيلم ${esc(film.title)}">
   ${cover(film.cover, 'لقطة من الفيلم القصير «آخر زيارة»: شاب تغلبه دموعه')}
   <span class="bar-t"></span><span class="bar-b"></span>
   <span class="title-card"><b>${esc(film.title)}</b></span>
   <span class="play" aria-hidden="true"><svg><use href="#i-play"/></svg></span>
  </button>
 </div>
 <div class="ai-info">
  <div><p class="kind">${esc(film.kind)}</p><p class="syn">${esc(film.synopsis)}</p>
   <div class="ai-facts"><div><b>1.5</b><span>دقيقة مدة الفيلم</span></div><div><b>4</b><span>ساعات من العمل</span></div></div>
   <p style="margin-top:22px"><a class="btn btn-ghost" href="${ytUrl(film.id)}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-ext"/></svg><span>فتح على يوتيوب</span></a></p></div>
  <div><h3>ماذا تعلمت من هذا الفيلم</h3><ul class="learned">${film.learned.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></div>
 </div>`;

$('#tracks').innerHTML = tracks.map((t, i) => `
 <button type="button" class="track" data-track="${i}" aria-pressed="${i === 0}"><span class="dot" aria-hidden="true">${i + 1}</span><b>${esc(t.title)}</b><p>${esc(t.text)}</p></button>`).join('');

/* ====================== VIEWERS ====================== */
const lbDesigns = designs.map((d) => ({ img: d.img, title: d.title, desc: `${d.kind} · لمن؟ ${d.who}. الرسالة: ${d.msg}` }));
const lbPhotos = photos.map((p) => ({ img: p.img, title: p.title, desc: p.desc }));
const lbStory = story.map((s, i) => ({ img: s.img, title: `رحلة الخبز ${i + 1}/${story.length}: ${s.title}`, desc: s.desc }));
initLightbox();
const allVideos = [...videos, film];
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-open-design],[data-open-photo],[data-open-story],[data-open-video],#cineBtn,[data-proof]');
  if (!t) return;
  if (t.dataset.openDesign != null) openLightbox(lbDesigns, +t.dataset.openDesign, t);
  else if (t.dataset.openPhoto != null) openLightbox(lbPhotos, +t.dataset.openPhoto, t);
  else if (t.dataset.openStory != null) openLightbox(lbStory, +t.dataset.openStory, t);
  else if (t.dataset.openVideo != null) openTheater(allVideos, +t.dataset.openVideo, t);
  else if (t.id === 'cineBtn') { $('#cine').classList.add('open'); openTheater(allVideos, allVideos.length - 1, t); }
  else if (t.dataset.proof) { const [type, ref] = t.dataset.proof.split(':'); openProof(type, ref, t); }
});
function openProof(type, ref, el) {
  if (type === 'design') openLightbox(lbDesigns, designs.findIndex((d) => d.id === ref), el);
  if (type === 'photo') openLightbox(lbPhotos, photos.findIndex((p) => p.id === ref), el);
  if (type === 'video') openTheater(allVideos, allVideos.findIndex((v) => v.id === ref), el);
}

/* ====================== JOURNEY ====================== */
function showTrack(i) {
  $$('.track').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  const t = tracks[i];
  $('#proof').innerHTML = t.proof.map((p) => {
    let label, thumb, wide = false;
    if (p.type === 'design') { const d = designs.find((x) => x.id === p.ref); label = d.title; thumb = pic(d.img, '', { sizes: '170px' }); }
    if (p.type === 'photo') { const d = photos.find((x) => x.id === p.ref); label = d.title; thumb = pic(d.img, '', { sizes: '170px' }); }
    if (p.type === 'video') { const d = allVideos.find((x) => x.id === p.ref); label = d.title; thumb = cover(d.cover, ''); wide = !d.short; }
    return `<button type="button" class="item${wide ? ' w' : ''}" data-proof="${p.type}:${p.ref}" aria-label="افتح: ${esc(label)}">${thumb}<span>${esc(label)}</span></button>`;
  }).join('');
}
$('#tracks').addEventListener('click', (e) => { const b = e.target.closest('[data-track]'); if (b) showTrack(+b.dataset.track); });
showTrack(0);

/* ====================== HEADER / NAV ====================== */
const bar = $('#bar');
const onScroll = () => bar.classList.toggle('solid', scrollY > 24);
addEventListener('scroll', onScroll, { passive: true }); onScroll();
$('#menuBtn').addEventListener('click', () => {
  const o = bar.classList.toggle('menu-open'); $('#menuBtn').setAttribute('aria-expanded', String(o));
});
$('#nav').addEventListener('click', (e) => { if (e.target.closest('a')) { bar.classList.remove('menu-open'); $('#menuBtn').setAttribute('aria-expanded', 'false'); } });
addEventListener('keydown', (e) => { if (e.key === 'Escape') { bar.classList.remove('menu-open'); } });
// active section link
const links = new Map($$('#nav a').map((a) => [a.getAttribute('href').slice(1), a]));
const spy = new IntersectionObserver((es) => es.forEach((en) => {
  if (en.isIntersecting) { links.forEach((a) => a.classList.remove('on')); links.get(en.target.id)?.classList.add('on'); }
}), { rootMargin: '-45% 0px -50% 0px' });
links.forEach((_, id) => { const s = document.getElementById(id); s && spy.observe(s); });

/* ====================== REVIEW MODE ====================== */
const rp = $('#reviewPanel');
function buildReview() {
  rp.innerHTML = `<div class="wrap">
  <h2 id="h-review">المراجعة الأكاديمية</h2>
  <p class="lead">عرض سريع بلا مؤثرات: روابط مباشرة للأقسام الأربعة، وكل عمل مع رابطه. لا يحتاج الموقع إلى تسجيل دخول.</p>
  <div class="rv-grid">
   <a class="rv-card" href="#design"><b>التصميم</b><span>${designs.length} تصاميم</span></a>
   <a class="rv-card" href="#photo"><b>التصوير</b><span>${photos.length} صور + قصة من ${story.length} صور</span></a>
   <a class="rv-card" href="#video"><b>الفيديو</b><span>${videos.length} فيديوهات</span></a>
   <a class="rv-card" href="#ai"><b>الذكاء الاصطناعي</b><span>فيلم «${esc(film.title)}»</span></a>
  </div>
  <h3 class="rv-h">جميع الأعمال</h3>
  <table class="rv-table"><thead><tr><th>القسم</th><th>العمل</th><th>النوع</th><th>الرابط</th></tr></thead><tbody>
   ${designs.map((d, i) => `<tr><td>التصميم</td><td>${esc(d.title)}</td><td>${esc(d.kind)}</td><td><button class="lnk" data-open-design="${i}" type="button" style="all:unset;cursor:pointer;color:#b03708;font-weight:600;text-decoration:underline">عرض</button></td></tr>`).join('')}
   ${photos.map((p, i) => `<tr><td>التصوير</td><td>${esc(p.title)}</td><td>${esc(p.place)}</td><td><button data-open-photo="${i}" type="button" style="all:unset;cursor:pointer;color:#b03708;font-weight:600;text-decoration:underline">عرض</button></td></tr>`).join('')}
   <tr><td>التصوير</td><td>قصة مصوّرة: رحلة الخبز</td><td>${story.length} صور</td><td><a href="#bread">اذهب</a></td></tr>
   ${videos.map((v) => `<tr><td>الفيديو</td><td>${esc(v.title)}</td><td>${esc(v.kind)}</td><td><a href="${ytUrl(v.id)}" target="_blank" rel="noopener">يوتيوب</a></td></tr>`).join('')}
   <tr><td>الذكاء الاصطناعي</td><td>${esc(film.title)}</td><td>${esc(film.kind)}</td><td><a href="${ytUrl(film.id)}" target="_blank" rel="noopener">يوتيوب</a></td></tr>
  </tbody></table>
  <p><a class="btn btn-ember" href="${SITE.channel}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-ext"/></svg><span>قناة يوتيوب</span></a>
  <button type="button" class="btn btn-ghost" id="reviewOff" style="color:#0B1020;border-color:#0B1020">العودة إلى التجربة الكاملة</button></p></div>`;
}
function setReview(on, scroll = true) {
  root.classList.toggle('review', on);
  try { localStorage.setItem('review', on ? '1' : '0'); } catch {}
  $('#reviewBtn').setAttribute('aria-pressed', String(on));
  rp.hidden = !on;
  if (on) { buildReview(); $('#intro').classList.remove('on'); initStoryMode(); }
  else { initStoryMode(); ScrollTrigger.refresh(); }
  if (scroll) scrollTo({ top: on ? $('#reviewPanel').offsetTop - 0 : 0, behavior: 'auto' });
}
$('#reviewBtn').addEventListener('click', () => setReview(!isReview()));
$('#reviewBtn2').addEventListener('click', () => setReview(true));
rp.addEventListener('click', (e) => { if (e.target.id === 'reviewOff') setReview(false); });
if (isReview()) { $('#reviewBtn').setAttribute('aria-pressed', 'true'); rp.hidden = false; buildReview(); }

/* ====================== DIRECTOR ====================== */
initDirector({ designs, photos, story, videos, film });
$('#tourBtn').addEventListener('click', startDirector);
$('#tourBtn2').addEventListener('click', startDirector);

/* ====================== STORY (scroll-driven) ====================== */
let storyST = null, storyIdx = -1;
function setStory(i) {
  if (i === storyIdx) return; storyIdx = i;
  $$('#storyStage figure').forEach((f, k) => f.classList.toggle('on', k === i));
  $$('#storyStage [data-tick]').forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-current', k === i ? 'step' : 'false'); });
  $('#ssNum').textContent = String(i + 1).padStart(2, '0');
  $('#ssTitle').textContent = story[i].title;
  $('#ssDesc').textContent = story[i].desc;
}
function initStoryMode() {
  storyST && storyST.kill(); storyST = null; storyIdx = -1;
  const stage = $('#storyStage'), list = $('#storyList');
  const scrolly = !reduce && !isReview() && innerWidth >= 0;
  if (!scrolly) { stage.hidden = true; list.hidden = false; return; }
  stage.hidden = false; list.hidden = true; setStory(0);
  const steps = story.length;
  storyST = ScrollTrigger.create({
    trigger: stage, start: 'top top', end: () => `+=${steps * 0.8 * innerHeight}`, pin: true, anticipatePin: 1,
    onUpdate: (self) => setStory(Math.min(steps - 1, Math.floor(self.progress * steps * 0.9999))),
  });
}
$('#storyStage').addEventListener('click', (e) => {
  const b = e.target.closest('[data-tick]'); if (!b || !storyST) return;
  const i = +b.dataset.tick; const y = storyST.start + ((i + 0.5) / story.length) * (storyST.end - storyST.start);
  scrollTo({ top: y, behavior: 'auto' });
});
$('#storyStage').addEventListener('dblclick', () => {});
initStoryMode();

/* ====================== MOTION ====================== */
function playReveals() {
  if (reduce || isReview()) { $$('[data-reveal],[data-hero]').forEach((e) => { e.style.opacity = 1; e.style.transform = 'none'; }); return; }
  gsap.to('[data-hero]', { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.12 });
  $$('[data-reveal]').forEach((el) => {
    gsap.fromTo(el, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  // parallax on hero triptych
  $$('.tp img').forEach((im, i) => gsap.to(im, { '--py': `${(i % 2 ? -1 : 1) * 6}%`, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } }));
  // scroll progress
  gsap.to('#scrollBar', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.2 } });
  // cinematic letterbox open on AI film
  ScrollTrigger.create({ trigger: '#cine', start: 'top 70%', once: true, onEnter: () => $('#cine').classList.add('open') });
  // star draw
  gsap.fromTo('.big-star', { opacity: 0 }, { opacity: 1, duration: 1.4, scrollTrigger: { trigger: '.about-art', start: 'top 80%', once: true } });
}

function tilt() {
  if (reduce || matchMedia('(hover:none)').matches) return;
  $$('[data-tilt]').forEach((f) => {
    const b = f.querySelector('button');
    f.addEventListener('pointermove', (e) => {
      const r = f.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      b.style.setProperty('--ry', `${(0.5 - x) * 8}deg`); b.style.setProperty('--rx', `${(y - 0.5) * 6}deg`);
      f.style.setProperty('--mx', `${x * 100}%`); f.style.setProperty('--my', `${y * 100}%`);
    });
    f.addEventListener('pointerleave', () => { b.style.setProperty('--ry', '0deg'); b.style.setProperty('--rx', '0deg'); });
  });
}
function cursorAndMagnet() {
  if (reduce || matchMedia('(hover:none),(pointer:coarse)').matches) return;
  const c = $('#cursor'); let x = 0, y = 0, tx = 0, ty = 0;
  addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; c.classList.add('on'); }, { passive: true });
  (function loop() { x += (tx - x) * 0.22; y += (ty - y) * 0.22; c.style.transform = `translate(${x}px,${y}px)`; requestAnimationFrame(loop); })();
  document.addEventListener('pointerover', (e) => c.classList.toggle('big', !!e.target.closest('a,button,[data-open-design],[data-open-photo]')));
  $$('[data-magnetic]').forEach((el) => {
    el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px,${(e.clientY - r.top - r.height / 2) * 0.28}px)`; });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

/* ====================== OPENING ====================== */
function intro() {
  const el = $('#intro');
  let seen = false; try { seen = sessionStorage.getItem('seen') === '1'; } catch {}
  if (reduce || isReview() || seen || location.hash) { playReveals(); return; }
  el.classList.add('on'); el.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  const tl = gsap.timeline({ onComplete: end });
  tl.to('.intro-glow', { opacity: 1, scale: 1, duration: 1.2, ease: 'power2.out' })
    .to('.intro-star use', { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut' }, 0.1)
    .to('.intro-sig', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, 0.9)
    .to('.intro-sub', { opacity: 1, duration: 0.7 }, 1.3)
    .to('#intro', { yPercent: -100, duration: 0.9, ease: 'power3.inOut' }, 2.7);
  gsap.set('.intro-sig', { y: 24 });
  function end() { el.classList.remove('on'); el.style.transform = ''; el.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; try { sessionStorage.setItem('seen', '1'); } catch {} playReveals(); }
  const skip = () => { tl.progress(1); };
  setTimeout(() => { if (el.classList.contains('on')) skip(); }, 6500); // failsafe: never block the content
  $('#introSkip').addEventListener('click', skip);
  $('#introSkip').tabIndex = 0;
  addEventListener('keydown', (e) => { if (el.classList.contains('on') && (e.key === 'Escape' || e.key === 'Enter')) skip(); });
}

intro(); tilt(); cursorAndMagnet();
// WebGL hero light: lazy, skipped for reduced motion / review mode / save-data
if (!reduce && !isReview() && innerWidth >= 900 && !(navigator.connection && navigator.connection.saveData)) {
  (window.requestIdleCallback || ((f) => setTimeout(f, 800)))(() => initGL($('#gl')));
}
addEventListener('load', () => { ScrollTrigger.refresh(); if (location.hash.length > 1) { try { document.querySelector(location.hash)?.scrollIntoView(); } catch {} } }); // pin spacers shift anchors: re-align
