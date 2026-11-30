import React from 'react';
import { Link } from 'react-router-dom';
import Hero from '../components/Hero';
import Marquee from '../components/Marquee';
import FlowSection from '../components/FlowSection';
import CreditsSection from '../components/CreditsSection';
import CoursesSection from '../components/CoursesSection';
import Footer from '../components/Footer';

const LandingPage = () => (
  <>
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="site-header" data-header>
      <a className="brand" href="/" aria-label="PeerGuide home">
        Peer<span>Guide</span>
      </a>
      <nav className="site-nav" id="site-menu" aria-label="Main navigation" data-menu>
        <Link to="/">Home</Link>
        <Link to="/login">Sign in</Link>
        <Link to="/signup" className="nav-cta">Get started</Link>
      </nav>
    </header>
    <main id="main">
      <Hero />
      <Marquee />
      <FlowSection />
      <CreditsSection />
      <CoursesSection />
    </main>
    <Footer />
  </>
);

export default LandingPage;