import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Hero3D } from './Hero3D';

vi.mock('../../lib/useDeviceCapability', () => ({
  useDeviceCapability: () => ({
    isMobile: true,
    isLowPower: false,
    prefersReducedMotion: false,
  }),
}));

afterEach(() => cleanup());

describe('Hero3D', () => {
  it('uses the static fallback without mounting WebGL on mobile', () => {
    const { container } = render(<Hero3D />);

    expect(container.querySelector('.hero3d-fallback')).not.toBeNull();
    expect(container.querySelector('canvas')).toBeNull();
    expect(screen.queryByRole('group', { name: 'Hero crystal shape' })).toBeNull();
  });
});
