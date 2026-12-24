import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { NotAuthorized } from '../../src/components/shared/NotAuthorized';

describe('NotAuthorized', () => {
  it('renders message + missing permission', () => {
    render(<NotAuthorized missingPermission="PLATFORM_ADMIN" />);
    expect(screen.getByText(/Missing permission/i)).toBeInTheDocument();
    expect(screen.getByText(/PLATFORM_ADMIN/)).toBeInTheDocument();
  });
});
