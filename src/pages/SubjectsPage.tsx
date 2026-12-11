import React, { useMemo, useState } from 'react';
import type { Subject } from '../types';

interface SubjectsPageProps {
  subjects: Subject[];
  onSaveSubject: (subject: Omit<Subject, 'id' | 'weeklyHours' | 'statusNote' | 'icon' | 'accent'> & { id?: string }) => void;
  onDeleteSubject: (id: string) => void;
}

export const SubjectsPage: React.FC<SubjectsPageProps> = ({
  subjects,
  onSaveSubject,
  onDeleteSubject,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [faculty, setFaculty] = useState('');
  const [totalUnits, setTotalUnits] = useState(5);
  const [completedUnits, setCompletedUnits] = useState(0);

  const filteredSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return subjects;
    return subjects.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.faculty.toLowerCase().includes(q)
    );
  }, [subjects, searchQuery]);

  const totalUnitsVisible = useMemo(
    () => filteredSubjects.reduce((sum, s) => sum + s.totalUnits, 0),
    [filteredSubjects]
  );

  const openModal = (subject?: Subject) => {
    if (subject) {
      setEditingId(subject.id);
      setName(subject.name);
      setCode(subject.code);
      setFaculty(subject.faculty);
      setTotalUnits(subject.totalUnits);
      setCompletedUnits(subject.completedUnits);
    } else {
      setEditingId(null);
      setName('');
      setCode('');
      setFaculty('');
      setTotalUnits(5);
      setCompletedUnits(0);
    }
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const safeTotal = Math.max(1, Number(totalUnits) || 5);
    const safeCompleted = Math.min(safeTotal, Math.max(0, Number(completedUnits) || 0));
    onSaveSubject({
      id: editingId ?? undefined,
      name: name.trim(),
      code: code.trim().toUpperCase(),
      faculty: faculty.trim(),
      totalUnits: safeTotal,
      completedUnits: safeCompleted,
    });
    setModalOpen(false);
  };

  return (
    <>
      <section
        aria-labelledby="subjects-page-heading"
        className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md"
      >
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface-variant">B.Tech CSE · Semester 3</span>
          <h1
            id="subjects-page-heading"
            className="font-display text-display-lg-mobile md:text-display-lg text-on-surface"
          >
            My Subjects
          </h1>
          <p className="font-body text-body-md text-on-surface-variant max-w-prose">
            Track syllabus units, faculty mentors, and topic completion across your semester courses.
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
          <span>Add New Subject</span>
        </button>
      </section>

      <section
        aria-label="Filter subjects"
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
      >
        <div className="relative flex-1 max-w-md">
          <span
            className="material-symbols-outlined text-title-lg text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search subjects by name, code, or faculty..."
            aria-label="Search subjects"
            className="w-full pl-10 pr-gutter-md py-gutter-sm bg-surface-container-lowest border border-outline-variant rounded-md font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </div>

        <div className="flex items-center gap-gutter-sm">
          <span className="inline-flex items-center px-gutter-md py-gutter-xs rounded-full bg-primary-soft text-on-primary-soft font-label text-label-md tabular-nums">
            {filteredSubjects.length} {filteredSubjects.length === 1 ? 'subject' : 'subjects'} ·{' '}
            {totalUnitsVisible} total units
          </span>
        </div>
      </section>

      <section aria-label="Enrolled subjects list">
        {filteredSubjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg items-stretch">
            {filteredSubjects.map((subject) => {
              const pct = Math.round((subject.completedUnits / Math.max(1, subject.totalUnits)) * 100);
              const isPrimary = subject.accent === 'primary';

              return (
                <article
                  key={subject.id}
                  className={`h-full bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md transition-colors duration-150 ${
                    isPrimary ? 'hover:border-primary' : 'hover:border-secondary'
                  }`}
                >
                  <div className="flex flex-col gap-gutter-md">
                    <header className="flex items-start justify-between gap-gutter-sm">
                      <div className="flex flex-col gap-gutter-xs">
                        <span
                          className={`self-start inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-mono text-mono-md ${
                            isPrimary
                              ? 'bg-primary-soft text-on-primary-soft'
                              : 'bg-secondary-soft text-on-secondary-soft'
                          }`}
                        >
                          {subject.code}
                        </span>
                        <h2 className="font-title text-title-lg text-on-surface">{subject.name}</h2>
                      </div>
                      <span
                        className={`inline-flex items-center justify-center w-10 h-10 rounded-md shrink-0 ${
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

                    <div className="flex flex-col gap-gutter-xs">
                      <div className="flex items-center gap-gutter-sm text-on-surface-variant">
                        <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                          person
                        </span>
                        <span className="font-body text-body-md">{subject.faculty}</span>
                      </div>
                      <div className="flex items-center gap-gutter-sm text-on-surface-variant">
                        <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                          library_books
                        </span>
                        <span className="font-body text-body-md tabular-nums">
                          {subject.totalUnits} syllabus units
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-gutter-xs">
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <span className="font-label text-label-md text-on-surface-variant">
                          {subject.completedUnits} of {subject.totalUnits} units completed
                        </span>
                        <span
                          className={`font-label text-label-md tabular-nums ${
                            isPrimary ? 'text-primary' : 'text-secondary'
                          }`}
                        >
                          {pct}%
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-surface-container overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-200 ${
                            isPrimary ? 'bg-primary' : 'bg-secondary'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <footer className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
                    <button
                      type="button"
                      onClick={() => openModal(subject)}
                      className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-stitch text-primary hover:bg-primary-soft font-label text-label-md transition-colors duration-150"
                    >
                      <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                        edit
                      </span>
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSubject(subject.id)}
                      className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-stitch text-error hover:bg-error-container font-label text-label-md transition-colors duration-150"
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
        ) : (
          <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-surface-container-low text-on-surface-variant">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                search_off
              </span>
            </span>
            <h3 className="font-title text-title-lg text-on-surface">No matching subjects</h3>
            <p className="font-body text-body-md text-on-surface-variant">
              Try another subject name, course code, or faculty name.
            </p>
          </div>
        )}
      </section>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-on-surface/50"
        >
          <div className="w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2 id="modal-title" className="font-headline text-headline-md text-on-surface">
                {editingId ? 'Edit Subject' : 'Add New Subject'}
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
                <label htmlFor="subject-name-input" className="font-label text-label-md text-on-surface">
                  Subject name
                </label>
                <input
                  id="subject-name-input"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Operating Systems"
                  className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-md font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="subject-code-input" className="font-label text-label-md text-on-surface">
                    Subject code
                  </label>
                  <input
                    id="subject-code-input"
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="e.g., PCC-CS401"
                    className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-md font-mono text-mono-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="subject-faculty-input" className="font-label text-label-md text-on-surface">
                    Faculty name
                  </label>
                  <input
                    id="subject-faculty-input"
                    type="text"
                    required
                    value={faculty}
                    onChange={(e) => setFaculty(e.target.value)}
                    placeholder="e.g., Dr. R. Sharma"
                    className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-md font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="subject-total-input" className="font-label text-label-md text-on-surface">
                    Total units
                  </label>
                  <input
                    id="subject-total-input"
                    type="number"
                    min={1}
                    max={12}
                    required
                    value={totalUnits}
                    onChange={(e) => setTotalUnits(Number(e.target.value))}
                    className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-md font-body text-body-md text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="subject-completed-input"
                    className="font-label text-label-md text-on-surface"
                  >
                    Completed units
                  </label>
                  <input
                    id="subject-completed-input"
                    type="number"
                    min={0}
                    max={12}
                    required
                    value={completedUnits}
                    onChange={(e) => setCompletedUnits(Number(e.target.value))}
                    className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-md font-body text-body-md text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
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
                  Save Subject
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
