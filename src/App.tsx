import { useEffect, useState } from 'react';
import { SidebarLayout } from './components/SidebarLayout';
import { AiTimetablePage } from './pages/AiTimetablePage';
import { DailyTasksPage } from './pages/DailyTasksPage';
import { DashboardPage } from './pages/DashboardPage';
import { ExamCountdownPage } from './pages/ExamCountdownPage';
import { ProgressTrackerPage } from './pages/ProgressTrackerPage';
import { SubjectsPage } from './pages/SubjectsPage';
import { useSmartStudyStore } from './store/useSmartStudyStore';
import type { DailyTask, ExamItem, PageId, Subject } from './types';

const VALID_PAGES: PageId[] = [
  'dashboard',
  'subjects',
  'ai-timetable',
  'daily-tasks',
  'progress-tracker',
  'exam-countdown',
];

function getPageFromHash(): PageId {
  const hash = window.location.hash.replace(/^#/, '') as PageId;
  return VALID_PAGES.includes(hash) ? hash : 'dashboard';
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>(getPageFromHash);
  const store = useSmartStudyStore();

  useEffect(() => {
    const onHashChange = () => setActivePage(getPageFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (page: PageId) => {
    setActivePage(page);
    window.location.hash = page;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleScheduleBlock = (id: string) => {
    store.setTodaySchedule((prev) =>
      prev.map((block) =>
        block.id === id ? { ...block, completed: !block.completed } : block
      )
    );
  };

  const handleSaveSubject = (
    input: Omit<Subject, 'id' | 'weeklyHours' | 'statusNote' | 'icon' | 'accent'> & {
      id?: string;
    }
  ) => {
    if (input.id) {
      store.setSubjects((prev) =>
        prev.map((s) =>
          s.id === input.id
            ? {
                ...s,
                name: input.name,
                code: input.code,
                faculty: input.faculty,
                totalUnits: input.totalUnits,
                completedUnits: input.completedUnits,
                statusNote: `${Math.max(0, input.totalUnits - input.completedUnits)} units left`,
              }
            : s
        )
      );
    } else {
      const icons = ['code', 'memory', 'functions', 'developer_board', 'account_balance', 'menu_book'];
      store.setSubjects((prev) => {
        const nextAccent = prev.length % 2 === 0 ? 'primary' : 'secondary';
        const nextIcon = icons[prev.length % icons.length];
        return [
          ...prev,
          {
            id: String(Date.now()),
            name: input.name,
            code: input.code,
            faculty: input.faculty,
            totalUnits: input.totalUnits,
            completedUnits: input.completedUnits,
            weeklyHours: 4.0,
            statusNote: `${Math.max(0, input.totalUnits - input.completedUnits)} units left`,
            icon: nextIcon,
            accent: nextAccent,
          },
        ];
      });
    }
  };

  const handleDeleteSubject = (id: string) => {
    store.setSubjects((prev) => prev.filter((s) => s.id !== id));
  };

  const handleToggleTask = (id: string) => {
    store.setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleSaveTask = (input: Omit<DailyTask, 'id' | 'completed'> & { id?: string }) => {
    if (input.id) {
      store.setTasks((prev) =>
        prev.map((t) =>
          t.id === input.id
            ? {
                ...t,
                title: input.title,
                subject: input.subject,
                category: input.category,
                priority: input.priority,
                date: input.date,
                time: input.time,
              }
            : t
        )
      );
    } else {
      store.setTasks((prev) => [
        {
          id: String(Date.now()),
          title: input.title,
          subject: input.subject,
          category: input.category,
          priority: input.priority,
          date: input.date,
          time: input.time,
          completed: false,
        },
        ...prev,
      ]);
    }
  };

  const handleDeleteTask = (id: string) => {
    store.setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const handleSaveExam = (
    input: Omit<ExamItem, 'id' | 'code' | 'timeLabel' | 'venue' | 'status'> & { id?: string }
  ) => {
    const matchedSubject = store.subjects.find((s) => s.name === input.subject);
    const courseCode = matchedSubject?.code || 'CS300';

    if (input.id) {
      store.setExams((prev) =>
        prev.map((e) =>
          e.id === input.id
            ? {
                ...e,
                name: input.name,
                subject: input.subject,
                code: courseCode,
                type: input.type,
                date: input.date,
                prep: input.prep,
              }
            : e
        )
      );
    } else {
      store.setExams((prev) => [
        ...prev,
        {
          id: String(Date.now()),
          name: input.name,
          subject: input.subject,
          code: courseCode,
          type: input.type,
          date: input.date,
          timeLabel: '09:30 AM',
          venue: 'Main Hall',
          prep: input.prep,
          status: 'upcoming',
        },
      ]);
    }
  };

  const handleDeleteExam = (id: string) => {
    store.setExams((prev) => prev.filter((e) => e.id !== id));
  };

  return (
    <SidebarLayout
      activePage={activePage}
      onNavigate={navigate}
      timetableBlockCount={store.todaySchedule.length}
    >
      {activePage === 'dashboard' && (
        <DashboardPage
          subjects={store.subjects}
          schedule={store.todaySchedule}
          tasks={store.tasks}
          exams={store.exams}
          onToggleScheduleBlock={handleToggleScheduleBlock}
          onUpdateSchedule={(blocks) => store.setTodaySchedule(() => blocks)}
          onNavigate={navigate}
        />
      )}

      {activePage === 'subjects' && (
        <SubjectsPage
          subjects={store.subjects}
          onSaveSubject={handleSaveSubject}
          onDeleteSubject={handleDeleteSubject}
        />
      )}

      {activePage === 'ai-timetable' && (
        <AiTimetablePage
          subjects={store.subjects}
          exams={store.exams}
          config={store.timetableConfig}
          days={store.timetableDays}
          note={store.timetableNote}
          onUpdateConfig={store.setTimetableConfig}
          onUpdateTimetable={store.setTimetableResult}
        />
      )}

      {activePage === 'daily-tasks' && (
        <DailyTasksPage
          subjects={store.subjects}
          tasks={store.tasks}
          onToggleTask={handleToggleTask}
          onSaveTask={handleSaveTask}
          onDeleteTask={handleDeleteTask}
        />
      )}

      {activePage === 'progress-tracker' && (
        <ProgressTrackerPage subjects={store.subjects} tasks={store.tasks} />
      )}

      {activePage === 'exam-countdown' && (
        <ExamCountdownPage
          subjects={store.subjects}
          exams={store.exams}
          onSaveExam={handleSaveExam}
          onDeleteExam={handleDeleteExam}
        />
      )}
    </SidebarLayout>
  );
}
