import React from 'react';
import ScrollReveal from './ScrollReveal';

const CreditsSection = () => (
  <section className="credit-receipt" id="record" aria-labelledby="record-title">
    <ScrollReveal y={24} triggerStart="top 85%">
      <div className="receipt-copy">
        <p className="kicker kicker--light">Your record</p>
        <h2 id="record-title" style={{maxWidth: '11ch'}}>
          The work you do<br />
          for other students<br />
          should count.
        </h2>
        <p style={{maxWidth: '42ch', marginTop: '1.7rem', color: 'rgba(248, 243, 231, .8)', fontSize: '1.06rem'}}>
          Every resolved ticket and completed course adds to your PeerGuide record. It is proof of what you helped with — not a popularity score.
        </p>
        <a className="button button--paper" href="#post-ticket">Start a record <span aria-hidden="true">→</span></a>
      </div>
    </ScrollReveal>
    <ScrollReveal y={30} triggerStart="top 85%" delay={0.2}>
      <div className="receipt" aria-label="Example PeerGuide credit receipt" style={{maxWidth: '460px', padding: '1.4rem', color: 'var(--ink)', background: 'var(--paper)', boxShadow: '15px 17px 0 rgba(0, 0, 0, .17)', transform: 'rotate(2deg)'}}>
        <div className="receipt__top" style={{display: 'flex', justifyContent: 'space-between', gap: '1rem', paddingBottom: '1rem', borderBottom: '2px dashed rgba(23, 48, 55, .45)', fontFamily: 'var(--mono)', fontSize: '.62rem'}}>
          <span>PEERGUIDE</span>
          <span>RECEIPT #0148</span>
        </div>
        <h3 style={{margin: '2rem 0', fontSize: '2.6rem', letterSpacing: '-.08em', lineHeight: '.88'}}>Help given,<br />properly noted.</h3>
        <div className="receipt__line" style={{display: 'flex', justifyContent: 'space-between', gap: '1rem', padding: '.7rem 0', borderTop: '1px solid var(--line)', fontSize: '.88rem'}}><span>Ticket resolved</span><strong style={{color: '#378e76'}}>+12</strong></div>
        <div className="receipt__line" style={{display: 'flex', justifyContent: 'space-between', gap: '1rem', padding: '.7rem 0', borderTop: '1px solid var(--line)', fontSize: '.88rem'}}><span>Course completed</span><strong style={{color: '#378e76'}}>+08</strong></div>
        <div className="receipt__line" style={{display: 'flex', justifyContent: 'space-between', gap: '1rem', padding: '.7rem 0', borderTop: '1px solid var(--line)', fontSize: '.88rem'}}><span>Peer review</span><strong style={{color: '#378e76'}}>+04</strong></div>
        <div className="receipt__total" style={{display: 'flex', justifyContent: 'space-between', gap: '1rem', marginTop: '1rem', paddingTop: '1.1rem', borderTop: '2px solid var(--ink)', fontSize: '1.2rem'}}><span>Credit balance</span><strong style={{fontSize: '2.6rem', lineHeight: '.6'}}>124</strong></div>
        <p className="receipt__foot" style={{marginTop: '1.7rem', fontFamily: 'var(--mono)', fontSize: '.62rem', lineHeight: '1.6'}}>Use credits to unlock advanced courses, earn a specialist badge, and move higher in the help queue.</p>
      </div>
    </ScrollReveal>
  </section>
);

export default CreditsSection;