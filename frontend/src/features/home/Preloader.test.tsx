import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Preloader } from './Preloader';

const sessionKey = 'ksr-public-preloader-seen';

function setMotionPreference(matches: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: vi.fn(() => ({
      matches,
      media: '(prefers-reduced-motion: reduce)',
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe('Preloader', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  afterEach(() => {
    cleanup();
    Object.defineProperty(window, 'matchMedia', { configurable: true, value: undefined });
    vi.restoreAllMocks();
  });

  it('skips the preloader when reduced motion is enabled', () => {
    setMotionPreference(true);
    const onComplete = vi.fn();

    render(<Preloader onComplete={onComplete} />);

    expect(screen.queryByRole('status')).toBeNull();
    expect(sessionStorage.getItem(sessionKey)).toBeNull();
    expect(onComplete).toHaveBeenCalledOnce();
  });

  it('shows once and records the session before loading', () => {
    setMotionPreference(false);
    vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1);
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);

    const firstRender = render(<Preloader />);
    expect(screen.getByRole('status', { name: 'Loading KSR IT SOLUTIONS' })).toBeTruthy();
    expect(screen.getByRole('progressbar', { name: 'Loading progress' })).toBeTruthy();
    expect(sessionStorage.getItem(sessionKey)).toBe('true');

    firstRender.unmount();
    render(<Preloader />);
    expect(screen.queryByRole('status')).toBeNull();
  });
});
