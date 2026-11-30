import React from 'react';
import ScrollReveal from './ScrollReveal';

const FlowSection = () => (
  <section className="help-flow" id="flow" aria-labelledby="flow-title">
    <ScrollReveal stagger={0.1} y={20} triggerStart="top 85%">
      <div className="section-intro">
        <div>
          <p className="kicker">The help loop</p>
          <h2 id="flow-title">
            One small handoff<br />
            can change the whole week.
          </h2>
        </div>
        <p>
          PeerGuide does not make mentoring complicated. It makes the useful moment easy to find — and worth remembering.
        </p>
      </div>
    </ScrollReveal>
    <ScrollReveal stagger={0.15} y={30} triggerStart="top 85%" delay={0.2}>
      <ol className="flow-list">
        <li className="flow-step flow-step--post">
          <span className="flow-step__number" aria-hidden="true">1</span>
          <div className="stamp">POSTED</div>
          <h3>Put the block on paper.</h3>
          <p>
            Name what is not working, pick a topic, and say when you need it. A good ticket is small enough for someone to claim today.
          </p>
          <code>"My WebSocket server drops after 10 users."</code>
        </li>
        <li className="flow-step flow-step--claim">
          <span className="flow-step__number" aria-hidden="true">2</span>
          <div className="stamp">CLAIMED</div>
          <h3>Someone who knows, steps in.</h3>
          <p>
            Tickets are first-come, first-served. No awkward pitches or popularity contest — see it, know it, claim it.
          </p>
          <code>"I built this last semester. I've got you."</code>
        </li>
        <li className="flow-step flow-step--resolve">
          <span className="flow-step__number" aria-hidden="true">3</span>
          <div className="stamp">RESOLVED</div>
          <h3>Close it. Carry it forward.</h3>
          <p>
            The student who asked marks it resolved. The student who helped earns credits and a real line on their mentoring record.
          </p>
          <code>"It works. Thank you."</code>
        </li>
      </ol>
    </ScrollReveal>
  </section>
);

export default FlowSection;