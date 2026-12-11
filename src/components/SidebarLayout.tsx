import React, { useState } from 'react';
import type { PageId } from '../types';

interface SidebarLayoutProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  timetableBlockCount: number;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: PageId; label: string; icon: string; isAi?: boolean }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'subjects', label: 'My Subjects', icon: 'menu_book' },
  { id: 'ai-timetable', label: 'AI Timetable', icon: 'auto_awesome', isAi: true },
  { id: 'daily-tasks', label: 'Daily Tasks', icon: 'task_alt' },
  { id: 'progress-tracker', label: 'Progress Tracker', icon: 'trending_up' },
  { id: 'exam-countdown', label: 'Exam Countdown', icon: 'event_upcoming' },
];

export const SidebarLayout: React.FC<SidebarLayoutProps> = ({
  activePage,
  onNavigate,
  timetableBlockCount,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (page: PageId) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface text-on-surface">
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-on-surface/40 z-30 lg:hidden"
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        aria-label="Primary navigation"
        className={`fixed inset-y-0 left-0 z-40 w-64 min-h-screen bg-surface-container-lowest border-r border-outline-variant flex flex-col justify-between p-gutter-lg transform transition-transform duration-200 ease-out lg:translate-x-0 lg:static lg:shrink-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col gap-gutter-xl">
          <div className="flex items-center justify-between gap-gutter-sm">
            <button
              type="button"
              onClick={() => handleSelect('dashboard')}
              className="flex items-center gap-gutter-sm text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded-stitch"
            >
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-primary text-on-primary shrink-0">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  school
                </span>
              </span>
              <span className="flex flex-col">
                <span className="font-headline text-title-lg text-on-surface leading-none">
                  SmartStudy
                </span>
                <span className="font-label text-label-md text-secondary">AI Study Planner</span>
              </span>
            </button>
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setMobileOpen(false)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-stitch text-on-surface-variant hover:bg-surface-container-low"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          <nav aria-label="Main menu">
            <ul className="flex flex-col gap-gutter-xs">
              {NAV_ITEMS.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`w-full flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm rounded-stitch font-label text-label-lg transition-colors duration-150 whitespace-nowrap ${
                        isActive
                          ? 'bg-primary-soft text-on-primary-soft'
                          : item.isAi
                            ? 'text-on-surface-variant hover:bg-secondary-soft hover:text-on-secondary-soft'
                            : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                      }`}
                    >
                      <span className="flex items-center gap-gutter-sm">
                        <span
                          className={`material-symbols-outlined text-title-lg ${
                            item.isAi
                              ? isActive
                                ? 'text-primary'
                                : 'text-secondary'
                              : ''
                          }`}
                          aria-hidden="true"
                        >
                          {item.icon}
                        </span>
                        <span>{item.label}</span>
                      </span>
                      {item.isAi && (
                        <span className="inline-flex items-center justify-center min-w-6 h-6 px-gutter-xs rounded-full bg-secondary-soft text-on-secondary-soft font-label text-label-md tabular-nums">
                          {timetableBlockCount}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <div className="pt-gutter-md border-t border-outline-variant flex items-center gap-gutter-sm">
          <div className="w-10 h-10 rounded-full bg-secondary-soft text-on-secondary-soft flex items-center justify-center font-label text-label-lg shrink-0">
            SK
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-label text-label-lg text-on-surface truncate">Sanjay Kumar</span>
            <span className="font-body text-body-md text-on-surface-variant truncate">
              B.Tech CSE · Sem 3
            </span>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-20 bg-surface-container-lowest border-b border-outline-variant px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
              className="inline-flex items-center justify-center w-10 h-10 rounded-stitch bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:bg-surface-container-low"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                menu
              </span>
            </button>
            <span className="font-headline text-title-lg text-on-surface">SmartStudy</span>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span className="w-9 h-9 rounded-full bg-secondary-soft text-on-secondary-soft flex items-center justify-center font-label text-label-md">
              SK
            </span>
          </div>
        </header>

        <main className="flex-1 w-full max-w-7xl mx-auto p-gutter-md md:p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg">
          {children}
        </main>
      </div>
    </div>
  );
};
