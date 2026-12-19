import { img as meta } from './data.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** <picture> with AVIF/WebP + JPG fallback. Width/height are set from the real file to avoid layout shift. */
export function pic(name, alt, { sizes = '100vw', eager = false, cls = '' } = {}) {
  const m = meta(name);
  const w1 = Math.min(640, m.w), w2 = Math.min(1280, m.w);
  const set = (ext) => `img/${name}-640.${ext} ${w1}w, img/${name}-1280.${ext} ${w2}w`;
  return `<picture><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><source type="image/webp" srcset="${set('webp')}" sizes="${sizes}"><img class="${cls}" src="img/${name}.jpg" alt="${esc(alt)}" width="${m.w}" height="${m.h}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`;
}

/** Cover for videos: real frames, WebP with JPG fallback. */
export function cover(name, alt, { eager = false } = {}) {
  const m = meta(name);
  return `<picture><source type="image/webp" srcset="img/${name}.webp"><img src="img/${name}.jpg" alt="${esc(alt)}" width="${m.w}" height="${m.h}" ${eager ? '' : 'loading="lazy"'} decoding="async"></picture>`;
}

/* ---------- YouTube IFrame API (loaded only when a video is opened) ---------- */
let ytPromise;
export function loadYT() {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (!ytPromise) {
    ytPromise = new Promise((resolve, reject) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { prev && prev(); resolve(window.YT); };
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.onerror = () => { ytPromise = null; reject(new Error('yt')); };
      document.head.appendChild(s);
      setTimeout(() => { if (!(window.YT && window.YT.Player)) { ytPromise = null; reject(new Error('timeout')); } }, 9000);
    });
  }
  return ytPromise;
}

/**
 * Mounts a YouTube player into `host`. Returns {player, destroy}.
 * onEnd fires on the real ENDED state. onBlocked fires if playback didn't start within ~3.5s.
 */
export async function mountVideo(host, id, { autoplay = true, onEnd, onBlocked, onState } = {}) {
  const YT = await loadYT();
  host.innerHTML = '<div></div>';
  let started = false, dead = false;
  const player = new YT.Player(host.firstChild, {
    videoId: id, host: 'https://www.youtube-nocookie.com', width: '100%', height: '100%',
    playerVars: { autoplay: autoplay ? 1 : 0, playsinline: 1, rel: 0, modestbranding: 1, cc_load_policy: 0, hl: 'ar' },
    events: {
      onReady: (e) => { if (autoplay) { try { e.target.playVideo(); } catch {} } },
      onStateChange: (e) => {
        onState && onState(e.data);
        if (e.data === 1) started = true;
        if (e.data === 0 && !dead) onEnd && onEnd();
      },
      onError: () => { onBlocked && onBlocked('error'); },
    },
  });
  const timer = autoplay ? setTimeout(() => { if (!started && !dead) onBlocked && onBlocked('autoplay'); }, 3500) : 0;
  return { player, destroy() { dead = true; clearTimeout(timer); try { player.destroy(); } catch {} host.innerHTML = ''; } };
}

export const ytUrl = (id) => `https://www.youtube.com/watch?v=${id}`;
