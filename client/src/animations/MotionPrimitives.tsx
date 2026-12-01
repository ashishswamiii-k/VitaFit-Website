import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export function EditorialReveal({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function TiltFrame({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const prefersReduced = useReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType !== 'mouse' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 7, ry: x * 7 });
  };

  const reset = () => setTilt({ rx: 0, ry: 0 });

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      style={
        prefersReduced
          ? undefined
          : {
              transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transition: 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)',
            }
      }
      className={className}
    >
      {children}
    </div>
  );
}

export function MagneticButton({
  children,
  className = '',
  onClick,
  type = 'button',
  disabled = false,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const ref = useRef<HTMLButtonElement>(null);

  const onMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (prefersReduced || disabled || e.pointerType !== 'mouse' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
    const dy = (e.clientY - (r.top + r.height / 2)) * 0.16;
    setOffset({ x: dx, y: dy });
  };

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onPointerMove={onMove}
      onPointerLeave={() => setOffset({ x: 0, y: 0 })}
      style={
        prefersReduced
          ? undefined
          : {
              transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
              transition: 'transform 0.18s ease-out, background-color 0.2s, border-color 0.2s',
            }
      }
      className={className}
    >
      {children}
    </button>
  );
}

export function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof CSS !== 'undefined' && CSS.supports && CSS.supports('animation-timeline', 'scroll()')) {
      return;
    }
    const onScroll = () => {
      if (!barRef.current) return;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      barRef.current.style.transform = `scaleX(${ratio})`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      className="vf-scroll-progress fixed top-0 left-0 right-0 z-[100] h-[3px] bg-gradient-to-r from-[#12382A] via-[#B99A56] to-[#82977B] origin-left"
    />
  );
}

export function OpeningIntroSplash() {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    return sessionStorage.getItem('vitafit_intro_seen') !== '1';
  });

  useEffect(() => {
    if (!visible) return;
    if (prefersReduced) {
      sessionStorage.setItem('vitafit_intro_seen', '1');
      setVisible(false);
      return;
    }
    const timer = setTimeout(() => {
      sessionStorage.setItem('vitafit_intro_seen', '1');
      setVisible(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, [visible, prefersReduced]);

  if (!visible) return null;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ delay: 1.15, duration: 0.35 }}
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#0F261A] text-[#F7F4EB]"
      aria-live="polite"
    >
      <motion.div
        initial={{ scale: 0.86, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center gap-4 text-center px-6"
      >
        <img
          src="/images/original/vitafit-logo.jpg"
          alt="Original VitaFit Est. 2023 crest"
          className="w-28 h-28 rounded-full object-cover border-2 border-[#B99A56] shadow-2xl"
        />
        <p className="font-serif-editorial text-3xl tracking-wide text-[#F7F4EB]">
          Vita<span className="text-[#B99A56]">Fit</span>
        </p>
        <p className="text-xs uppercase tracking-[0.28em] text-[#82977B]">
          Wellness rooted in tradition, designed for today
        </p>
        <button
          type="button"
          onClick={() => {
            sessionStorage.setItem('vitafit_intro_seen', '1');
            setVisible(false);
          }}
          className="mt-2 text-xs text-[#B99A56] underline underline-offset-4"
        >
          Skip intro
        </button>
      </motion.div>
    </motion.div>
  );
}

export function SkeletonCard() {
  return (
    <div className="vf-card p-6 animate-pulse space-y-4" aria-hidden="true">
      <div className="h-44 rounded-xl bg-[#82977B]/20" />
      <div className="h-5 w-2/3 rounded bg-[#82977B]/20" />
      <div className="h-4 w-full rounded bg-[#82977B]/15" />
      <div className="h-4 w-4/5 rounded bg-[#82977B]/15" />
    </div>
  );
}
