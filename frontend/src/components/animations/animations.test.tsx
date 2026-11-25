import { cleanup, render, renderHook, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CountUp } from './CountUp';
import { Reveal } from './Reveal';
import { StaggerGroup } from './StaggerGroup';
import { useReducedMotion } from '../../lib/reducedMotion';

describe('public animation components', () => {
  afterEach(() => cleanup());

  it('keeps content visible and counts complete when reduced motion is the safe fallback', () => {
    render(
      <>
        <Reveal>Visible content</Reveal>
        <StaggerGroup>
          <span>First item</span>
          <span>Second item</span>
        </StaggerGroup>
        <CountUp from={0} to={1234.5} decimals={2} prefix="$" />
      </>,
    );

    expect(screen.getByText('Visible content')).toBeTruthy();
    expect(screen.getByText('First item')).toBeTruthy();
    expect(screen.getByText('Second item')).toBeTruthy();
    expect(screen.getByText('$1,234.50')).toBeTruthy();
  });

  it('renders the final CountUp value for assistive technology and reduced-motion users', () => {
    render(<CountUp to={6} suffix=" courses" />);

    expect(screen.getByText('6 courses')).toBeTruthy();
  });

  it('defaults the reduced-motion hook to enabled when matchMedia is unavailable', () => {
    const originalMatchMedia = window.matchMedia;
    Object.defineProperty(window, 'matchMedia', { configurable: true, value: undefined });

    try {
      const { result } = renderHook(() => useReducedMotion());
      expect(result.current).toBe(true);
    } finally {
      if (typeof originalMatchMedia === 'function') {
        Object.defineProperty(window, 'matchMedia', { configurable: true, value: originalMatchMedia });
      } else {
        Reflect.deleteProperty(window, 'matchMedia');
      }
    }
  });
});
