export type TaskStatus = 'BACKLOG' | 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE';

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type MemberRole = 'DEVELOPER' | 'DESIGNER' | 'QA' | 'PRODUCT_MANAGER';

export interface Member {
  id: string;
  name: string;
  role: MemberRole;
  avatarColor: string; // Hex color for user circles
}

export interface ActivityLog {
  id: string;
  user: string;
  action: string; // e.g. "Status changed to IN_PROGRESS", "Logged 1.5 hours"
  timestamp: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  assignee: string; // Member name or ID
  reporter: string;
  timeEstimated: number; // in hours
  timeLogged: number; // in hours
  activities: ActivityLog[];
  createdAt: string;
  updatedAt: string;
}

export interface BoardColumn {
  id: TaskStatus;
  title: string;
  color: string;
}

export interface ProjectStats {
  total: number;
  backlog: number;
  todo: number;
  inProgress: number;
  inReview: number;
  done: number;
  critical: number;
  totalEstimatedHours: number;
  totalLoggedHours: number;
}
