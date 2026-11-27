import './App.css';
import { lazy, Suspense, useState, useRef } from 'react';
import Navbar from './Sections/Navbar';
import Media from './Sections/Media';
import Subu from './Sections/Subu';
import Skills from './Sections/Skills';
import Projects from './Sections/Projects';
import Contact from './Sections/Contact';
import FloatingParticles from './Common/Stars/FloatingParticles';
import { useTheme } from './Common/Theme/ThemeContext';

const Explorer = lazy(() => import('./Explorer/Explorer'));
function App() {
  const { theme } = useTheme();
  const [exploring, setExploring] = useState(false);
  const launchRef = useRef(null);
  const launch = (event) => { launchRef.current = event.currentTarget; setExploring(true); };
  const close = (contact = false) => { setExploring(false); requestAnimationFrame(() => { if (contact) document.getElementById('contact')?.scrollIntoView(); else launchRef.current?.focus({ preventScroll: true }); }); };

  return (
      <>
        {theme === 'dark' && <FloatingParticles />}
        <div style={{ zIndex: 1, position: 'relative' }}>
          <Navbar onLaunch={launch} />
          <Media />
          <Subu onLaunch={launch} />
          <Skills />
          <Projects />
          <Contact />
          <footer >
            © Subin
          </footer>
        </div>
        {exploring && <Suspense fallback={<div role="status">Loading explorer…</div>}><Explorer onClose={close} /></Suspense>}
      </>
  );
}

export default App;