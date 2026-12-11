import React, { useState } from 'react';
import { computeDaysLeft } from '../store/useSmartStudyStore';
import type { ExamItem, ExamType, Subject } from '../types';

interface ExamCountdownPageProps {
  subjects: Subject[];
  exams: ExamItem[];
  onSaveExam: (
    exam: Omit<ExamItem, 'id' | 'code' | 'timeLabel' | 'venue' | 'status'> & { id?: string }
  ) => void;
  onDeleteExam: (id: string) => void;
}

function formatDateDisplay(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  if (Number.isNaN(date.getTime())) return dateStr;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

export const ExamCountdownPage: React.FC<ExamCountdownPageProps> = ({
  subjects,
  exams,
  onSaveExam,
  onDeleteExam,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [subject, setSubject] = useState(subjects[0]?.name || 'Data Structures and Algorithms');
  const [type, setType] = useState<ExamType>('End Semester');
  const [date, setDate] = useState('2026-12-20');
  const [prep, setPrep] = useState(50);

  const upcomingExams = exams
    .filter((e) => e.status === 'upcoming')
    .sort((a, b) => a.date.localeCompare(b.date));
  const completedExams = exams.filter((e) => e.status === 'completed');

  const openModal = (exam?: ExamItem) => {
    if (exam) {
      setEditingId(exam.id);
      setName(exam.name);
      setSubject(exam.subject);
      setType(exam.type);
      setDate(exam.date);
      setPrep(exam.prep);
    } else {
      setEditingId(null);
      setName('');
      setSubject(subjects[0]?.name || 'Data Structures and Algorithms');
      setType('End Semester');
      setDate('2026-12-20');
      setPrep(50);
    }
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onSaveExam({
      id: editingId ?? undefined,
      name: trimmed,
      subject,
      type,
      date,
      prep: Math.min(100, Math.max(0, Number(prep) || 0)),
    });
    setModalOpen(false);
  };

  return (
    <>
      <section
        aria-labelledby="exams-page-heading"
        className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md"
      >
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface-variant">
            B.Tech CSE · Semester 3 · Exam Planner
          </span>
          <h1
            id="exams-page-heading"
            className="font-display text-display-lg-mobile md:text-display-lg text-on-surface"
          >
            Upcoming Examinations
          </h1>
          <p className="font-body text-body-md text-on-surface-variant max-w-prose">
            Monitor exam dates, countdowns, syllabus readiness, and important test-day reminders.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openModal()}
          className="self-start sm:self-center inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm bg-primary text-on-primary rounded-stitch font-label text-label-lg hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-150 shrink-0 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            add
          </span>
          <span>Add New Exam</span>
        </button>
      </section>

      <section
        aria-labelledby="reminders-heading"
        className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
      >
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-warning-container text-on-warning-container shrink-0">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                notifications_active
              </span>
            </span>
            <h2 id="reminders-heading" className="font-headline text-headline-md text-on-surface">
              Important exam reminders
            </h2>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          <div className="p-gutter-md rounded-md bg-surface border border-outline-variant flex items-start gap-gutter-sm">
            <span className="material-symbols-outlined text-title-lg text-primary shrink-0" aria-hidden="true">
              badge
            </span>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-title text-title-md text-on-surface">Download Admit Card</span>
              <span className="font-body text-body-md text-on-surface-variant">
                Carry printed hall ticket &amp; college ID to Block C-204.
              </span>
            </div>
          </div>

          <div className="p-gutter-md rounded-md bg-surface border border-outline-variant flex items-start gap-gutter-sm">
            <span className="material-symbols-outlined text-title-lg text-secondary shrink-0" aria-hidden="true">
              calculate
            </span>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-title text-title-md text-on-surface">Scientific Calculator</span>
              <span className="font-body text-body-md text-on-surface-variant">
                Allowed for MA301 &amp; EC301; programmable models barred.
              </span>
            </div>
          </div>

          <div className="p-gutter-md rounded-md bg-surface border border-outline-variant flex items-start gap-gutter-sm">
            <span className="material-symbols-outlined text-title-lg text-primary shrink-0" aria-hidden="true">
              assignment_turned_in
            </span>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-title text-title-md text-on-surface">Lab Record Sign-Off</span>
              <span className="font-body text-body-md text-on-surface-variant">
                Submit ESC301 journal 48 hours before practical viva.
              </span>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="upcoming-section-heading" className="flex flex-col gap-gutter-md">
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <h2 id="upcoming-section-heading" className="font-headline text-headline-md text-on-surface">
              Upcoming exams
            </h2>
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-primary-soft text-on-primary-soft font-label text-label-md tabular-nums">
              {upcomingExams.length} scheduled
            </span>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
          {upcomingExams.map((exam, idx) => {
            const daysLeft = computeDaysLeft(exam.date);
            const useSecondary = idx >= 2;
            const countdownClass =
              daysLeft <= 5
                ? 'bg-warning-container text-on-warning-container'
                : useSecondary
                  ? 'bg-secondary-soft text-on-secondary-soft'
                  : 'bg-primary-soft text-on-primary-soft';

            return (
              <article
                key={exam.id}
                className={`h-full bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md transition-colors duration-150 ${
                  useSecondary ? 'hover:border-secondary' : 'hover:border-primary'
                }`}
              >
                <div className="flex flex-col gap-gutter-md">
                  <header className="flex items-start justify-between gap-gutter-sm">
                    <div className="flex flex-col gap-gutter-xs">
                      <div className="flex flex-wrap items-center gap-gutter-xs">
                        <span
                          className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-md ${
                            exam.type === 'Internal Assessment'
                              ? 'bg-primary-soft text-on-primary-soft'
                              : 'bg-secondary-soft text-on-secondary-soft'
                          }`}
                        >
                          {exam.type}
                        </span>
                        <span className="font-mono text-mono-md text-on-surface-variant">
                          {exam.code}
                        </span>
                      </div>
                      <h3 className="font-title text-title-lg text-on-surface">{exam.name}</h3>
                      <p className="font-body text-body-md text-on-surface-variant">{exam.subject}</p>
                    </div>
                    <span
                      role="status"
                      className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-md tabular-nums shrink-0 ${countdownClass}`}
                    >
                      {daysLeft} {daysLeft === 1 ? 'day' : 'days'} left
                    </span>
                  </header>

                  <div className="flex items-center gap-gutter-sm text-on-surface-variant">
                    <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                      calendar_today
                    </span>
                    <span className="font-mono text-mono-md tabular-nums">
                      {formatDateDisplay(exam.date)} · {exam.timeLabel}
                    </span>
                  </div>

                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-label text-label-md text-on-surface-variant">
                        Preparation progress
                      </span>
                      <span
                        className={`font-label text-label-md tabular-nums ${
                          useSecondary ? 'text-secondary' : 'text-primary'
                        }`}
                      >
                        {exam.prep}%
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-surface-container overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-200 ${
                          useSecondary ? 'bg-secondary' : 'bg-primary'
                        }`}
                        style={{ width: `${exam.prep}%` }}
                      />
                    </div>
                  </div>
                </div>

                <footer className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => openModal(exam)}
                    className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-stitch text-primary hover:bg-primary-soft font-label text-label-md"
                  >
                    <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                      edit
                    </span>
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteExam(exam.id)}
                    className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-stitch text-error hover:bg-error-container font-label text-label-md"
                  >
                    <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                      delete
                    </span>
                    <span>Delete</span>
                  </button>
                </footer>
              </article>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="completed-section-heading" className="flex flex-col gap-gutter-md">
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <h2 id="completed-section-heading" className="font-headline text-headline-md text-on-surface">
              Completed exams
            </h2>
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-md tabular-nums">
              {completedExams.length} completed
            </span>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
          {completedExams.map((exam) => (
            <article
              key={exam.id}
              className="h-full bg-surface border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-md">
                <header className="flex items-start justify-between gap-gutter-sm">
                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex flex-wrap items-center gap-gutter-xs">
                      <span className="px-gutter-sm py-gutter-xs rounded-full bg-primary-soft text-on-primary-soft font-label text-label-md">
                        {exam.type}
                      </span>
                      <span className="font-mono text-mono-md text-on-surface-variant">
                        {exam.code}
                      </span>
                    </div>
                    <h3 className="font-title text-title-lg text-on-surface">{exam.name}</h3>
                    <p className="font-body text-body-md text-on-surface-variant">{exam.subject}</p>
                  </div>
                  <span
                    role="status"
                    className="px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-md shrink-0"
                  >
                    Completed
                  </span>
                </header>

                <div className="flex items-center gap-gutter-sm text-on-surface-variant">
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    event_available
                  </span>
                  <span className="font-mono text-mono-md tabular-nums">
                    {formatDateDisplay(exam.date)}
                    {exam.scoreLabel ? ` · ${exam.scoreLabel}` : ''}
                  </span>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-label text-label-md text-on-surface-variant">
                      Preparation progress
                    </span>
                    <span className="font-label text-label-md text-success tabular-nums">
                      {exam.prep}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-surface-container overflow-hidden">
                    <div
                      className="h-full rounded-full bg-success"
                      style={{ width: `${exam.prep}%` }}
                    />
                  </div>
                </div>
              </div>

              <footer className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => openModal(exam)}
                  className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-stitch text-primary hover:bg-primary-soft font-label text-label-md"
                >
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    edit
                  </span>
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteExam(exam.id)}
                  className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-stitch text-error hover:bg-error-container font-label text-label-md"
                >
                  <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                    delete
                  </span>
                  <span>Delete</span>
                </button>
              </footer>
            </article>
          ))}
        </div>
      </section>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="exam-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-on-surface/50"
        >
          <div className="w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2 id="exam-modal-title" className="font-headline text-headline-md text-on-surface">
                {editingId ? 'Edit Exam' : 'Add New Exam'}
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setModalOpen(false)}
                className="inline-flex items-center justify-center w-8 h-8 rounded-stitch text-on-surface-variant hover:bg-surface-container-low"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="exam-name-input" className="font-label text-label-md text-on-surface">
                  Exam name
                </label>
                <input
                  id="exam-name-input"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Operating Systems End-Sem"
                  className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-md font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="exam-subject-select" className="font-label text-label-md text-on-surface">
                  Subject
                </label>
                <select
                  id="exam-subject-select"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-md font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="exam-type-select" className="font-label text-label-md text-on-surface">
                    Exam type
                  </label>
                  <select
                    id="exam-type-select"
                    value={type}
                    onChange={(e) => setType(e.target.value as ExamType)}
                    className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-md font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  >
                    <option value="Mid Semester">Mid Semester</option>
                    <option value="End Semester">End Semester</option>
                    <option value="Internal Assessment">Internal Assessment</option>
                  </select>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="exam-date-input" className="font-label text-label-md text-on-surface">
                    Exam date
                  </label>
                  <input
                    id="exam-date-input"
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-md font-mono text-mono-md text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="exam-prep-input" className="font-label text-label-md text-on-surface">
                  Preparation progress (%)
                </label>
                <input
                  id="exam-prep-input"
                  type="number"
                  min={0}
                  max={100}
                  required
                  value={prep}
                  onChange={(e) => setPrep(Number(e.target.value))}
                  className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-md font-body text-body-md text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              <footer className="pt-gutter-sm flex items-center justify-end gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-gutter-md py-gutter-sm rounded-stitch bg-surface-container-low text-on-surface font-label text-label-lg hover:bg-surface-container"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-md py-gutter-sm rounded-stitch bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container"
                >
                  Save Exam
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
