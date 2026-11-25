import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { WhatsAppWidget } from './WhatsAppWidget';

afterEach(cleanup);

describe('WhatsAppWidget', () => {
  it('links to WhatsApp and lets visitors dismiss the greeting', () => {
    render(<WhatsAppWidget />);

    expect(screen.getByRole('link', { name: 'Chat with KSR IT SOLUTIONS on WhatsApp at +91 9550579055' }).getAttribute('href'))
      .toContain('https://wa.me/919550579055?text=');
    expect(screen.getByText(/How can we help you\?/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss WhatsApp greeting' }));

    expect(screen.queryByText(/How can we help you\?/)).toBeNull();
    expect(screen.getByRole('link', { name: 'Chat with KSR IT SOLUTIONS on WhatsApp at +91 9550579055' })).toBeTruthy();
  });
});
