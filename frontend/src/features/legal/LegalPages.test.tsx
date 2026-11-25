import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { CancellationRefundPolicyPage, PrivacyPolicyPage, TermsPage } from './LegalPages';

afterEach(cleanup);

describe('legal pages', () => {
  it('explains how enquiries and registrations are handled', () => {
    render(
      <MemoryRouter>
        <PrivacyPolicyPage />
      </MemoryRouter>,
    );

    expect(screen.getByText(/stored as a lead in the Admin Portal/i)).toBeTruthy();
    expect(screen.getByText(/remains inactive until you enter the email verification code/i)).toBeTruthy();
    expect(screen.getByText(/retention period and deletion process have not yet been provided/i)).toBeTruthy();
  });

  it('links the terms page to the cancellation and refund information', () => {
    render(
      <MemoryRouter>
        <TermsPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'Cancellation & Refund Information' }).getAttribute('href'))
      .toBe('/cancellation-refunds');
  });

  it('does not imply an unconfirmed refund outcome', () => {
    render(
      <MemoryRouter>
        <CancellationRefundPolicyPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('note').textContent).toMatch(/has not provided finalized cancellation or refund rules/i);
    expect(screen.getByRole('note').textContent).toMatch(/does not promise that any charge is refundable or non-refundable/i);
  });
});
