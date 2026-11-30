import React, { useState, useEffect } from 'react';
import TicketScene from './TicketScene';
import Hero3D from './Hero3D';

const Hero = () => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const handler = (e) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="availability">
          <span aria-hidden="true" style={{display: 'inline-block', width: '.55rem', height: '.55rem', borderRadius: '50%', background: '#36aa70', boxShadow: '0 0 0 3px rgba(54, 170, 112, .17)', marginRight: '.5rem'}}></span>
          Help desk open for students
        </p>
        <h1 id="hero-title" style={{maxWidth: '7ch', marginBottom: '1.45rem', fontSize: 'clamp(4rem, 8vw, 8.4rem)', fontWeight: 700, letterSpacing: '-.095em', lineHeight: '.84'}}>
          Stuck is a<br />
          <em style={{color: 'var(--red)', fontStyle: 'normal', letterSpacing: '-.11em'}}>starting point.</em>
        </h1>
        <p className="hero-intro" style={{maxWidth: '47ch', marginBottom: '2rem', fontSize: 'clamp(1.06rem, 1.5vw, 1.3rem)', lineHeight: '1.48'}}>
          Post the problem. A student who has already been through it claims your ticket.
          You both leave with something to show for it.
        </p>
        <div className="hero-actions" style={{display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '1.4rem'}}>
          <a className="button button--ink" href="#post-ticket">Ask for help <span aria-hidden="true">↓</span></a>
          <a className="text-link" href="#flow">See the help loop <span aria-hidden="true">↘</span></a>
        </div>
        <dl className="quick-stats" aria-label="PeerGuide activity" style={{display: 'flex', flexWrap: 'wrap', gap: '1.6rem', marginTop: '3.5rem'}}>
          <div style={{minWidth: '118px', paddingLeft: '.85rem', borderLeft: '2px solid var(--red)'}}><dt style={{fontSize: '1.25rem', fontWeight: 750, letterSpacing: '-.04em'}}>14 min</dt><dd style={{margin: '.1rem 0 0', color: 'rgba(23, 48, 55, .72)', fontSize: '.78rem'}}>median first reply</dd></div>
          <div style={{minWidth: '118px', paddingLeft: '.85rem', borderLeft: '2px solid var(--red)'}}><dt style={{fontSize: '1.25rem', fontWeight: 750, letterSpacing: '-.04em'}}>1,204</dt><dd style={{margin: '.1rem 0 0', color: 'rgba(23, 48, 55, .72)', fontSize: '.78rem'}}>credits circulating</dd></div>
          <div style={{minWidth: '118px', paddingLeft: '.85rem', borderLeft: '2px solid var(--red)'}}><dt style={{fontSize: '1.25rem', fontWeight: 750, letterSpacing: '-.04em'}}>86%</dt><dd style={{margin: '.1rem 0 0', color: 'rgba(23, 48, 55, .72)', fontSize: '.78rem'}}>tickets resolved</dd></div>
        </dl>
      </div>

      <div className="hero-object" data-scene-wrap>
        <div className="scene-caption" aria-hidden="true"><span className="scene-caption__dot" style={{width: '.5rem', height: '.5rem', borderRadius: '50%', background: 'var(--yellow)', marginRight: '.5rem'}}></span>Live help queue</div>

        {!prefersReducedMotion && <Hero3D />}

        <TicketScene />
        <div className="scene-fallback" aria-hidden="true">
          <article className="paper-ticket ticket-one" style={{position: 'absolute', width: '190px', minHeight: '135px', padding: '1rem', color: 'var(--ink)', boxShadow: '10px 13px 0 rgba(14, 32, 37, .18)', top: '16%', left: '13%', background: 'var(--yellow)', transform: 'rotate(-9deg)'}}><small style={{display: 'block', fontFamily: 'var(--mono)', fontSize: '.55rem'}}>NEEDS A HAND</small><strong style={{display: 'block', margin: '.7rem 0', fontSize: '1.1rem', lineHeight: '1.06', letterSpacing: '-.05em'}}><span style={{whiteSpace: 'pre-wrap'}}>Firebase deploy<br />is failing</span></strong><span style={{display: 'block', fontFamily: 'var(--mono)', fontSize: '.55rem'}}>WEB DEV · HIGH</span></article>
          <article className="paper-ticket ticket-two" style={{position: 'absolute', width: '190px', minHeight: '135px', padding: '1rem', color: 'var(--ink)', boxShadow: '10px 13px 0 rgba(14, 32, 37, .18)', top: '43%', right: '12%', background: 'var(--paper)', transform: 'rotate(10deg)'}}><small style={{display: 'block', fontFamily: 'var(--mono)', fontSize: '.55rem'}}>CLAIMED</small><strong style={{display: 'block', margin: '.7rem 0', fontSize: '1.1rem', lineHeight: '1.06', letterSpacing: '-.05em'}}><span style={{whiteSpace: 'pre-wrap'}}>Need a second set<br />of eyes on SQL</span></strong><span style={{display: 'block', fontFamily: 'var(--mono)', fontSize: '.55rem'}}>DATABASES · MAYA R.</span></article>
          <article className="paper-ticket ticket-three" style={{position: 'absolute', width: '190px', minHeight: '135px', padding: '1rem', color: 'var(--paper)', boxShadow: '10px 13px 0 rgba(14, 32, 37, .18)', bottom: '10%', left: '23%', background: 'var(--red)', transform: 'rotate(-2deg)'}}><small style={{display: 'block', fontFamily: 'var(--mono)', fontSize: '.55rem'}}>RESOLVED</small><strong style={{display: 'block', margin: '.7rem 0', fontSize: '1.1rem', lineHeight: '1.06', letterSpacing: '-.05em'}}><span style={{whiteSpace: 'pre-wrap'}}>React state issue,<br />finally untangled</span></strong><span style={{display: 'block', fontFamily: 'var(--mono)', fontSize: '.55rem'}}>+ 8 CREDITS</span></article>
        </div>
        <p className="scene-instruction" style={{position: 'absolute', zIndex: 3, right: '1rem', bottom: '.8rem', left: '1rem', margin: 0, color: 'var(--paper)', fontFamily: 'var(--mono)', fontSize: '.64rem', textAlign: 'center'}}>Move your pointer to look around the queue. <button type="button" data-reset-scene style={{color: 'var(--paper)', background: 'transparent', border: 0, font: 'inherit', fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: '3px'}}>Reset view</button></p>
      </div>
    </section>
  );
};

export default Hero;