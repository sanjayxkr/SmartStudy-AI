import { useEffect, useState } from 'react';
import type {
  DailyTask,
  ExamItem,
  Subject,
  TimetableConfig,
  TimetableDay,
  TodayScheduleBlock,
} from '../types';

const STORAGE_KEY = 'smartstudy_workspace_v1';

export const INITIAL_SUBJECTS: Subject[] = [
  {
    id: '1',
    code: 'PCC-CS301',
    name: 'Data Structures and Algorithms',
    faculty: 'Prof. Arvind Kulkarni',
    totalUnits: 6,
    completedUnits: 5,
    weeklyHours: 9.5,
    statusNote: '2 units left',
    icon: 'code',
    accent: 'primary',
  },
  {
    id: '2',
    code: 'PCC-CS302',
    name: 'Computer Organization',
    faculty: 'Dr. Meenakshi Iyer',
    totalUnits: 5,
    completedUnits: 3,
    weeklyHours: 8.0,
    statusNote: 'Exam Mon',
    icon: 'memory',
    accent: 'secondary',
  },
  {
    id: '3',
    code: 'BSC301',
    name: 'Engineering Mathematics III',
    faculty: 'Dr. Rajeshwari Nair',
    totalUnits: 5,
    completedUnits: 4,
    weeklyHours: 6.5,
    statusNote: 'Tutorial Fri',
    icon: 'functions',
    accent: 'primary',
  },
  {
    id: '4',
    code: 'ESC301',
    name: 'Analog and Digital Electronics',
    faculty: 'Prof. Subhash Chatterjee',
    totalUnits: 5,
    completedUnits: 3,
    weeklyHours: 5.5,
    statusNote: 'Lab viva Thu',
    icon: 'developer_board',
    accent: 'secondary',
  },
  {
    id: '5',
    code: 'HSMC301',
    name: 'Economics for Engineers',
    faculty: 'Dr. Ananya Deshmukh',
    totalUnits: 4,
    completedUnits: 3,
    weeklyHours: 4.0,
    statusNote: 'On track',
    icon: 'account_balance',
    accent: 'primary',
  },
];

export const INITIAL_TODAY_SCHEDULE: TodayScheduleBlock[] = [
  {
    id: 'sched-1',
    timeRange: '09:30 – 11:00',
    subjectCode: 'CS301',
    title: 'Data Structures: Binary Search Trees & AVL Rotations',
    tag: 'Completed',
    completed: true,
    accent: 'primary',
  },
  {
    id: 'sched-2',
    timeRange: '13:00 – 14:30',
    subjectCode: 'CS302',
    title: 'Computer Organization: Pipelining & Cache Mapping',
    tag: 'Next up',
    completed: false,
    accent: 'secondary',
  },
  {
    id: 'sched-3',
    timeRange: '16:00 – 17:15',
    subjectCode: 'MA301',
    title: 'Engineering Mathematics: Laplace Transforms Practice',
    tag: 'AI Scheduled',
    completed: false,
    accent: 'primary',
  },
  {
    id: 'sched-4',
    timeRange: '19:30 – 20:30',
    subjectCode: 'EC301',
    title: 'Analog & Digital Electronics: Op-Amp & K-Map Drill',
    tag: 'Spaced Rep',
    completed: false,
    accent: 'secondary',
  },
];

export const INITIAL_TASKS: DailyTask[] = [
  {
    id: '1',
    title: 'Implement AVL Tree Rotations & Dry Run 5 Cases',
    subject: 'Data Structures and Algorithms',
    category: 'Practice',
    priority: 'High',
    date: '2026-12-11',
    time: '17:30',
    completed: true,
  },
  {
    id: '2',
    title: 'Revise Pipelining Hazards & Cache Mapping Formulas',
    subject: 'Computer Organization',
    category: 'Revision',
    priority: 'High',
    date: '2026-12-11',
    time: '19:30',
    completed: false,
  },
  {
    id: '3',
    title: 'Complete Laplace Transform Tutorial Sheet 4',
    subject: 'Engineering Mathematics III',
    category: 'Assignment',
    priority: 'Medium',
    date: '2026-12-11',
    time: '21:00',
    completed: false,
  },
  {
    id: '4',
    title: 'Solve K-Map Minimization & Op-Amp Numericals',
    subject: 'Analog and Digital Electronics',
    category: 'Study',
    priority: 'Medium',
    date: '2026-12-12',
    time: '10:00',
    completed: false,
  },
  {
    id: '5',
    title: 'Summarize Elasticity & Cost-Volume-Profit Notes',
    subject: 'Economics for Engineers',
    category: 'Revision',
    priority: 'Low',
    date: '2026-12-11',
    time: '14:00',
    completed: true,
  },
];

export const INITIAL_EXAMS: ExamItem[] = [
  {
    id: '1',
    name: 'Computer Organization End-Sem',
    subject: 'Computer Organization',
    code: 'PCC-CS302',
    type: 'End Semester',
    date: '2026-12-16',
    timeLabel: '09:30 AM',
    venue: 'Block C-204',
    prep: 72,
    status: 'upcoming',
  },
  {
    id: '2',
    name: 'Data Structures & Algorithms Theory',
    subject: 'Data Structures and Algorithms',
    code: 'PCC-CS301',
    type: 'End Semester',
    date: '2026-12-21',
    timeLabel: '02:00 PM',
    venue: 'Main Hall',
    prep: 85,
    status: 'upcoming',
  },
  {
    id: '3',
    name: 'Engineering Mathematics III Final',
    subject: 'Engineering Mathematics III',
    code: 'BSC301',
    type: 'End Semester',
    date: '2026-12-24',
    timeLabel: '10:00 AM',
    venue: 'LH-102',
    prep: 78,
    status: 'upcoming',
  },
  {
    id: '4',
    name: 'Analog & Digital Electronics Practical',
    subject: 'Analog and Digital Electronics',
    code: 'ESC301',
    type: 'Internal Assessment',
    date: '2026-12-28',
    timeLabel: '09:00 AM',
    venue: 'ECE Lab 2',
    prep: 64,
    status: 'upcoming',
  },
  {
    id: '5',
    name: 'Data Structures Mid-Semester',
    subject: 'Data Structures and Algorithms',
    code: 'PCC-CS301',
    type: 'Mid Semester',
    date: '2026-10-18',
    timeLabel: '10:00 AM',
    venue: 'Main Hall',
    prep: 100,
    status: 'completed',
    scoreLabel: 'Score: 27/30',
  },
  {
    id: '6',
    name: 'Economics for Engineers Quiz II',
    subject: 'Economics for Engineers',
    code: 'HSMC301',
    type: 'Internal Assessment',
    date: '2026-11-22',
    timeLabel: '11:30 AM',
    venue: 'LH-105',
    prep: 100,
    status: 'completed',
    scoreLabel: 'Score: 18/20',
  },
];

export const INITIAL_TIMETABLE_CONFIG: TimetableConfig = {
  selectedSubjectCodes: ['PCC-CS301', 'PCC-CS302', 'BSC301', 'ESC301', 'HSMC301'],
  hoursPerDay: 4,
  startTime: '18:00',
  endTime: '22:30',
  selectedDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
};

export const INITIAL_TIMETABLE_DAYS: TimetableDay[] = [
  {
    day: 'Monday',
    totalLabel: '4h 00m',
    totalMinutes: 240,
    blocks: [
      {
        id: 'mon-1',
        timeRange: '06:00 PM – 08:00 PM',
        durationLabel: '2h 00m',
        durationMinutes: 120,
        subjectName: 'Data Structures and Algorithms',
        subjectCode: 'PCC-CS301',
      },
      {
        id: 'mon-2',
        timeRange: '08:30 PM – 10:30 PM',
        durationLabel: '2h 00m',
        durationMinutes: 120,
        subjectName: 'Computer Organization',
        subjectCode: 'PCC-CS302',
      },
    ],
  },
  {
    day: 'Tuesday',
    totalLabel: '4h 00m',
    totalMinutes: 240,
    blocks: [
      {
        id: 'tue-1',
        timeRange: '06:00 PM – 08:00 PM',
        durationLabel: '2h 00m',
        durationMinutes: 120,
        subjectName: 'Engineering Mathematics III',
        subjectCode: 'BSC301',
      },
      {
        id: 'tue-2',
        timeRange: '08:30 PM – 10:30 PM',
        durationLabel: '2h 00m',
        durationMinutes: 120,
        subjectName: 'Analog and Digital Electronics',
        subjectCode: 'ESC301',
      },
    ],
  },
  {
    day: 'Wednesday',
    totalLabel: '4h 00m',
    totalMinutes: 240,
    blocks: [
      {
        id: 'wed-1',
        timeRange: '06:00 PM – 08:00 PM',
        durationLabel: '2h 00m',
        durationMinutes: 120,
        subjectName: 'Data Structures and Algorithms',
        subjectCode: 'PCC-CS301',
      },
      {
        id: 'wed-2',
        timeRange: '08:30 PM – 10:30 PM',
        durationLabel: '2h 00m',
        durationMinutes: 120,
        subjectName: 'Economics for Engineers',
        subjectCode: 'HSMC301',
      },
    ],
  },
  {
    day: 'Thursday',
    totalLabel: '4h 00m',
    totalMinutes: 240,
    blocks: [
      {
        id: 'thu-1',
        timeRange: '06:00 PM – 08:00 PM',
        durationLabel: '2h 00m',
        durationMinutes: 120,
        subjectName: 'Computer Organization',
        subjectCode: 'PCC-CS302',
      },
      {
        id: 'thu-2',
        timeRange: '08:30 PM – 10:30 PM',
        durationLabel: '2h 00m',
        durationMinutes: 120,
        subjectName: 'Engineering Mathematics III',
        subjectCode: 'BSC301',
      },
    ],
  },
  {
    day: 'Friday',
    totalLabel: '4h 00m',
    totalMinutes: 240,
    blocks: [
      {
        id: 'fri-1',
        timeRange: '06:00 PM – 08:00 PM',
        durationLabel: '2h 00m',
        durationMinutes: 120,
        subjectName: 'Analog and Digital Electronics',
        subjectCode: 'ESC301',
      },
      {
        id: 'fri-2',
        timeRange: '08:30 PM – 10:30 PM',
        durationLabel: '2h 00m',
        durationMinutes: 120,
        subjectName: 'Data Structures and Algorithms',
        subjectCode: 'PCC-CS301',
      },
    ],
  },
  {
    day: 'Saturday',
    totalLabel: '4h 00m',
    totalMinutes: 240,
    blocks: [
      {
        id: 'sat-1',
        timeRange: '06:00 PM – 08:00 PM',
        durationLabel: '2h 00m',
        durationMinutes: 120,
        subjectName: 'Engineering Mathematics III',
        subjectCode: 'BSC301',
      },
      {
        id: 'sat-2',
        timeRange: '08:30 PM – 10:30 PM',
        durationLabel: '2h 00m',
        durationMinutes: 120,
        subjectName: 'Economics for Engineers',
        subjectCode: 'HSMC301',
      },
    ],
  },
  {
    day: 'Sunday',
    totalLabel: '2h 00m',
    totalMinutes: 120,
    subtitle: 'Weekly Revision & Mock Quiz',
    blocks: [
      {
        id: 'sun-1',
        timeRange: '06:00 PM – 07:00 PM',
        durationLabel: '1h 00m',
        durationMinutes: 60,
        subjectName: 'Computer Organization',
        subjectCode: 'PCC-CS302',
      },
      {
        id: 'sun-2',
        timeRange: '07:15 PM – 08:15 PM',
        durationLabel: '1h 00m',
        durationMinutes: 60,
        subjectName: 'Analog and Digital Electronics',
        subjectCode: 'ESC301',
      },
    ],
  },
];

export interface SmartStudyPersistedState {
  subjects: Subject[];
  todaySchedule: TodayScheduleBlock[];
  tasks: DailyTask[];
  exams: ExamItem[];
  timetableConfig: TimetableConfig;
  timetableDays: TimetableDay[];
  timetableNote: string;
}

const DEFAULT_STATE: SmartStudyPersistedState = {
  subjects: INITIAL_SUBJECTS,
  todaySchedule: INITIAL_TODAY_SCHEDULE,
  tasks: INITIAL_TASKS,
  exams: INITIAL_EXAMS,
  timetableConfig: INITIAL_TIMETABLE_CONFIG,
  timetableDays: INITIAL_TIMETABLE_DAYS,
  timetableNote: 'High-priority subjects scheduled earlier in your evening focus window',
};

function loadInitialState(): SmartStudyPersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<SmartStudyPersistedState>;
    return {
      subjects: Array.isArray(parsed.subjects) && parsed.subjects.length > 0 ? parsed.subjects : DEFAULT_STATE.subjects,
      todaySchedule:
        Array.isArray(parsed.todaySchedule) && parsed.todaySchedule.length > 0
          ? parsed.todaySchedule
          : DEFAULT_STATE.todaySchedule,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : DEFAULT_STATE.tasks,
      exams: Array.isArray(parsed.exams) ? parsed.exams : DEFAULT_STATE.exams,
      timetableConfig: parsed.timetableConfig ?? DEFAULT_STATE.timetableConfig,
      timetableDays:
        Array.isArray(parsed.timetableDays) && parsed.timetableDays.length > 0
          ? parsed.timetableDays
          : DEFAULT_STATE.timetableDays,
      timetableNote: parsed.timetableNote ?? DEFAULT_STATE.timetableNote,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function computeDaysLeft(dateStr: string): number {
  const today = new Date('2026-12-11T00:00:00');
  const target = new Date(dateStr + 'T00:00:00');
  if (Number.isNaN(target.getTime())) return 0;
  return Math.max(0, Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));
}

export function useSmartStudyStore() {
  const [state, setState] = useState<SmartStudyPersistedState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const setSubjects = (updater: (prev: Subject[]) => Subject[]) =>
    setState((prev) => ({ ...prev, subjects: updater(prev.subjects) }));

  const setTodaySchedule = (updater: (prev: TodayScheduleBlock[]) => TodayScheduleBlock[]) =>
    setState((prev) => ({ ...prev, todaySchedule: updater(prev.todaySchedule) }));

  const setTasks = (updater: (prev: DailyTask[]) => DailyTask[]) =>
    setState((prev) => ({ ...prev, tasks: updater(prev.tasks) }));

  const setExams = (updater: (prev: ExamItem[]) => ExamItem[]) =>
    setState((prev) => ({ ...prev, exams: updater(prev.exams) }));

  const setTimetableConfig = (updater: (prev: TimetableConfig) => TimetableConfig) =>
    setState((prev) => ({ ...prev, timetableConfig: updater(prev.timetableConfig) }));

  const setTimetableResult = (days: TimetableDay[], note: string) =>
    setState((prev) => ({ ...prev, timetableDays: days, timetableNote: note }));

  return {
    ...state,
    setSubjects,
    setTodaySchedule,
    setTasks,
    setExams,
    setTimetableConfig,
    setTimetableResult,
  };
}
