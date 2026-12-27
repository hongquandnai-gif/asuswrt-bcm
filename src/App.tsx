import { useEffect, useState } from 'react';
import {
  Cpu,
  FileCode2,
  HardDriveDownload,
  Menu,
  Moon,
  Radio,
  Sun,
  Terminal,
  Wrench,
  X,
} from 'lucide-react';
import { BUILD_CHECKLIST } from './data/guideData';
import {
  DEFAULT_FIRMWARE_CONFIG,
  type FirmwareConfig,
} from './utils/firmwareBuilder';
import { OverviewSection } from './components/OverviewSection';
import { EnvironmentSection } from './components/EnvironmentSection';
import { SourcePortingSection } from './components/SourcePortingSection';
import { FemGeneratorSection } from './components/FemGeneratorSection';
import { FlashingSection } from './components/FlashingSection';
import { TroubleshootingSection } from './components/TroubleshootingSection';

type SectionId =
  | 'overview'
  | 'environment'
  | 'source'
  | 'generator'
  | 'flashing'
  | 'troubleshooting';

interface NavItem {
  id: SectionId;
  label: string;
  shortStep: string;
  icon: typeof Cpu;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Tổng quan phần cứng', shortStep: '00', icon: Cpu },
  { id: 'environment', label: 'Chuẩn bị môi trường', shortStep: '01', icon: Terminal },
  { id: 'source', label: 'Cấu hình mã nguồn', shortStep: '02', icon: FileCode2 },
  { id: 'generator', label: 'Tinh chỉnh FEM SKY85755', shortStep: '03', icon: Radio },
  { id: 'flashing', label: 'Biên dịch & Nạp ROM', shortStep: '04', icon: HardDriveDownload },
  { id: 'troubleshooting', label: 'Xử lý lỗi thường gặp', shortStep: '05', icon: Wrench },
];

const STORAGE_KEYS = {
  checklist: 'ty6201_guide_checklist_v1',
  config: 'ty6201_guide_config_v1',
  theme: 'ty6201_guide_theme_v1',
};

function loadSavedChecklist(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.checklist);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function loadSavedConfig(): FirmwareConfig {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.config);
    if (!raw) return DEFAULT_FIRMWARE_CONFIG;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_FIRMWARE_CONFIG, ...parsed, fem5g: 'SKY85755-11' };
  } catch {
    return DEFAULT_FIRMWARE_CONFIG;
  }
}

function loadSavedTheme(): 'light' | 'dark' {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.theme);
    if (raw === 'dark' || raw === 'light') return raw;
  } catch {
    // ignore storage errors
  }
  return 'light';
}

export function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<string[]>(loadSavedChecklist);
  const [config, setConfig] = useState<FirmwareConfig>(loadSavedConfig);
  const [theme, setTheme] = useState<'light' | 'dark'>(loadSavedTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.checklist, JSON.stringify(completedSteps));
    } catch {
      // ignore
    }
  }, [completedSteps]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(config));
    } catch {
      // ignore
    }
  }, [config]);

  const handleNavigate = (section: string) => {
    if (NAV_ITEMS.some((item) => item.id === section)) {
      setActiveSection(section as SectionId);
      setMobileNavOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleToggleStep = (stepId: string) => {
    setCompletedSteps((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId]
    );
  };

  const handleUpdateConfig = (patch: Partial<FirmwareConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const activeNavItem = NAV_ITEMS.find((item) => item.id === activeSection) ?? NAV_ITEMS[0];
  const progressPct = Math.round((completedSteps.length / BUILD_CHECKLIST.length) * 100);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Mobile Drawer Backdrop */}
      {mobileNavOpen ? (
        <button
          type="button"
          aria-label="Đóng thanh điều hướng"
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden"
        />
      ) : null}

      <div className="flex min-h-screen">
        {/* Left Navigation Sidebar (280px on desktop) */}
        <aside
          aria-label="Điều hướng tài liệu"
          className={`fixed inset-y-0 left-0 z-40 flex w-[280px] shrink-0 flex-col border-r border-slate-200 bg-white lg:sticky lg:top-0 lg:h-screen lg:visible lg:translate-x-0 lg:pointer-events-auto dark:border-slate-800 dark:bg-slate-900 ${
            mobileNavOpen
              ? 'visible translate-x-0 pointer-events-auto transition-transform duration-200'
              : 'invisible -translate-x-full pointer-events-none'
          }`}
        >
          <div className="flex h-14 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
            <a
              href="#overview"
              onClick={(e) => {
                e.preventDefault();
                handleNavigate('overview');
              }}
              className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-slate-50"
            >
              TY6201 BCM Guide
            </a>
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Đóng menu"
              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[13.5px] font-medium whitespace-nowrap ${
                    isActive
                      ? 'bg-blue-50 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-slate-50'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                  <span className="ml-auto font-mono text-[11px] opacity-60 tabular-nums">
                    {item.shortStep}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Compact Checklist Progress Summary in Sidebar */}
          <div className="border-t border-slate-200 p-4 dark:border-slate-800">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-600 dark:text-slate-300">
                  Tiến độ chuẩn bị
                </span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                  {completedSteps.length}/{BUILD_CHECKLIST.length}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-blue-700 transition-all duration-200 dark:bg-blue-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Cấu hình: BCM6755 · {config.ramMB}MB · {config.region}
              </p>
            </div>
          </div>
        </aside>

        {/* Main Workspace Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Bar (Contextual Breadcrumb + 1 Primary Action + Theme Switch) */}
          <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-slate-900/95">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Mở menu điều hướng"
                className="rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="flex min-w-0 items-center gap-2 text-sm">
                <span className="hidden text-slate-500 sm:inline dark:text-slate-400 whitespace-nowrap">
                  asuswrt-bcm / TY6201
                </span>
                <span aria-hidden="true" className="hidden text-slate-300 sm:inline dark:text-slate-700">
                  /
                </span>
                <span className="truncate font-medium text-slate-900 dark:text-slate-100">
                  {activeNavItem.label}
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
                aria-label={theme === 'light' ? 'Chuyển sang giao diện tối' : 'Chuyển sang giao diện sáng'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {theme === 'light' ? (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Sun className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('generator')}
                className="rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                Tạo script build
              </button>
            </div>
          </header>

          {/* Main Content Viewport */}
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-10">
            {activeSection === 'overview' ? (
              <OverviewSection onNavigate={handleNavigate} />
            ) : null}
            {activeSection === 'environment' ? (
              <EnvironmentSection
                buildMethod={config.buildMethod}
                onChangeBuildMethod={(method) => handleUpdateConfig({ buildMethod: method })}
                completedIds={completedSteps}
                onToggleStep={handleToggleStep}
                onResetChecklist={() => setCompletedSteps([])}
              />
            ) : null}
            {activeSection === 'source' ? (
              <SourcePortingSection
                config={config}
                onUpdateConfig={handleUpdateConfig}
              />
            ) : null}
            {activeSection === 'generator' ? (
              <FemGeneratorSection
                config={config}
                onUpdateConfig={handleUpdateConfig}
                onResetConfig={() => setConfig(DEFAULT_FIRMWARE_CONFIG)}
              />
            ) : null}
            {activeSection === 'flashing' ? <FlashingSection /> : null}
            {activeSection === 'troubleshooting' ? <TroubleshootingSection /> : null}
          </main>

          {/* Quiet Minimal Footer */}
          <footer className="border-t border-slate-200 bg-white px-4 py-5 text-xs text-slate-500 sm:px-6 lg:px-10 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
              <p>
                Tài liệu kỹ thuật xây dựng firmware Tianyi TY6201_BCM dựa trên mã nguồn SWRT-dev/asuswrt-bcm.
              </p>
              <p className="font-mono">
                SDK: src-rt-5.02axhnd.675x · BCM6755 · 512MB RAM · SKY85755-11
              </p>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}

export default App;
