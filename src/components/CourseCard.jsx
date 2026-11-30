const CourseCard = ({ course }) => {
  const { type, title, description, duration, credits, variant } = course;

  return (
    <article className={`course course--${variant}`}>
      <p className="course__type">{type}</p>
      <h3>{title}</h3>
      <p className="course__body">{description}</p>
      <footer>
        <span>{duration}</span>
        <strong>+{credits} credits</strong>
      </footer>
    </article>
  );
};

export default CourseCard;