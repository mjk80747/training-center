import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { AxiosResponse } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import apiClient from '../../api/client';
import { clearAuthSession, type UserRole } from '../../store/auth';
import { LoginPage } from './LoginPage';

vi.mock('../../api/client', () => ({ default: { post: vi.fn() } }));

const roleRedirects: Array<[UserRole, string, string]> = [
  ['ADMIN', '/admin', 'Admin dashboard'],
  ['COUNSELLOR', '/admin', 'Admin dashboard'],
  ['TRAINER', '/trainer', 'Trainer dashboard'],
  ['STUDENT', '/student', 'Student dashboard'],
];

afterEach(() => {
  cleanup();
  clearAuthSession();
});

describe('LoginPage role redirects', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it.each(roleRedirects)('redirects %s to %s after successful login', async (role, expectedPath, destination) => {
    vi.mocked(apiClient.post).mockResolvedValue({
      data: {
        user: { id: 1, email: 'user@example.com', full_name: 'Test User', role },
        access: 'test-access-token',
        refresh: 'test-refresh-token',
      },
    } as AxiosResponse);

    render(
      <MemoryRouter
        initialEntries={['/login']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path={`${expectedPath}/*`} element={<p>{destination}</p>} />
          <Route path="/" element={<p>Public home</p>} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'user@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'example-password' } });
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));

    expect(await screen.findByText(destination)).toBeTruthy();
    expect(apiClient.post).toHaveBeenCalledWith('/auth/login/', {
      email: 'user@example.com',
      password: 'example-password',
    });
  });
});
