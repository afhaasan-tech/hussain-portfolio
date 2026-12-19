// Lightweight WebGL: a slow field of 8-point-star light (the Kuwait Opera facade motif) that reacts to the pointer.
// Loaded lazily; the page works identically without it (CSS fallback = photo triptych).
export async function initGL(canvas) {
  if (!canvas) return;
  try {
    const { Renderer, Program, Mesh, Triangle } = await import('ogl');
    const renderer = new Renderer({ canvas, alpha: true, dpr: Math.min(devicePixelRatio || 1, 1.5), antialias: false, powerPreference: 'low-power' });
    const gl = renderer.gl;
    if (!gl) return;
    const program = new Program(gl, {
      vertex: `attribute vec2 position; varying vec2 vUv; void main(){ vUv = position*.5+.5; gl_Position = vec4(position,0.,1.); }`,
      fragment: `precision mediump float; varying vec2 vUv; uniform float uT; uniform vec2 uM; uniform vec2 uR;
        float star(vec2 p){ // 8-point star distance-ish
          float a = atan(p.y,p.x); float r = length(p);
          float k = 0.55 + 0.45*abs(cos(a*4.));
          return smoothstep(.34*k, .30*k, r) ;
        }
        void main(){
          vec2 uv = vUv; vec2 asp = vec2(uR.x/uR.y,1.);
          vec2 p = (uv-.5)*asp*5.;
          vec2 cell = fract(p)-.5; vec2 id = floor(p);
          float d = length(uv*asp - uM*asp);
          float pulse = .5+.5*sin(uT*.6 + id.x*.7 + id.y*1.3);
          float s = star(cell) - star(cell*1.18);
          float glow = smoothstep(.9,.0,d) * (.35+.65*pulse);
          vec3 col = mix(vec3(1.,.35,.12), vec3(.37,.72,.69), .5+.5*sin(uT*.2 + uv.x*3.));
          float a = max(s,0.) * glow * .55;
          gl_FragColor = vec4(col*a, a);
        }`,
      uniforms: { uT: { value: 0 }, uM: { value: [0.7, 0.4] }, uR: { value: [1, 1] } },
      transparent: true,
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
    const resize = () => { const r = canvas.parentElement.getBoundingClientRect(); renderer.setSize(r.width, r.height); program.uniforms.uR.value = [r.width, r.height]; };
    resize(); addEventListener('resize', resize);
    let tm = [0.7, 0.4];
    addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); tm = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; }, { passive: true });
    let visible = true;
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(canvas);
    let last = 0;
    (function loop(t) {
      requestAnimationFrame(loop);
      if (!visible || document.hidden || t - last < 33) return; // ~30fps cap, paused offscreen
      last = t;
      const m = program.uniforms.uM.value; m[0] += (tm[0] - m[0]) * 0.06; m[1] += (tm[1] - m[1]) * 0.06;
      program.uniforms.uT.value = t / 1000;
      renderer.render({ scene: mesh });
    })(0);
    canvas.classList.add('on');
  } catch (e) { /* graceful: stays hidden */ }
}
