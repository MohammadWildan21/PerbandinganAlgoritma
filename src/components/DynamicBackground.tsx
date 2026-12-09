import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  hue: 'blue' | 'purple' | 'cyan';
}

export function DynamicBackground() {
  const { theme, isDark } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [pointer, setPointer] = useState({ x: 50, y: 30, px: 0, py: 0 });
  const [scrollOffset, setScrollOffset] = useState(0);

  // Track subtle mouse spotlight and parallax without heavy re-renders
  useEffect(() => {
    let rafId = 0;
    const handlePointerMove = (e: PointerEvent) => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const w = window.innerWidth || 1;
        const h = window.innerHeight || 1;
        setPointer({
          x: (e.clientX / w) * 100,
          y: (e.clientY / h) * 100,
          px: (e.clientX / w - 0.5) * 24,
          py: (e.clientY / h - 0.5) * 24,
        });
      });
    };

    const handleScroll = () => {
      setScrollOffset(window.scrollY * 0.08);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Slow ambient particle field on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const count = Math.min(42, Math.max(20, Math.floor((width * height) / 38000)));
    const hues: Array<Particle['hue']> = ['blue', 'purple', 'cyan'];
    const particles: Particle[] = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.24,
      radius: 1.1 + Math.random() * 1.9,
      alpha: 0.22 + Math.random() * 0.42,
      hue: hues[idx % 3],
    }));

    const palette =
      theme === 'purple-galaxy'
        ? { blue: '168, 85, 247', purple: '236, 72, 153', cyan: '34, 211, 238' }
        : theme === 'midnight-blue'
          ? { blue: '59, 130, 246', purple: '56, 189, 248', cyan: '6, 182, 212' }
          : isDark
            ? { blue: '59, 130, 246', purple: '168, 85, 247', cyan: '34, 211, 238' }
            : { blue: '37, 99, 235', purple: '124, 58, 237', cyan: '8, 145, 178' };

    let animId = 0;

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;
        }

        const rgb = palette[p.hue];
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${isDark ? p.alpha : p.alpha * 0.45})`;
        ctx.fill();

        // Connect nearby nodes with subtle laboratory mesh lines
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 135) {
            const lineAlpha = (1 - dist / 135) * (isDark ? 0.1 : 0.06);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${palette.cyan}, ${lineAlpha})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      if (!prefersReducedMotion) {
        animId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [theme, isDark]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Base Animated Gradient Backdrop */}
      <div
        className="absolute inset-0 transition-colors duration-500"
        style={{
          background: `radial-gradient(circle at 18% 15%, var(--glow-a), transparent 48%),
                       radial-gradient(circle at 84% 22%, var(--glow-b), transparent 46%),
                       radial-gradient(circle at 52% 88%, var(--glow-c), transparent 52%),
                       var(--bg-base)`,
        }}
      />

      {/* Futuristic Tech Grid with gentle parallax */}
      <div
        className="lab-grid-bg absolute -inset-12 opacity-90 transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${-pointer.px * 0.35}px, ${-pointer.py * 0.35 - scrollOffset * 0.25}px, 0)`,
        }}
      />

      {/* Interactive Mouse-Following Neon Spotlight */}
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(520px circle at ${pointer.x}% ${pointer.y}%, var(--spotlight), transparent 68%)`,
        }}
      />

      {/* Glowing Floating Objects with Parallax */}
      <div
        className="float-slow absolute top-[12%] right-[12%] h-56 w-56 rounded-full blur-3xl"
        style={{
          background: 'var(--glow-a)',
          transform: `translate3d(${pointer.px * 0.6}px, ${pointer.py * 0.6}px, 0)`,
        }}
      />
      <div
        className="float-reverse absolute bottom-[10%] left-[18%] h-64 w-64 rounded-full blur-3xl"
        style={{
          background: 'var(--glow-b)',
          transform: `translate3d(${-pointer.px * 0.5}px, ${-pointer.py * 0.5}px, 0)`,
        }}
      />
      <div
        className="float-slow absolute top-[46%] left-[60%] hidden h-28 w-28 rotate-12 rounded-2xl border opacity-25 lg:block"
        style={{
          borderColor: 'var(--accent-cyan)',
          boxShadow: '0 0 36px var(--glow-c)',
        }}
      />

      {/* Ambient Particle Network Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Subtle Animated Noise Overlay */}
      <div className="noise-layer absolute -inset-8 opacity-65" />
    </div>
  );
}
