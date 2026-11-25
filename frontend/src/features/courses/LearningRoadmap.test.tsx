import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { LearningRoadmap } from './LearningRoadmap';

afterEach(cleanup);

describe('LearningRoadmap', () => {
  it('renders the learning stages for the selected course category', () => {
    render(<LearningRoadmap category="Core" />);

    expect(screen.getByRole('heading', { name: 'Core learning path' })).toBeTruthy();
    expect(screen.getByRole('img', {
      name: 'Core learning roadmap: Beginner, Projects, Portfolio, Interview ready',
    })).toBeTruthy();
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
    ['Beginner', 'Projects', 'Portfolio', 'Interview ready'].forEach((stage) => {
      expect(screen.getByText(stage)).toBeTruthy();
    });
  });
});
