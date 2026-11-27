import React, { useEffect, useRef, useState } from 'react';
import './PlatformGame.css';

const targets = [
  { id: 'intro', label: 'Introduction', selector: '#subu', fraction: .6 },
  { id: 'skills', label: 'Skills', selector: '#skills', fraction: .5 },
  { id: 'studypal', label: 'StudyPal', selector: '#projects', fraction: .25 },
  { id: 'allerly', label: 'Allerly', selector: '#projects', fraction: .52 },
  { id: 'cognivisor', label: 'Cognivisor', selector: '#projects', fraction: .78 },
  { id: 'contact', label: 'Contact', selector: '#contact', fraction: .5 },
];
const WIDTH = 24, HEIGHT = 32, GRAVITY = 1350, JUMP = 590;

export default function PlatformGame({ onDisable }) {
  const world = useRef(null), astronaut = useRef(null), focusControl = useRef(null);
  const state = useRef({ x: 0, y: 0, vx: 0, vy: 0, keys: {}, platforms: [], stars: [], last: 0, grounded: false, coyote: 0, buffer: 0, checkpoint: null, floor: null, follow: false, autoScrollUntil: 0, initialized: false, paused: false, collected: new Set() });
  const [paused, setPaused] = useState(false), [hint, setHint] = useState(true), [, setCount] = useState(0);
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [layout, setLayout] = useState({ platforms: [], stars: [] });
  const pausedRef = useRef(paused); pausedRef.current = paused;

  useEffect(() => {
    focusControl.current?.focus({ preventScroll: true });
    const s = state.current;
    let frame = 0, layoutFrame = 0, disposed = false;
    const measure = () => {
      if (disposed) return;
      const lane = window.innerWidth <= 700 ? 92 : 138;
      const left = document.documentElement.clientWidth - lane;
      const width = lane === 92 ? 38 : 58;
      const docHeight = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
      const footer = document.querySelector('footer');
      const floorY = footer ? footer.getBoundingClientRect().top + window.scrollY - 2 : docHeight - 50;
      const floor = { id: 'floor', x: 0, y: floorY, width: document.documentElement.clientWidth, isFloor: true };
      s.floor = floor;
      const anchors = [150, ...['#subu', '#skills', '#projects', '#contact'].map(selector => {
        const el = document.querySelector(selector);
        return el ? Math.max(150, el.getBoundingClientRect().top + window.scrollY + 50) : 150;
      }), floorY - 50].filter(y => y >= 150 && y < floorY).sort((a, b) => a - b);
      const positions = [anchors[0]];
      anchors.slice(1).forEach(anchor => {
        const start = positions[positions.length - 1], distance = anchor - start;
        if (distance < 20) return;
        const steps = Math.ceil(distance / 92);
        for (let step = 1; step <= steps; step++) positions.push(start + distance * step / steps);
      });
      const platforms = positions.map((y, i) => ({ id: i, x: left + (i % 2 ? lane - width - 5 : 5), y, width }));
      const stars = targets.map(target => {
        const el = document.querySelector(target.selector);
        if (!el || !platforms.length) return null;
        const rect = el.getBoundingClientRect();
        const desired = rect.top + window.scrollY + rect.height * target.fraction;
        const platform = platforms.reduce((best, p) => Math.abs(p.y - desired) < Math.abs(best.y - desired) ? p : best, platforms[0]);
        return { ...target, x: platform.x + platform.width / 2, y: platform.y - 48 };
      }).filter(Boolean);
      const old = s.platforms;
      s.platforms = platforms; s.stars = stars;
      if (!s.initialized && platforms.length) {
        const start = platforms.reduce((best, p) => Math.abs(p.y - (window.scrollY + 190)) < Math.abs(best.y - (window.scrollY + 190)) ? p : best, platforms[0]);
        s.x = start.x + (start.width - WIDTH) / 2; s.y = start.y - HEIGHT; s.checkpoint = start; s.grounded = true; s.initialized = true;
      } else if (old.length && platforms.length) {
        const previous = s.checkpoint;
        const newCheckpoint = previous?.isFloor ? floor : platforms.reduce((best, p) => Math.abs(p.y - (previous?.y || 0)) < Math.abs(best.y - (previous?.y || 0)) ? p : best, platforms[0]);
        const oldLeft = old[0].x - 5;
        s.x = previous?.isFloor ? Math.max(0, Math.min(floor.width - WIDTH, s.x)) : Math.max(left, Math.min(left + lane - WIDTH, s.x + left - oldLeft));
        if (s.grounded && previous) { s.y = newCheckpoint.y - HEIGHT; s.x = Math.max(newCheckpoint.x - WIDTH + 1, Math.min(newCheckpoint.x + newCheckpoint.width - 1, s.x)); }
        s.checkpoint = newCheckpoint;
      }
      setLayout({ platforms, stars });
    };
    const schedule = () => { cancelAnimationFrame(layoutFrame); layoutFrame = requestAnimationFrame(measure); };
    measure();
    const observer = new ResizeObserver(schedule);
    document.querySelectorAll('#subu, #skills, #projects, #contact, footer').forEach(el => observer.observe(el));
    window.addEventListener('resize', schedule); window.addEventListener('load', schedule, true);
    document.fonts?.ready.then(schedule);
    const clear = () => { s.keys = {}; s.buffer = 0; };
    const editable = target => target instanceof Element && !!target.closest('input, textarea, select, [contenteditable="true"], a, button');
    const down = e => {
      if (pausedRef.current || editable(e.target) || e.altKey || e.metaKey || e.ctrlKey) return;
      const key = e.key.toLowerCase();
      if (['arrowleft','arrowright','a','d',' '].includes(key)) {
        e.preventDefault();
        if (key === ' ' && !e.repeat) s.buffer = .14;
        else if (key !== ' ') s.keys[key] = true;
        s.follow = true;
      }
    };
    const up = e => { delete s.keys[e.key.toLowerCase()]; };
    const manual = () => { if (performance.now() > s.autoScrollUntil) s.follow = false; };
    const visibility = () => { clear(); s.last = 0; if (document.hidden) cancelAnimationFrame(frame); else frame = requestAnimationFrame(tick); };
    const tick = time => {
      const dt = Math.min((time - (s.last || time)) / 1000, 1 / 30); s.last = time;
      if (!pausedRef.current && !document.hidden && !reduced && s.initialized) {
        const direction = (s.keys.arrowright || s.keys.d || s.keys.right ? 1 : 0) - (s.keys.arrowleft || s.keys.a || s.keys.left ? 1 : 0);
        s.vx += (direction * 220 - s.vx) * Math.min(1, dt * (direction ? 14 : 10));
        s.coyote = s.grounded ? .12 : Math.max(0, s.coyote - dt); s.buffer = Math.max(0, s.buffer - dt);
        if (s.buffer > 0 && s.coyote > 0) { s.vy = -JUMP; s.buffer = 0; s.coyote = 0; s.grounded = false; }
        const priorBottom = s.y + HEIGHT;
        s.vy = Math.min(s.vy + GRAVITY * dt, 700); s.x += s.vx * dt; s.y += s.vy * dt;
        const lane = window.innerWidth <= 700 ? 92 : 138, left = document.documentElement.clientWidth - lane;
        const nearFloor = s.floor && (s.y + HEIGHT >= s.floor.y - 140 || s.checkpoint?.isFloor);
        s.x = nearFloor ? Math.max(0, Math.min(document.documentElement.clientWidth - WIDTH, s.x)) : Math.max(left, Math.min(left + lane - WIDTH, s.x)); s.grounded = false;
        if (s.vy >= 0) {
          for (const p of s.platforms) if (priorBottom <= p.y && s.y + HEIGHT >= p.y && s.x + WIDTH > p.x && s.x < p.x + p.width) { s.y = p.y - HEIGHT; s.vy = 0; s.grounded = true; s.checkpoint = p; break; }
        }
        if (!s.grounded && s.floor && s.vy >= 0 && priorBottom <= s.floor.y && s.y + HEIGHT >= s.floor.y) { s.y = s.floor.y - HEIGHT; s.vy = 0; s.grounded = true; s.checkpoint = s.floor; }
        if (s.y > document.documentElement.scrollHeight + 80) { const p = s.checkpoint || s.platforms[0]; s.x = p.x + (p.width - WIDTH) / 2; s.y = p.y - HEIGHT; s.vx = s.vy = 0; }
        for (const star of s.stars) if (!s.collected.has(star.id) && Math.abs(s.x + WIDTH / 2 - star.x) < 28 && Math.abs(s.y + HEIGHT / 2 - star.y) < 35) { s.collected.add(star.id); setCount(s.collected.size); }
        if (astronaut.current) astronaut.current.style.transform = `translate3d(${s.x}px, ${s.y}px, 0)`;
        if (s.follow && (direction || Math.abs(s.vy) > 20)) { const screenY = s.y - window.scrollY; if (screenY > window.innerHeight * .78 || screenY < window.innerHeight * .2) { s.autoScrollUntil = time + 100; window.scrollBy({ top: (screenY - window.innerHeight * .5) * Math.min(1, dt * 3), behavior: 'instant' }); } }
      }
      frame = requestAnimationFrame(tick);
    };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('blur', clear); window.addEventListener('scroll', manual, { passive: true }); window.addEventListener('wheel', manual, { passive: true }); window.addEventListener('touchmove', manual, { passive: true }); document.addEventListener('visibilitychange', visibility);
    frame = requestAnimationFrame(tick);
    return () => { disposed = true; cancelAnimationFrame(frame); cancelAnimationFrame(layoutFrame); observer.disconnect(); window.removeEventListener('resize', schedule); window.removeEventListener('load', schedule, true); window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', clear); window.removeEventListener('scroll', manual); window.removeEventListener('wheel', manual); window.removeEventListener('touchmove', manual); document.removeEventListener('visibilitychange', visibility); };
  }, [reduced]);
  const press = (name, e) => { e.preventDefault(); if (pausedRef.current) return; const s = state.current; if (name === 'jump') s.buffer = .14; else s.keys[name] = true; s.follow = true; e.currentTarget.setPointerCapture(e.pointerId); };
  const release = name => { delete state.current.keys[name]; };
  const togglePause = () => { state.current.keys = {}; state.current.buffer = 0; if (pausedRef.current) requestAnimationFrame(() => focusControl.current?.focus({ preventScroll: true })); setPaused(p => !p); };
  const returnTo = () => { const s = state.current; s.follow = false; window.scrollTo({ top: Math.max(0, s.y - window.innerHeight * .45), behavior: reduced ? 'instant' : 'smooth' }); };
  return <>
    {!reduced && <div className="game-world" ref={world} aria-hidden="true">{layout.platforms.map(p => <div className="game-platform" key={p.id} style={{left:p.x,top:p.y,width:p.width}} />)}{layout.stars.filter(star => !state.current.collected.has(star.id)).map(star => <div className="game-star" key={star.id} style={{left:star.x,top:star.y}}>✦</div>)}<div className="game-astronaut" ref={astronaut}><span className="game-helmet"><i /></span><span className="game-body"/><span className="game-feet"/></div></div>}
    <aside ref={focusControl} tabIndex="0" className="game-hud" aria-label="Game mode controls. Use arrow keys or A and D to move, and space to jump."><div className="game-hud-row">{!reduced && <><button onClick={togglePause}>{paused ? 'Resume game' : 'Pause game'}</button><button onClick={returnTo}>Return to astronaut</button></>}<button onClick={onDisable}>Turn off</button></div>{hint && <div className="game-hint">{reduced ? 'Static exploration: choose a section below to explore the portfolio.' : '← → or A / D to move · Space to jump · Scroll freely'} <button onClick={() => setHint(false)} aria-label="Dismiss game instructions">×</button></div>}{reduced && <div className="game-static">{targets.map(t => <button key={t.id} onClick={() => document.querySelector(t.selector)?.scrollIntoView({block:'start',behavior:'instant'})}>{t.label}</button>)}</div>}</aside>
    {!reduced && <div className="game-touch" aria-label="Touch game controls"><div><button data-game-control aria-label="Move left" onPointerDown={e => press('left',e)} onPointerUp={() => release('left')} onPointerCancel={() => release('left')} onLostPointerCapture={() => release('left')}>◀</button><button data-game-control aria-label="Move right" onPointerDown={e => press('right',e)} onPointerUp={() => release('right')} onPointerCancel={() => release('right')} onLostPointerCapture={() => release('right')}>▶</button></div><button data-game-control aria-label="Jump" onPointerDown={e => press('jump',e)}>JUMP</button></div>}
  </>;
}
