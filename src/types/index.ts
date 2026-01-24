export type TaskStatus = 'pending' | 'in-progress' | 'completed' | 'overdue' | 'archived';

export interface Task {
  id: string;
  subject: string;
  reference: string;
  referenceDate: string;
  details: string;
  assignedTo: string;
  deadline: string;
  notes?: string;
  status: TaskStatus;
  createdAt: string;
}

export type AccidentNature = 'مادية' | 'جسدية' | 'قاتلة';

export interface Accident {
  id: string;
  reportNumber: string;
  unit: string;
  date: string;
  nature: AccidentNature;
  assignedTo: string;
  status: TaskStatus;
  notes?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  read: boolean;
  createdAt: string;
}

export interface User {
  name: string;
  role: string;
}
