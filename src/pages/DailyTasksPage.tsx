import React, { useMemo, useRef, useState } from 'react';
import type { DailyTask, Subject, TaskCategory, TaskPriority } from '../types';

interface DailyTasksPageProps {
  subjects: Subject[];
  tasks: DailyTask[];
  onToggleTask: (id: string) => void;
  onSaveTask: (task: Omit<DailyTask, 'id' | 'completed'> & { id?: string }) => void;
  onDeleteTask: (id: string) => void;
}

function formatDueLabel(dateStr: string, timeStr: string): string {
  const parts = (dateStr || '2026-12-11').split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const mName = months[(parseInt(parts[1], 10) || 12) - 1] || 'Dec';
  const dayNum = parseInt(parts[2], 10) || 11;
  const tParts = (timeStr || '19:00').split(':');
  const h24 = parseInt(tParts[0], 10) || 0;
  const min = tParts[1] || '00';
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${mName} ${dayNum} · ${String(h12).padStart(2, '0')}:${min} ${suffix}`;
}

function priorityClasses(p: TaskPriority): string {
  if (p === 'High') return 'bg-error-container text-on-error-container';
  if (p === 'Medium') return 'bg-warning-container text-on-warning-container';
  return 'bg-surface-container-low text-on-surface-variant';
}

export const DailyTasksPage: React.FC<DailyTasksPageProps> = ({
  subjects,
  tasks,
  onToggleTask,
  onSaveTask,
  onDeleteTask,
}) => {
  const titleInputRef = useRef<HTMLInputElement | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');

  const defaultSubject = subjects[0]?.name || 'Data Structures and Algorithms';
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState(defaultSubject);
  const [category, setCategory] = useState<TaskCategory>('Study');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [date, setDate] = useState('2026-12-11');
  const [time, setTime] = useState('19:00');

  const completedCount = tasks.filter((t) => t.completed).length;
  const pendingCount = tasks.length - completedCount;
  const pct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const filteredTasks = useMemo(() => {
    if (filter === 'pending') return tasks.filter((t) => !t.completed);
    if (filter === 'completed') return tasks.filter((t) => t.completed);
    return tasks;
  }, [tasks, filter]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSubject(defaultSubject);
    setCategory('Study');
    setPriority('Medium');
    setDate('2026-12-11');
    setTime('19:00');
  };

  const handleEdit = (task: DailyTask) => {
    setEditingId(task.id);
    setTitle(task.title);
    setSubject(task.subject);
    setCategory(task.category);
    setPriority(task.priority);
    setDate(task.date);
    setTime(task.time);
    titleInputRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onSaveTask({
      id: editingId ?? undefined,
      title: trimmed,
      subject,
      category,
      priority,
      date,
      time,
    });
    resetForm();
  };

  const scrollToForm = () => {
    titleInputRef.current?.focus();
    titleInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <>
      <section
        aria-labelledby="tasks-page-heading"
        className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md"
      >
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface-variant">
            B.Tech CSE · Semester 3 · Friday, Dec 11
          </span>
          <h1
            id="tasks-page-heading"
            className="font-display text-display-lg-mobile md:text-display-lg text-on-surface"
          >
            Daily Tasks
          </h1>
          <p className="font-body text-body-md text-on-surface-variant max-w-prose">
            Plan your daily study blocks, assignments, revision sessions, and lab practice.
          </p>
        </div>

        <button
          type="button"
          onClick={scrollToForm}
          className="self-start sm:self-center inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm bg-primary text-on-primary rounded-stitch font-label text-label-lg hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-150 shrink-0 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            add
          </span>
          <span>Add New Task</span>
        </button>
      </section>

      <section
        aria-labelledby="progress-heading"
        className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex flex-col gap-gutter-xs">
            <h2 id="progress-heading" className="font-title text-title-lg text-on-surface">
              Daily completion progress
            </h2>
            <p className="font-body text-body-md text-on-surface-variant tabular-nums">
              {completedCount} of {tasks.length} tasks completed today
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-secondary-soft text-on-secondary-soft font-label text-label-md tabular-nums">
              {pendingCount} Pending
            </span>
            <span className="font-headline text-headline-md text-primary tabular-nums">{pct}%</span>
          </div>
        </div>
        <div className="w-full h-3 rounded-full bg-surface-container overflow-hidden">
          <div
            className="h-full rounded-full bg-primary transition-all duration-200"
            style={{ width: `${pct}%` }}
          />
        </div>
      </section>

      <section
        aria-labelledby="task-form-heading"
        className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
      >
        <header className="flex items-center justify-between gap-gutter-sm">
          <h2 id="task-form-heading" className="font-title text-title-lg text-on-surface">
            {editingId ? 'Edit study task' : 'Create a study task'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="font-label text-label-md text-on-surface-variant hover:text-on-surface"
            >
              Cancel edit
            </button>
          )}
        </header>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-end">
          <div className="md:col-span-5 flex flex-col gap-gutter-xs">
            <label htmlFor="task-title-input" className="font-label text-label-md text-on-surface">
              Task title
            </label>
            <input
              ref={titleInputRef}
              id="task-title-input"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Practice Dijkstra & Bellman-Ford problems"
              className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-md font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="md:col-span-4 flex flex-col gap-gutter-xs">
            <label htmlFor="task-subject-select" className="font-label text-label-md text-on-surface">
              Subject
            </label>
            <select
              id="task-subject-select"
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

          <div className="md:col-span-3 flex flex-col gap-gutter-xs">
            <label htmlFor="task-category-select" className="font-label text-label-md text-on-surface">
              Category
            </label>
            <select
              id="task-category-select"
              value={category}
              onChange={(e) => setCategory(e.target.value as TaskCategory)}
              className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-md font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            >
              <option value="Study">Study</option>
              <option value="Revision">Revision</option>
              <option value="Assignment">Assignment</option>
              <option value="Practice">Practice</option>
            </select>
          </div>

          <div className="md:col-span-3 flex flex-col gap-gutter-xs">
            <label htmlFor="task-priority-select" className="font-label text-label-md text-on-surface">
              Priority
            </label>
            <select
              id="task-priority-select"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-md font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div className="md:col-span-3 flex flex-col gap-gutter-xs">
            <label htmlFor="task-date-input" className="font-label text-label-md text-on-surface">
              Due date
            </label>
            <input
              id="task-date-input"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-md font-mono text-mono-md text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="md:col-span-3 flex flex-col gap-gutter-xs">
            <label htmlFor="task-time-input" className="font-label text-label-md text-on-surface">
              Due time
            </label>
            <input
              id="task-time-input"
              type="time"
              required
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full px-gutter-md py-gutter-sm bg-surface border border-outline-variant rounded-md font-mono text-mono-md text-on-surface tabular-nums focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="md:col-span-3 flex">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm bg-primary text-on-primary rounded-stitch font-label text-label-lg hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-150 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                add_task
              </span>
              <span>{editingId ? 'Save Changes' : 'Add Task'}</span>
            </button>
          </div>
        </form>
      </section>

      <section
        aria-labelledby="task-list-heading"
        className="bg-surface-container-lowest border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
      >
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-sm border-b border-outline-variant">
          <h2 id="task-list-heading" className="font-headline text-headline-md text-on-surface">
            Study task list
          </h2>

          <div
            role="tablist"
            aria-label="Filter tasks"
            className="inline-flex p-gutter-xs rounded-md bg-surface border border-outline-variant gap-gutter-xs self-start sm:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'all'}
              onClick={() => setFilter('all')}
              className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-md transition-colors duration-150 whitespace-nowrap ${
                filter === 'all'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              All Tasks (<span className="tabular-nums">{tasks.length}</span>)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'pending'}
              onClick={() => setFilter('pending')}
              className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-md transition-colors duration-150 whitespace-nowrap ${
                filter === 'pending'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Pending (<span className="tabular-nums">{pendingCount}</span>)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'completed'}
              onClick={() => setFilter('completed')}
              className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-md transition-colors duration-150 whitespace-nowrap ${
                filter === 'completed'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Completed (<span className="tabular-nums">{completedCount}</span>)
            </button>
          </div>
        </header>

        {filteredTasks.length > 0 ? (
          <ul className="flex flex-col gap-gutter-sm">
            {filteredTasks.map((task) => (
              <li
                key={task.id}
                className={`flex flex-col md:flex-row md:items-center justify-between gap-gutter-md p-gutter-md rounded-md border ${
                  task.completed
                    ? 'bg-surface border-outline-variant'
                    : 'bg-surface-container-lowest border-outline-variant'
                }`}
              >
                <div className="flex items-start gap-gutter-md min-w-0">
                  <button
                    type="button"
                    aria-pressed={task.completed}
                    aria-label={task.completed ? 'Mark task incomplete' : 'Mark task complete'}
                    onClick={() => onToggleTask(task.id)}
                    className={`mt-0.5 w-6 h-6 rounded-sm flex items-center justify-center shrink-0 transition-colors duration-150 ${
                      task.completed
                        ? 'bg-success text-on-success'
                        : 'border-2 border-outline bg-surface-container-lowest text-on-success hover:border-primary'
                    }`}
                  >
                    {task.completed && (
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        check
                      </span>
                    )}
                  </button>
                  <div className="flex flex-col gap-gutter-xs min-w-0">
                    <span
                      className={`font-title text-title-md ${
                        task.completed
                          ? 'text-on-surface-variant line-through'
                          : 'text-on-surface'
                      }`}
                    >
                      {task.title}
                    </span>
                    <div className="flex flex-wrap items-center gap-gutter-xs">
                      <span className="px-gutter-sm py-gutter-xs rounded-full bg-primary-soft text-on-primary-soft font-label text-label-md">
                        {task.subject}
                      </span>
                      <span className="px-gutter-sm py-gutter-xs rounded-full bg-secondary-soft text-on-secondary-soft font-label text-label-md">
                        {task.category}
                      </span>
                      <span
                        className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-md ${priorityClasses(
                          task.priority
                        )}`}
                      >
                        {task.priority}
                      </span>
                      <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                        {formatDueLabel(task.date, task.time)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-gutter-xs shrink-0 self-end md:self-center">
                  <button
                    type="button"
                    onClick={() => handleEdit(task)}
                    className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-stitch text-primary hover:bg-primary-soft font-label text-label-md"
                  >
                    <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                      edit
                    </span>
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-stitch text-error hover:bg-error-container font-label text-label-md"
                  >
                    <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                      delete
                    </span>
                    <span>Delete</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="py-gutter-xl text-center flex flex-col items-center gap-gutter-xs">
            <span className="material-symbols-outlined text-headline-md text-on-surface-variant" aria-hidden="true">
              task_alt
            </span>
            <p className="font-title text-title-md text-on-surface">No tasks in this view</p>
            <p className="font-body text-body-md text-on-surface-variant">
              Switch filters or create a new study task above.
            </p>
          </div>
        )}
      </section>
    </>
  );
};
