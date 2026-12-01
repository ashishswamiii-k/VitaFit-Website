import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const DEFAULT_NAVBAR_OFFSET = 72; // Matches sticky navbar height (h-18)
const OVERLAP_EPSILON = 1.5; // Subpixel tolerance so scrollY=0 never blurs

function getNavbarOffset(): number {
  if (typeof document === 'undefined') return DEFAULT_NAVBAR_OFFSET;
  const header = document.querySelector('header');
  const h = header ? Math.round(header.getBoundingClientRect().height) : 0;
  return h > 0 ? h : DEFAULT_NAVBAR_OFFSET;
}

function resetPanelVisual(panel: HTMLElement): void {
  const inner = panel.querySelector<HTMLElement>(':scope > .vf-stack-inner');
  const shade = panel.querySelector<HTMLElement>(':scope > .vf-stack-shade');
  if (inner) {
    inner.style.filter = '';
    inner.style.transform = '';
    inner.style.willChange = '';
    inner.style.transformOrigin = '';
  }
  if (shade) {
    shade.style.opacity = '0';
  }
  panel.style.pointerEvents = '';
}

function applyPairProgress(outgoing: HTMLElement, incoming: HTMLElement, navHeight: number): void {
  if (window.scrollY <= 0) {
    resetPanelVisual(outgoing);
    return;
  }

  const outRect = outgoing.getBoundingClientRect();
  const inRect = incoming.getBoundingClientRect();
  const rawOverlap = outRect.bottom - inRect.top;

  if (rawOverlap <= OVERLAP_EPSILON) {
    resetPanelVisual(outgoing);
    return;
  }

  const travel = Math.max(1, outRect.bottom - navHeight - OVERLAP_EPSILON);
  const progress = Math.min(1, Math.max(0, (rawOverlap - OVERLAP_EPSILON) / travel));

  if (progress <= 0) {
    resetPanelVisual(outgoing);
    return;
  }

  const inner = outgoing.querySelector<HTMLElement>(':scope > .vf-stack-inner');
  const shade = outgoing.querySelector<HTMLElement>(':scope > .vf-stack-shade');
  if (!inner || !shade) return;

  const isMobile = window.matchMedia('(max-width: 767px)').matches;
  const maxBlur = isMobile ? 6 : 12;
  const targetScale = isMobile ? 0.98 : 0.96;

  const blurPx = (progress * maxBlur).toFixed(2);
  const scaleVal = (1 - progress * (1 - targetScale)).toFixed(4);
  const shadeOpacity = (progress * 0.3).toFixed(3);

  inner.style.transformOrigin = 'center top';
  inner.style.willChange = progress < 1 ? 'transform, filter' : '';
  inner.style.transform = `scale(${scaleVal})`;
  inner.style.filter = `blur(${blurPx}px)`;
  shade.style.opacity = shadeOpacity;
  outgoing.style.pointerEvents = progress >= 0.96 ? 'none' : '';
}

/**
 * Coordinates Apple-style stacked section scroll reveals across direct `.vf-stack-panel` children:
 * - Outgoing section pins via CSS `position: sticky` (bottom-aligned for tall sections so nothing clips).
 * - Incoming section slides upward from the bottom at higher z-index with subtle depth shadow.
 * - Outgoing section blurs (0 -> 12px desktop / 6px mobile), scales (1 -> 0.96 / 0.98),
 *   and darkens (0 -> 30%) strictly based on actual physical overlap with the incoming section.
 */
export function StackedScrollGroup({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;

    gsap.registerPlugin(ScrollTrigger);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const panels = Array.from(container.querySelectorAll<HTMLElement>(':scope > .vf-stack-panel'));

    for (const panel of panels) {
      resetPanelVisual(panel);
    }

    if (panels.length < 2) return;

    if (prefersReduced) {
      for (const panel of panels) {
        panel.style.position = 'relative';
        panel.style.top = '0px';
      }
      return () => {
        for (const panel of panels) {
          resetPanelVisual(panel);
          panel.style.position = '';
          panel.style.top = '';
        }
      };
    }

    let navHeight = getNavbarOffset();
    const pairRanges = panels.slice(0, -1).map(() => ({ start: 0, end: 1 }));
    let rafId = 0;

    const syncAllPairs = () => {
      navHeight = getNavbarOffset();
      for (let i = 0; i < panels.length - 1; i++) {
        applyPairProgress(panels[i], panels[i + 1], navHeight);
      }
      resetPanelVisual(panels[panels.length - 1]);
    };

    const measureAndApplySticky = () => {
      const vh = window.innerHeight;
      navHeight = getNavbarOffset();
      const containerDocTop = container.getBoundingClientRect().top + window.scrollY;
      let cursorDocTop = containerDocTop;

      for (let i = 0; i < panels.length; i++) {
        const panel = panels[i];
        const height = panel.offsetHeight || panel.getBoundingClientRect().height;
        const available = vh - navHeight;
        const isLast = i === panels.length - 1;

        if (isLast) {
          panel.style.position = 'relative';
          panel.style.top = '0px';
        } else {
          const stickyTop = height <= available ? navHeight : Math.round(vh - height);
          panel.style.position = 'sticky';
          panel.style.top = `${stickyTop}px`;

          const startY = Math.max(0, Math.round(cursorDocTop - stickyTop));
          const nextDocTop = cursorDocTop + height;
          const endY = Math.max(startY + 1, Math.round(nextDocTop - navHeight));
          pairRanges[i] = { start: startY, end: endY };
        }

        cursorDocTop += height;
      }
    };

    measureAndApplySticky();
    syncAllPairs();

    const ctx = gsap.context(() => {
      for (let i = 0; i < panels.length - 1; i++) {
        ScrollTrigger.create({
          trigger: container,
          start: () => Math.max(0, pairRanges[i].start - 60),
          end: () => pairRanges[i].end + 60,
          invalidateOnRefresh: true,
          onUpdate: () => applyPairProgress(panels[i], panels[i + 1], navHeight),
          onRefresh: () => applyPairProgress(panels[i], panels[i + 1], navHeight),
          onEnter: () => applyPairProgress(panels[i], panels[i + 1], navHeight),
          onLeave: () => applyPairProgress(panels[i], panels[i + 1], navHeight),
          onEnterBack: () => applyPairProgress(panels[i], panels[i + 1], navHeight),
          onLeaveBack: () => syncAllPairs(),
        });
      }
    }, container);

    const scheduleLayoutRefresh = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        measureAndApplySticky();
        ScrollTrigger.refresh();
        syncAllPairs();
      });
    };

    const onWindowScroll = () => {
      if (window.scrollY <= 2) {
        syncAllPairs();
      }
    };

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleLayoutRefresh) : null;
    if (ro) {
      for (const panel of panels) ro.observe(panel);
    }
    window.addEventListener('resize', scheduleLayoutRefresh, { passive: true });
    window.addEventListener('scroll', onWindowScroll, { passive: true });
    ScrollTrigger.addEventListener('scrollEnd', syncAllPairs);
    ScrollTrigger.addEventListener('refresh', syncAllPairs);
    scheduleLayoutRefresh();

    let cancelled = false;
    document.fonts?.ready?.then(() => {
      if (!cancelled) scheduleLayoutRefresh();
    });

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      ScrollTrigger.removeEventListener('scrollEnd', syncAllPairs);
      ScrollTrigger.removeEventListener('refresh', syncAllPairs);
      ctx.revert();
      ro?.disconnect();
      window.removeEventListener('resize', scheduleLayoutRefresh);
      window.removeEventListener('scroll', onWindowScroll);
      for (const panel of panels) {
        resetPanelVisual(panel);
        panel.style.position = '';
        panel.style.top = '';
      }
    };
  }, []);

  return (
    <div ref={containerRef} className="relative">
      {children}
    </div>
  );
}

export function StackedPanel({
  index,
  surfaceClass = 'bg-[var(--vf-ivory)]',
  shadow = true,
  children,
}: {
  index: number;
  surfaceClass?: string;
  shadow?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`vf-stack-panel relative ${surfaceClass} ${
        shadow && index > 0 ? 'shadow-[0_-22px_55px_rgba(15,38,26,0.18)]' : ''
      }`}
      style={{ zIndex: index + 1 }}
    >
      <div className="vf-stack-inner">{children}</div>
      <div
        aria-hidden="true"
        className="vf-stack-shade pointer-events-none absolute inset-0 bg-[#0F261A] opacity-0"
      />
    </div>
  );
}
