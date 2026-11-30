import React from 'react';
import CourseCard from './CourseCard';
import ScrollReveal from './ScrollReveal';

const courses = [
  {
    type: 'Web development',
    title: 'Deploying your app when the deadline is tonight',
    description: 'Environment variables, build failures, redirects, and the exact last-hour checklist.',
    duration: '14 minutes',
    credits: 8,
    variant: 'yellow'
  },
  {
    type: 'Data',
    title: 'A schema that will not make you cry later',
    description: 'How to sketch the relationship before you open a database client.',
    duration: '11 minutes',
    credits: 6,
    variant: 'mint'
  },
  {
    type: 'AI / ML',
    title: 'What to check before calling a model "good"',
    description: 'A practical, no-jargon eval routine for your first student project.',
    duration: '18 minutes',
    credits: 10,
    variant: 'red'
  }
];

const CoursesSection = () => (
  <section className="courses" id="courses" aria-labelledby="courses-title">
    <ScrollReveal y={24} triggerStart="top 85%">
      <div className="courses-header">
        <div>
          <p className="kicker">By students, for students</p>
          <h2 id="courses-title" style={{maxWidth: '14ch'}}>
            The things no syllabus<br />
            quite explains.
          </h2>
        </div>
        <p style={{alignSelf: 'end', marginTop: 'auto'}}>Short field notes from people who just got through the difficult part. Learn it, pass the quick check, earn credits.</p>
      </div>
    </ScrollReveal>
    <ScrollReveal stagger={0.15} y={30} triggerStart="top 85%" delay={0.2}>
      <div className="course-shelf">
        {courses.map((course, index) => (
          <CourseCard key={index} course={course} />
        ))}
      </div>
    </ScrollReveal>
  </section>
);

export default CoursesSection;