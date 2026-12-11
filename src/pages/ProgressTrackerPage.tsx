import React, { useState } from 'react';
import type { DailyTask, Subject } from '../types';

interface ProgressTrackerPageProps {
  subjects: Subject[];
  tasks: DailyTask[];
}

const WEEK_DATA = {
  this: {
    total: '28.5 hrs',
    delta: '+3.2 hrs',
    peak: 'Saturday (5.0 hrs)',
    hours: [4.2, 3.8, 4.5, 4.0, 4.5, 5.0, 2.5],
  },
  last: {
    total: '25.3 hrs',
    delta: '+1.8 hrs',
    peak: 'Saturday (4.5 hrs)',
    hours: [3.5, 3.2, 4.0, 3.8, 3.8, 4.5, 2.5],
  },
};

const DAYS_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const MONTHLY_WEEKS = [
  {
    label: 'Week 1',
    hours: '24.0 hrs',
    accent: 'text-primary',
    cells: [
      { cls: 'bg-primary-soft', tip: '3.0 hrs' },
      { cls: 'bg-primary', tip: '4.0 hrs' },
      { cls: 'bg-primary-soft', tip: '3.5 hrs' },
      { cls: 'bg-primary', tip: '4.5 hrs' },
      { cls: 'bg-primary-soft', tip: '3.0 hrs' },
      { cls: 'bg-secondary', tip: '4.0 hrs' },
      { cls: 'bg-surface-container', tip: '2.0 hrs' },
    ],
  },
  {
    label: 'Week 2',
    hours: '27.5 hrs',
    accent: 'text-primary',
    cells: [
      { cls: 'bg-primary', tip: '4.0 hrs' },
      { cls: 'bg-primary', tip: '4.5 hrs' },
      { cls: 'bg-primary-soft', tip: '3.5 hrs' },
      { cls: 'bg-primary', tip: '4.0 hrs' },
      { cls: 'bg-primary', tip: '4.5 hrs' },
      { cls: 'bg-secondary', tip: '5.0 hrs' },
      { cls: 'bg-secondary-soft', tip: '2.0 hrs' },
    ],
  },
  {
    label: 'Week 3',
    hours: '28.5 hrs',
    accent: 'text-primary',
    cells: [
      { cls: 'bg-primary', tip: '4.2 hrs' },
      { cls: 'bg-primary-soft', tip: '3.8 hrs' },
      { cls: 'bg-primary', tip: '4.5 hrs' },
      { cls: 'bg-primary', tip: '4.0 hrs' },
      { cls: 'bg-primary', tip: '4.5 hrs' },
      { cls: 'bg-secondary', tip: '5.0 hrs' },
      { cls: 'bg-secondary-soft', tip: '2.5 hrs' },
    ],
  },
  {
    label: 'Week 4 (Current)',
    hours: '28.5 hrs',
    accent: 'text-secondary',
    cells: [
      { cls: 'bg-primary', tip: '4.2 hrs' },
      { cls: 'bg-primary-soft', tip: '3.8 hrs' },
      { cls: 'bg-primary', tip: '4.5 hrs' },
      { cls: 'bg-primary', tip: '4.0 hrs' },
      { cls: 'bg-primary', tip: '4.5 hrs' },
      { cls: 'bg-secondary', tip: '5.0 hrs' },
      { cls: 'bg-secondary-soft', tip: '2.5 hrs' },
    ],
  },
];

export const ProgressTrackerPage: React.FC<ProgressTrackerPageProps> = ({
  subjects,
  tasks,
}) => {
  const [selectedWeek, setSelectedWeek] = useState<'this' | 'last'>('this');
  const activeWeek = WEEK_DATA[selectedWeek];

  const totalUnits = subjects.reduce((sum, s) => sum + s.totalUnits, 0);
  const completedUnits = subjects.reduce((sum, s) => sum + s.completedUnits, 0);
  const syllabusPct = totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;

  const doneFromTasks = tasks.filter((t) => t.completed).length;
  const totalTasksCount = 19 + tasks.length;
  const completedTasksCount = 16 + doneFromTasks;
  const pendingTasksCount = Math.max(0, totalTasksCount - completedTasksCount);
  const taskRate = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  return (
    <>
      <section
        aria-labelledby="progress-page-heading"
        className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md"
      >
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface-variant">
            B.Tech CSE · Semester 3 · Analytics
          </span>
          <h1
            id="progress-page-heading"
            className="font-display text-display-lg-mobile md:text-display-lg text-on-surface"
          >
            Study Progress Tracker
          </h1>
          <p className="font-body text-body-md text-on-surface-variant max-w-prose">
            Monitor weekly study hours, syllabus completion, task velocity, and daily consistency.
          </p>
        </div>

        <div
          role="group"
          aria-label="Select week"
          className="inline-flex p-gutter-xs rounded-md bg-surface border border-outline-variant gap-gutter-xs self-start md:self-center shrink-0"
        >
          <button
            type="button"
            aria-pressed={selectedWeek === 'this'}
            onClick={() => setSelectedWeek('this')}
            className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-md transition-colors duration-150 whitespace-nowrap ${
              selectedWeek === 'this'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            This Week
          </button>
          <button
            type="button"
            aria-pressed={selectedWeek === 'last'}
            onClick={() => setSelectedWeek('last')}
            className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-md transition-colors duration-150 whitespace-nowrap ${
              selectedWeek === 'last'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Last Week
          </button>
        </div>
      </section>

      <section
        aria-label="Key study metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg items-stretch"
      >
        <article className="h-full bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
          <header className="flex items-start justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-label text-label-md text-on-surface-variant">Total study hours</h2>
              <p className="font-headline text-headline-lg text-on-surface tabular-nums">
                {activeWeek.total}
              </p>
            </div>
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-primary-soft text-on-primary-soft shrink-0">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                schedule
              </span>
            </span>
          </header>
          <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
            <span className="font-body text-body-md text-on-surface-variant">
              {selectedWeek === 'this' ? 'This week' : 'Last week'}
            </span>
            <span className="font-label text-label-md text-success tabular-nums">
              {activeWeek.delta}
            </span>
          </div>
        </article>

        <article className="h-full bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
          <header className="flex items-start justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-label text-label-md text-on-surface-variant">
                Syllabus completion
              </h2>
              <p className="font-headline text-headline-lg text-on-surface tabular-nums">
                {syllabusPct}%
              </p>
            </div>
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-secondary-soft text-on-secondary-soft shrink-0">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                school
              </span>
            </span>
          </header>
          <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
            <span className="font-body text-body-md text-on-surface-variant tabular-nums">
              {completedUnits} of {totalUnits} units
            </span>
            <span className="font-label text-label-md text-secondary">
              {subjects.length} subjects
            </span>
          </div>
        </article>

        <article className="h-full bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
          <header className="flex items-start justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-label text-label-md text-on-surface-variant">Tasks completed</h2>
              <p className="font-headline text-headline-lg text-on-surface tabular-nums">
                {completedTasksCount} / {totalTasksCount}
              </p>
            </div>
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-success-container text-on-success-container shrink-0">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                task_alt
              </span>
            </span>
          </header>
          <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
            <span className="font-body text-body-md text-on-surface-variant tabular-nums">
              {pendingTasksCount} pending
            </span>
            <span className="font-label text-label-md text-primary tabular-nums">
              {taskRate}% rate
            </span>
          </div>
        </article>

        <article className="h-full bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
          <header className="flex items-start justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-label text-label-md text-on-surface-variant">Study streak</h2>
              <p className="font-headline text-headline-lg text-on-surface tabular-nums">12 days</p>
            </div>
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-warning-container text-on-warning-container shrink-0">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                local_fire_department
              </span>
            </span>
          </header>
          <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
            <span className="font-body text-body-md text-on-surface-variant tabular-nums">
              Best: 19 days
            </span>
            <span className="font-label text-label-md text-success">Active</span>
          </div>
        </article>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch">
        <section
          aria-labelledby="bar-chart-heading"
          className="lg:col-span-2 bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-lg"
        >
          <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <h2 id="bar-chart-heading" className="font-headline text-headline-md text-on-surface">
                Daily study hours (Mon – Sun)
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Daily target: 4.0 hrs · Peak day: {activeWeek.peak}
              </p>
            </div>
            <div className="flex items-center gap-gutter-md">
              <span className="inline-flex items-center gap-gutter-xs font-label text-label-md text-on-surface-variant">
                <span className="w-3 h-3 rounded-sm bg-primary" /> Weekday
              </span>
              <span className="inline-flex items-center gap-gutter-xs font-label text-label-md text-on-surface-variant">
                <span className="w-3 h-3 rounded-sm bg-secondary" /> Weekend
              </span>
            </div>
          </header>

          <div className="flex flex-col gap-gutter-sm">
            <div className="h-56 grid grid-cols-7 gap-gutter-sm sm:gap-gutter-md items-end pt-gutter-lg pb-gutter-sm border-b border-outline-variant">
              {activeWeek.hours.map((hrs, idx) => {
                const isWeekend = idx >= 5;
                const pctHeight = Math.min(100, Math.round((hrs / 6) * 100));
                return (
                  <div
                    key={DAYS_SHORT[idx]}
                    className="flex flex-col items-center justify-end h-full gap-gutter-xs"
                  >
                    <span
                      className={`font-mono text-mono-md tabular-nums ${
                        isWeekend ? 'text-secondary' : 'text-on-surface'
                      }`}
                    >
                      {hrs.toFixed(1)}h
                    </span>
                    <div
                      className={`w-full max-w-10 rounded-t-md transition-all duration-200 ${
                        isWeekend ? 'bg-secondary' : 'bg-primary'
                      }`}
                      style={{ height: `${pctHeight}%` }}
                    />
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-7 gap-gutter-sm sm:gap-gutter-md text-center">
              {DAYS_SHORT.map((day, idx) => (
                <span
                  key={day}
                  className={`font-label text-label-md ${
                    idx >= 5 ? 'text-secondary' : 'text-on-surface-variant'
                  }`}
                >
                  {day}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="goals-heading"
          className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-lg"
        >
          <div className="flex flex-col gap-gutter-sm">
            <h2 id="goals-heading" className="font-headline text-headline-md text-on-surface">
              Tasks &amp; weekly goals
            </h2>
            <div className="p-gutter-md rounded-md bg-surface border border-outline-variant flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-md text-on-surface">
                  Completed vs Pending
                </span>
                <span className="font-label text-label-md text-success tabular-nums">
                  {taskRate}% done
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-surface-container overflow-hidden flex">
                <div className="h-full bg-success" style={{ width: `${taskRate}%` }} />
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                  {completedTasksCount} Completed
                </span>
                <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                  {pendingTasksCount} Pending
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-lg text-on-surface">Goals &amp; achievements</span>
            <ul className="flex flex-col gap-gutter-xs">
              <li className="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded-md bg-primary-soft text-on-primary-soft">
                <span className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    emoji_events
                  </span>
                  <span className="font-label text-label-md">30-hr weekly study goal</span>
                </span>
                <span className="font-mono text-mono-md tabular-nums">95%</span>
              </li>
              <li className="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded-md bg-secondary-soft text-on-secondary-soft">
                <span className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    workspace_premium
                  </span>
                  <span className="font-label text-label-md">12-day study streak</span>
                </span>
                <span className="font-label text-label-md">Earned</span>
              </li>
              <li className="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded-md bg-success-container text-on-success-container">
                <span className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    verified
                  </span>
                  <span className="font-label text-label-md">DSA Unit 5 mastered</span>
                </span>
                <span className="font-label text-label-md">Earned</span>
              </li>
            </ul>
          </div>
        </section>
      </div>

      <section aria-labelledby="subject-progress-heading" className="flex flex-col gap-gutter-md">
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="flex flex-col gap-gutter-xs">
            <h2 id="subject-progress-heading" className="font-headline text-headline-md text-on-surface">
              Subject-wise progress
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Syllabus completion and weekly study hours across all {subjects.length} subjects
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
          {subjects.map((subject) => {
            const pct = Math.round((subject.completedUnits / Math.max(1, subject.totalUnits)) * 100);
            const isPrimary = subject.accent === 'primary';
            return (
              <article
                key={subject.id}
                className="h-full bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md"
              >
                <header className="flex items-start justify-between gap-gutter-sm">
                  <div className="flex flex-col gap-gutter-xs">
                    <span
                      className={`font-mono text-mono-md ${
                        isPrimary ? 'text-primary' : 'text-secondary'
                      }`}
                    >
                      {subject.code}
                    </span>
                    <h3 className="font-title text-title-md text-on-surface">{subject.name}</h3>
                  </div>
                  <span
                    className={`font-label text-label-md tabular-nums ${
                      isPrimary ? 'text-primary' : 'text-secondary'
                    }`}
                  >
                    {pct}%
                  </span>
                </header>
                <div className="flex flex-col gap-gutter-xs">
                  <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                    <div
                      className={`h-full rounded-full ${isPrimary ? 'bg-primary' : 'bg-secondary'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                      {subject.completedUnits} of {subject.totalUnits} units
                    </span>
                    <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                      {subject.weeklyHours.toFixed(1)} hrs/wk
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section
        aria-labelledby="monthly-activity-heading"
        className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
      >
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <div className="flex flex-col gap-gutter-xs">
            <h2 id="monthly-activity-heading" className="font-headline text-headline-md text-on-surface">
              Monthly study activity (December)
            </h2>
            <p className="font-body text-body-md text-on-surface-variant tabular-nums">
              108.5 hrs total · 26 active days · Avg 4.1 hrs/day
            </p>
          </div>
          <div className="flex items-center gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">Less</span>
            <span className="w-4 h-4 rounded-sm bg-surface-container" />
            <span className="w-4 h-4 rounded-sm bg-primary-soft" />
            <span className="w-4 h-4 rounded-sm bg-secondary-soft" />
            <span className="w-4 h-4 rounded-sm bg-primary" />
            <span className="w-4 h-4 rounded-sm bg-secondary" />
            <span className="font-label text-label-md text-on-surface-variant">More</span>
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          {MONTHLY_WEEKS.map((week) => (
            <div
              key={week.label}
              className="p-gutter-md rounded-md bg-surface border border-outline-variant flex flex-col gap-gutter-sm"
            >
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-on-surface">{week.label}</span>
                <span className={`font-mono text-mono-md tabular-nums ${week.accent}`}>
                  {week.hours}
                </span>
              </div>
              <div className="grid grid-cols-7 gap-gutter-xs">
                {week.cells.map((cell, idx) => (
                  <span
                    key={idx}
                    className={`h-5 rounded-sm ${cell.cls}`}
                    title={cell.tip}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
};
