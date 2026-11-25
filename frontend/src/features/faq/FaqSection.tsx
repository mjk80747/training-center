import { ArrowRight, ChevronDown, CircleHelp, MessageCircleQuestion } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { instituteName } from '../../lib/config';

const questions = [
  {
    question: 'How are classes structured?',
    answer:
      'The planned two-hour class includes revision, concept instruction, practical work, and time for questions and assignments.',
  },
  {
    question: 'What is the theory and practical learning balance?',
    answer: 'The planned learning balance is 30% theory and 70% practical work.',
  },
  {
    question: 'Which courses are available?',
    answer:
      'The catalog includes Python Full Stack, Java Full Stack, Core Python, Core Java, Data Analytics, and Front-End Development.',
  },
  {
    question: 'Which learning modes are available?',
    answer:
      'Online, offline, and hybrid modes are available. Contact admissions to confirm the mode and schedule for a specific batch.',
  },
  {
    question: 'Where can I find course fees and durations?',
    answer: 'Each course page lists its fee, duration, and syllabus.',
  },
];

export function FaqSection() {
  return (
    <>
      <section className="faq-section" aria-labelledby="faq-title">
        <div className="faq-intro">
          <span className="faq-icon"><MessageCircleQuestion size={20} /></span>
          <p className="faq-eyebrow">Got questions?</p>
          <h2 id="faq-title">Frequently Asked Questions</h2>
          <p className="faq-description">
            Clear, concise answers to help you choose the right training program at {instituteName}.
          </p>
          <NavLink to="/contact" className="faq-contact-link">
            Talk to admissions <ArrowRight size={15} />
          </NavLink>
        </div>

        <div className="faq-list">
          {questions.map(({ question, answer }, index) => (
            <details className="faq-item" key={question}>
              <summary>
                <span className="faq-number">{String(index + 1).padStart(2, '0')}</span>
                <span className="faq-question">{question}</span>
                <ChevronDown className="faq-chevron" size={18} aria-hidden="true" />
              </summary>
              <p className="faq-answer">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="faq-help-banner" aria-labelledby="faq-help-title">
        <CircleHelp className="faq-help-icon" size={28} aria-hidden="true" />
        <h2 id="faq-help-title">Still have questions?</h2>
        <p>Contact admissions for information about courses and schedules.</p>
        <div className="faq-help-actions">
          <NavLink
            to={`/contact?message=${encodeURIComponent("I'd like information about your courses.")}`}
            className="faq-help-primary"
          >
            Ask about courses
          </NavLink>
          <NavLink
            to={`/contact?message=${encodeURIComponent("I'd like information about course schedules.")}`}
            className="faq-help-secondary"
          >
            Contact admissions
          </NavLink>
        </div>
      </section>
    </>
  );
}
