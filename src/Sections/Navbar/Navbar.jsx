import { useState, useEffect, useMemo, useCallback } from 'react';
import { links } from '../../portfolioData';
import { useTheme } from '../../Common/Theme/ThemeContext';
import styles from './NavbarStyles.module.css';
import { Menu, X, Github, Linkedin } from 'lucide-react';
import { FaXTwitter as Twitter } from 'react-icons/fa6';

function Navbar({ gameEnabled, onToggleGame }) {
  const [activeSection, setActiveSection] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { theme } = useTheme();
  const sections = useMemo(() => ['home', 'skills', 'projects', 'contact'], []);
  const iconColor = theme === 'light' ? '#000000' : '#ffffff';

  const handleScroll = useCallback(() => {
    let current = '';
    let maxVisible = 0;

    for (const section of sections) {
      const id = section === 'home' ? 'subu' : section;
      const el = document.getElementById(id);
      if (!el) continue;

      const rect = el.getBoundingClientRect();
      const visibleHeight = Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
      
      if (visibleHeight > maxVisible && visibleHeight > 100) {
        maxVisible = visibleHeight;
        current = section;
      }

      if (visibleHeight > window.innerHeight * 0.8) {
        break;
      }
    }

    setActiveSection(current);
  }, [sections]);

  useEffect(() => {
    let ticking = false;
    
    const throttledScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    handleScroll();
    window.addEventListener('scroll', throttledScroll, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', throttledScroll);
    };
  }, [handleScroll]);

  const handleNavClick = useCallback((e, section) => {
    e.preventDefault();
    setIsMenuOpen(false);
    const targetId = section === 'home' ? 'subu' : section;
    const targetElement = document.getElementById(targetId);
    
    if (targetElement) {
      
      if (section === 'home') window.scrollTo({ top: 0, behavior: 'auto' });
      else targetElement.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  }, []);

  return (
    <nav
      aria-label="Main navigation"
      className={`${styles.navbar} ${theme === 'dark' ? styles.dark : styles.light}`}
    >
      <button type="button" className={styles.hamburger} aria-label={isMenuOpen ? "Close navigation" : "Open navigation"} aria-expanded={isMenuOpen} aria-controls="main-nav-links" onClick={() => setIsMenuOpen(!isMenuOpen)}>
        {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
      </button>
      <ul id="main-nav-links" className={`${styles.navLinks} ${isMenuOpen ? styles.menuOpen : ''}`}>
        {sections.map((section) => (
          <li
            key={section}
            className={activeSection === section ? styles.active : ''}
          >
            <a 
              href={`#${section === 'home' ? 'subu' : section}`}
              onClick={(e) => handleNavClick(e, section)}
            >
              {section.charAt(0).toUpperCase() + section.slice(1)}
            </a>
          </li>
        ))}
        <li><button type="button" className={styles.gameToggle} aria-pressed={gameEnabled} onClick={() => { setIsMenuOpen(false); onToggleGame(); }}>Game Mode {gameEnabled ? "On" : "Off"}</button></li>
        <li className={styles.mobileSocials}>
          <a href={links.twitter} target="_blank" rel="noopener noreferrer">
            <Twitter size={20} color={iconColor} />
          </a>
          <a href={links.github} target="_blank" rel="noopener noreferrer">
            <Github size={20} color={iconColor} />
          </a>
          <a href={links.linkedin} target="_blank" rel="noopener noreferrer">
            <Linkedin size={20} color={iconColor} />
          </a>
        </li>
      </ul>
    </nav>
  );
}

export default Navbar;


