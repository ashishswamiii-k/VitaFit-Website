import '@testing-library/jest-dom/vitest';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { InteractiveBrewing } from '../client/src/components/InteractiveBrewing';
import { StackedPanel, StackedScrollGroup } from '../client/src/animations/StackedScrollGroup';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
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

  it('renders StackedScrollGroup with reduced-motion fallback without errors', () => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: (query: string) => ({
        matches: query.includes('prefers-reduced-motion'),
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }),
    });
    window.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };

    const { unmount } = render(
      <StackedScrollGroup>
        <StackedPanel index={0}><div>Hero Panel</div></StackedPanel>
        <StackedPanel index={1}><div>Collection Panel</div></StackedPanel>
      </StackedScrollGroup>
    );
    expect(screen.getByText('Hero Panel')).toBeInTheDocument();
    expect(screen.getByText('Collection Panel')).toBeInTheDocument();
    unmount();
  });

  it('keeps Hero sharp (0px blur, scale 1, opacity 0 shade) at initial load and blurs only on physical overlap', () => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: () => ({
        matches: false,
        media: '',
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }),
    });
    window.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };

    Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 900 });
    Object.defineProperty(window, 'scrollY', { writable: true, configurable: true, value: 0 });
    window.scrollTo = () => {};

    const { container, unmount } = render(
      <StackedScrollGroup>
        <StackedPanel index={0}><div>Hero Content</div></StackedPanel>
        <StackedPanel index={1}><div>Collection Content</div></StackedPanel>
      </StackedScrollGroup>
    );

    const panels = container.querySelectorAll<HTMLElement>('.vf-stack-panel');
    const heroPanel = panels[0];
    const collectionPanel = panels[1];
    const heroInner = heroPanel.querySelector<HTMLElement>('.vf-stack-inner')!;
    const heroShade = heroPanel.querySelector<HTMLElement>('.vf-stack-shade')!;
    const collectionInner = collectionPanel.querySelector<HTMLElement>('.vf-stack-inner')!;

    // Simulate initial load where Hero (600px) + Navbar (72px) leaves Collection visible below Hero at 672px (not overlapping)
    heroPanel.getBoundingClientRect = () =>
      ({ top: 72, bottom: 672, height: 600, left: 0, right: 1200, width: 1200, x: 0, y: 72, toJSON: () => ({}) }) as DOMRect;
    collectionPanel.getBoundingClientRect = () =>
      ({ top: 672, bottom: 1400, height: 728, left: 0, right: 1200, width: 1200, x: 0, y: 672, toJSON: () => ({}) }) as DOMRect;

    fireEvent.scroll(window);
    expect(heroInner.style.filter).toBe('');
    expect(heroInner.style.transform).toBe('');
    expect(heroShade.style.opacity).toBe('0');
    expect(collectionInner.style.filter).toBe('');

    // Simulate scrolling so Collection physically overlaps 300px of Hero (600px hero stuck at top 72px -> bottom 672px, incoming top 372px)
    Object.defineProperty(window, 'scrollY', { writable: true, configurable: true, value: 300 });
    collectionPanel.getBoundingClientRect = () =>
      ({ top: 372, bottom: 1100, height: 728, left: 0, right: 1200, width: 1200, x: 0, y: 372, toJSON: () => ({}) }) as DOMRect;
    ScrollTrigger.refresh();

    expect(heroInner.style.filter).toMatch(/^blur\(\d+\.\d+px\)$/);
    expect(heroInner.style.transform).toMatch(/^scale\(0\.9\d+\)$/);
    expect(Number(heroShade.style.opacity)).toBeGreaterThan(0);
    expect(collectionInner.style.filter).toBe('');

    // Scroll back to top (scrollY = 0) -> Hero completely restored to unblurred state
    Object.defineProperty(window, 'scrollY', { writable: true, configurable: true, value: 0 });
    collectionPanel.getBoundingClientRect = () =>
      ({ top: 672, bottom: 1400, height: 728, left: 0, right: 1200, width: 1200, x: 0, y: 672, toJSON: () => ({}) }) as DOMRect;
    fireEvent.scroll(window);

    expect(heroInner.style.filter).toBe('');
    expect(heroInner.style.transform).toBe('');
    expect(heroShade.style.opacity).toBe('0');
    unmount();
  });
});
