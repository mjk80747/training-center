import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Hero3D } from './Hero3D';

vi.mock('../../lib/reducedMotion', () => ({ useReducedMotion: () => true }));

afterEach(() => cleanup());

describe('Hero3D', () => {
  it('uses the static fallback and disables interactive motion when reduced motion is enabled', () => {
    const { container } = render(<Hero3D />);

    expect(container.querySelector('.hero3d-fallback')).not.toBeNull();
    expect(container.querySelector('canvas')).toBeNull();
    expect(screen.queryByRole('group', { name: 'Hero crystal shape' })).toBeNull();
  });
});
