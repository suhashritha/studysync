export interface User {
  id: string;
  name: string;
  email: string;
  college?: string;
  branch?: string;
  year?: string;
  streak: number;
  longestStreak: number;
  todayStudyTime: number; // in minutes
  dailyGoal: number; // in minutes
  totalStudyTime: number; // in minutes
  focusScore: number;
  studyHoursByDay: number[]; // e.g. Mon-Sun (7 items)
  bio?: string;
  badges: string[];
  isGuest?: boolean;
}

export interface Group {
  id: string;
  name: string;
  subject: string;
  membersCount: number;
  dailyGoal: number;
  members: string[];
  progress: number;
  sharedTimerState: {
    active: boolean;
    timeRemaining: number;
    sessionType: 'work' | 'break';
    sessionCount: number;
  };
}

export interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  text: string;
  timestamp: string;
  emoji?: string;
  fileData?: string; // base64 representation
}

export interface VoiceRoom {
  id: string;
  name: string;
  memberCount: number;
  members: string[];
  status: string;
}

export interface StudyNote {
  id: string;
  subject: string;
  title: string;
  content: string;
  updatedAt: string;
}

export interface StudyDoubt {
  id: string;
  question: string;
  subject: string;
  answer?: string;
  resolved: boolean;
  createdAt: string;
}

export interface StudySession {
  remainingSeconds: number;
  totalSeconds: number;
  isActive: boolean;
  type: 'work' | 'shortBreak' | 'longBreak';
  workSessionCount: number;
  totalWorkMinutes: number;
}
