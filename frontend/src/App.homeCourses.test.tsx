import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { AxiosResponse } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { listCourses } from './api/courses';
import { createPublicEnquiry } from './api/leads';
import App from './App';
import type { CourseItem } from './features/courses/types';

vi.mock('./api/courses', () => ({ listCourses: vi.fn() }));
vi.mock('./api/leads', () => ({
  convertLead: vi.fn(),
  createPublicEnquiry: vi.fn(),
  listLeads: vi.fn(),
  updateLead: vi.fn(),
}));

const courses: CourseItem[] = [
  { id: 1, code: 'PFS', name: 'Python Full Stack', description: 'Full stack course', duration_months: 5, fee: 6999, learning_mode: 'HYBRID', modules: [] },
  { id: 2, code: 'JFS', name: 'Java Full Stack', description: 'Full stack course', duration_months: 5, fee: 6999, learning_mode: 'HYBRID', modules: [] },
  { id: 3, code: 'PYCORE', name: 'Core Python', description: 'Core course', duration_months: 3, fee: 4999, learning_mode: 'HYBRID', modules: [] },
  { id: 4, code: 'JCORE', name: 'Core Java', description: 'Core course', duration_months: 3, fee: 4999, learning_mode: 'HYBRID', modules: [] },
  { id: 5, code: 'FED', name: 'Front-End Development', description: 'Frontend course', duration_months: 3, fee: 3999, learning_mode: 'HYBRID', modules: [] },
  { id: 6, code: 'DA', name: 'Data Analytics', description: 'Analytics course', duration_months: 4, fee: 6999, learning_mode: 'HYBRID', modules: [] },
];

describe('Home page course catalog', () => {
  afterEach(() => cleanup());

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listCourses).mockResolvedValue({
      data: { results: courses },
    } as AxiosResponse);
    vi.mocked(createPublicEnquiry).mockResolvedValue({
      data: { notification_sent: true },
    } as AxiosResponse);
  });

  it('shows every available course, including the final catalog entries', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    const currentNavigationLinks = screen.getByRole('navigation').querySelectorAll('[aria-current="page"]');
    expect(currentNavigationLinks).toHaveLength(1);
    expect(currentNavigationLinks[0].textContent).toBe('Home');
    expect(await screen.findAllByRole('heading', { name: 'Core Python' })).toHaveLength(2);
    expect(screen.getAllByRole('heading', { name: 'Core Java' })).toHaveLength(2);
    expect(screen.getAllByTestId(/^course-card-/)).toHaveLength(6);
    ['about', 'courses', 'why-us', 'stats', 'pricing', 'contact'].forEach((sectionId) => {
      expect(document.getElementById(sectionId)).not.toBeNull();
    });
    expect(document.getElementById('testimonials')).toBeNull();
    expect(screen.queryByRole('link', { name: 'Stories' })).toBeNull();
    expect(screen.queryByRole('region', { name: 'Student Success Stories and Reviews' })).toBeNull();
    expect(screen.getByTestId('site-stat-courses').textContent).toContain('6');
    expect(screen.getByTestId('site-stat-learning-balance').textContent).toContain('30%');
    expect(screen.getByTestId('site-stat-learning-balance').textContent).toContain('70%');
    expect(screen.getByTestId('site-stat-classes').textContent).toContain('2-Hour');
    expect(screen.getByTestId('site-stat-duration').textContent).toContain('3–5 Months');
    const ticker = screen.getByRole('region', { name: 'Featured courses' });
    ['Python Full Stack', 'Java Full Stack', 'Core Python', 'Core Java', 'Data Analytics', 'Front-End Development'].forEach((course) => {
      expect(ticker.textContent).toContain(course);
    });
    expect(await screen.findByRole('heading', { name: 'Learn. Build. Get Hired.' })).toBeTruthy();
    expect(screen.getByRole('link', { name: /Explore Courses/ }).getAttribute('href')).toBe('/courses');
    expect(screen.getByRole('link', { name: 'Enquire Now' }).getAttribute('href')).toBe('/contact#enquiry-form');
    expect(screen.queryByText('Expert mentors')).toBeNull();
    expect(screen.queryByText('Career-ready training')).toBeNull();
    expect(screen.getAllByRole('link', { name: '+91 9550579055' }).some((link) =>
      link.getAttribute('href') === 'tel:+919550579055'
    )).toBe(true);
    expect(screen.getByRole('link', { name: 'ksr95505@gmail.com' }).getAttribute('href')).toBe('mailto:ksr95505@gmail.com');
    expect(screen.getByRole('heading', { name: 'Class modes and schedules' })).toBeTruthy();
    expect(screen.getByText('6:30–8:30 PM')).toBeTruthy();
    expect(screen.getByText('5:00–7:00 PM')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Ask about upcoming batches' })).toBeTruthy();
    expect(screen.getAllByRole('link', { name: /WhatsApp admissions|Chat/ }).some((link) =>
      link.getAttribute('href')?.startsWith('https://wa.me/919550579055?text='),
    )).toBe(true);
    expect(screen.queryByText('100%')).toBeNull();
    expect(screen.queryByRole('heading', { name: 'What’s moving the tech world?' })).toBeNull();
  });

  it('opens a course detail page directly by course code', async () => {
    render(
      <MemoryRouter initialEntries={['/courses/PFS']}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('heading', { name: 'Python Full Stack' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Course curriculum' })).toBeTruthy();
    expect(screen.getByRole('link', { name: /book a counselling call/i }).getAttribute('href')).toContain('course=Python+Full+Stack');
  });

  it('filters the API course catalog by category and restores all courses', async () => {
    render(
      <MemoryRouter initialEntries={['/courses']}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findAllByTestId(/^course-card-/)).toHaveLength(6);
    fireEvent.click(screen.getByRole('button', { name: /^Core$/ }));
    await waitFor(() => expect(screen.getAllByTestId(/^course-card-/)).toHaveLength(2));
    expect(screen.getByTestId('course-card-PYCORE')).toBeTruthy();
    expect(screen.getByTestId('course-card-JCORE')).toBeTruthy();
    expect(screen.queryByTestId('course-card-PFS')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /^Data$/ }));
    await waitFor(() => expect(screen.getAllByTestId(/^course-card-/)).toHaveLength(1));
    expect(screen.getByTestId('course-card-DA')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /^All$/ }));
    await waitFor(() => expect(screen.getAllByTestId(/^course-card-/)).toHaveLength(6));
  });

  it('shows the current public address on the contact page and map', () => {
    render(
      <MemoryRouter initialEntries={['/contact']}>
        <App />
      </MemoryRouter>,
    );

    expect(document.getElementById('enquiry-form')).not.toBeNull();
    expect(screen.getAllByText('Srinivasapuram, Tiruchanoor Road, Tirupati').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByRole('link').some((link) =>
      link.getAttribute('href') === 'https://maps.google.com/maps?q=13.6174048%2C79.4312607&z=17&hl=en'
    )).toBe(true);
    expect(
      screen.getByTitle('Google Map showing Srinivasapuram, Tiruchanoor Road, Tirupati').getAttribute('src'),
    ).toBe('https://maps.google.com/maps?q=13.6174048%2C79.4312607&z=17&hl=en&output=embed');
  });

  it('offers another contact path if the admissions email notification fails', async () => {
    vi.mocked(createPublicEnquiry).mockResolvedValue({
      data: { notification_sent: false },
    } as AxiosResponse);
    render(
      <MemoryRouter initialEntries={['/contact']}>
        <App />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Jane Student' } });
    fireEvent.change(screen.getByLabelText('Phone'), { target: { value: '9876543210' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'jane@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send enquiry' }));

    const notification = await screen.findByRole('alert');
    expect(notification.textContent).toContain('Your enquiry was recorded');
    expect(screen.getByRole('link', { name: 'WhatsApp' }).getAttribute('href')).toContain('wa.me/919550579055');
  });

  it('shows the success treatment and preserves the enquiry request payload', async () => {
    render(
      <MemoryRouter initialEntries={['/contact']}>
        <App />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Riya Student' } });
    fireEvent.change(screen.getByLabelText('Phone'), { target: { value: '9876543210' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'riya@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send enquiry' }));

    await waitFor(() => expect(document.querySelector('.enquiry-success-positive')).not.toBeNull());
    expect(createPublicEnquiry).toHaveBeenCalledWith({
      name: 'Riya Student',
      mobile: '9876543210',
      email: 'riya@example.com',
      interested_course: '',
      message: '',
    });
  });
});
