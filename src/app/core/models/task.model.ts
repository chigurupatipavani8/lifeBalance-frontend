export type Priority   = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED';

export interface Task {
  id: number;
  title: string;
  description?: string;
  priority: Priority;
  status: TaskStatus;
  dueDate: string;        // ISO date string
  createdAt: string;
  overdue: boolean;
}

export interface TaskRequest {
  title: string;
  description?: string;
  priority: Priority;
  dueDate: string;
}

export interface TaskDashboardResponse {
  totalToday: number;
  completedToday: number;
  overdueCount: number;
  highPriorityCount: number;
  upcomingTasks: Task[];
}