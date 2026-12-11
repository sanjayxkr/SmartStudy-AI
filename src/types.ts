export type PageId =
  | 'dashboard'
  | 'subjects'
  | 'ai-timetable'
  | 'daily-tasks'
  | 'progress-tracker'
  | 'exam-countdown';

export type AccentTone = 'primary' | 'secondary';

export interface Subject {
  id: string;
  code: string;
  name: string;
  faculty: string;
  totalUnits: number;
  completedUnits: number;
  weeklyHours: number;
  statusNote: string;
  icon: string;
  accent: AccentTone;
}

export type TaskCategory = 'Study' | 'Revision' | 'Assignment' | 'Practice';
export type TaskPriority = 'High' | 'Medium' | 'Low';

export interface DailyTask {
  id: string;
  title: string;
  subject: string;
  category: TaskCategory;
  priority: TaskPriority;
  date: string;
  time: string;
  completed: boolean;
}

export interface TodayScheduleBlock {
  id: string;
  timeRange: string;
  subjectCode: string;
  title: string;
  tag: string;
  completed: boolean;
  accent: AccentTone;
}

export type ExamType = 'Mid Semester' | 'End Semester' | 'Internal Assessment';
export type ExamStatus = 'upcoming' | 'completed';

export interface ExamItem {
  id: string;
  name: string;
  subject: string;
  code: string;
  type: ExamType;
  date: string;
  timeLabel: string;
  venue: string;
  prep: number;
  status: ExamStatus;
  scoreLabel?: string;
}

export interface TimetableBlock {
  id: string;
  timeRange: string;
  durationLabel: string;
  durationMinutes: number;
  subjectName: string;
  subjectCode: string;
  focusTopic?: string;
}

export interface TimetableDay {
  day: string;
  totalLabel: string;
  totalMinutes: number;
  subtitle?: string;
  blocks: TimetableBlock[];
}

export interface TimetableConfig {
  selectedSubjectCodes: string[];
  hoursPerDay: number;
  startTime: string;
  endTime: string;
  selectedDays: string[];
}
