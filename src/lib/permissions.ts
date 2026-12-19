import { Role } from '../types';

export const TAB_PERMISSIONS: Record<string, readonly Role[]> = {
  dashboard: ['admin', 'teacher', 'student', 'parent'],
  showcase: ['admin', 'teacher', 'student', 'parent'],
  pins: ['admin', 'teacher', 'student', 'parent'],
  students: ['admin', 'teacher'],
  teachers: ['admin'],
  parents: ['admin'],
  classes: ['admin', 'teacher', 'student'],
  subjects: ['admin'],
  schedule: ['admin', 'teacher', 'student', 'parent'],
  attendance: ['admin', 'teacher', 'student', 'parent'],
  grades: ['admin', 'teacher', 'student', 'parent'],
  assignments: ['admin', 'teacher', 'student', 'parent'],
  exams: ['admin', 'teacher', 'student', 'parent'],
  materials: ['admin', 'teacher', 'student'],
  messages: ['admin', 'teacher', 'student', 'parent'],
  notifications: ['admin', 'teacher', 'student', 'parent'],
  calendar: ['admin', 'teacher', 'student', 'parent'],
  finance: ['admin', 'parent'],
  reports: ['admin'],
  settings: ['admin', 'teacher', 'student', 'parent']
};

export const canAccessTab = (role: Role, tab: string): boolean => {
  const allowedRoles = TAB_PERMISSIONS[tab];
  if (!allowedRoles) return false;
  return allowedRoles.includes(role);
};

export const resolveAuthorizedTab = (role: Role, requestedTab: string): string => {
  return canAccessTab(role, requestedTab) ? requestedTab : 'dashboard';
};
