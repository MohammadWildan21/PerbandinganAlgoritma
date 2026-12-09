import { useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Cpu,
  Gift,
  LayoutDashboard,
  Menu,
  Palette,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { THEME_OPTIONS, ThemeId, useTheme } from '../context/ThemeContext';

const LOGO_SRC = '/assets/aistudio/Neon_D-Flow_Network_Icon_5355695e.png';

export type PageId =
  | 'dashboard'
  | 'theory'
  | 'visualization'
  | 'comparison'
  | 'simulation'
  | 'complexity'
  | 'conclusion';

export interface NavItem {
  id: PageId;
  label: string;
  subtitle: string;
  icon: typeof LayoutDashboard;
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    subtitle: 'Ringkasan Lab',
    icon: LayoutDashboard,
  },
  {
    id: 'theory',
    label: 'Theory & Concept',
    subtitle: 'Teori & Rumus',
    icon: BookOpen,
  },
  {
    id: 'visualization',
    label: 'Algorithm Visualization',
    subtitle: '6 Algoritma Interaktif',
    icon: Cpu,
  },
  {
    id: 'comparison',
    label: 'Algorithm Comparison',
    subtitle: 'Benchmark & Grafik',
    icon: BarChart3,
  },
  {
    id: 'simulation',
    label: 'Secret Santa Simulation',
    subtitle: 'Undian & Monte Carlo',
    icon: Gift,
  },
  {
    id: 'complexity',
    label: 'Complexity Analysis',
    subtitle: 'Pertumbuhan & Memori',
    icon: Activity,
  },
  {
    id: 'conclusion',
    label: 'Conclusion',
    subtitle: 'Kesimpulan Penelitian',
    icon: CheckCircle2,
  },
];

interface NavigationProps {
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
}

function ThemeSelector({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);

  const current = THEME_OPTIONS.find((t) => t.id === theme) ?? THEME_OPTIONS[0];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="glass-subtle flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors hover:border-[var(--border-accent)]"
        aria-label="Pilih tema tampilan"
        aria-expanded={open}
      >
        <span className="flex items-center gap-2">
          <Palette className="h-4 w-4 text-[var(--accent-cyan)]" aria-hidden="true" />
          {!compact && <span className="text-[var(--text-primary)]">{current.label}</span>}
        </span>
        <span className="flex items-center gap-1" aria-hidden="true">
          {current.swatch.map((color, idx) => (
            <span
              key={idx}
              className="h-2.5 w-2.5 rounded-full border border-white/25"
              style={{ backgroundColor: color }}
            />
          ))}
        </span>
      </button>

      {open && (
        <div
          className="glass-panel absolute right-0 z-50 mt-2 w-56 rounded-2xl p-2 shadow-2xl"
          role="menu"
          aria-label="Opsi Tema"
        >
          <p className="px-2.5 py-1.5 text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
            Tema Laboratorium
          </p>
          <div className="space-y-1">
            {THEME_OPTIONS.map((opt) => {
              const selected = opt.id === theme;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setTheme(opt.id as ThemeId);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium transition-colors ${
                    selected
                      ? 'bg-[var(--accent-primary)]/20 text-[var(--text-primary)] ring-1 ring-[var(--border-accent)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <span>{opt.label}</span>
                  <span className="flex items-center gap-1" aria-hidden="true">
                    {opt.swatch.map((c, idx) => (
                      <span
                        key={idx}
                        className="h-2.5 w-2.5 rounded-full border border-black/20 dark:border-white/25"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function Navigation({ activePage, onSelectPage }: NavigationProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavigate = (page: PageId) => {
    onSelectPage(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside
        className="glass-panel fixed inset-y-0 left-0 z-30 hidden w-72 flex-col justify-between border-r border-[var(--border-subtle)] p-5 lg:flex"
        aria-label="Navigasi utama"
      >
        <div>
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="mb-7 flex w-full items-center gap-3 rounded-2xl p-2 text-left transition-transform hover:scale-[1.01]"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-accent)]/60 bg-[var(--bg-base)]/80 p-1 shadow-lg shadow-blue-500/20">
              <img
                src={LOGO_SRC}
                alt="Logo DERANGEMENT LAB"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <div className="font-display text-base font-extrabold tracking-wide text-[var(--text-primary)]">
                DERANGEMENT LAB
              </div>
              <div className="text-[11px] leading-tight text-[var(--text-muted)]">
                Explore. Visualize. Understand Algorithms.
              </div>
            </div>
          </button>

          {/* Menu Items */}
          <nav className="space-y-1.5" aria-label="Menu Bagian">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`group relative flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition-all ${
                    isActive
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavIndicator"
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-[var(--accent-primary)]/20 via-[var(--accent-cyan)]/10 to-[var(--accent-secondary)]/15 ring-1 ring-[var(--border-accent)]"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    />
                  )}
                  <Icon
                    className={`relative z-10 h-4.5 w-4.5 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                      isActive ? 'text-[var(--accent-cyan)]' : 'text-[var(--text-muted)]'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="relative z-10 min-w-0">
                    <div className="truncate text-sm font-semibold">{item.label}</div>
                    <div className="truncate text-[11px] text-[var(--text-muted)]">
                      {item.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Theme Switcher */}
        <div className="space-y-3 pt-4">
          <div className="border-t border-[var(--border-subtle)] pt-4">
            <div className="mb-2 text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
              Pengaturan Tema
            </div>
            <ThemeSelector />
          </div>
          <div className="glass-subtle rounded-xl p-3 text-[11px] leading-relaxed text-[var(--text-muted)]">
            Subfaktorial <span className="font-mono text-[var(--accent-cyan)]">!n</span> untuk kasus
            pertukaran kado Secret Santa tanpa titik tetap.
          </div>
        </div>
      </aside>

      {/* Mobile / Tablet Top Header */}
      <header className="glass-panel sticky top-0 z-40 flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3 lg:hidden">
        <button
          type="button"
          onClick={() => handleNavigate('dashboard')}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--border-accent)]/60 bg-[var(--bg-base)]/80 p-0.5 shadow-md">
            <img
              src={LOGO_SRC}
              alt="Logo DERANGEMENT LAB"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <div className="font-display text-sm font-extrabold tracking-wide text-[var(--text-primary)]">
              DERANGEMENT LAB
            </div>
            <div className="text-[10px] text-[var(--text-muted)]">
              {NAV_ITEMS.find((i) => i.id === activePage)?.label}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <ThemeSelector compact />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="glass-subtle flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-primary)]"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi mobile"
        >
          <div className="glass-panel flex h-full w-72 max-w-[85vw] flex-col justify-between p-5 shadow-2xl">
            <div>
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--border-accent)]/60 bg-[var(--bg-base)]/80 p-0.5 shadow-md">
                    <img
                      src={LOGO_SRC}
                      alt="Logo DERANGEMENT LAB"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="font-display text-base font-extrabold text-[var(--text-primary)]">
                    DERANGEMENT LAB
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="glass-subtle flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-primary)]"
                  aria-label="Tutup menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="space-y-1.5">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavigate(item.id)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                        isActive
                          ? 'bg-[var(--accent-primary)]/20 text-[var(--text-primary)] ring-1 ring-[var(--border-accent)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                      }`}
                    >
                      <Icon
                        className={`h-4.5 w-4.5 ${
                          isActive ? 'text-[var(--accent-cyan)]' : 'text-[var(--text-muted)]'
                        }`}
                        aria-hidden="true"
                      />
                      <div>
                        <div className="text-sm font-semibold">{item.label}</div>
                        <div className="text-[11px] text-[var(--text-muted)]">{item.subtitle}</div>
                      </div>
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="border-t border-[var(--border-subtle)] pt-4">
              <div className="mb-2 text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                Tema
              </div>
              <ThemeSelector />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
