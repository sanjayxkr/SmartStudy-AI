import React, { useEffect, useState } from 'react';
import { computeDaysLeft } from '../store/useSmartStudyStore';
import type { DailyTask, ExamItem, PageId, Subject, TodayScheduleBlock } from '../types';

interface DashboardPageProps {
  subjects: Subject[];
  schedule: TodayScheduleBlock[];
  tasks: DailyTask[];
  exams: ExamItem[];
  onToggleScheduleBlock: (id: string) => void;
  onUpdateSchedule: (blocks: TodayScheduleBlock[]) => void;
  onNavigate: (page: PageId) => void;
}

function formatExamShortDate(dateStr: string, timeLabel: string, venue: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  if (Number.isNaN(date.getTime())) return `${dateStr} · ${timeLabel} · ${venue}`;
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${days[date.getDay()]}, ${months[date.getMonth()]} ${date.getDate()} · ${timeLabel} · ${venue}`;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  subjects,
  schedule,
  tasks,
  exams,
  onToggleScheduleBlock,
  onUpdateSchedule,
  onNavigate,
}) => {
  const [focusActive, setFocusActive] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [optimizing, setOptimizing] = useState(false);
  const [optimizeMessage, setOptimizeMessage] = useState<string | null>(null);
  const [optimizeError, setOptimizeError] = useState<string | null>(null);

  useEffect(() => {
    if (!focusActive) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [focusActive]);

  const startFocusSession = () => {
    setSecondsLeft(25 * 60);
    setFocusActive(true);
  };

  const stopFocusSession = () => {
    setFocusActive(false);
  };

  const handleOptimizeSchedule = async () => {
    setOptimizing(true);
    setOptimizeError(null);
    setOptimizeMessage(null);
    try {
      const upcoming = exams
        .filter((e) => e.status === 'upcoming')
        .map((e) => ({
          name: e.name,
          subject: e.subject,
          date: e.date,
          daysLeft: computeDaysLeft(e.date),
          prep: e.prep,
        }));

      const response = await fetch('/api/schedule/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ schedule, exams: upcoming }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || 'Failed to optimize schedule.');
      }

      if (Array.isArray(payload.blocks) && payload.blocks.length > 0) {
        const mapped: TodayScheduleBlock[] = payload.blocks.map(
          (
            b: {
              id: string;
              timeRange: string;
              subjectCode: string;
              title: string;
              tag: string;
              completed: boolean;
            },
            idx: number
          ) => {
            const existing = schedule.find((s) => s.id === b.id);
            return {
              id: b.id || `opt-${idx}`,
              timeRange: b.timeRange,
              subjectCode: b.subjectCode,
              title: b.title,
              tag: b.completed ? 'Completed' : b.tag || 'AI Scheduled',
              completed: Boolean(b.completed),
              accent: existing?.accent ?? (idx % 2 === 0 ? 'primary' : 'secondary'),
            };
          }
        );
        onUpdateSchedule(mapped);
      }
      if (payload.recommendation) {
        setOptimizeMessage(payload.recommendation);
      }
    } catch (err) {
      setOptimizeError(err instanceof Error ? err.message : 'Unable to optimize schedule.');
    } finally {
      setOptimizing(false);
    }
  };

  const formatTimer = (secs: number) => {
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const completedScheduleCount = schedule.filter((s) => s.completed).length;
  const completedTaskCount = tasks.filter((t) => t.completed).length;
  const totalTasksDisplay = 19 + tasks.length;
  const doneTasksDisplay = 15 + completedTaskCount + completedScheduleCount;
  const clampedDone = Math.min(totalTasksDisplay, doneTasksDisplay);
  const doneRate = Math.round((clampedDone / totalTasksDisplay) * 100);
  const remainingTasks = Math.max(0, totalTasksDisplay - clampedDone);

  const totalUnits = subjects.reduce((acc, s) => acc + s.totalUnits, 0);
  const completedUnits = subjects.reduce((acc, s) => acc + s.completedUnits, 0);
  const overallProgress = totalUnits > 0 ? Math.max(78, Math.round((completedUnits / totalUnits) * 100)) : 78;

  const upcomingExams = exams
    .filter((e) => e.status === 'upcoming')
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  const activeFocusBlock = schedule.find((s) => !s.completed) || schedule[0];

  return (
    <>
      <section
        aria-labelledby="welcome-heading"
        className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-lg"
      >
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface-variant">
              Odd Semester · Week 12
            </span>
            <span
              role="status"
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-secondary-soft text-on-secondary-soft font-label text-label-md"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                auto_awesome
              </span>
              <span>AI Plan Ready</span>
            </span>
          </div>
          <h1
            id="welcome-heading"
            className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance"
          >
            Good Morning, Sanjay!
          </h1>
          <p className="font-body text-body-md text-on-surface-variant max-w-prose text-pretty">
            You have {schedule.length} study blocks scheduled today and {upcomingExams.length}{' '}
            semester exams coming up. Starting with Data Structures keeps you ahead of Monday&apos;s
            test.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            disabled={optimizing}
            onClick={handleOptimizeSchedule}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm bg-secondary-soft text-on-secondary-soft rounded-stitch font-label text-label-lg hover:bg-surface-variant focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary transition-colors duration-150 disabled:opacity-60 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              auto_awesome
            </span>
            <span>{optimizing ? 'Optimizing...' : 'Optimize schedule'}</span>
          </button>
          <button
            type="button"
            onClick={startFocusSession}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm bg-primary text-on-primary rounded-stitch font-label text-label-lg hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-150 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              play_circle
            </span>
            <span>Start focus session</span>
          </button>
        </div>
      </section>

      {optimizeMessage && (
        <section
          aria-live="polite"
          className="bg-secondary-soft border border-secondary rounded-lg p-gutter-md flex items-center justify-between gap-gutter-md"
        >
          <div className="flex items-center gap-gutter-sm text-on-secondary-soft">
            <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
              auto_awesome
            </span>
            <p className="font-body text-body-md">{optimizeMessage}</p>
          </div>
          <button
            type="button"
            onClick={() => setOptimizeMessage(null)}
            aria-label="Dismiss AI note"
            className="text-on-secondary-soft hover:opacity-75 p-1"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </section>
      )}

      {optimizeError && (
        <section
          role="alert"
          className="bg-error-container border border-error rounded-lg p-gutter-md flex items-center justify-between gap-gutter-md text-on-error-container"
        >
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
              error
            </span>
            <p className="font-body text-body-md">{optimizeError}</p>
          </div>
          <button
            type="button"
            onClick={() => setOptimizeError(null)}
            aria-label="Dismiss error"
            className="hover:opacity-75 p-1"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </section>
      )}

      {focusActive && (
        <section
          aria-live="polite"
          className="bg-primary-soft border border-primary rounded-lg p-gutter-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md"
        >
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-title-lg text-on-primary-soft" aria-hidden="true">
              timer
            </span>
            <div className="flex flex-col">
              <span className="font-title text-title-md text-on-primary-soft">
                Deep Focus: {activeFocusBlock ? `${activeFocusBlock.subjectCode} ${activeFocusBlock.title}` : 'CS301 Trees & Graphs'}
              </span>
              <span className="font-body text-body-md text-on-primary-soft">
                25:00 Pomodoro block active · Stay in flow
              </span>
            </div>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span className="font-mono text-title-lg text-on-primary-soft tabular-nums">
              {formatTimer(secondsLeft)}
            </span>
            <button
              type="button"
              onClick={stopFocusSession}
              className="px-gutter-md py-gutter-xs rounded-stitch bg-primary text-on-primary font-label text-label-md hover:bg-primary-container transition-colors duration-150 whitespace-nowrap"
            >
              End session
            </button>
          </div>
        </section>
      )}

      <section aria-label="Study overview metrics" className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
        <article className="h-full bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
          <header className="flex items-start justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-label text-label-lg text-on-surface-variant">Today&apos;s study hours</h2>
              <p className="font-headline text-headline-lg text-on-surface tabular-nums">4.5 hrs</p>
            </div>
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-primary-soft text-on-primary-soft shrink-0">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                schedule
              </span>
            </span>
          </header>
          <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
            <span className="font-body text-body-md text-on-surface-variant">Daily target: 6.0 hrs</span>
            <span className="font-label text-label-md text-success tabular-nums shrink-0">+1.0 hr vs avg</span>
          </div>
        </article>

        <article className="h-full bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
          <header className="flex items-start justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-label text-label-lg text-on-surface-variant">Completed tasks</h2>
              <p className="font-headline text-headline-lg text-on-surface tabular-nums">
                {clampedDone} / {totalTasksDisplay}
              </p>
            </div>
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-success-container text-on-success-container shrink-0">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                check_circle
              </span>
            </span>
          </header>
          <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
            <span className="font-body text-body-md text-on-surface-variant">
              {remainingTasks} tasks remaining this week
            </span>
            <span className="font-label text-label-md text-primary tabular-nums shrink-0">
              {doneRate}% done
            </span>
          </div>
        </article>

        <article className="h-full bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
          <header className="flex items-start justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-label text-label-lg text-on-surface-variant">Overall study progress</h2>
              <p className="font-headline text-headline-lg text-on-surface tabular-nums">{overallProgress}%</p>
            </div>
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-secondary-soft text-on-secondary-soft shrink-0">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                trending_up
              </span>
            </span>
          </header>
          <div className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-outline-variant">
            <div className="w-full h-2.5 rounded-full bg-surface-container overflow-hidden">
              <div
                className="h-full rounded-full bg-secondary transition-all duration-200"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-md text-on-surface-variant">Weekly target: 36 hrs</span>
              <span className="font-label text-label-md text-secondary tabular-nums">7.5 hrs left</span>
            </div>
          </div>
        </article>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-start">
        <section
          aria-labelledby="schedule-heading"
          className="lg:col-span-2 bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
        >
          <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <h2 id="schedule-heading" className="font-headline text-headline-md text-on-surface">
                Today&apos;s study schedule
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Friday, Dec 11 · Prioritized by exam proximity
              </p>
            </div>
            <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-primary-soft text-on-primary-soft font-label text-label-md tabular-nums">
              4h 45m planned
            </span>
          </header>

          <ul className="flex flex-col gap-gutter-sm">
            {schedule.map((block, index) => {
              const isNextUp = !block.completed && index === schedule.findIndex((b) => !b.completed);
              const badgeClass = block.completed
                ? 'bg-success-container text-on-success-container'
                : isNextUp
                  ? 'bg-secondary-soft text-on-secondary-soft'
                  : 'bg-surface-container-low text-on-surface-variant';
              const badgeLabel = block.completed ? 'Completed' : isNextUp ? 'Next up' : block.tag;

              return (
                <li
                  key={block.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md p-gutter-md rounded-md border ${
                    block.completed
                      ? 'bg-surface border-outline-variant'
                      : isNextUp
                        ? 'bg-surface-container-lowest border-primary'
                        : 'bg-surface-container-lowest border-outline-variant'
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-gutter-md">
                    <button
                      type="button"
                      aria-pressed={block.completed}
                      aria-label={
                        block.completed
                          ? `Mark ${block.subjectCode} block incomplete`
                          : `Mark ${block.subjectCode} block complete`
                      }
                      onClick={() => onToggleScheduleBlock(block.id)}
                      className={`mt-1 sm:mt-0 w-6 h-6 rounded-sm flex items-center justify-center shrink-0 transition-colors duration-150 ${
                        block.completed
                          ? 'bg-success text-on-success'
                          : 'border-2 border-outline bg-surface-container-lowest text-on-success hover:border-primary'
                      }`}
                    >
                      {block.completed && (
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          check
                        </span>
                      )}
                    </button>
                    <div className="flex flex-col gap-gutter-xs">
                      <div className="flex flex-wrap items-center gap-gutter-sm">
                        <span
                          className={`font-mono text-mono-md tabular-nums ${
                            block.completed || isNextUp ? 'text-primary' : 'text-on-surface-variant'
                          }`}
                        >
                          {block.timeRange}
                        </span>
                        <span
                          className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-md ${
                            block.accent === 'primary'
                              ? 'bg-primary-soft text-on-primary-soft'
                              : 'bg-secondary-soft text-on-secondary-soft'
                          }`}
                        >
                          {block.subjectCode}
                        </span>
                      </div>
                      <span
                        className={`font-title text-title-md ${
                          block.completed
                            ? 'text-on-surface-variant line-through'
                            : 'text-on-surface'
                        }`}
                      >
                        {block.title}
                      </span>
                    </div>
                  </div>
                  <span
                    role="status"
                    className={`self-start sm:self-center inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full font-label text-label-md shrink-0 ${badgeClass}`}
                  >
                    {badgeLabel}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section
          aria-labelledby="exams-heading"
          className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
        >
          <header className="flex items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <h2 id="exams-heading" className="font-headline text-headline-md text-on-surface">
                Upcoming exams
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">End-semester schedule</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('exam-countdown')}
              aria-label="Open Exam Countdown"
              className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-warning-container text-on-warning-container hover:opacity-90 transition-opacity"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                event_upcoming
              </span>
            </button>
          </header>

          <ul className="flex flex-col gap-gutter-sm">
            {upcomingExams.map((exam, idx) => {
              const daysLeft = computeDaysLeft(exam.date);
              const badgeTone =
                idx === 0 || daysLeft <= 5
                  ? 'bg-warning-container text-on-warning-container'
                  : idx === 1
                    ? 'bg-primary-soft text-on-primary-soft'
                    : 'bg-secondary-soft text-on-secondary-soft';
              const shortCode = exam.code.replace(/^PCC-/, '');

              return (
                <li
                  key={exam.id}
                  className="flex flex-col gap-gutter-sm p-gutter-md bg-surface border border-outline-variant rounded-md"
                >
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-mono text-mono-md text-on-surface-variant">{shortCode}</span>
                    <span
                      role="status"
                      className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-md tabular-nums ${badgeTone}`}
                    >
                      In {daysLeft} {daysLeft === 1 ? 'day' : 'days'}
                    </span>
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-title text-title-md text-on-surface text-balance">
                      {exam.subject}
                    </span>
                    <span className="font-body text-body-md text-on-surface-variant">
                      {formatExamShortDate(exam.date, exam.timeLabel, exam.venue)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section aria-labelledby="subjects-heading" className="flex flex-col gap-gutter-md">
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="flex flex-col gap-gutter-xs">
            <h2 id="subjects-heading" className="font-headline text-headline-md text-on-surface">
              Subject-wise progress
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Syllabus mastery and weekly hours across enrolled courses
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('subjects')}
            className="font-label text-label-lg text-primary hover:underline shrink-0 whitespace-nowrap"
          >
            View all courses
          </button>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
          {subjects.map((subject) => {
            const masteryPct = Math.round((subject.completedUnits / Math.max(1, subject.totalUnits)) * 100);
            const isPrimary = subject.accent === 'primary';
            const shortCode = subject.code.replace(/^(PCC-|ESC|BSC|HSMC)/, (m) =>
              m === 'PCC-' ? '' : m
            );

            return (
              <button
                key={subject.id}
                type="button"
                onClick={() => onNavigate('subjects')}
                className={`text-left h-full bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md transition-colors duration-150 focus-visible:outline focus-visible:outline-2 ${
                  isPrimary
                    ? 'hover:border-primary focus-visible:outline-primary'
                    : 'hover:border-secondary focus-visible:outline-secondary'
                }`}
              >
                <header className="w-full flex items-start justify-between gap-gutter-sm">
                  <div className="flex flex-col gap-gutter-xs">
                    <span
                      className={`font-mono text-mono-md ${
                        isPrimary ? 'text-primary' : 'text-secondary'
                      }`}
                    >
                      {shortCode}
                    </span>
                    <h3 className="font-title text-title-md text-on-surface">{subject.name}</h3>
                  </div>
                  <span
                    className={`inline-flex items-center justify-center w-9 h-9 rounded-md shrink-0 ${
                      isPrimary
                        ? 'bg-primary-soft text-on-primary-soft'
                        : 'bg-secondary-soft text-on-secondary-soft'
                    }`}
                  >
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      {subject.icon}
                    </span>
                  </span>
                </header>
                <div className="w-full flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface-variant">Mastery</span>
                    <span
                      className={`font-label text-label-md tabular-nums ${
                        isPrimary ? 'text-primary' : 'text-secondary'
                      }`}
                    >
                      {masteryPct}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
                    <div
                      className={`h-full rounded-full ${isPrimary ? 'bg-primary' : 'bg-secondary'}`}
                      style={{ width: `${masteryPct}%` }}
                    />
                  </div>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {subject.weeklyHours.toFixed(1)} hrs · {subject.statusNote}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
};
