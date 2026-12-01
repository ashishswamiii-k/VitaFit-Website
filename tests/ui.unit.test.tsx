import '@testing-library/jest-dom/vitest';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { InteractiveBrewing } from '../client/src/components/InteractiveBrewing';
import { formatPaise, formatPaiseExact, renderSafeMarkdown } from '../client/src/utilities/format';

describe('VitaFit UI & Formatting Units', () => {
  it('formats paise safely and shows Pending Pricing for zero-paise unapproved items', () => {
    expect(formatPaise(0)).toBe('Pending Pricing');
    expect(formatPaise(14900)).toContain('149');
    expect(formatPaiseExact(4950)).toContain('49.5');
  });

  it('sanitizes unsafe HTML scripts from journal markdown', () => {
    const rendered = renderSafeMarkdown('Hello <script>alert(1)</script> **VitaFit**');
    expect(rendered).not.toContain('<script>');
    expect(rendered).toContain('<strong>VitaFit</strong>');
  });

  it('renders InteractiveBrewing offline demo and switches between Shwas and Aarogya', () => {
    render(<InteractiveBrewing />);
    expect(screen.getByText(/From Raw Botanicals to One Simple Steep/i)).toBeInTheDocument();
    expect(screen.getByText(/02:30/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /VitaFit Aarogya/i }));
    expect(screen.getByText(/Aarogya \(8-Ingredient Proposed Blend\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Start Brewing Demo/i }));
    expect(screen.getByRole('button', { name: /Pause/i })).toBeInTheDocument();
  });
});
