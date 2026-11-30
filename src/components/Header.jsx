import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

const SunIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="5" />
    <line x1="12" y1="1" x2="12" y2="3" />
    <line x1="12" y1="21" x2="12" y2="23" />
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
    <line x1="1" y1="12" x2="3" y2="12" />
    <line x1="21" y1="12" x2="23" y2="12" />
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
  </svg>
);

const MoonIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isStuck, setIsStuck] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsStuck(window.scrollY > 24);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const stored = localStorage.getItem('theme');
    if (stored) {
      setIsDark(stored === 'dark');
    } else {
      setIsDark(mediaQuery.matches);
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
    document.body.style.overflow = !isMenuOpen ? 'hidden' : '';
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
    document.body.style.overflow = '';
  };

  const toggleTheme = () => {
    setIsDark(prev => !prev);
  };

  return (
    <header className={`site-header${isStuck ? ' is-stuck' : ''}`} data-header>
      <a className="brand" href={isAuthenticated ? '/dashboard' : '/'} aria-label="PeerGuide home">
        Peer<span>Guide</span>
      </a>

      <div className="header-actions" style={{display: 'flex', alignItems: 'center', gap: '.75rem'}}>
        <button
          className="theme-toggle"
          type="button"
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={toggleTheme}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '40px',
            height: '40px',
            border: '1px solid var(--ink)',
            background: 'var(--paper)',
            borderRadius: '100px',
            cursor: 'pointer',
            transition: 'all .2s var(--ease)',
            color: 'var(--ink)'
          }}
        >
          {isDark ? <SunIcon /> : <MoonIcon />}
        </button>

        {isAuthenticated ? (
          <a className="nav-cta" href="/dashboard" style={{padding: '.5rem .8rem', fontSize: '.85rem'}}>
            Dashboard
          </a>
        ) : (
          <>
            <a className="nav-link" href="/login" style={{fontSize: '.9rem', fontWeight: 600, color: 'var(--ink)'}}>Sign in</a>
            <a className="nav-cta" href="/signup" style={{padding: '.5rem .8rem', fontSize: '.85rem'}}>
              Get started
            </a>
          </>
        )}

        <button
          className="menu-button"
          type="button"
          aria-expanded={isMenuOpen}
          aria-controls="site-menu"
          onClick={toggleMenu}
          style={{display: 'none'}}
        >
          <span className="sr-only">Open menu</span>
          <span aria-hidden="true"></span>
          <span aria-hidden="true"></span>
        </button>
      </div>

      {isMenuOpen ? (
        <nav className="site-nav is-open" id="site-menu" aria-label="Main navigation" data-menu>
          <a href={isAuthenticated ? '/dashboard' : '/'} onClick={closeMenu}>Home</a>
          {isAuthenticated ? (
            <>
              <a href="/dashboard" onClick={closeMenu}>Dashboard</a>
            </>
          ) : (
            <>
              <a href="#flow" onClick={closeMenu}>How it works</a>
              <a href="#courses" onClick={closeMenu}>Courses</a>
              <a href="#record" onClick={closeMenu}>Your record</a>
              <a className="nav-cta" href="/signup" onClick={closeMenu}>Post a ticket</a>
            </>
          )}
          <div className="mobile-theme-toggle" style={{marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
            <span style={{fontWeight: 600}}>Theme</span>
            <button
              className="theme-toggle"
              type="button"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={toggleTheme}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '44px',
                height: '44px',
                border: '1px solid var(--ink)',
                background: 'var(--paper)',
                borderRadius: '100px',
                cursor: 'pointer',
                transition: 'all .2s var(--ease)',
                color: 'var(--ink)'
              }}
            >
              {isDark ? <SunIcon /> : <MoonIcon />}
            </button>
          </div>
        </nav>
      ) : (
        <nav className="site-nav" id="site-menu" aria-label="Main navigation" data-menu>
          <a href={isAuthenticated ? '/dashboard' : '/'} onClick={closeMenu}>Home</a>
          {isAuthenticated ? (
            <>
              <a href="/dashboard" onClick={closeMenu}>Dashboard</a>
            </>
          ) : (
            <>
              <a href="#flow" onClick={closeMenu}>How it works</a>
              <a href="#courses" onClick={closeMenu}>Courses</a>
              <a href="#record" onClick={closeMenu}>Your record</a>
              <a className="nav-cta" href="/signup" onClick={closeMenu}>Post a ticket</a>
            </>
          )}
        </nav>
      )}
    </header>
  );
};

export default Header;