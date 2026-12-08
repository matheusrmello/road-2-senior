import type { ReactNode } from 'react';
import {
  Briefcase,
  ClipboardCheck,
  Download,
  Flame,
  FolderGit2,
  LayoutDashboard,
  Map,
  Moon,
  Settings,
  Sun,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { NavTab, ThemeMode } from '../types';

export interface NavItemConfig {
  id: NavTab;
  label: string;
  mobileLabel: string;
}

export const NAV_ITEMS: NavItemConfig[] = [
  { id: 'dashboard', label: 'Visão Geral', mobileLabel: 'Início' },
  { id: 'roadmap', label: 'Roadmap', mobileLabel: 'Roadmap' },
  { id: 'projects', label: 'Projetos', mobileLabel: 'Projetos' },
  { id: 'firetest', label: 'Teste de Fogo', mobileLabel: 'Fogo' },
  { id: 'quiz', label: 'Questionários', mobileLabel: 'Quiz' },
  { id: 'career', label: 'Carreira & ADRs', mobileLabel: 'Carreira' },
];

export interface LayoutProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  isOnline: boolean;
  canInstall: boolean;
  onInstall: () => void;
  globalProgressPct?: number;
  currentWeekHoursLabel?: string;
  sidebarSlot?: ReactNode;
  headerAction?: ReactNode;
  children: ReactNode;
}

function renderTabIcon(tab: NavTab, size: number): ReactNode {
  switch (tab) {
    case 'dashboard':
      return <LayoutDashboard size={size} aria-hidden="true" />;
    case 'roadmap':
      return <Map size={size} aria-hidden="true" />;
    case 'projects':
      return <FolderGit2 size={size} aria-hidden="true" />;
    case 'firetest':
      return <Flame size={size} aria-hidden="true" />;
    case 'quiz':
      return <ClipboardCheck size={size} aria-hidden="true" />;
    case 'career':
      return <Briefcase size={size} aria-hidden="true" />;
  }
}

export function Layout({
  activeTab,
  onTabChange,
  theme,
  onToggleTheme,
  onOpenSettings,
  isOnline,
  canInstall,
  onInstall,
  globalProgressPct,
  currentWeekHoursLabel,
  sidebarSlot,
  headerAction,
  children,
}: LayoutProps) {
  const activeItem =
    NAV_ITEMS.find((item) => item.id === activeTab) ?? NAV_ITEMS[0];

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Navegação principal">
        <div className="sidebar-brand">
          <div className="brand-mark" aria-hidden="true">
            R2S&gt;
          </div>
          <div>
            <div className="brand-title">Road to Senior</div>
            <div className="brand-subtitle">terminal-ops · aws/k8s</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const isActive = item.id === activeTab;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
                onClick={() => onTabChange(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                {renderTabIcon(item.id, 18)}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-slot">
          {sidebarSlot}

          {(globalProgressPct !== undefined ||
            currentWeekHoursLabel !== undefined) && (
            <div className="sidebar-footer">
              {globalProgressPct !== undefined && (
                <>
                  <div className="row-between text-xs">
                    <span className="muted">Trilha 72 sem</span>
                    <span className="mono">{globalProgressPct}%</span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.min(100, Math.max(0, globalProgressPct))}%`,
                      }}
                    />
                  </div>
                </>
              )}
              {currentWeekHoursLabel && (
                <div className="row-between text-xs">
                  <span className="muted">Semana atual</span>
                  <span className="mono">{currentWeekHoursLabel}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </aside>

      <div className="main-area">
        <header className="top-header">
          <div className="header-left">
            <div className="header-mobile-brand">
              <div className="brand-mark" aria-hidden="true">
                R2S&gt;
              </div>
              <span className="brand-title">{activeItem.label}</span>
            </div>
            <h1 className="header-page-title">{activeItem.label}</h1>
            <span
              className="cli-breadcrumb"
              title={`$ road-to-senior --view=${activeTab}`}
            >
              $ road-to-senior --view={activeTab}
            </span>
            <span
              className={`badge ${isOnline ? 'badge-success' : 'badge-warning'}`}
              title={
                isOnline
                  ? 'Conectado — sincronização local ativa'
                  : 'Modo offline — dados salvos localmente'
              }
            >
              {isOnline ? (
                <Wifi size={12} aria-hidden="true" />
              ) : (
                <WifiOff size={12} aria-hidden="true" />
              )}
              <span>{isOnline ? 'Online' : 'Offline'}</span>
            </span>
          </div>

          <div className="header-actions">
            {canInstall && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={onInstall}
                aria-label="Instalar aplicativo"
              >
                <Download size={15} aria-hidden="true" />
                <span>Instalar App</span>
              </button>
            )}

            {headerAction}

            <button
              type="button"
              className="btn btn-ghost btn-icon"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark' ? 'Alternar para tema claro' : 'Alternar para tema escuro'
              }
              title={theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
            >
              {theme === 'dark' ? (
                <Sun size={18} aria-hidden="true" />
              ) : (
                <Moon size={18} aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onOpenSettings}
              aria-label="Abrir configurações e backup"
            >
              <Settings size={16} aria-hidden="true" />
              <span className="hide-xs">Backup</span>
            </button>
          </div>
        </header>

        <main className="main-content">{children}</main>
      </div>

      <nav className="bottom-nav" aria-label="Navegação mobile">
        {NAV_ITEMS.map((item) => {
          const isActive = item.id === activeTab;
          return (
            <button
              key={item.id}
              type="button"
              className={`bottom-nav-btn ${isActive ? 'bottom-nav-btn-active' : ''}`}
              onClick={() => onTabChange(item.id)}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
            >
              {renderTabIcon(item.id, 18)}
              <span>{item.mobileLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
