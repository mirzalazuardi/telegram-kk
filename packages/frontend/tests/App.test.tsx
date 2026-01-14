import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../src/App';

describe('App', () => {
  it('renders the app title', () => {
    render(<App />);
    expect(screen.getByText('Kartu Keluarga Management')).toBeInTheDocument();
  });

  it('renders welcome message', () => {
    render(<App />);
    expect(screen.getByText(/Welcome to District Resident Management System/i)).toBeInTheDocument();
  });
});
