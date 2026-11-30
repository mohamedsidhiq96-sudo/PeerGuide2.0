import React from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Hero from '../components/Hero';
import Marquee from '../components/Marquee';
import FlowSection from '../components/FlowSection';
import CreditsSection from '../components/CreditsSection';
import CoursesSection from '../components/CoursesSection';
import Footer from '../components/Footer';

const LandingPage = () => (
  <>
    <a className="skip-link" href="#main">Skip to content</a>
    <Header />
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