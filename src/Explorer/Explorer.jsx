import React, { useCallback, useEffect, useRef, useState } from 'react';
import { projects, skills, links } from '../portfolioData';
import resume from '../assets/resumes/Subin_Resume.pdf';
import './Explorer.css';

const places = [
  { id: 'home', name: 'Home Station', x: 15, y: 25, kind: 'station', subtitle: 'Start here' },
  { id: 'studypal', name: 'StudyPal', x: 41, y: 20, kind: 'planet', project: projects[0] },
  { id: 'allerly', name: 'Allerly', x: 75, y: 24, kind: 'planet blue', project: projects[1] },
  { id: 'cognivisor', name: 'Cognivisor Observatory', x: 83, y: 70, kind: 'observatory', project: projects[2] },
  { id: 'skills', name: 'Skills Satellite', x: 51, y: 76, kind: 'satellite' },
  { id: 'contact', name: 'Communication Station', x: 18, y: 71, kind: 'station' },
];
const stars = Array.from({ length: 90 }, (_, i) => ({ left: `${(i * 73.17 + 11) % 100}%`, top: `${(i * 47.37 + 7) % 100}%`, opacity: .2 + (i % 5) * .13, size: i % 9 === 0 ? 2 : 1 }));
const readVisited = () => { try { const value = JSON.parse(localStorage.getItem('portfolio-explorer-visited') || '[]'); return Array.isArray(value) ? value.filter(id => places.some(p => p.id === id)) : []; } catch { return []; } };

export default function Explorer({ onClose }) {
  const surface = useRef(null), ship = useRef(null), panel = useRef(null), returnFocus = useRef(null);
  const motion = useRef({ x: 15, y: 25, vx: 0, vy: 0, target: null, keys: {}, last: 0 });
  const [near, setNear] = useState(places[0]);
  const [active, setActive] = useState(null);
  const [visited, setVisited] = useState(readVisited);
  const [hint, setHint] = useState(true);
  const [celebrate, setCelebrate] = useState(false);
  const reduced = useRef(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const activeRef = useRef(active); activeRef.current = active;
  const onCloseRef = useRef(onClose); onCloseRef.current = onClose;
  const open = useCallback((place) => {
    returnFocus.current = document.activeElement;
    motion.current.keys = {}; motion.current.vx = 0; motion.current.vy = 0;
    setActive(place);
    setVisited(previous => { const next = previous.includes(place.id) ? previous : [...previous, place.id]; try { localStorage.setItem('portfolio-explorer-visited', JSON.stringify(next)); } catch {} if (next.length === 6 && previous.length < 6) setCelebrate(true); return next; });
  }, []);
  const fly = useCallback((place) => {
    const m = motion.current; m.keys = {}; m.vx = 0; m.vy = 0;
    if (reduced.current) { m.x = place.x; m.y = place.y; m.target = null; setNear(place); open(place); }
    else m.target = { x: place.x, y: place.y, place };
  }, [open]);
  const closePanel = useCallback(() => { setActive(null); requestAnimationFrame(() => { const el = returnFocus.current; if (el && document.contains(el)) el.focus(); else surface.current?.focus(); }); }, []);
  useEffect(() => {
    const scrollY = window.scrollY;
    const body = document.body;
    const previous = { position: body.style.position, top: body.style.top, width: body.style.width, overflow: body.style.overflow };
    Object.assign(body.style, { position: 'fixed', top: `-${scrollY}px`, width: '100%', overflow: 'hidden' });
    surface.current?.focus();
    let frame;
    const tick = (time) => {
      const m = motion.current; const dt = Math.min((time - (m.last || time)) / 1000, .05); m.last = time;
      if (!document.hidden && !activeRef.current) {
        let dx = (m.keys.ArrowRight || m.keys.d ? 1 : 0) - (m.keys.ArrowLeft || m.keys.a ? 1 : 0);
        let dy = (m.keys.ArrowDown || m.keys.s ? 1 : 0) - (m.keys.ArrowUp || m.keys.w ? 1 : 0);
        if (m.target) { dx = m.target.x - m.x; dy = m.target.y - m.y; const distance = Math.hypot(dx, dy); if (distance < 1.1) { const arrived = m.target.place; m.x = m.target.x; m.y = m.target.y; m.target = null; m.vx = m.vy = 0; if (arrived) open(arrived); } else { dx /= distance; dy /= distance; } }
        const length = Math.hypot(dx, dy); if (length > 1) { dx /= length; dy /= length; }
        const blend = Math.min(1, dt * 5); m.vx += (dx * 25 - m.vx) * blend; m.vy += (dy * 25 - m.vy) * blend;
        m.x = Math.max(3, Math.min(97, m.x + m.vx * dt)); m.y = Math.max(5, Math.min(95, m.y + m.vy * dt));
        if (ship.current) { ship.current.style.left = `${m.x}%`; ship.current.style.top = `${m.y}%`; if (Math.hypot(m.vx, m.vy) > 1) ship.current.style.setProperty('--angle', `${Math.atan2(m.vy, m.vx) * 180 / Math.PI + 90}deg`); ship.current.classList.toggle('moving', Math.hypot(m.vx, m.vy) > 3); }
        const closest = places.find(p => Math.hypot(p.x - m.x, p.y - m.y) < 9) || null; setNear(old => old?.id === closest?.id ? old : closest);
      }
      frame = requestAnimationFrame(tick);
    };
    const keydown = e => {
      if (e.key === 'Escape') { e.preventDefault(); if (activeRef.current) closePanel(); else onCloseRef.current(); return; }
      if (activeRef.current) return;
      if (e.key === 'Tab') { const root = surface.current?.closest('.explorer'); const items = [...root.querySelectorAll('a[href], button:not([disabled]), select, [tabindex="0"]')].filter(el => el.offsetParent !== null); const first = items[0], last = items[items.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }
      if (document.activeElement !== surface.current || e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d'].includes(key)) { e.preventDefault(); motion.current.target = null; motion.current.keys[key] = true; }
      if (key === 'Enter') { const m = motion.current; const place = places.find(p => Math.hypot(p.x-m.x,p.y-m.y)<9); if (place) { e.preventDefault(); open(place); } }
    };
    const keyup = e => { delete motion.current.keys[e.key.length === 1 ? e.key.toLowerCase() : e.key]; };
    const visibility = () => { motion.current.last = 0; motion.current.keys = {}; if (!document.hidden) frame = requestAnimationFrame(tick); else cancelAnimationFrame(frame); };
    document.addEventListener('keydown', keydown); document.addEventListener('keyup', keyup); document.addEventListener('visibilitychange', visibility); frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); document.removeEventListener('keydown', keydown); document.removeEventListener('keyup', keyup); document.removeEventListener('visibilitychange', visibility); Object.assign(body.style, previous); window.scrollTo({ top: scrollY, behavior: 'instant' }); };
  }, [open, closePanel]);
  useEffect(() => { if (!active) return; const dialog = panel.current; const focusables = () => [...dialog.querySelectorAll('a[href], button:not([disabled])')]; focusables()[0]?.focus(); const trap = e => { if (e.key !== 'Tab') return; const items = focusables(); const first = items[0], last = items[items.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }; dialog.addEventListener('keydown', trap); return () => dialog.removeEventListener('keydown', trap); }, [active]);
  const point = e => { if (e.target !== e.currentTarget) return; const rect = e.currentTarget.getBoundingClientRect(); const m = motion.current; m.keys = {}; m.target = { x: Math.max(3, Math.min(97, (e.clientX - rect.left) / rect.width * 100)), y: Math.max(5, Math.min(95, (e.clientY - rect.top) / rect.height * 100)) }; if (reduced.current) { m.x = m.target.x; m.y = m.target.y; m.target = null; } surface.current.focus(); };
  return <div className="explorer" role="dialog" aria-modal="true" aria-label="Portfolio explorer">
    <header className="ex-header"><div><span className="ex-eyebrow">SUBIN GHIMIRE / PORTFOLIO</span><h1>Explorer</h1></div><div className="ex-header-actions"><a href={resume} target="_blank" rel="noreferrer">Resume</a><button onClick={() => onClose(true)}>Contact</button><button className="ex-back" onClick={() => onClose()}>Back to Portfolio</button></div></header>
    <div className="ex-toolbar"><div><span className="ex-eyebrow">YOUR JOURNEY</span><p>Places explored: {visited.length} / 6</p></div><label>Destinations <select defaultValue="" onChange={e => { const p = places.find(p => p.id === e.target.value); if (p) fly(p); e.target.value = ''; }}><option value="" disabled>Choose a place</option>{places.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label></div>
    <main ref={surface} className="ex-map" tabIndex="0" aria-label="Space map. Use arrow keys or WASD to fly, and Enter to explore a nearby destination." onClick={point}>
      <div className="ex-stars" aria-hidden="true">{stars.map((s,i) => <i key={i} style={{left:s.left,top:s.top,opacity:s.opacity,width:s.size,height:s.size}} />)}</div>
      <div className="ex-orbit orbit-one"/><div className="ex-orbit orbit-two"/>
      {places.map(p => <button key={p.id} className={`ex-place ${p.kind}`} style={{left:`${p.x}%`,top:`${p.y}%`}} onClick={e => { e.stopPropagation(); fly(p); }} aria-label={`Fly to ${p.name}`}><span className="ex-world" aria-hidden="true"><span /></span><span className="ex-place-label">{p.name}{p.project?.status && <small>In Development</small>}</span></button>)}
      <div ref={ship} className="ex-ship" aria-hidden="true"><span>▲</span></div>
      {near && <button className="ex-explore" onClick={() => open(near)}>Explore {near.name} <span>↵</span></button>}
    </main>
    {hint && <div className="ex-hint"><span>Tap the map to fly · Select a destination · Arrow keys or WASD to steer</span><button onClick={() => setHint(false)} aria-label="Dismiss controls hint">×</button></div>}
    {celebrate && <div className="ex-celebrate" role="status">You explored every destination. Thanks for visiting! <button onClick={() => setCelebrate(false)} aria-label="Dismiss celebration">×</button></div>}
    {active && <div className="ex-modal-backdrop"><section ref={panel} className="ex-panel" role="dialog" aria-modal="true" aria-labelledby="ex-panel-title"><button className="ex-close" onClick={closePanel} aria-label="Close details">×</button><span className="ex-eyebrow">DESTINATION / {active.subtitle || 'PORTFOLIO'}</span><h2 id="ex-panel-title">{active.name}</h2>{active.project?.status && <span className="ex-status">{active.project.status}</span>}
      {active.project && <>{active.project.image ? <img className="ex-project-image" src={active.project.image} alt={`${active.project.title} project`} /> : <div className="ex-placeholder" aria-hidden="true"><span>✦</span><strong>COGNIVISOR</strong><small>OBSERVATORY</small></div>}<p>{active.project.content}</p><h3>Technologies</h3><div className="ex-tags">{active.project.tech.map(t => <span key={t}>{t}</span>)}</div>{active.project.githubLink && <a className="ex-link" href={active.project.githubLink} target="_blank" rel="noreferrer">View on GitHub</a>}</>}
      {active.id === 'home' && <><p>Welcome aboard. I’m Subin Ghimire, a cloud architecture and big data enthusiast. Explore my projects, skills, and ways to connect.</p><div className="ex-panel-links"><a href={resume} target="_blank" rel="noreferrer">View Resume</a><a href={links.github} target="_blank" rel="noreferrer">GitHub</a><a href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></div></>}
      {active.id === 'skills' && <><p>Technologies I have been working with:</p><h3>Languages &amp; frameworks</h3><div className="ex-tags">{skills.map(t => <span key={t}>{t}</span>)}</div></>}
      {active.id === 'contact' && <><p>Have a question or an idea for a collaboration? Get in touch.</p><div className="ex-panel-links"><a href={links.email}>Email Subin</a><a href={links.github} target="_blank" rel="noreferrer">GitHub</a><a href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a><a href={links.twitter} target="_blank" rel="noreferrer">X / Twitter</a><button onClick={() => onClose(true)}>Contact form</button></div></>}
    </section></div>}
  </div>;
}
