import React from 'react';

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

const ThemeToggle = ({
  isDark,
  onToggle,
  ariaLabel,
  size = 'md',
  showLabel = false
}) => {
  const sizeStyles = {
    sm: { width: '36px', height: '36px', iconSize: '18px' },
    md: { width: '44px', height: '44px', iconSize: '20px' },
    lg: { width: '52px', height: '52px', iconSize: '24px' },
  };

  const styles = sizeStyles[size] || sizeStyles.md;

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={ariaLabel || (isDark ? 'Switch to light mode' : 'Switch to dark mode')}
      aria-pressed={isDark}
      onClick={onToggle}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: styles.width,
        height: styles.height,
        border: '1px solid var(--color-border)',
        background: 'var(--color-card)',
        borderRadius: '9999px',
        cursor: 'pointer',
        transition: 'all 300ms cubic-bezier(0.22, 0.8, 0.2, 1)',
        color: 'var(--color-foreground)',
        boxShadow: 'var(--shadow-sm)',
        position: 'relative',
        overflow: 'hidden',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
        e.currentTarget.style.transform = 'translateY(-1px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
      onFocus={(e) => {
        e.currentTarget.style.outline = 'none';
        e.currentTarget.style.boxShadow = 'var(--shadow-md), 0 0 0 3px var(--color-ring)';
      }}
      onBlur={(e) => {
        e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
      }}
    >
      <span
        style={{
          position: 'absolute',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: styles.iconSize,
          height: styles.iconSize,
          transition: 'all 400ms cubic-bezier(0.22, 0.8, 0.2, 1)',
          transform: isDark
            ? 'rotate(90deg) scale(0)'
            : 'rotate(-90deg) scale(1)',
          opacity: isDark ? 0 : 1,
        }}
        aria-hidden="true"
      >
        <SunIcon style={{ width: styles.iconSize, height: styles.iconSize }} />
      </span>
      <span
        style={{
          position: 'absolute',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: styles.iconSize,
          height: styles.iconSize,
          transition: 'all 400ms cubic-bezier(0.22, 0.8, 0.2, 1)',
          transform: isDark
            ? 'rotate(0deg) scale(1)'
            : 'rotate(90deg) scale(0)',
          opacity: isDark ? 1 : 0,
        }}
        aria-hidden="true"
      >
        <MoonIcon style={{ width: styles.iconSize, height: styles.iconSize }} />
      </span>
      {showLabel && (
        <span
          className="sr-only"
          style={{ position: 'absolute', width: '1px', height: '1px', padding: 0, margin: '-1px', overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: 0 }}
        >
          {isDark ? 'Dark mode enabled' : 'Light mode enabled'}
        </span>
      )}
    </button>
  );
};

export default ThemeToggle;