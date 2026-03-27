export interface Mood {
  emoji: string;
  name: string;
  happiness: number;
}
export const MOODS = [
  {
    name: 'HAPPY',
    emoji: '😊',
    happiness: 100,
  },
  {
    name: 'GOOD',
    emoji: '🙂',
    happiness: 80,
  },
  {
    name: 'NEUTRAL',
    emoji: '😐',
    happiness: 50,
  },
  {
    name: 'TIRED',
    emoji: '😴',
    happiness: 20,
  },
  {
    name: 'STRESSED',
    emoji: '😰',
    happiness: 0,
  },
];

export interface Habit {
  id: number;
  name: string;
  completed: boolean;
  streak: number;
}

export interface Task {
  id: number;
  title: string;
  time: string;
  completed: boolean;
}

export interface Insight {
  message: string;
}

export interface FocusStats {
  focusTime: string;
  tasksDone: string;
  wellnessScore: number;
}

export interface WeeklyStats {
  day: string;
  mood: number;
  productivity: number;
}

export interface TodayMood {
  moods: Mood[];
  energyLevel: number;
  stressLevel: number;
}

export interface DashboardData {
  todayMood: TodayMood;
  habits: Habit[];
  tasks: Task[];
  insight: Insight;
  stats: FocusStats;
  weeklyStats: WeeklyStats[];
}
