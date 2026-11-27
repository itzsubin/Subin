import { useEffect, useRef } from 'react';
import './FloatingParticles.css';

const layers = [20, 20, 10].map((count, layer) => Array.from({ length: count }, (_, i) => ({
  left: `${(i * 73.17 + layer * 19 + 11) % 100}%`, top: `${(i * 47.37 + layer * 29 + 7) % 100}%`,
  width: `${1.5 + layer * 0.75}px`, height: `${1.5 + layer * 0.75}px`, opacity: 0.4 + layer * 0.3,
  animation: `float ${8 + (i * 3 + layer) % 9}s ease-in-out infinite`, animationDelay: `${(i * .7) % 5}s`
})));
export default function FloatingParticles() {
  const container = useRef(null);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame;
    const move = e => { if (media.matches) return; const x = e.clientX / window.innerWidth * 2 - 1, y = e.clientY / window.innerHeight * 2 - 1; cancelAnimationFrame(frame); frame = requestAnimationFrame(() => { container.current?.querySelectorAll('.parallax-layer').forEach((el, i) => { const distance = [8, 16, 24][i]; el.style.transform = `translate(${x * -distance}px, ${y * -distance}px)`; }); }); };
    window.addEventListener('mousemove', move, { passive: true });
    return () => { window.removeEventListener('mousemove', move); cancelAnimationFrame(frame); };
  }, []);
  return <div ref={container} className="particles-container" aria-hidden="true">{layers.map((stars, layer) => <div className="parallax-layer" key={layer}>{stars.map((style, i) => <div className="particle" key={i} style={style} />)}</div>)}</div>;
}
