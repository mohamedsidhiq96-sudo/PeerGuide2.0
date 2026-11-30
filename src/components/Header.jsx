import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import ThemeToggle from './ThemeToggle';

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

  const toggleMenu = useCallback(() => {
    setIsMenuOpen(prev => !prev);
  }, []);

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
    document.body.style.overflow = '';
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDark(prev => !prev);
  }, []);

  return (
    <header className={`site-header${isStuck ? ' is-stuck' : ''}`} data-header>
      <a className="brand" href={isAuthenticated ? '/dashboard' : '/'} aria-label="PeerGuide home">
        Peer<span>Guide</span>
      </a>

      <div className="header-actions">
        <ThemeToggle
          isDark={isDark}
          onToggle={toggleTheme}
          ariaLabel={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          size="md"
        />

        {isAuthenticated ? (
          <a className="nav-cta" href="/dashboard">Dashboard</a>
        ) : (
          <>
            <a className="nav-link" href="/login">Sign in</a>
            <a className="nav-cta" href="/signup">Get started</a>
          </>
        )}

        <button
          className="menu-button"
          type="button"
          aria-expanded={isMenuOpen}
          aria-controls="site-menu"
          onClick={toggleMenu}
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
              <a className="nav-cta" href="/signup" onClick={closeMenu}>Get started</a>
            </>
          )}
          <div className="mobile-theme-toggle">
            <span style={{fontWeight: 600}}>Theme</span>
            <ThemeToggle
              isDark={isDark}
              onToggle={toggleTheme}
              ariaLabel={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              size="md"
              showLabel
            />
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
              <a className="nav-cta" href="/signup" onClick={closeMenu}>Get started</a>
            </>
          )}
        </nav>
      )}
    </header>
  );
};

export default Header;