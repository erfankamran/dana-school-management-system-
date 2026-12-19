export type Role = 'admin' | 'teacher' | 'student' | 'parent';

export type Language = 'fa' | 'en';

export interface User {
  id: string;
  name: string;
  nameFa: string;
  email: string;
  avatar: string;
  role: Role;
  phone?: string;
  nationalId?: string;
}

export interface AuthenticatedUser {
  id: string;
  role: Role;
  name: string;
  nameFa: string;
  titleFa: string;
  titleEn: string;
  nationalCode: string;
  avatar: string;
  email?: string;
  phone?: string;
  entityId: string;
  isInitialPassword?: boolean;
}

export interface StudentAchievement {
  id: string;
  titleFa: string;
  levelFa: string; // مدرسه‌ای، منطقه‌ای، استانی، کشوری
  categoryFa: string; // علمی، پژوهشی، قرآنی، ورزشی، هنری
  year: string;
  rankFa?: string;
}

export interface AcademicTrajectoryYear {
  academicYear: string;
  gradeNameFa: string;
  schoolNameFa: string;
  gpa: number;
  conductScore: number;
  rankInClass?: number;
  statusFa: string;
}

export interface Student {
  id: string;
  name: string;
  nameFa: string;
  studentCode: string;
  nationalCode?: string;
  avatar: string;
  grade: number; // 7, 8, 9, 10, 11, 12
  classId: string;
  className: string;
  classNameFa: string;
  major?: string;
  majorFa?: string;
  parentId: string;
  parentName: string;
  parentNameFa: string;
  parentPhone: string;
  parentJobFa?: string;
  motherNameFa?: string;
  motherPhone?: string;
  birthDate: string;
  birthPlaceFa?: string;
  bloodType?: string;
  healthStatusFa?: string;
  address: string;
  addressFa: string;
  attendanceRate: number; // percentage e.g. 96
  absencesCount: number;
  delaysCount?: number;
  averageGrade: number; // out of 20 (standard in Persian/French systems) or GPA
  conductScore?: number; // 0-20
  classRank?: number; // e.g. 2
  totalStudentsInClass?: number;
  status: 'active' | 'probation' | 'graduated' | 'transferred';
  financialStatus: 'paid' | 'partial' | 'pending' | 'overdue';
  pendingTuition: number; // in Tomans or currency
  totalTuition: number;
  emergencyContact: string;
  bioFa?: string;
  careerInterestFa?: string;
  skillsFa?: string[];
  achievementsFa?: StudentAchievement[];
  academicTrajectory?: AcademicTrajectoryYear[];
  extracurricularsFa?: string[];
}

export interface Teacher {
  id: string;
  name: string;
  nameFa: string;
  firstName?: string;
  lastName?: string;
  teacherCode: string;
  nationalCode?: string;
  avatar: string;
  email: string;
  phone: string;
  birthDate?: string;
  gender?: 'male' | 'female';
  address?: string;
  addressFa?: string;
  specialty?: string;
  specialtyFa?: string;
  subjectIds: string[];
  subjectNames: string[];
  subjectNamesFa: string[];
  classIds: string[];
  classNames: string[];
  classNamesFa?: string[];
  experienceYears: number;
  degree: string;
  degreeFa: string;
  status: 'active' | 'on_leave' | 'part_time';
  weeklyHours: number;
  bio?: string;
  bioFa?: string;
}

export interface Parent {
  id: string;
  name: string;
  nameFa: string;
  nationalCode?: string;
  avatar: string;
  email: string;
  phone: string;
  job: string;
  jobFa: string;
  childrenIds: string[];
  financialStatus: 'paid' | 'partial' | 'pending' | 'overdue';
  totalTuition: number;
  paidTuition: number;
  address: string;
  addressFa: string;
}

export interface ClassRoom {
  id: string;
  name: string;
  nameFa: string;
  grade: number;
  section: string; // A, B, C
  major?: string;
  majorFa?: string;
  homeroomTeacherId: string;
  homeroomTeacherName: string;
  homeroomTeacherNameFa: string;
  studentCount: number;
  capacity: number;
  roomNumber: string;
  academicYear: string;
  averageGpa: number;
  attendanceRate: number;
  status: 'active' | 'archived';
  description?: string;
  descriptionFa?: string;
}

export interface Subject {
  id: string;
  name: string;
  nameFa: string;
  code: string;
  grade: number;
  major?: string;
  majorFa?: string;
  department: string;
  departmentFa: string;
  courseType?: 'specialized' | 'general' | 'skill';
  teacherId: string;
  teacherName: string;
  teacherNameFa: string;
  credits: number;
  weeklyPeriods: number;
  status: 'active' | 'inactive';
  assignedClassIds?: string[];
  description?: string;
  descriptionFa?: string;
}

export type TimetableDay = 'Saturday' | 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday';

export interface TimetableSlot {
  id: string;
  day: TimetableDay;
  dayFa: string;
  period: number; // 1, 2, 3, 4, 5
  timeRange: string; // e.g. "08:00 - 09:30"
  subjectId: string;
  subjectName: string;
  subjectNameFa: string;
  classId: string;
  className: string;
  classNameFa: string;
  teacherId: string;
  teacherName: string;
  teacherNameFa: string;
  room: string;
}

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  studentNameFa: string;
  classId: string;
  className: string;
  date: string; // YYYY-MM-DD
  period: number;
  status: AttendanceStatus;
  notes?: string;
}

export type GradeType = 'homework' | 'quiz' | 'midterm' | 'final' | 'project' | 'participation';

export interface GradeItem {
  id: string;
  studentId: string;
  studentName: string;
  studentNameFa: string;
  subjectId: string;
  subjectName: string;
  subjectNameFa: string;
  classId: string;
  type: GradeType;
  score: number; // 0-20 scale
  maxScore: number;
  date: string;
  teacherId: string;
  teacherName: string;
  feedback?: string;
  feedbackFa?: string;
}

export interface Assignment {
  id: string;
  title: string;
  titleFa: string;
  description: string;
  descriptionFa: string;
  subjectId: string;
  subjectName: string;
  subjectNameFa: string;
  classId: string;
  className: string;
  classNameFa: string;
  teacherId: string;
  teacherName: string;
  teacherNameFa: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high';
  attachmentsCount: number;
  totalSubmissions: number;
  reviewedSubmissions: number;
  status: 'active' | 'closed' | 'draft';
  studentSubmissionStatus?: 'pending' | 'submitted' | 'late' | 'graded';
  studentScore?: number;
  studentFeedback?: string;
}

export interface ExamQuestion {
  id: string;
  question: string;
  questionFa: string;
  type: 'multiple_choice' | 'true_false' | 'short_answer' | 'essay';
  options?: string[];
  optionsFa?: string[];
  correctAnswer: number | string | boolean;
  sampleAnswerFa?: string;
  score: number;
}

export interface ExamSubmission {
  id: string;
  examId: string;
  studentId: string;
  studentName: string;
  studentNameFa: string;
  classNameFa: string;
  submittedAt: string;
  answers: Record<string, number | string>;
  questionScores: Record<string, number>;
  teacherFeedbacks?: Record<string, string>;
  overallFeedbackFa?: string;
  autoScore: number;
  manualScore: number;
  totalScore: number;
  passed: boolean;
  gradingStatus: 'auto_graded' | 'pending_review' | 'graded';
}

export interface Exam {
  id: string;
  title: string;
  titleFa: string;
  subjectId: string;
  subjectName: string;
  subjectNameFa: string;
  classId: string;
  className: string;
  classNameFa: string;
  teacherId: string;
  teacherName: string;
  date: string;
  startTime: string;
  durationMinutes: number;
  totalScore: number;
  passingScore: number;
  questionsCount: number;
  status: 'upcoming' | 'ongoing' | 'completed';
  questions: ExamQuestion[];
  studentResult?: {
    score: number;
    passed: boolean;
    submittedAt: string;
    gradingStatus?: 'auto_graded' | 'pending_review' | 'graded';
    overallFeedbackFa?: string;
  };
}

export interface LearningMaterial {
  id: string;
  title: string;
  titleFa: string;
  subjectId: string;
  subjectName: string;
  subjectNameFa: string;
  chapter: string;
  chapterFa: string;
  lesson: string;
  lessonFa: string;
  classIds: string[];
  format: 'pdf' | 'video' | 'doc' | 'slides' | 'link';
  fileSize?: string;
  uploadDate: string;
  teacherName: string;
  downloadUrl?: string;
  description?: string;
  descriptionFa?: string;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderNameFa: string;
  senderAvatar: string;
  senderRole: Role;
  receiverId: string;
  receiverName: string;
  receiverNameFa: string;
  subject: string;
  subjectFa: string;
  content: string;
  contentFa: string;
  timestamp: string;
  read: boolean;
  hasAttachment?: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  titleFa: string;
  description: string;
  descriptionFa: string;
  type: 'assignment' | 'grade' | 'absence' | 'exam' | 'message' | 'announcement' | 'finance';
  timestamp: string;
  read: boolean;
  urgent?: boolean;
  linkTab?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  titleFa: string;
  date: string;
  time?: string;
  type: 'exam' | 'holiday' | 'meeting' | 'event' | 'assignment';
  location?: string;
  locationFa?: string;
  description?: string;
  descriptionFa?: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  studentId: string;
  studentName: string;
  studentNameFa: string;
  parentId: string;
  parentName: string;
  parentNameFa: string;
  className: string;
  description: string;
  descriptionFa: string;
  amount: number; // e.g. in Tomans / Currency
  paidAmount: number;
  dueDate: string;
  status: 'paid' | 'partial' | 'pending' | 'overdue';
  paymentDate?: string;
  paymentMethod?: string;
  paymentMethodFa?: string;
}
