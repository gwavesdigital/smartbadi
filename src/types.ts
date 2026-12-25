export type ViewType = 
  | 'home'
  | 'setup'
  | 'login'
  | 'reset'
  | 'dashboard'
  | 'ediary'
  | 'announcement'
  | 'mdm'
  | 'reports';

export interface SchoolProfile {
  district: string;
  mandal: string;
  village: string;
  schoolName: string;
  hmName: string;
  password?: string;
  isInstalled?: boolean;
}

export interface ActivityRecord {
  id: string;
  type: 'Classroom E-Diary' | 'School Announcement' | 'MDM & Cook Log';
  title: string;
  date: string;
  author: string;
  content: string;
  approvedBy: string;
  timestamp: string;
}

export interface SubjectItem {
  id: string;
  name: string;
  topic: string;
  isCustom?: boolean;
}

export interface MDMItem {
  id: string;
  name: string;
  served: boolean;
  isSponsor?: boolean;
}
