import React, { useState } from 'react';
import { computeDaysLeft } from '../store/useSmartStudyStore';
import type { ExamItem, Subject, TimetableConfig, TimetableDay } from '../types';

interface AiTimetablePageProps {
  subjects: Subject[];
  exams: ExamItem[];
  config: TimetableConfig;
  days: TimetableDay[];
  note: string;
  onUpdateConfig: (updater: (prev: TimetableConfig) => TimetableConfig) => void;
  onUpdateTimetable: (days: TimetableDay[], note: string) => void;
}

const WEEK_DAYS = [
  { full: 'Monday', short: 'Mon' },
  { full: 'Tuesday', short: 'Tue' },
  { full: 'Wednesday', short: 'Wed' },
  { full: 'Thursday', short: 'Thu' },
  { full: 'Friday', short: 'Fri' },
  { full: 'Saturday', short: 'Sat' },
  { full: 'Sunday', short: 'Sun', isSunday: true },
];

function formatDuration(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

export const AiTimetablePage: React.FC<AiTimetablePageProps> = ({
  subjects,
  exams,
  config,
  days,
  note,
  onUpdateConfig,
  onUpdateTimetable,
}) => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [variationSeed, setVariationSeed] = useState(0);

  const toggleSubject = (code: string) => {
    onUpdateConfig((prev) => {
      const exists = prev.selectedSubjectCodes.includes(code);
      return {
        ...prev,
        selectedSubjectCodes: exists
          ? prev.selectedSubjectCodes.filter((c) => c !== code)
          : [...prev.selectedSubjectCodes, code],
      };
    });
  };

  const toggleDay = (dayName: string) => {
    onUpdateConfig((prev) => {
      const exists = prev.selectedDays.includes(dayName);
      const nextDays = exists
        ? prev.selectedDays.filter((d) => d !== dayName)
        : WEEK_DAYS.map((w) => w.full).filter(
            (w) => prev.selectedDays.includes(w) || w === dayName
          );
      return { ...prev, selectedDays: nextDays };
    });
  };

  const generateWithGemini = async (nextSeed: number) => {
    setErrorMsg(null);
    const chosenSubjects = subjects.filter((s) =>
      config.selectedSubjectCodes.includes(s.code)
    );
    if (chosenSubjects.length === 0) {
      setErrorMsg('Select at least one subject to generate your timetable.');
      return;
    }
    if (config.selectedDays.length === 0) {
      setErrorMsg('Select at least one study day.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/timetable/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjects: chosenSubjects.map((s) => ({
            code: s.code,
            name: s.name,
            totalUnits: s.totalUnits,
            completedUnits: s.completedUnits,
          })),
          exams: exams
            .filter((e) => e.status === 'upcoming')
            .map((e) => ({
              name: e.name,
              subject: e.subject,
              date: e.date,
              daysLeft: computeDaysLeft(e.date),
              prep: e.prep,
            })),
          hoursPerDay: config.hoursPerDay,
          startTime: config.startTime,
          endTime: config.endTime,
          days: config.selectedDays,
          variationSeed: nextSeed,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || 'Failed to generate AI timetable.');
      }

      if (Array.isArray(payload.days)) {
        const normalized: TimetableDay[] = payload.days.map(
          (d: TimetableDay, dIdx: number) => ({
            day: d.day,
            totalLabel: d.totalLabel || formatDuration(d.totalMinutes || 0),
            totalMinutes: d.totalMinutes || 0,
            subtitle:
              d.subtitle || (d.day === 'Sunday' ? 'Weekly Revision & Mock Quiz' : undefined),
            blocks: (d.blocks || []).map((b, bIdx) => ({
              id: `${d.day.toLowerCase()}-${Date.now()}-${dIdx}-${bIdx}`,
              timeRange: b.timeRange,
              durationLabel: b.durationLabel || formatDuration(b.durationMinutes || 60),
              durationMinutes: b.durationMinutes || 60,
              subjectName: b.subjectName,
              subjectCode: b.subjectCode,
              focusTopic: b.focusTopic,
            })),
          })
        );
        onUpdateTimetable(
          normalized,
          payload.summaryNote ||
            'High-priority subjects scheduled earlier in your evening focus window'
        );
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to generate timetable.');
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextSeed = variationSeed + 1;
    setVariationSeed(nextSeed);
    generateWithGemini(nextSeed);
  };

  const handleRegenerate = () => {
    const nextSeed = variationSeed + 2;
    setVariationSeed(nextSeed);
    generateWithGemini(nextSeed);
  };

  const handleUpdateBlockSubject = (dayName: string, blockId: string, newSubjectName: string) => {
    const matchedSubject = subjects.find((s) => s.name === newSubjectName);
    const updated = days.map((d) => {
      if (d.day !== dayName) return d;
      return {
        ...d,
        blocks: d.blocks.map((b) =>
          b.id === blockId
            ? {
                ...b,
                subjectName: newSubjectName,
                subjectCode: matchedSubject?.code || b.subjectCode,
              }
            : b
        ),
      };
    });
    onUpdateTimetable(updated, note);
  };

  const handleRemoveBlock = (dayName: string, blockId: string) => {
    const updated = days.map((d) => {
      if (d.day !== dayName) return d;
      const remaining = d.blocks.filter((b) => b.id !== blockId);
      const totalMinutes = remaining.reduce((acc, b) => acc + b.durationMinutes, 0);
      return {
        ...d,
        blocks: remaining,
        totalMinutes,
        totalLabel: formatDuration(totalMinutes),
      };
    });
    onUpdateTimetable(updated, note);
  };

  const visibleDays = days.filter((d) => config.selectedDays.includes(d.day));
  const totalWeeklyMinutes = visibleDays.reduce((acc, d) => acc + d.totalMinutes, 0);

  return (
    <>
      <section
        aria-labelledby="timetable-page-heading"
        className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md"
      >
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface-variant">
              B.Tech CSE · Semester 3
            </span>
            <span
              role="status"
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-secondary-soft text-on-secondary-soft font-label text-label-md"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                auto_awesome
              </span>
              <span>Personalized AI</span>
            </span>
          </div>
          <h1
            id="timetable-page-heading"
            className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance"
          >
            AI Study Timetable Generator
          </h1>
          <p className="font-body text-body-md text-on-surface-variant max-w-prose text-pretty">
            Build a balanced study plan around your college lectures, lab hours, and upcoming semester
            exams.
          </p>
        </div>
      </section>

      <section
        aria-labelledby="config-heading"
        className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-lg"
      >
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="flex flex-col gap-gutter-xs">
            <h2 id="config-heading" className="font-headline text-headline-md text-on-surface">
              Study preferences
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Select your subjects, daily hours, preferred time window, and study days
            </p>
          </div>
        </header>

        <form onSubmit={handleFormSubmit} className="flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-lg text-on-surface">Select subjects</span>
            <div className="flex flex-wrap gap-gutter-sm">
              {subjects.map((subj) => {
                const checked = config.selectedSubjectCodes.includes(subj.code);
                const isPrimary = subj.accent === 'primary';
                return (
                  <button
                    key={subj.id}
                    type="button"
                    aria-pressed={checked}
                    onClick={() => toggleSubject(subj.code)}
                    className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full border font-label text-label-md transition-colors duration-150 select-none ${
                      checked
                        ? isPrimary
                          ? 'border-primary bg-primary-soft text-on-primary-soft'
                          : 'border-secondary bg-secondary-soft text-on-secondary-soft'
                        : 'border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-container-low'
                    }`}
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      {checked ? 'check' : 'add'}
                    </span>
                    <span>{subj.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="hours-per-day" className="font-label text-label-md text-on-surface">
                Available study hours / day
              </label>
              <input
                id="hours-per-day"
                type="number"
                min={1}
                max={10}
                step={0.5}
                value={config.hoursPerDay}
                onChange={(e) =>
                  onUpdateConfig((prev) => ({
                    ...prev,
                    hoursPerDay: Math.max(1, Number(e.target.value) || 4),
                  }))
                }
                className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-md font-body text-body-md text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="start-time" className="font-label text-label-md text-on-surface">
                Preferred start time
              </label>
              <input
                id="start-time"
                type="time"
                value={config.startTime}
                onChange={(e) =>
                  onUpdateConfig((prev) => ({ ...prev, startTime: e.target.value }))
                }
                className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-md font-mono text-mono-md text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="end-time" className="font-label text-label-md text-on-surface">
                Preferred end time
              </label>
              <input
                id="end-time"
                type="time"
                value={config.endTime}
                onChange={(e) => onUpdateConfig((prev) => ({ ...prev, endTime: e.target.value }))}
                className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-md font-mono text-mono-md text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md pt-gutter-sm border-t border-outline-variant">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Select study days</span>
              <div className="flex flex-wrap gap-gutter-xs">
                {WEEK_DAYS.map((d) => {
                  const checked = config.selectedDays.includes(d.full);
                  return (
                    <button
                      key={d.full}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => toggleDay(d.full)}
                      className={`inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded-stitch border font-label text-label-md transition-colors duration-150 select-none ${
                        checked
                          ? d.isSunday
                            ? 'border-secondary bg-secondary text-on-secondary'
                            : 'border-primary bg-primary text-on-primary'
                          : 'border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-container-low'
                      }`}
                    >
                      {d.short}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="self-start md:self-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-primary text-on-primary rounded-stitch font-label text-label-lg hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-150 shrink-0 disabled:opacity-60 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                auto_awesome
              </span>
              <span>{loading ? 'Generating...' : 'Generate AI Timetable'}</span>
            </button>
          </div>
        </form>
      </section>

      {errorMsg && (
        <section
          role="alert"
          className="bg-error-container border border-error rounded-lg p-gutter-md flex items-center justify-between gap-gutter-md text-on-error-container"
        >
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
              error
            </span>
            <p className="font-body text-body-md">{errorMsg}</p>
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            aria-label="Dismiss error"
            className="hover:opacity-75 p-1"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </section>
      )}

      <section aria-labelledby="weekly-timetable-heading" className="flex flex-col gap-gutter-md">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h2 id="weekly-timetable-heading" className="font-headline text-headline-md text-on-surface">
                Weekly timetable (Mon – Sun)
              </h2>
              <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-primary-soft text-on-primary-soft font-label text-label-md tabular-nums">
                {(totalWeeklyMinutes / 60).toFixed(1)} hrs planned
              </span>
            </div>
            <p className="font-body text-body-md text-on-surface-variant">{note}</p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              disabled={loading}
              onClick={handleRegenerate}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm bg-secondary-soft text-on-secondary-soft rounded-stitch font-label text-label-lg hover:bg-surface-variant transition-colors duration-150 disabled:opacity-60 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                refresh
              </span>
              <span>Regenerate Timetable</span>
            </button>
            <button
              type="button"
              aria-pressed={editMode}
              onClick={() => setEditMode((prev) => !prev)}
              className={`inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm border rounded-stitch font-label text-label-lg transition-colors duration-150 whitespace-nowrap ${
                editMode
                  ? 'border-primary bg-primary-soft text-on-primary-soft'
                  : 'bg-surface-container-lowest border-outline-variant text-on-surface hover:bg-surface-container-low'
              }`}
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                edit_calendar
              </span>
              <span>{editMode ? 'Done Editing' : 'Edit Schedule'}</span>
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg items-stretch">
          {visibleDays.map((dayItem) => {
            const isSunday = dayItem.day === 'Sunday';
            return (
              <article
                key={dayItem.day}
                className={`bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md ${
                  isSunday ? 'md:col-span-2 xl:col-span-3' : 'h-full'
                }`}
              >
                <header className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-outline-variant">
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <h3 className="font-title text-title-lg text-on-surface">{dayItem.day}</h3>
                    {dayItem.subtitle && (
                      <span className="px-gutter-sm py-gutter-xs rounded-full bg-secondary-soft text-on-secondary-soft font-label text-label-md">
                        {dayItem.subtitle}
                      </span>
                    )}
                  </div>
                  <span
                    className={`font-label text-label-md tabular-nums ${
                      isSunday ? 'text-secondary' : 'text-primary'
                    }`}
                  >
                    {dayItem.totalLabel}
                  </span>
                </header>

                <div
                  className={
                    isSunday
                      ? 'grid grid-cols-1 md:grid-cols-2 gap-gutter-md'
                      : 'flex flex-col gap-gutter-sm'
                  }
                >
                  {dayItem.blocks.map((block, idx) => {
                    const isPurple = idx % 2 === 1;
                    return (
                      <div
                        key={block.id}
                        className={`p-gutter-md rounded-md bg-surface border flex flex-col gap-gutter-xs ${
                          editMode ? 'border-primary' : 'border-outline-variant'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-gutter-xs">
                          <span
                            className={`font-mono text-mono-md tabular-nums ${
                              isPurple ? 'text-secondary' : 'text-primary'
                            }`}
                          >
                            {block.timeRange}
                          </span>
                          <div className="flex items-center gap-gutter-xs">
                            <span
                              className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-md tabular-nums ${
                                isPurple
                                  ? 'bg-secondary-soft text-on-secondary-soft'
                                  : 'bg-primary-soft text-on-primary-soft'
                              }`}
                            >
                              {block.durationLabel}
                            </span>
                            {editMode && (
                              <button
                                type="button"
                                aria-label={`Remove ${block.subjectName} block`}
                                onClick={() => handleRemoveBlock(dayItem.day, block.id)}
                                className="inline-flex items-center justify-center w-6 h-6 rounded text-error hover:bg-error-container"
                              >
                                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                                  close
                                </span>
                              </button>
                            )}
                          </div>
                        </div>

                        {editMode ? (
                          <select
                            aria-label={`Change subject for ${dayItem.day} ${block.timeRange}`}
                            value={block.subjectName}
                            onChange={(e) =>
                              handleUpdateBlockSubject(dayItem.day, block.id, e.target.value)
                            }
                            className="mt-1 w-full px-gutter-sm py-gutter-xs bg-surface-container-lowest border border-outline-variant rounded-sm font-title text-title-md text-on-surface focus:outline-none focus:border-primary"
                          >
                            {subjects.map((s) => (
                              <option key={s.id} value={s.name}>
                                {s.name}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="font-title text-title-md text-on-surface">
                            {block.subjectName}
                          </span>
                        )}

                        {block.focusTopic && (
                          <span className="font-body text-body-md text-on-surface-variant">
                            {block.focusTopic}
                          </span>
                        )}
                      </div>
                    );
                  })}
                  {dayItem.blocks.length === 0 && (
                    <p className="font-body text-body-md text-on-surface-variant py-gutter-sm">
                      Rest day — no study blocks scheduled.
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
};
