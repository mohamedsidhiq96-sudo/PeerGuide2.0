const topics = ['React deploy', 'Figma prototype', 'SQL joins', 'ML model eval', 'Capstone panic'];

const Marquee = () => (
  <section className="marquee" aria-label="Topics students are asking about">
    <div className="marquee__track">
      {[...topics, ...topics].map((topic, i) => (
        <span key={i}>
          {topic}
          <b aria-hidden="true">✳</b>
        </span>
      ))}
    </div>
  </section>
);

export default Marquee;