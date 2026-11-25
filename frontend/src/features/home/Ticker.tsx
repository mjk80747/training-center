const featuredCourses = [
  'Python Full Stack',
  'Java Full Stack',
  'Core Python',
  'Core Java',
  'Data Analytics',
  'Front-End Development',
];

export function Ticker() {
  return (
    <section className="course-ticker" aria-label="Featured courses">
      <div className="course-ticker-track">
        {[false, true].map((duplicate) => (
          <ul
            key={duplicate ? 'duplicate' : 'primary'}
            className="course-ticker-group"
            aria-hidden={duplicate || undefined}
          >
            {featuredCourses.map((course) => (
              <li className="course-ticker-item" key={course}>
                <span>{course}</span>
                <span className="course-ticker-separator" aria-hidden="true">•</span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
