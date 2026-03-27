export interface Habit {
    id: number;
    name: string;
    description?: string;
    emoji: string;
    frequencyType: 'DAILY' | 'WEEKLY' | 'CUSTOM';
    targetFrequency: number;
    createdAt: string;
  }
  
  export interface HabitDashboardItem {
    habitId: number;
    habitName: string;
    emoji: string;
    completedToday: boolean;
    currentStreak: number;
    weeklyCompletionRate: number;   // 0.0 – 1.0
  }
  
  export interface HabitWeeklyOverviewResponse {
    habits: HabitDashboardItem[];
    overallCompletionRate: number;
    totalCompletedToday: number;
    totalHabits: number;
  }
  
  export interface HabitRequest {
    name: string;
    description?: string;
    emoji: string;
    targetFrequency: number;
    frequencyType: 'DAILY' | 'WEEKLY' | 'CUSTOM';
  }