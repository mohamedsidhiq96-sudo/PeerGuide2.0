import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const ScrollReveal = ({
  children,
  className = '',
  style = {},
  delay = 0,
  stagger = 0,
  y = 24,
  duration = 0.5,
  ease = 'power2.out',
  triggerStart = 'top 85%',
  once = true,
}) => {
  const elementRef = useRef(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const handler = (e) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    if (!elementRef.current || prefersReducedMotion) return;

    const elements = Array.isArray(children)
      ? children.map((_, i) => elementRef.current?.children[i]).filter(Boolean)
      : [elementRef.current].filter(Boolean);

    if (elements.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.from(elements, {
        opacity: 0,
        y,
        duration,
        stagger,
        ease,
        scrollTrigger: {
          trigger: elementRef.current,
          start: triggerStart,
          toggleActions: once ? 'play none none reverse' : 'play none none reverse',
        },
      });
    });

    return () => ctx.revert();
  }, [children, delay, stagger, y, duration, ease, triggerStart, once, prefersReducedMotion]);

  return (
    <div
      ref={elementRef}
      className={className}
      style={{
        opacity: prefersReducedMotion ? 1 : 0,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export default ScrollReveal;