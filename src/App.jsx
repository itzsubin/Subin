import './App.css';
import { lazy, Suspense, useState } from 'react';
import Navbar from './Sections/Navbar';
import Media from './Sections/Media';
import Subu from './Sections/Subu';
import Skills from './Sections/Skills';
import Projects from './Sections/Projects';
import Contact from './Sections/Contact';
import FloatingParticles from './Common/Stars/FloatingParticles';
import { useTheme } from './Common/Theme/ThemeContext';

const PlatformGame = lazy(() => import('./Game/PlatformGame')); 
function App() {
  const { theme } = useTheme();
  const [gameEnabled, setGameEnabled] = useState(false);
  const toggleGame = () => { const scrollY = window.scrollY; setGameEnabled(value => !value); requestAnimationFrame(() => window.scrollTo({ top: scrollY, behavior: 'instant' })); };

  return (
      <>
        {theme === 'dark' && <FloatingParticles />}
        <div className={gameEnabled ? "portfolio-page game-enabled" : "portfolio-page"}>
          <Navbar gameEnabled={gameEnabled} onToggleGame={toggleGame} />
          <Media />
          <Subu />
          <Skills />
          <Projects />
          <Contact />
          <footer >
            © Subin
          </footer>
        </div>
        {gameEnabled && <Suspense fallback={null}><PlatformGame onDisable={toggleGame} /></Suspense>}
      </>
  );
}

export default App;