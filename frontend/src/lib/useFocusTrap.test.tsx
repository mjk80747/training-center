import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useRef } from 'react';
import { useFocusTrap } from './useFocusTrap';

function FocusTrapHarness({ onClose }: { onClose: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  useFocusTrap(true, containerRef, onClose);

  return (
    <>
      <button type="button">Open menu</button>
      <div ref={containerRef} tabIndex={-1} aria-label="Navigation drawer">
        <button type="button">First link</button>
        <button type="button">Last link</button>
      </div>
    </>
  );
}

describe('useFocusTrap', () => {
  afterEach(() => {
    cleanup();
    document.body.style.overflow = '';
  });

  it('moves focus into the drawer, wraps Tab, locks scroll, and handles Escape', () => {
    const onClose = vi.fn();
    render(<FocusTrapHarness onClose={onClose} />);

    const firstLink = screen.getByRole('button', { name: 'First link' });
    const lastLink = screen.getByRole('button', { name: 'Last link' });

    expect(document.activeElement).toBe(firstLink);
    expect(document.body.style.overflow).toBe('hidden');

    lastLink.focus();
    fireEvent.keyDown(lastLink, { key: 'Tab' });
    expect(document.activeElement).toBe(firstLink);

    fireEvent.keyDown(firstLink, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(lastLink);

    fireEvent.keyDown(lastLink, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledOnce();
  });
});
