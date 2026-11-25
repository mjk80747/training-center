import { cleanup, render, screen } from '@testing-library/react';
import type { AxiosResponse } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { listCourses } from '../../api/courses';
import { CourseDetailPage } from './CourseDetailPage';
import type { CourseItem } from './types';

vi.mock('../../api/courses', () => ({ listCourses: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const course: CourseItem = {
  id: 1,
  code: 'PFS',
  name: 'Python Full Stack',
  description: 'Learn full-stack development through practice.',
  duration_months: 5,
  fee: 6999,
  learning_mode: 'HYBRID',
  eligibility: 'Basic computer familiarity.',
  learning_objectives: ['Build a tested Python utility.'],
  learning_outcomes: ['Create a command-line application.'],
  career_opportunities: ['Junior Python Developer'],
  skills_covered: 'Python, Django, React',
  projects: 'Portfolio, Ecommerce app',
  project_details: [{
    title: 'Portfolio',
    description: 'Build a simple project showcase.',
    technologies: ['Python', 'HTML'],
    features: ['List projects', 'Show contact information'],
    skills_learned: ['File handling', 'Validation'],
  }],
  modules: [{
    id: 1,
    title: 'Python Fundamentals',
    description: 'Core syntax and problem solving',
    duration_hours: 24,
    total_topics: 1,
    learning_objectives: ['Use Python syntax to solve a problem.'],
    topics: [{
      title: 'Variables and identifiers',
      explanation: 'Names bind values to objects and let a program refer to data.',
      subtopics: ['Naming rules', 'Assignment'],
      examples: ['Store a validated age in a variable.'],
      applications: ['Represent user input in a registration flow.'],
      exercises: ['Write a program that validates and stores a user age.'],
      interview_questions: ['How does assignment differ from copying an object?'],
    }],
    practical_exercises: ['Write and test a small Python program.'],
    assignment: 'Submit a tested Python utility.',
    completion_criteria: 'Pass normal and boundary cases.',
  }],
};

function renderPage(path = '/courses/PFS') {
  return render(
    <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/courses/:courseCode" element={<CourseDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('CourseDetailPage', () => {
  it('shows course facts, curriculum, projects, and a prefilled counselling link', async () => {
    vi.mocked(listCourses).mockResolvedValue({
      data: { results: [course] },
    } as AxiosResponse);

    renderPage();

    expect(await screen.findByRole('heading', { name: 'Python Full Stack' })).toBeTruthy();
    expect(screen.getByText('5 months')).toBeTruthy();
    expect(screen.getByText('₹6,999')).toBeTruthy();
    expect(screen.getByText('Hybrid')).toBeTruthy();
    expect(screen.getByText('Weekdays: 6:30–8:30 PM or 7:00–9:00 PM')).toBeTruthy();
    expect(screen.getByText('Basic computer familiarity.')).toBeTruthy();
    expect(screen.getByText('Build a simple project showcase.')).toBeTruthy();
    expect(screen.getByText('React')).toBeTruthy();
    expect(screen.getByText('Create a command-line application.')).toBeTruthy();
    expect(screen.getByText('Junior Python Developer')).toBeTruthy();

    screen.getByText('Python Fundamentals').click();
    expect(screen.getByRole('heading', { name: 'Python Fundamentals' })).toBeTruthy();
    expect(screen.getByText('1 topics · 24 hours')).toBeTruthy();
    screen.getByText('Variables and identifiers').click();
    expect(screen.getByText('Names bind values to objects and let a program refer to data.')).toBeTruthy();
    expect(screen.getByText('How does assignment differ from copying an object?')).toBeTruthy();

    const counsellingLink = screen.getByRole('link', { name: /book a counselling call/i });
    expect(counsellingLink.getAttribute('href')).toContain('course=Python+Full+Stack');
    expect(counsellingLink.getAttribute('href')).toContain('book+a+counselling+call');
  });

  it('provides a catalog link for an unknown course code', async () => {
    vi.mocked(listCourses).mockResolvedValue({
      data: { results: [course] },
    } as AxiosResponse);

    renderPage('/courses/UNKNOWN');

    expect(await screen.findByRole('heading', { name: 'Course not found' })).toBeTruthy();
    expect(screen.getByRole('link', { name: /browse all courses/i }).getAttribute('href')).toBe('/courses');
  });
});
