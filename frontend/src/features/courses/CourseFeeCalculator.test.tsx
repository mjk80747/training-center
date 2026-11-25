import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { CourseItem } from './types';
import { CourseFeeCalculator } from './CourseFeeCalculator';

const courses: CourseItem[] = [
  {
    id: 1,
    code: 'PFS',
    name: 'Python Full Stack',
    description: 'Full stack course',
    duration_months: 5,
    fee: 6999,
    learning_mode: 'HYBRID',
    modules: [],
  },
  {
    id: 2,
    code: 'PYCORE',
    name: 'Core Python',
    description: 'Core programming course',
    duration_months: 3,
    fee: 4999,
    learning_mode: 'HYBRID',
    modules: [],
  },
];

afterEach(cleanup);

describe('CourseFeeCalculator', () => {
  it('updates the live instalment estimate from the selected course and period', async () => {
    render(<CourseFeeCalculator courses={courses} />);

    expect(screen.getByText(/Estimate only: course fee divided evenly across the selected months/)).toBeTruthy();
    expect(screen.getAllByText('₹6,999.00')).toHaveLength(2);

    fireEvent.change(screen.getByRole('slider', { name: 'Instalment period in months' }), {
      target: { value: '6' },
    });
    await waitFor(() => expect(screen.getByText('₹1,166.50')).toBeTruthy());

    fireEvent.change(screen.getByLabelText('Choose a course'), { target: { value: '2' } });
    await waitFor(() => expect(screen.getByText('₹833.17')).toBeTruthy());
  });

  it('shows an explicit unavailable state for invalid course fees', () => {
    render(<CourseFeeCalculator courses={[{ ...courses[0], fee: 'not-a-price' }]} />);

    expect(screen.getAllByText('Unavailable')).toHaveLength(2);
  });
});
