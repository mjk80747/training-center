import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useDeviceCapability } from './useDeviceCapability';

function configureDevice({
  width = 1024,
  coarsePointer = false,
  reducedMotion = false,
  hardwareConcurrency = 8,
}: {
  width?: number;
  coarsePointer?: boolean;
  reducedMotion?: boolean;
  hardwareConcurrency?: number;
} = {}) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: width });
  Object.defineProperty(navigator, 'hardwareConcurrency', {
    configurable: true,
    value: hardwareConcurrency,
  });
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: vi.fn((query: string) => ({
      matches: query === '(pointer: coarse)'
        ? coarsePointer
        : query === '(prefers-reduced-motion: reduce)' && reducedMotion,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe('useDeviceCapability', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('detects mobile viewport and coarse-pointer devices', () => {
    configureDevice({ width: 375 });
    const { result, rerender } = renderHook(() => useDeviceCapability());
    expect(result.current.isMobile).toBe(true);

    configureDevice({ width: 1024, coarsePointer: true });
    window.dispatchEvent(new Event('resize'));
    rerender();
    expect(result.current.isMobile).toBe(true);
  });

  it('detects low-power hardware and reduced-motion preference', () => {
    configureDevice({ hardwareConcurrency: 4, reducedMotion: true });

    const { result } = renderHook(() => useDeviceCapability());

    expect(result.current.isLowPower).toBe(true);
    expect(result.current.prefersReducedMotion).toBe(true);
  });

  it('does not classify a capable desktop as low-power or mobile', () => {
    configureDevice();

    const { result } = renderHook(() => useDeviceCapability());

    expect(result.current).toEqual({
      isMobile: false,
      isLowPower: false,
      prefersReducedMotion: false,
    });
  });
});
