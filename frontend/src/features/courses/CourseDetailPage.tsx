import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, Clock3, GraduationCap, Laptop, Layers3, Wallet } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { formatPrice } from '../../lib/format';
import { routes } from '../../routes/paths';
import { usePublicCourses } from './usePublicCourses';
import type { CourseItem } from './types';

function formatLearningMode(mode: string) {
  if (!mode) return 'Ask admissions';
  return mode.toLowerCase().replace(/^\w/, (letter) => letter.toUpperCase());
}

function splitList(value?: string) {
  return value?.split(',').map((item) => item.trim()).filter(Boolean) ?? [];
}

function counsellingPath(course: CourseItem) {
  const params = new URLSearchParams({
    course: course.name,
    message: `I'd like to book a counselling call about ${course.name}.`,
  });
  return `${routes.contact}?${params.toString()}`;
}

export function CourseDetailPage() {
  const { courseCode = '' } = useParams<{ courseCode: string }>();
  const { courses, loading, error, retry } = usePublicCourses(courseCode.toUpperCase());
  const course = courses.find((item) => item.code.toLowerCase() === courseCode.toLowerCase());
  const technologies = splitList(course?.skills_covered);
  const projects = splitList(course?.projects);

  if (loading) {
    return (
      <main className="course-detail-page" aria-busy="true">
        <p className="course-detail-status" role="status">Loading course details…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="course-detail-page">
        <p className="page-eyebrow">Course information</p>
        <h1>We couldn’t load this course</h1>
        <p className="course-detail-intro">{error}</p>
        <button type="button" className="course-detail-button" onClick={retry}>Try again</button>
      </main>
    );
  }

  if (!course) {
    return (
      <main className="course-detail-page">
        <p className="page-eyebrow">Course information</p>
        <h1>Course not found</h1>
        <p className="course-detail-intro">This course may no longer be available. Browse the catalog to see our current programs.</p>
        <Link to={routes.courses} className="course-detail-button">
          <ArrowLeft size={16} aria-hidden="true" /> Browse all courses
        </Link>
      </main>
    );
  }

  return (
    <main className="course-detail-page">
      <Link to={routes.courses} className="course-detail-back">
        <ArrowLeft size={15} aria-hidden="true" /> All courses
      </Link>

      <section className="course-detail-hero" aria-labelledby="course-detail-title">
        <div className="course-detail-hero-copy">
          <p className="page-eyebrow">{course.code} · Practical training</p>
          <h1 id="course-detail-title">{course.name}</h1>
          <p className="course-detail-intro">
            {course.description || 'Build practical skills through structured lessons, hands-on labs, and guided projects.'}
          </p>
          <div className="course-detail-actions">
            <Link to={counsellingPath(course)} className="course-detail-button">
              Book a counselling call <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to={counsellingPath(course)} className="course-detail-secondary-action">
              Enquire about this course
            </Link>
          </div>
        </div>

        <dl className="course-detail-facts">
          <div>
            <dt><Clock3 size={16} aria-hidden="true" /> Duration</dt>
            <dd>{course.duration_months} months</dd>
          </div>
          <div>
            <dt><Wallet size={16} aria-hidden="true" /> Program fee</dt>
            <dd>{formatPrice(course.fee)}</dd>
          </div>
          <div>
            <dt><Laptop size={16} aria-hidden="true" /> Class mode</dt>
            <dd>{formatLearningMode(course.learning_mode)}</dd>
          </div>
          <div>
            <dt><Layers3 size={16} aria-hidden="true" /> Curriculum</dt>
            <dd>{course.modules?.length ?? course.total_modules ?? 0} modules</dd>
          </div>
        </dl>
      </section>

      <div className="course-detail-content">
        <section className="course-detail-panel" aria-labelledby="course-curriculum-title">
          <div className="course-detail-section-heading">
            <BookOpen size={19} aria-hidden="true" />
            <div>
              <p className="page-eyebrow">What you’ll learn</p>
              <h2 id="course-curriculum-title">Course curriculum</h2>
            </div>
          </div>
          {course.modules?.length ? (
            <ol className="course-detail-modules">
              {course.modules.map((module, index) => {
                const topics = module.topics ?? [];
                return (
                  <li key={module.id || `${module.title}-${index}`}>
                    <details>
                      <summary className="course-detail-section-heading">
                        <span>{String(index + 1).padStart(2, '0')}</span>
                        <div>
                          <h3>{module.title}</h3>
                          <p>{module.total_topics ?? topics.length} topics · {module.duration_hours ?? 0} hours</p>
                        </div>
                      </summary>
                      {module.description ? <p className="course-detail-muted">{module.description}</p> : null}

                      {module.learning_objectives?.length ? (
                        <>
                          <h4>Learning objectives</h4>
                          <ul className="course-detail-list">
                            {module.learning_objectives.map((objective) => <li key={objective}>{objective}</li>)}
                          </ul>
                        </>
                      ) : null}

                      <h4>Topics</h4>
                      {topics.length ? (
                        <div>
                          {topics.map((topic, topicIndex) => (
                            <details key={`${topic.title}-${topicIndex}`}>
                              <summary>{topic.title}</summary>
                              <p className="course-detail-muted">{topic.explanation}</p>
                              <p><strong>Subtopics</strong></p>
                              <ul className="course-detail-list">
                                {topic.subtopics.map((subtopic) => <li key={subtopic}>{subtopic}</li>)}
                              </ul>
                              <p><strong>Examples</strong></p>
                              <ul className="course-detail-list">
                                {topic.examples.map((example) => <li key={example}>{example}</li>)}
                              </ul>
                              <p><strong>Real-world applications</strong></p>
                              <ul className="course-detail-list">
                                {topic.applications.map((application) => <li key={application}>{application}</li>)}
                              </ul>
                              <p><strong>Exercises</strong></p>
                              <ul className="course-detail-list">
                                {topic.exercises.map((exercise) => <li key={exercise}>{exercise}</li>)}
                              </ul>
                              <p><strong>Interview questions</strong></p>
                              <ul className="course-detail-list">
                                {topic.interview_questions.map((question) => <li key={question}>{question}</li>)}
                              </ul>
                            </details>
                          ))}
                        </div>
                      ) : (
                        <p className="course-detail-muted">This module has no topic records.</p>
                      )}

                      {module.practical_exercises?.length ? (
                        <>
                          <h4>Practical exercises</h4>
                          <ul className="course-detail-list">
                            {module.practical_exercises.map((exercise) => <li key={exercise}>{exercise}</li>)}
                          </ul>
                        </>
                      ) : null}
                      {module.assignment ? <p><strong>Assignment:</strong> {module.assignment}</p> : null}
                      {module.completion_criteria ? <p><strong>Completion criteria:</strong> {module.completion_criteria}</p> : null}
                    </details>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="course-detail-muted">No syllabus modules are stored for this course.</p>
          )}
        </section>

        <div className="course-detail-sidebar">
          <section className="course-detail-panel" aria-labelledby="course-prerequisites-title">
            <div className="course-detail-section-heading">
              <GraduationCap size={19} aria-hidden="true" />
              <div>
                <p className="page-eyebrow">Getting started</p>
                <h2 id="course-prerequisites-title">Prerequisites</h2>
              </div>
            </div>
            <p className="course-detail-muted">
              {course.eligibility || 'Not specified. Contact admissions to discuss your background and course fit.'}
            </p>
          </section>

          <section className="course-detail-panel" aria-labelledby="course-schedule-title">
            <div className="course-detail-section-heading">
              <CalendarDays size={19} aria-hidden="true" />
              <div>
                <p className="page-eyebrow">Plan your classes</p>
                <h2 id="course-schedule-title">Schedule options</h2>
              </div>
            </div>
            <ul className="course-detail-list">
              <li>Weekdays: 6:30–8:30 PM or 7:00–9:00 PM</li>
              <li>Weekends: 9:00–11:00 AM, 2:00–4:00 PM, or 5:00–7:00 PM</li>
            </ul>
            <p className="course-detail-note">Ask admissions to confirm the next available batch and timings.</p>
          </section>
        </div>

        {technologies.length ? (
          <section className="course-detail-panel" aria-labelledby="course-skills-title">
            <p className="page-eyebrow">Tools and technologies</p>
            <h2 id="course-skills-title">Skills covered</h2>
            <ul className="course-detail-tags">
              {technologies.map((technology) => <li key={technology}>{technology}</li>)}
            </ul>
          </section>
        ) : null}

        {course.learning_objectives?.length ? (
          <section className="course-detail-panel" aria-labelledby="course-objectives-title">
            <p className="page-eyebrow">Learning plan</p>
            <h2 id="course-objectives-title">Learning objectives</h2>
            <ul className="course-detail-list">
              {course.learning_objectives.map((objective) => <li key={objective}>{objective}</li>)}
            </ul>
          </section>
        ) : null}

        {course.learning_outcomes?.length ? (
          <section className="course-detail-panel" aria-labelledby="course-outcomes-title">
            <p className="page-eyebrow">By the end of the course</p>
            <h2 id="course-outcomes-title">Expected learning outcomes</h2>
            <ul className="course-detail-list">
              {course.learning_outcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}
            </ul>
          </section>
        ) : null}

        <section className="course-detail-panel" aria-labelledby="course-projects-title">
          <p className="page-eyebrow">Learn by building</p>
          <h2 id="course-projects-title">Practical projects</h2>
          {course.project_details?.length ? (
            <div className="course-detail-projects">
              {course.project_details.map((project) => (
                <article key={project.title}>
                  <h3>{project.title}</h3>
                  <p className="course-detail-muted">{project.description}</p>
                  <p><strong>Technologies:</strong> {project.technologies.join(', ')}</p>
                  <p><strong>Main features:</strong></p>
                  <ul className="course-detail-list">
                    {project.features.map((feature) => <li key={feature}>{feature}</li>)}
                  </ul>
                  <p><strong>Skills learned:</strong></p>
                  <ul className="course-detail-list">
                    {project.skills_learned.map((skill) => <li key={skill}>{skill}</li>)}
                  </ul>
                </article>
              ))}
            </div>
          ) : projects.length ? (
            <ul className="course-detail-list">
              {projects.map((project) => <li key={project}>{project}</li>)}
            </ul>
          ) : (
            <p className="course-detail-muted">Contact admissions for the project details for this course.</p>
          )}
        </section>

        {course.career_opportunities?.length ? (
          <section className="course-detail-panel" aria-labelledby="course-careers-title">
            <p className="page-eyebrow">Career pathways</p>
            <h2 id="course-careers-title">Career opportunities</h2>
            <ul className="course-detail-list">
              {course.career_opportunities.map((career) => <li key={career}>{career}</li>)}
            </ul>
          </section>
        ) : null}
      </div>

      {course.certification_details ? (
        <section className="course-detail-panel course-detail-certification">
          <p className="page-eyebrow">Certification</p>
          <h2>Course completion</h2>
          <p className="course-detail-muted">{course.certification_details}</p>
        </section>
      ) : null}
    </main>
  );
}
