export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type Status = 'not-started' | 'in-progress' | 'completed' | 'on-hold';
export type ViewMode = 'list' | 'grid';

export interface Task {
  _id: string;
  title: string;
  description?: string;
  status: Status;
  priority: Priority;
  assignee?: string;
  team?: string;
  startDate?: string;
  dueDate?: string;
  totalElapsed: number;
  activeTimers: Array<{
    userId: string;
    startedAt: string;
  }>;
  members: string[];
  progress: number;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
}
