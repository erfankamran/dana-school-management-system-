import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import {
  Role,
  Language,
  Student,
  Teacher,
  Parent,
  ClassRoom,
  Subject,
  TimetableSlot,
  AttendanceRecord,
  AttendanceStatus,
  GradeItem,
  Assignment,
  Exam,
  ExamSubmission,
  AuthenticatedUser,
  LearningMaterial,
  Message,
  NotificationItem,
  CalendarEvent,
  Invoice
} from '../types';
import {
  initialClasses,
  initialSubjects,
  initialTeachers,
  initialParents,
  initialStudents,
  initialTimetable,
  initialAttendance,
  initialGrades,
  initialAssignments,
  initialExams,
  initialExamSubmissions,
  initialMaterials,
  initialMessages,
  initialNotifications,
  initialCalendarEvents,
  initialInvoices,
  schoolAdminAccount,
  DEFAULT_INITIAL_PASSWORD
} from '../data/mockData';
import { translations } from '../translations';
import { ToastProvider, Toast, useToastActions } from './ToastContext';
import {
  normalizeDigits,
  sanitizeText,
  hashPassword,
  verifyPasswordHash,
  checkLoginThrottle,
  recordFailedLoginAttempt,
  clearFailedLoginAttempts,
  parseAndValidateSession
} from '../lib/security';
import { resolveAuthorizedTab } from '../lib/permissions';
import {
  buildTeacherScopeMaps,
  calculateGradedSubmission,
  computeStudentAverage,
  evaluateExamSubmission
} from '../lib/academicHelpers';

export type { Toast };
export { normalizeDigits };

const AUTH_STORAGE_KEY = 'daneshyar_auth_user_v1';
const PASSWORDS_HASH_KEY = 'daneshyar_password_hashes_v2';
const LEGACY_PASSWORDS_KEY = 'daneshyar_custom_passwords_v1';

interface AppContextType {
  role: Role;
  setRole: (role: Role) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  direction: 'rtl' | 'ltr';
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedParentChildId: string;
  setSelectedParentChildId: (id: string) => void;

  // Authentication & Current User State
  authenticatedUser: AuthenticatedUser | null;
  loginWithNationalCode: (
    nationalCode: string,
    password: string
  ) => Promise<{ success: boolean; error?: string; user?: AuthenticatedUser }>;
  logout: () => void;
  changePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<{ success: boolean; error?: string }>;
  currentStudentId: string;
  currentStudent: Student | undefined;
  currentParentId: string;
  currentParent: Parent | undefined;

  // Data Collections
  students: Student[];
  teachers: Teacher[];
  parents: Parent[];
  classes: ClassRoom[];
  subjects: Subject[];
  timetable: TimetableSlot[];
  attendance: AttendanceRecord[];
  grades: GradeItem[];
  assignments: Assignment[];
  exams: Exam[];
  examSubmissions: ExamSubmission[];
  materials: LearningMaterial[];
  messages: Message[];
  notifications: NotificationItem[];
  calendarEvents: CalendarEvent[];
  invoices: Invoice[];

  // Mutators
  markAttendance: (
    studentId: string,
    classId: string,
    date: string,
    period: number,
    status: AttendanceStatus,
    notes?: string
  ) => void;
  markAllAttendance: (
    classId: string,
    date: string,
    period: number,
    status: AttendanceStatus
  ) => void;
  markClassAttendanceBulk: (
    classId: string,
    date: string,
    period: number,
    records: Array<{ studentId: string; status: AttendanceStatus; notes?: string }>
  ) => void;
  addAssignment: (asg: Omit<Assignment, 'id' | 'totalSubmissions' | 'reviewedSubmissions'>) => void;
  submitAssignment: (assignmentId: string, note?: string) => void;
  gradeAssignment: (assignmentId: string, score: number, feedback: string) => void;
  addGrade: (grade: Omit<GradeItem, 'id'>) => void;
  addBatchGrades: (newGrades: Array<Omit<GradeItem, 'id'>>) => void;
  addExam: (examData: Omit<Exam, 'id' | 'questionsCount' | 'totalScore'>) => Exam;
  updateExam: (id: string, data: Partial<Exam>) => void;
  deleteExam: (id: string) => void;
  submitExam: (
    examId: string,
    userAnswers: Record<string, number | string>
  ) => {
    score: number;
    passed: boolean;
    gradingStatus: 'auto_graded' | 'pending_review' | 'graded';
  };
  gradeExamSubmission: (
    submissionId: string,
    questionScores: Record<string, number>,
    overallFeedbackFa: string,
    teacherFeedbacks?: Record<string, string>
  ) => void;
  payInvoice: (invoiceId: string) => void;
  sendMessage: (
    receiverId: string,
    receiverName: string,
    receiverNameFa: string,
    subject: string,
    subjectFa: string,
    content: string,
    contentFa: string
  ) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Timetable mutators
  addTimetableSlot: (slot: Omit<TimetableSlot, 'id'>) => { success: boolean; error?: string };
  deleteTimetableSlot: (id: string) => void;

  // Teacher role scoping
  currentTeacherId: string;
  setCurrentTeacherId: (id: string) => void;
  currentTeacher: Teacher | undefined;
  getTeacherClasses: (teacherId: string) => ClassRoom[];
  getTeacherSubjects: (teacherId: string) => Subject[];
  isTeacherAuthorizedForClass: (teacherId: string, classId: string) => boolean;
  isTeacherAuthorizedForSubject: (teacherId: string, subjectId: string) => boolean;

  // Teacher mutators
  addTeacher: (teacherData: Omit<Teacher, 'id'>) => Teacher;
  updateTeacher: (id: string, data: Partial<Teacher>) => void;
  deleteTeacher: (id: string) => void;
  toggleTeacherStatus: (id: string) => void;

  // Class mutators
  addClass: (
    classData: Omit<ClassRoom, 'id' | 'studentCount' | 'averageGpa' | 'attendanceRate'>
  ) => ClassRoom;
  updateClass: (id: string, data: Partial<ClassRoom>) => void;
  deleteClass: (id: string) => void;
  addStudentToClass: (classId: string, studentId: string) => void;
  removeStudentFromClass: (classId: string, studentId: string) => void;

  // Subject mutators
  addSubject: (subjectData: Omit<Subject, 'id'>) => Subject;
  updateSubject: (id: string, data: Partial<Subject>) => void;
  deleteSubject: (id: string) => void;
  assignSubjectToClass: (subjectId: string, classId: string) => void;

  // Student mutators
  addStudent: (
    studentData: Omit<Student, 'id' | 'attendanceRate' | 'absencesCount' | 'averageGrade'>
  ) => Student;
  updateStudent: (id: string, data: Partial<Student>) => void;
  deleteStudent: (id: string) => void;

  // UI States
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  showToast: (title: string, message: string, type?: Toast['type']) => void;
  t: typeof translations.fa;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const verifyInitialDirectoryRecord = (candidate: AuthenticatedUser): boolean => {
  const code = normalizeDigits(candidate.nationalCode);
  if (candidate.role === 'admin') {
    return (
      candidate.entityId === schoolAdminAccount.entityId &&
      code === schoolAdminAccount.nationalCode
    );
  }
  if (candidate.role === 'teacher') {
    return initialTeachers.some(
      t => t.id === candidate.entityId && normalizeDigits(t.nationalCode || '') === code
    );
  }
  if (candidate.role === 'student') {
    return initialStudents.some(
      s => s.id === candidate.entityId && normalizeDigits(s.nationalCode || '') === code
    );
  }
  if (candidate.role === 'parent') {
    return initialParents.some(
      p => p.id === candidate.entityId && normalizeDigits(p.nationalCode || '') === code
    );
  }
  return false;
};

const readInitialSession = (): AuthenticatedUser | null => {
  try {
    localStorage.removeItem(LEGACY_PASSWORDS_KEY);
    const saved = localStorage.getItem(AUTH_STORAGE_KEY);
    const validated = parseAndValidateSession(saved, verifyInitialDirectoryRecord);
    if (saved && !validated) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
    return validated;
  } catch {
    return null;
  }
};

const getStoredPasswordHashes = (): Record<string, string> => {
  try {
    const raw = localStorage.getItem(PASSWORDS_HASH_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

const AppProviderInner: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useToastActions();

  const [authenticatedUser, setAuthenticatedUser] = useState<AuthenticatedUser | null>(
    readInitialSession
  );

  const [role, setRoleState] = useState<Role>(() => authenticatedUser?.role || 'student');
  const [language, setLanguageState] = useState<Language>('fa');
  const [activeTabState, setActiveTabState] = useState<string>('dashboard');
  const [currentStudentId, setCurrentStudentId] = useState<string>(() =>
    authenticatedUser?.role === 'student' ? authenticatedUser.entityId : 's-1'
  );
  const [currentParentId, setCurrentParentId] = useState<string>(() =>
    authenticatedUser?.role === 'parent' ? authenticatedUser.entityId : 'p-1'
  );
  const [currentTeacherId, setCurrentTeacherIdState] = useState<string>(() =>
    authenticatedUser?.role === 'teacher' ? authenticatedUser.entityId : 't-1'
  );
  const [selectedParentChildId, setSelectedParentChildId] = useState<string>(() => {
    if (authenticatedUser?.role === 'parent') {
      const parent = initialParents.find(p => p.id === authenticatedUser.entityId);
      return parent?.childrenIds[0] || 's-1';
    }
    return 's-1';
  });

  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [teachers, setTeachers] = useState<Teacher[]>(initialTeachers);
  const [parents] = useState<Parent[]>(initialParents);
  const [classes, setClasses] = useState<ClassRoom[]>(initialClasses);
  const [subjects, setSubjects] = useState<Subject[]>(initialSubjects);
  const [timetable, setTimetable] = useState<TimetableSlot[]>(initialTimetable);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(initialAttendance);
  const [grades, setGrades] = useState<GradeItem[]>(initialGrades);
  const [assignments, setAssignments] = useState<Assignment[]>(initialAssignments);
  const [exams, setExams] = useState<Exam[]>(initialExams);
  const [examSubmissions, setExamSubmissions] = useState<ExamSubmission[]>(initialExamSubmissions);
  const [materials] = useState<LearningMaterial[]>(initialMaterials);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [calendarEvents] = useState<CalendarEvent[]>(initialCalendarEvents);
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);

  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const currentStudent = useMemo(
    () => students.find(s => s.id === currentStudentId) || students[0],
    [students, currentStudentId]
  );
  const currentParent = useMemo(
    () => parents.find(p => p.id === currentParentId) || parents[0],
    [parents, currentParentId]
  );
  const currentTeacher = useMemo(
    () => teachers.find(t => t.id === currentTeacherId) || teachers[0],
    [teachers, currentTeacherId]
  );

  // Precompute O(1) teacher scoping maps
  const teacherScopeMaps = useMemo(
    () => buildTeacherScopeMaps(teachers, subjects, classes),
    [teachers, subjects, classes]
  );

  // Refs for stable callbacks without stale closures
  const stateRef = useRef({
    authenticatedUser,
    role,
    language,
    students,
    teachers,
    parents,
    classes,
    subjects,
    timetable,
    grades,
    assignments,
    exams,
    examSubmissions,
    invoices,
    currentStudentId,
    currentParentId,
    currentTeacherId,
    teacherScopeMaps
  });

  stateRef.current = {
    authenticatedUser,
    role,
    language,
    students,
    teachers,
    parents,
    classes,
    subjects,
    timetable,
    grades,
    assignments,
    exams,
    examSubmissions,
    invoices,
    currentStudentId,
    currentParentId,
    currentTeacherId,
    teacherScopeMaps
  };

  const direction = language === 'fa' ? 'rtl' : 'ltr';
  const t = translations[language];

  useEffect(() => {
    document.documentElement.dir = direction;
    document.documentElement.lang = language;
  }, [direction, language]);

  // Enforce RBAC on tab navigation
  const setActiveTab = useCallback((requestedTab: string) => {
    const activeRole = stateRef.current.role;
    const resolved = resolveAuthorizedTab(activeRole, requestedTab);
    setActiveTabState(resolved);
  }, []);

  // Only an authenticated Admin can switch preview roles
  const setRole = useCallback(
    (newRole: Role) => {
      const { authenticatedUser: user, language: lang } = stateRef.current;
      if (user?.role !== 'admin') {
        showToast(
          lang === 'fa' ? 'دسترسی غیرمجاز' : 'Access Denied',
          lang === 'fa'
            ? 'تنها حساب مدیر مدرسه مجاز به تغییر نمای نقش‌ها است.'
            : 'Only authenticated administrators can switch role views.',
          'error'
        );
        return;
      }
      setRoleState(newRole);
      setActiveTabState('dashboard');
      showToast(
        lang === 'fa' ? 'تغییر نقش کاربری' : 'Role Switched',
        lang === 'fa'
          ? `پرتال با دسترسی ${translations[lang][newRole]} بارگذاری شد.`
          : `Switched to ${newRole} view.`,
        'info'
      );
    },
    [showToast]
  );

  // Only an authenticated Admin can switch active teacher identity
  const setCurrentTeacherId = useCallback(
    (id: string) => {
      const { authenticatedUser: user } = stateRef.current;
      if (user?.role !== 'admin' && user?.entityId !== id) {
        return;
      }
      setCurrentTeacherIdState(id);
    },
    []
  );

  const setLanguage = useCallback(
    (newLang: Language) => {
      setLanguageState(newLang);
      showToast(
        newLang === 'fa' ? 'تغییر زبان' : 'Language Changed',
        newLang === 'fa'
          ? 'سامانه به زبان فارسی و راست‌چین تنظیم شد.'
          : 'System set to English (LTR).',
        'info'
      );
    },
    [showToast]
  );

  const loginWithNationalCode = useCallback(
    async (rawNationalCode: string, rawPassword: string) => {
      const { language: lang, teachers: curTeachers, students: curStudents, parents: curParents } =
        stateRef.current;
      const code = normalizeDigits(rawNationalCode);
      const trimmedPassword = rawPassword.trim();
      const normalizedPassword = normalizeDigits(trimmedPassword);

      if (!code || code.length < 8 || code.length > 12 || !/^\d+$/.test(code)) {
        return {
          success: false,
          error:
            lang === 'fa'
              ? 'لطفاً کد ملی معتبر (۱۰ رقمی) را وارد کنید.'
              : 'Please enter a valid 10-digit National ID.'
        };
      }

      // Check rate limiting before verifying password
      const throttle = checkLoginThrottle(code);
      if (throttle.blocked) {
        return {
          success: false,
          error:
            lang === 'fa'
              ? `تعداد تلاش‌های ناموفق بیش از حد مجاز بود. لطفاً ${throttle.retryAfterSec} ثانیه دیگر تلاش کنید.`
              : `Too many failed attempts. Please try again in ${throttle.retryAfterSec}s.`
        };
      }

      const storedHashes = getStoredPasswordHashes();
      const storedHash = storedHashes[code];
      const isUsingInitialPassword = !storedHash;

      const verifyPassword = async (allowAdminAlias = false): Promise<boolean> => {
        if (storedHash) {
          return (
            (await verifyPasswordHash(trimmedPassword, code, storedHash)) ||
            (normalizedPassword !== trimmedPassword &&
              (await verifyPasswordHash(normalizedPassword, code, storedHash)))
          );
        }
        const candidates = [trimmedPassword, normalizedPassword];
        if (candidates.includes(DEFAULT_INITIAL_PASSWORD)) return true;
        if (allowAdminAlias && candidates.includes('admin123')) return true;
        return false;
      };

      let foundUser: AuthenticatedUser | null = null;
      let accountMatched = false;

      if (code === schoolAdminAccount.nationalCode) {
        accountMatched = true;
        if (!(await verifyPassword(true))) {
          recordFailedLoginAttempt(code);
          return {
            success: false,
            error: lang === 'fa' ? 'رمز عبور نادرست است.' : 'Incorrect password.'
          };
        }
        foundUser = { ...schoolAdminAccount, isInitialPassword: isUsingInitialPassword };
      }

      if (!foundUser) {
        const teacher = curTeachers.find(tc => normalizeDigits(tc.nationalCode || '') === code);
        if (teacher) {
          accountMatched = true;
          if (!(await verifyPassword(false))) {
            recordFailedLoginAttempt(code);
            return {
              success: false,
              error: lang === 'fa' ? 'رمز عبور نادرست است.' : 'Incorrect password.'
            };
          }
          foundUser = {
            id: teacher.id,
            entityId: teacher.id,
            role: 'teacher',
            name: teacher.name,
            nameFa: teacher.nameFa,
            titleFa: teacher.subjectNamesFa?.join('، ') || 'دبیر مدرسه',
            titleEn: teacher.subjectNames?.join(', ') || 'Faculty Teacher',
            nationalCode: code,
            avatar: teacher.avatar,
            email: teacher.email,
            phone: teacher.phone,
            isInitialPassword: isUsingInitialPassword
          };
          setCurrentTeacherIdState(teacher.id);
        }
      }

      if (!foundUser) {
        const student = curStudents.find(st => normalizeDigits(st.nationalCode || '') === code);
        if (student) {
          accountMatched = true;
          if (!(await verifyPassword(false))) {
            recordFailedLoginAttempt(code);
            return {
              success: false,
              error: lang === 'fa' ? 'رمز عبور نادرست است.' : 'Incorrect password.'
            };
          }
          foundUser = {
            id: student.id,
            entityId: student.id,
            role: 'student',
            name: student.name,
            nameFa: student.nameFa,
            titleFa: student.classNameFa,
            titleEn: student.className,
            nationalCode: code,
            avatar: student.avatar,
            phone: student.parentPhone,
            isInitialPassword: isUsingInitialPassword
          };
          setCurrentStudentId(student.id);
        }
      }

      if (!foundUser) {
        const parent = curParents.find(pr => normalizeDigits(pr.nationalCode || '') === code);
        if (parent) {
          accountMatched = true;
          if (!(await verifyPassword(false))) {
            recordFailedLoginAttempt(code);
            return {
              success: false,
              error: lang === 'fa' ? 'رمز عبور نادرست است.' : 'Incorrect password.'
            };
          }
          foundUser = {
            id: parent.id,
            entityId: parent.id,
            role: 'parent',
            name: parent.name,
            nameFa: parent.nameFa,
            titleFa: 'ولی / سرپرست قانونی دانش‌آموز',
            titleEn: 'Parent / Legal Guardian',
            nationalCode: code,
            avatar: parent.avatar,
            email: parent.email,
            phone: parent.phone,
            isInitialPassword: isUsingInitialPassword
          };
          setCurrentParentId(parent.id);
          if (parent.childrenIds.length > 0) {
            setSelectedParentChildId(parent.childrenIds[0]);
          }
        }
      }

      if (!accountMatched || !foundUser) {
        recordFailedLoginAttempt(code);
        return {
          success: false,
          error:
            lang === 'fa'
              ? 'کاربری با این کد ملی در سامانه یافت نشد.'
              : 'No user found with this National ID.'
        };
      }

      clearFailedLoginAttempts(code);
      setAuthenticatedUser(foundUser);
      setRoleState(foundUser.role);
      setActiveTabState('dashboard');

      try {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(foundUser));
      } catch {
        // ignore storage quota errors
      }

      showToast(
        lang === 'fa' ? 'خوش آمدید' : 'Welcome',
        lang === 'fa'
          ? `${foundUser.nameFa}، با نقش «${translations.fa[foundUser.role]}» وارد شدید.`
          : `Signed in as ${foundUser.name} (${foundUser.role}).`,
        'success'
      );

      return { success: true, user: foundUser };
    },
    [showToast]
  );

  const logout = useCallback(() => {
    const { language: lang } = stateRef.current;
    setAuthenticatedUser(null);
    setRoleState('student');
    setActiveTabState('dashboard');
    setIsSearchOpen(false);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore
    }
    showToast(
      lang === 'fa' ? 'خروج از حساب' : 'Signed Out',
      lang === 'fa' ? 'با موفقیت از حساب کاربری خود خارج شدید.' : 'You have been signed out.',
      'info'
    );
  }, [showToast]);

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      const { authenticatedUser: user, language: lang } = stateRef.current;
      if (!user) {
        return {
          success: false,
          error: lang === 'fa' ? 'کاربر وارد نشده است.' : 'Not authenticated.'
        };
      }

      const code = user.nationalCode;
      const storedHashes = getStoredPasswordHashes();
      const storedHash = storedHashes[code];
      const trimmedCurrent = currentPassword.trim();
      const trimmedNew = newPassword.trim();

      const currentValid = storedHash
        ? await verifyPasswordHash(trimmedCurrent, code, storedHash)
        : trimmedCurrent === DEFAULT_INITIAL_PASSWORD ||
          (user.role === 'admin' && trimmedCurrent === 'admin123');

      if (!currentValid) {
        return {
          success: false,
          error: lang === 'fa' ? 'رمز عبور فعلی صحیح نیست.' : 'Current password is incorrect.'
        };
      }

      if (trimmedNew.length < 4 || trimmedNew.length > 64) {
        return {
          success: false,
          error:
            lang === 'fa'
              ? 'رمز عبور جدید باید بین ۴ تا ۶۴ کاراکتر باشد.'
              : 'New password must be between 4 and 64 characters.'
        };
      }

      const newHash = await hashPassword(trimmedNew, code);
      const updatedHashes = { ...storedHashes, [code]: newHash };

      try {
        localStorage.setItem(PASSWORDS_HASH_KEY, JSON.stringify(updatedHashes));
        const updatedUser = { ...user, isInitialPassword: false };
        setAuthenticatedUser(updatedUser);
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updatedUser));
      } catch {
        // ignore
      }

      showToast(
        lang === 'fa' ? 'رمز عبور تغییر یافت' : 'Password Updated',
        lang === 'fa'
          ? 'رمز عبور جدید شما با رمزنگاری امن ثبت گردید.'
          : 'Your new password has been securely saved.',
        'success'
      );
      return { success: true };
    },
    [showToast]
  );

  // Teacher scoping O(1) lookups
  const getTeacherSubjects = useCallback(
    (tId: string) => teacherScopeMaps.subjectsByTeacher.get(tId) || [],
    [teacherScopeMaps]
  );

  const getTeacherClasses = useCallback(
    (tId: string) => teacherScopeMaps.classesByTeacher.get(tId) || [],
    [teacherScopeMaps]
  );

  const isTeacherAuthorizedForClass = useCallback(
    (tId: string, classId: string) =>
      (teacherScopeMaps.classesByTeacher.get(tId) || []).some(c => c.id === classId),
    [teacherScopeMaps]
  );

  const isTeacherAuthorizedForSubject = useCallback(
    (tId: string, subjectId: string) =>
      (teacherScopeMaps.subjectsByTeacher.get(tId) || []).some(s => s.id === subjectId),
    [teacherScopeMaps]
  );

  // Attendance Mutators
  const markAttendance = useCallback(
    (
      studentId: string,
      classId: string,
      date: string,
      period: number,
      status: AttendanceStatus,
      notes?: string
    ) => {
      const {
        role: activeRole,
        currentTeacherId: tId,
        teacherScopeMaps: scopeMaps,
        students: curStudents,
        language: lang
      } = stateRef.current;
      if (activeRole !== 'admin' && activeRole !== 'teacher') return;

      if (activeRole === 'teacher') {
        const allowedClasses = scopeMaps.classesByTeacher.get(tId) || [];
        if (!allowedClasses.some(c => c.id === classId)) {
          showToast(
            lang === 'fa' ? 'دسترسی غیرمجاز' : 'Access Denied',
            lang === 'fa'
              ? 'شما تنها مجاز به ثبت حضور و غیاب کلاس‌های تدریسی خود هستید.'
              : 'You can only mark attendance for your assigned classes.',
            'error'
          );
          return;
        }
      }

      const student = curStudents.find(s => s.id === studentId && s.classId === classId);
      if (!student) return;
      const safeNotes = notes ? sanitizeText(notes, 200) : undefined;

      setAttendance(prev => {
        const existingIdx = prev.findIndex(
          a => a.studentId === studentId && a.date === date && a.period === period
        );
        const newRecord: AttendanceRecord = {
          id: `att-${Date.now()}-${studentId}`,
          studentId,
          studentName: student.name,
          studentNameFa: student.nameFa,
          classId,
          className: student.className,
          date,
          period,
          status,
          notes: safeNotes
        };
        if (existingIdx >= 0) {
          const copy = [...prev];
          copy[existingIdx] = newRecord;
          return copy;
        }
        return [newRecord, ...prev];
      });

      if (status === 'absent') {
        const newNotif: NotificationItem = {
          id: `notif-abs-${Date.now()}`,
          title: 'Absence Alert',
          titleFa: 'هشدار ثبت غیبت در کلاس',
          description: `${student.name} was registered absent on ${date} period ${period}.`,
          descriptionFa: `${student.nameFa} در تاریخ ${date} زنگ ${period} غایب ثبت گردید.`,
          type: 'absence',
          timestamp: 'Just now',
          read: false,
          urgent: true,
          linkTab: 'attendance'
        };
        setNotifications(prev => [newNotif, ...prev]);
      }

      showToast(
        lang === 'fa' ? 'حضور و غیاب ثبت شد' : 'Attendance Updated',
        lang === 'fa'
          ? `وضعیت ${student.nameFa} به عنوان ${translations[lang][status]} ثبت گردید.`
          : `Status for ${student.name} saved as ${status}.`
      );
    },
    [showToast]
  );

  const markAllAttendance = useCallback(
    (classId: string, date: string, period: number, status: AttendanceStatus) => {
      const {
        role: activeRole,
        currentTeacherId: tId,
        teacherScopeMaps: scopeMaps,
        students: curStudents,
        language: lang
      } = stateRef.current;
      if (activeRole !== 'admin' && activeRole !== 'teacher') return;

      if (activeRole === 'teacher') {
        const allowedClasses = scopeMaps.classesByTeacher.get(tId) || [];
        if (!allowedClasses.some(c => c.id === classId)) {
          showToast(
            lang === 'fa' ? 'دسترسی غیرمجاز' : 'Access Denied',
            lang === 'fa'
              ? 'شما تنها مجاز به ثبت حضور و غیاب کلاس‌های تدریسی خود هستید.'
              : 'You can only mark attendance for your assigned classes.',
            'error'
          );
          return;
        }
      }

      const classStudents = curStudents.filter(s => s.classId === classId);
      setAttendance(prev => {
        const filtered = prev.filter(
          a => !(a.classId === classId && a.date === date && a.period === period)
        );
        const additions: AttendanceRecord[] = classStudents.map(s => ({
          id: `att-${Date.now()}-${s.id}`,
          studentId: s.id,
          studentName: s.name,
          studentNameFa: s.nameFa,
          classId,
          className: s.className,
          date,
          period,
          status,
          notes: status === 'present' ? 'حضور کامل' : 'غیبت دسته‌جمعی'
        }));
        return [...additions, ...filtered];
      });

      showToast(
        lang === 'fa' ? 'عملیات گروهی حضور و غیاب' : 'Bulk Attendance Marked',
        lang === 'fa'
          ? `تمامی دانش‌آموزان کلاس ${translations[lang][status]} ثبت شدند.`
          : `All students set to ${status}.`
      );
    },
    [showToast]
  );

  const markClassAttendanceBulk = useCallback(
    (
      classId: string,
      date: string,
      period: number,
      records: Array<{ studentId: string; status: AttendanceStatus; notes?: string }>
    ) => {
      const {
        role: activeRole,
        currentTeacherId: tId,
        teacherScopeMaps: scopeMaps,
        students: curStudents,
        language: lang
      } = stateRef.current;
      if (activeRole !== 'admin' && activeRole !== 'teacher') return;

      if (activeRole === 'teacher') {
        const allowedClasses = scopeMaps.classesByTeacher.get(tId) || [];
        if (!allowedClasses.some(c => c.id === classId)) {
          showToast(
            lang === 'fa' ? 'دسترسی غیرمجاز' : 'Access Denied',
            lang === 'fa'
              ? 'شما تنها مجاز به ثبت حضور و غیاب کلاس‌های تدریسی خود هستید.'
              : 'You can only mark attendance for your assigned classes.',
            'error'
          );
          return;
        }
      }

      const studentMap = new Map(
        curStudents.filter(s => s.classId === classId).map(s => [s.id, s])
      );
      const validRecords = records.filter(r => studentMap.has(r.studentId));
      if (validRecords.length === 0) return;

      setAttendance(prev => {
        const studentIds = new Set(validRecords.map(r => r.studentId));
        const filtered = prev.filter(
          a =>
            !(
              a.classId === classId &&
              a.date === date &&
              a.period === period &&
              studentIds.has(a.studentId)
            )
        );

        const additions: AttendanceRecord[] = validRecords.map(r => {
          const student = studentMap.get(r.studentId)!;
          return {
            id: `att-${Date.now()}-${r.studentId}`,
            studentId: r.studentId,
            studentName: student.name,
            studentNameFa: student.nameFa,
            classId,
            className: student.className,
            date,
            period,
            status: r.status,
            notes: r.notes ? sanitizeText(r.notes, 200) : ''
          };
        });

        return [...additions, ...filtered];
      });

      showToast(
        lang === 'fa' ? 'حضور و غیاب کلاسی ثبت شد' : 'Class Attendance Saved',
        lang === 'fa'
          ? `اطلاعات حضور و غیاب ${validRecords.length} دانش‌آموز با موفقیت ذخیره گردید.`
          : `${validRecords.length} attendance records saved.`
      );
    },
    [showToast]
  );

  // Assignment Mutators
  const addAssignment = useCallback(
    (asg: Omit<Assignment, 'id' | 'totalSubmissions' | 'reviewedSubmissions'>) => {
      const {
        role: activeRole,
        currentTeacherId: tId,
        teacherScopeMaps: scopeMaps,
        language: lang
      } = stateRef.current;
      if (activeRole !== 'admin' && activeRole !== 'teacher') {
        showToast(
          lang === 'fa' ? 'دسترسی غیرمجاز' : 'Access Denied',
          lang === 'fa'
            ? 'تنها دبیران و مدیریت مجاز به تعریف تکلیف جدید هستند.'
            : 'Only teachers and administrators can create assignments.',
          'error'
        );
        return;
      }

      if (activeRole === 'teacher') {
        const allowedClasses = scopeMaps.classesByTeacher.get(tId) || [];
        const allowedSubjects = scopeMaps.subjectsByTeacher.get(tId) || [];
        if (
          !allowedClasses.some(c => c.id === asg.classId) ||
          !allowedSubjects.some(s => s.id === asg.subjectId)
        ) {
          showToast(
            lang === 'fa' ? 'دسترسی غیرمجاز' : 'Access Denied',
            lang === 'fa'
              ? 'تکلیف تنها برای کلاس‌ها و دروس تخصیص‌یافته به شما قابل تعریف است.'
              : 'You can only create assignments for your assigned classes and subjects.',
            'error'
          );
          return;
        }
      }

      const newAsg: Assignment = {
        ...asg,
        teacherId: activeRole === 'teacher' ? tId : asg.teacherId,
        title: sanitizeText(asg.title, 150),
        titleFa: sanitizeText(asg.titleFa, 150),
        description: sanitizeText(asg.description, 1000),
        descriptionFa: sanitizeText(asg.descriptionFa, 1000),
        id: `asg-${Date.now()}`,
        totalSubmissions: 0,
        reviewedSubmissions: 0
      };
      setAssignments(prev => [newAsg, ...prev]);
      showToast(
        lang === 'fa' ? 'تکلیف جدید ایجاد شد' : 'Assignment Created',
        lang === 'fa'
          ? `تکلیف "${newAsg.titleFa}" برای دانش‌آموزان ارسال شد.`
          : `Assignment "${newAsg.title}" has been published.`
      );
    },
    [showToast]
  );

  const submitAssignment = useCallback(
    (assignmentId: string, note?: string) => {
      const {
        role: activeRole,
        currentStudentId: stId,
        students: curStudents,
        assignments: curAssignments,
        language: lang
      } = stateRef.current;

      if (activeRole !== 'student') {
        showToast(
          lang === 'fa' ? 'دسترسی غیرمجاز' : 'Access Denied',
          lang === 'fa'
            ? 'ارسال پاسخ تکلیف تنها توسط حساب کاربری دانش‌آموز مجاز است.'
            : 'Only students can submit assignment responses.',
          'error'
        );
        return;
      }

      const activeStudent = curStudents.find(s => s.id === stId);
      const targetAsg = curAssignments.find(a => a.id === assignmentId);
      if (!activeStudent || !targetAsg || targetAsg.classId !== activeStudent.classId) {
        showToast(
          lang === 'fa' ? 'دسترسی غیرمجاز' : 'Access Denied',
          lang === 'fa'
            ? 'این تکلیف مربوط به کلاس شما نیست.'
            : 'This assignment does not belong to your class.',
          'error'
        );
        return;
      }

      const safeNote = note ? sanitizeText(note, 1000) : '';
      setAssignments(prev =>
        prev.map(a =>
          a.id === assignmentId
            ? {
                ...a,
                studentSubmissionStatus: 'submitted',
                totalSubmissions: a.totalSubmissions + 1,
                studentFeedback:
                  safeNote ||
                  (lang === 'fa' ? 'ارسال شد و در انتظار بررسی دبیر' : 'Submitted, pending review')
              }
            : a
        )
      );
      showToast(
        lang === 'fa' ? 'تکلیف با موفقیت ارسال شد' : 'Assignment Submitted',
        lang === 'fa'
          ? 'پاسخ شما برای دبیر مربوطه ارسال گردید.'
          : 'Your submission was sent to the teacher.'
      );
    },
    [showToast]
  );

  const gradeAssignment = useCallback(
    (assignmentId: string, score: number, feedback: string) => {
      const {
        role: activeRole,
        currentTeacherId: tId,
        teacherScopeMaps: scopeMaps,
        assignments: curAssignments,
        language: lang
      } = stateRef.current;
      if (activeRole !== 'admin' && activeRole !== 'teacher') return;

      const targetAsg = curAssignments.find(a => a.id === assignmentId);
      if (!targetAsg) return;

      if (activeRole === 'teacher') {
        const allowedClasses = scopeMaps.classesByTeacher.get(tId) || [];
        const allowedSubjects = scopeMaps.subjectsByTeacher.get(tId) || [];
        const isAllowed =
          targetAsg.teacherId === tId ||
          allowedClasses.some(c => c.id === targetAsg.classId) ||
          allowedSubjects.some(s => s.id === targetAsg.subjectId);
        if (!isAllowed) {
          showToast(
            lang === 'fa' ? 'دسترسی غیرمجاز' : 'Access Denied',
            lang === 'fa'
              ? 'شما مجاز به نمره‌دهی تکالیف سایر دبیران نیستید.'
              : 'You are not assigned to grade this assignment.',
            'error'
          );
          return;
        }
      }

      const boundedScore = Math.max(0, Math.min(20, Number(score) || 0));
      const safeFeedback = sanitizeText(feedback, 500);

      setAssignments(prev =>
        prev.map(a =>
          a.id === assignmentId
            ? {
                ...a,
                studentSubmissionStatus: 'graded',
                studentScore: boundedScore,
                studentFeedback: safeFeedback,
                reviewedSubmissions: a.reviewedSubmissions + 1
              }
            : a
        )
      );
      showToast(
        lang === 'fa' ? 'نمره تکلیف ثبت شد' : 'Assignment Graded',
        lang === 'fa'
          ? `نمره ${boundedScore} از ۲۰ با موفقیت ثبت گردید.`
          : `Score of ${boundedScore} / 20 recorded.`
      );
    },
    [showToast]
  );

  // Grade Mutators
  const addGrade = useCallback(
    (grade: Omit<GradeItem, 'id'>) => {
      const {
        role: activeRole,
        currentTeacherId: tId,
        teacherScopeMaps: scopeMaps,
        language: lang
      } = stateRef.current;
      if (activeRole !== 'admin' && activeRole !== 'teacher') return;

      if (activeRole === 'teacher') {
        const allowedSubjects = scopeMaps.subjectsByTeacher.get(tId) || [];
        const allowedClasses = scopeMaps.classesByTeacher.get(tId) || [];
        if (
          !allowedSubjects.some(s => s.id === grade.subjectId) ||
          !allowedClasses.some(c => c.id === grade.classId)
        ) {
          showToast(
            lang === 'fa' ? 'دسترسی غیرمجاز' : 'Access Denied',
            lang === 'fa'
              ? 'شما تنها مجاز به ثبت نمره برای دروس و کلاس‌های تخصیص‌یافته خود هستید.'
              : 'You can only record grades for your assigned subjects and classes.',
            'error'
          );
          return;
        }
      }

      const newGrade: GradeItem = {
        ...grade,
        teacherId: activeRole === 'teacher' ? tId : grade.teacherId,
        score: Math.max(0, Math.min(grade.maxScore || 20, Number(grade.score) || 0)),
        feedback: grade.feedback ? sanitizeText(grade.feedback, 500) : undefined,
        feedbackFa: grade.feedbackFa ? sanitizeText(grade.feedbackFa, 500) : undefined,
        id: `gr-${Date.now()}`
      };

      setGrades(prevGrades => {
        const updatedGrades = [newGrade, ...prevGrades];
        setStudents(prevStudents =>
          prevStudents.map(st =>
            st.id === grade.studentId
              ? {
                  ...st,
                  averageGrade: computeStudentAverage(st.id, updatedGrades, st.averageGrade)
                }
              : st
          )
        );
        return updatedGrades;
      });

      showToast(
        lang === 'fa' ? 'نمره جدید ثبت گردید' : 'Grade Recorded',
        lang === 'fa'
          ? `نمره ${newGrade.score} برای ${newGrade.studentNameFa} ثبت شد.`
          : `Grade ${newGrade.score} added for ${newGrade.studentName}.`
      );
    },
    [showToast]
  );

  const addBatchGrades = useCallback(
    (newGrades: Array<Omit<GradeItem, 'id'>>) => {
      const {
        role: activeRole,
        currentTeacherId: tId,
        teacherScopeMaps: scopeMaps,
        language: lang
      } = stateRef.current;
      if (activeRole !== 'admin' && activeRole !== 'teacher') return;

      let authorizedGrades = newGrades;
      if (activeRole === 'teacher') {
        const allowedSubjectIds = new Set(
          (scopeMaps.subjectsByTeacher.get(tId) || []).map(s => s.id)
        );
        const allowedClassIds = new Set(
          (scopeMaps.classesByTeacher.get(tId) || []).map(c => c.id)
        );
        authorizedGrades = newGrades.filter(
          g => allowedSubjectIds.has(g.subjectId) && allowedClassIds.has(g.classId)
        );
        if (authorizedGrades.length === 0) {
          showToast(
            lang === 'fa' ? 'دسترسی غیرمجاز' : 'Access Denied',
            lang === 'fa'
              ? 'شما مجاز به ثبت نمره برای این کلاس یا درس نیستید.'
              : 'You are not authorized to record grades for this class or subject.',
            'error'
          );
          return;
        }
      }

      const additions: GradeItem[] = authorizedGrades.map(g => ({
        ...g,
        teacherId: activeRole === 'teacher' ? tId : g.teacherId,
        score: Math.max(0, Math.min(g.maxScore || 20, Number(g.score) || 0)),
        id: `gr-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`
      }));

      const affectedIds = new Set(additions.map(g => g.studentId));
      setGrades(prevGrades => {
        const updatedGrades = [...additions, ...prevGrades];
        setStudents(prevStudents =>
          prevStudents.map(student =>
            affectedIds.has(student.id)
              ? {
                  ...student,
                  averageGrade: computeStudentAverage(
                    student.id,
                    updatedGrades,
                    student.averageGrade
                  )
                }
              : student
          )
        );
        return updatedGrades;
      });

      showToast(
        lang === 'fa' ? 'نمرات کلاسی ثبت شد' : 'Grades Recorded',
        lang === 'fa'
          ? `نمرات ${authorizedGrades.length} دانش‌آموز در کارنامه ثبت و معدل‌ها به‌روزرسانی شد.`
          : `Recorded ${authorizedGrades.length} grades.`
      );
    },
    [showToast]
  );

  // Timetable Mutators with Conflict Detection
  const addTimetableSlot = useCallback(
    (slot: Omit<TimetableSlot, 'id'>) => {
      const { role: activeRole, timetable: curTimetable, language: lang } = stateRef.current;
      if (activeRole !== 'admin') {
        return {
          success: false,
          error: lang === 'fa' ? 'دسترسی غیرمجاز' : 'Admin permission required.'
        };
      }

      const teacherConflict = curTimetable.find(
        s =>
          s.day === slot.day &&
          s.period === slot.period &&
          (s.teacherId === slot.teacherId || s.teacherNameFa === slot.teacherNameFa)
      );
      if (teacherConflict) {
        const msg =
          lang === 'fa'
            ? `تداخل دبیر: ${slot.teacherNameFa} در روز ${slot.dayFa} زنگ ${slot.period} در ${teacherConflict.classNameFa} کلاس دارد!`
            : `Teacher conflict: ${slot.teacherName} already teaching at this time!`;
        showToast(lang === 'fa' ? 'خطای تداخل برنامه' : 'Schedule Conflict', msg, 'error');
        return { success: false, error: msg };
      }

      const classConflict = curTimetable.find(
        s => s.day === slot.day && s.period === slot.period && s.classId === slot.classId
      );
      if (classConflict) {
        const msg =
          lang === 'fa'
            ? `تداخل کلاس: این کلاس در روز ${slot.dayFa} زنگ ${slot.period} درس «${classConflict.subjectNameFa}» دارد!`
            : `Class conflict: this class already has a lesson at this time!`;
        showToast(lang === 'fa' ? 'خطای تداخل برنامه' : 'Schedule Conflict', msg, 'error');
        return { success: false, error: msg };
      }

      const roomConflict = curTimetable.find(
        s => s.day === slot.day && s.period === slot.period && s.room === slot.room
      );
      if (roomConflict) {
        const msg =
          lang === 'fa'
            ? `تداخل فضا: اتاق ${slot.room} در این زنگ در اختیار ${roomConflict.classNameFa} است!`
            : `Room conflict: Room ${slot.room} is occupied!`;
        showToast(lang === 'fa' ? 'خطای تداخل مکان' : 'Room Conflict', msg, 'error');
        return { success: false, error: msg };
      }

      const newSlot: TimetableSlot = { ...slot, id: `slot-${Date.now()}` };
      setTimetable(prev => [...prev, newSlot]);
      showToast(
        lang === 'fa' ? 'زنگ درسی ثبت شد' : 'Slot Added',
        lang === 'fa'
          ? `درس ${slot.subjectNameFa} برای ${slot.classNameFa} در برنامه ثبت شد.`
          : `Slot added to timetable.`
      );
      return { success: true };
    },
    [showToast]
  );

  const deleteTimetableSlot = useCallback(
    (id: string) => {
      const { role: activeRole, language: lang } = stateRef.current;
      if (activeRole !== 'admin') return;
      setTimetable(prev => prev.filter(s => s.id !== id));
      showToast(
        lang === 'fa' ? 'زنگ درسی حذف شد' : 'Slot Deleted',
        lang === 'fa'
          ? 'جلسه درسی از جدول برنامه هفتگی حذف گردید.'
          : 'Slot removed from schedule.'
      );
    },
    [showToast]
  );

  // Exam Mutators
  const addExam = useCallback(
    (examData: Omit<Exam, 'id' | 'questionsCount' | 'totalScore'>): Exam => {
      const {
        role: activeRole,
        currentTeacherId: tId,
        teacherScopeMaps: scopeMaps,
        language: lang
      } = stateRef.current;

      if (activeRole !== 'admin' && activeRole !== 'teacher') {
        showToast(
          lang === 'fa' ? 'دسترسی غیرمجاز' : 'Access Denied',
          lang === 'fa'
            ? 'تنها دبیران و مدیریت مجاز به طراحی آزمون جدید هستند.'
            : 'Only teachers and administrators can create exams.',
          'error'
        );
        return {
          ...examData,
          id: 'unauthorized',
          questionsCount: examData.questions.length,
          totalScore: 0
        };
      }

      if (activeRole === 'teacher') {
        const allowedClasses = scopeMaps.classesByTeacher.get(tId) || [];
        const allowedSubjects = scopeMaps.subjectsByTeacher.get(tId) || [];
        if (
          !allowedClasses.some(c => c.id === examData.classId) ||
          !allowedSubjects.some(s => s.id === examData.subjectId)
        ) {
          showToast(
            lang === 'fa' ? 'دسترسی غیرمجاز' : 'Access Denied',
            lang === 'fa'
              ? 'طراحی آزمون تنها برای کلاس‌ها و دروس تخصیص‌یافته شما مجاز است.'
              : 'You can only create exams for your assigned classes and subjects.',
            'error'
          );
          return {
            ...examData,
            id: 'unauthorized',
            questionsCount: examData.questions.length,
            totalScore: 0
          };
        }
      }

      const totalScore = examData.questions.reduce((sum, q) => sum + (q.score || 0), 0);
      const newExam: Exam = {
        ...examData,
        teacherId: activeRole === 'teacher' ? tId : examData.teacherId,
        title: sanitizeText(examData.title, 180),
        titleFa: sanitizeText(examData.titleFa, 180),
        id: `ex-${Date.now()}`,
        questionsCount: examData.questions.length,
        totalScore: totalScore > 0 ? totalScore : 20
      };

      setExams(prev => [newExam, ...prev]);

      showToast(
        lang === 'fa' ? 'آزمون جدید با موفقیت ایجاد شد' : 'Exam Created Successfully',
        lang === 'fa'
          ? `آزمون «${newExam.titleFa}» با ${newExam.questionsCount} سوال برای کلاس ثبت گردید.`
          : `Exam "${newExam.title}" with ${newExam.questionsCount} questions is now published.`,
        'success'
      );

      return newExam;
    },
    [showToast]
  );

  const updateExam = useCallback(
    (id: string, data: Partial<Exam>) => {
      const {
        role: activeRole,
        currentTeacherId: tId,
        exams: curExams,
        language: lang
      } = stateRef.current;
      if (activeRole !== 'admin' && activeRole !== 'teacher') return;

      const targetExam = curExams.find(ex => ex.id === id);
      if (!targetExam) return;

      if (activeRole === 'teacher' && targetExam.teacherId !== tId) {
        showToast(
          lang === 'fa' ? 'دسترسی غیرمجاز' : 'Access Denied',
          lang === 'fa'
            ? 'شما تنها مجاز به ویرایش آزمون‌های طراحی‌شده توسط خود هستید.'
            : 'You can only edit exams you created.',
          'error'
        );
        return;
      }

      setExams(prev =>
        prev.map(ex => {
          if (ex.id === id) {
            const updated = { ...ex, ...data };
            if (data.questions) {
              updated.questionsCount = data.questions.length;
              updated.totalScore = data.questions.reduce((sum, q) => sum + (q.score || 0), 0);
            }
            return updated;
          }
          return ex;
        })
      );

      showToast(
        lang === 'fa' ? 'آزمون به‌روزرسانی شد' : 'Exam Updated',
        lang === 'fa'
          ? 'تغییرات آزمون با موفقیت ذخیره گردید.'
          : 'Exam details have been updated.',
        'info'
      );
    },
    [showToast]
  );

  const deleteExam = useCallback(
    (id: string) => {
      const {
        role: activeRole,
        currentTeacherId: tId,
        exams: curExams,
        language: lang
      } = stateRef.current;
      if (activeRole !== 'admin' && activeRole !== 'teacher') return;

      const targetExam = curExams.find(ex => ex.id === id);
      if (!targetExam) return;

      if (activeRole === 'teacher' && targetExam.teacherId !== tId) {
        showToast(
          lang === 'fa' ? 'دسترسی غیرمجاز' : 'Access Denied',
          lang === 'fa'
            ? 'حذف آزمون تنها توسط طراح آزمون یا مدیریت مدرسه مجاز است.'
            : 'Only the exam creator or an administrator can delete this exam.',
          'error'
        );
        return;
      }

      setExams(prev => prev.filter(ex => ex.id !== id));
      showToast(
        lang === 'fa' ? 'آزمون حذف شد' : 'Exam Deleted',
        lang === 'fa'
          ? 'آزمون مورد نظر از سامانه حذف گردید.'
          : 'The selected exam has been removed.',
        'info'
      );
    },
    [showToast]
  );

  const submitExam = useCallback(
    (examId: string, userAnswers: Record<string, number | string>) => {
      const {
        role: activeRole,
        exams: curExams,
        students: curStudents,
        currentStudentId: stId,
        language: lang
      } = stateRef.current;

      if (activeRole === 'parent') {
        showToast(
          lang === 'fa' ? 'دسترسی غیرمجاز' : 'Access Denied',
          lang === 'fa'
            ? 'اولیا امکان شرکت در آزمون به جای دانش‌آموز را ندارند.'
            : 'Parents cannot take or submit student exams.',
          'error'
        );
        return { score: 0, passed: false, gradingStatus: 'auto_graded' as const };
      }

      const exam = curExams.find(e => e.id === examId);
      if (!exam) return { score: 0, passed: false, gradingStatus: 'auto_graded' as const };

      const activeStudent = curStudents.find(s => s.id === stId) || curStudents[0];
      if (activeRole === 'student' && activeStudent && exam.classId !== activeStudent.classId) {
        showToast(
          lang === 'fa' ? 'دسترسی غیرمجاز' : 'Access Denied',
          lang === 'fa'
            ? 'شما تنها مجاز به شرکت در آزمون‌های کلاس خود هستید.'
            : 'You can only take exams assigned to your class.',
          'error'
        );
        return { score: 0, passed: false, gradingStatus: 'auto_graded' as const };
      }

      const nowTime = new Date().toLocaleTimeString('fa-IR', {
        hour: '2-digit',
        minute: '2-digit'
      });

      const sanitizedAnswers: Record<string, number | string> = {};
      for (const [qId, val] of Object.entries(userAnswers)) {
        sanitizedAnswers[qId] = typeof val === 'string' ? sanitizeText(val, 4000) : val;
      }

      const { submission, autoScore, passed, gradingStatus, hasEssayQuestions } =
        evaluateExamSubmission(exam, sanitizedAnswers, activeStudent, nowTime);

      // Teachers and admins preview without polluting real student submissions
      if (activeRole === 'teacher' || activeRole === 'admin') {
        showToast(
          lang === 'fa' ? 'نتیجه پیش‌نمایش آزمون' : 'Exam Preview Result',
          lang === 'fa'
            ? `نمره تستی آزمایشی: ${autoScore} از ${exam.totalScore} (در پرونده دانش‌آموز ثبت نشد)`
            : `Preview objective score: ${autoScore} / ${exam.totalScore} (not saved).`,
          'info'
        );
        return { score: autoScore, passed, gradingStatus };
      }

      setExamSubmissions(prev => {
        const filtered = prev.filter(
          s => !(s.examId === exam.id && s.studentId === activeStudent.id)
        );
        return [submission, ...filtered];
      });

      setExams(prev =>
        prev.map(e =>
          e.id === examId
            ? {
                ...e,
                status: hasEssayQuestions ? e.status : 'completed',
                studentResult: {
                  score: autoScore,
                  passed,
                  submittedAt: nowTime,
                  gradingStatus
                }
              }
            : e
        )
      );

      showToast(
        lang === 'fa' ? 'پاسخ‌نامه ثبت شد' : 'Exam Submitted',
        hasEssayQuestions
          ? lang === 'fa'
            ? `بخش تستی (${autoScore} نمره) تصحیح شد و سوالات تشریحی برای نمره‌دهی دبیر ارسال گردید.`
            : `Objective score: ${autoScore}. Essay answers sent for teacher grading.`
          : lang === 'fa'
          ? `نمره نهایی شما: ${autoScore} از ${exam.totalScore} (${passed ? 'قبول' : 'تجدید'})`
          : `Final score: ${autoScore} / ${exam.totalScore} (${passed ? 'Passed' : 'Needs Review'})`,
        hasEssayQuestions ? 'info' : 'success'
      );

      return { score: autoScore, passed, gradingStatus };
    },
    [showToast]
  );

  const gradeExamSubmission = useCallback(
    (
      submissionId: string,
      questionScores: Record<string, number>,
      overallFeedbackFa: string,
      teacherFeedbacks?: Record<string, string>
    ) => {
      const {
        role: activeRole,
        currentTeacherId: tId,
        teacherScopeMaps: scopeMaps,
        examSubmissions: curSubms,
        exams: curExams,
        language: lang
      } = stateRef.current;
      if (activeRole !== 'admin' && activeRole !== 'teacher') return;

      const submission = curSubms.find(s => s.id === submissionId);
      if (!submission) return;
      const exam = curExams.find(e => e.id === submission.examId);
      if (!exam) return;

      if (activeRole === 'teacher') {
        const allowedClasses = scopeMaps.classesByTeacher.get(tId) || [];
        const allowedSubjects = scopeMaps.subjectsByTeacher.get(tId) || [];
        const isAuthorized =
          exam.teacherId === tId ||
          allowedClasses.some(c => c.id === exam.classId) ||
          allowedSubjects.some(s => s.id === exam.subjectId);
        if (!isAuthorized) {
          showToast(
            lang === 'fa' ? 'دسترسی غیرمجاز' : 'Access Denied',
            lang === 'fa'
              ? 'شما مجاز به تصحیح پاسخ‌نامه‌های این آزمون نیستید.'
              : 'You are not authorized to grade this exam.',
            'error'
          );
          return;
        }
      }

      const safeOverallFeedback = sanitizeText(overallFeedbackFa, 1000);
      const safeFeedbacks: Record<string, string> | undefined = teacherFeedbacks
        ? Object.fromEntries(
            Object.entries(teacherFeedbacks).map(([k, v]) => [k, sanitizeText(v, 400)])
          )
        : undefined;

      const { updatedSubmission, totalScore, passed, gradeItem } = calculateGradedSubmission(
        submission,
        exam,
        questionScores,
        safeOverallFeedback,
        safeFeedbacks
      );

      setExamSubmissions(prev => prev.map(s => (s.id === submissionId ? updatedSubmission : s)));

      setExams(prev =>
        prev.map(e =>
          e.id === exam.id
            ? {
                ...e,
                studentResult: {
                  score: totalScore,
                  passed,
                  submittedAt: submission.submittedAt,
                  gradingStatus: 'graded',
                  overallFeedbackFa: safeOverallFeedback
                }
              }
            : e
        )
      );

      const newGrade: GradeItem = { ...gradeItem, id: `gr-exam-${Date.now()}` };
      setGrades(prevGrades => {
        const updatedGrades = [newGrade, ...prevGrades];
        setStudents(prevStudents =>
          prevStudents.map(st =>
            st.id === submission.studentId
              ? {
                  ...st,
                  averageGrade: computeStudentAverage(st.id, updatedGrades, st.averageGrade)
                }
              : st
          )
        );
        return updatedGrades;
      });

      const newNotif: NotificationItem = {
        id: `notif-exg-${Date.now()}`,
        title: 'Exam Graded',
        titleFa: 'نمره آزمون تشریحی ثبت شد',
        description: `Your exam "${exam.title}" has been graded: ${totalScore}/${exam.totalScore}.`,
        descriptionFa: `نمره نهایی ${submission.studentNameFa} در آزمون «${exam.titleFa}» برابر ${totalScore} از ${exam.totalScore} ثبت شد.`,
        type: 'grade',
        timestamp: 'هم‌اکنون',
        read: false,
        linkTab: 'exams'
      };
      setNotifications(prev => [newNotif, ...prev]);

      showToast(
        lang === 'fa' ? 'نمره آزمون ثبت و نهایی شد' : 'Exam Graded Successfully',
        lang === 'fa'
          ? `نمره ${submission.studentNameFa}: ${totalScore} از ${exam.totalScore} ثبت و به کارنامه اضافه گردید.`
          : `Score ${totalScore}/${exam.totalScore} recorded for ${submission.studentName}.`,
        'success'
      );
    },
    [showToast]
  );

  // Finance Mutator with ownership verification
  const payInvoice = useCallback(
    (invoiceId: string) => {
      const {
        role: activeRole,
        invoices: curInvoices,
        parents: curParents,
        currentParentId: pId,
        language: lang
      } = stateRef.current;

      const targetInvoice = curInvoices.find(i => i.id === invoiceId);
      if (!targetInvoice || targetInvoice.status === 'paid') return;

      if (activeRole === 'parent') {
        const activeParent = curParents.find(p => p.id === pId);
        const isOwner =
          targetInvoice.parentId === activeParent?.id ||
          activeParent?.childrenIds.includes(targetInvoice.studentId);
        if (!isOwner) {
          showToast(
            lang === 'fa' ? 'دسترسی غیرمجاز' : 'Access Denied',
            lang === 'fa' ? 'شما تنها مجاز به پرداخت قبوض فرزند خود هستید.' : 'Unauthorized invoice payment.',
            'error'
          );
          return;
        }
      } else if (activeRole !== 'admin') {
        return;
      }

      setInvoices(prev =>
        prev.map(inv =>
          inv.id === invoiceId
            ? {
                ...inv,
                paidAmount: inv.amount,
                status: 'paid',
                paymentDate: new Date().toISOString().split('T')[0],
                paymentMethod: 'Online Gateway (Saman / Mellat)',
                paymentMethodFa: 'درگاه آنلاین شاپرک (سامان / ملت)'
              }
            : inv
        )
      );

      setStudents(prev =>
        prev.map(s => {
          if (s.id === targetInvoice.studentId) {
            const newPending = Math.max(0, s.pendingTuition - targetInvoice.amount);
            return {
              ...s,
              pendingTuition: newPending,
              financialStatus: newPending === 0 ? 'paid' : 'partial'
            };
          }
          return s;
        })
      );

      showToast(
        lang === 'fa' ? 'پرداخت شهریه با موفقیت انجام شد' : 'Payment Successful',
        lang === 'fa'
          ? 'تراکنش تایید و رسید مالی صادر گردید.'
          : 'Tuition invoice marked as Paid.',
        'success'
      );
    },
    [showToast]
  );

  // Messaging Mutator using real authenticated sender identity
  const sendMessage = useCallback(
    (
      receiverId: string,
      receiverName: string,
      receiverNameFa: string,
      subject: string,
      subjectFa: string,
      content: string,
      contentFa: string
    ) => {
      const {
        authenticatedUser: user,
        role: activeRole,
        language: lang,
        teachers: curTeachers,
        students: curStudents,
        parents: curParents,
        currentTeacherId: tId,
        currentStudentId: sId,
        currentParentId: pId
      } = stateRef.current;

      const activeParent = curParents.find(p => p.id === pId);
      const activeTeacher = curTeachers.find(tc => tc.id === tId);
      const activeStudent = curStudents.find(st => st.id === sId);

      const senderEntity =
        activeRole === 'parent'
          ? activeParent
          : activeRole === 'teacher'
          ? activeTeacher
          : activeRole === 'student'
          ? activeStudent
          : undefined;

      const safeSubject = sanitizeText(subject, 200);
      const safeSubjectFa = sanitizeText(subjectFa, 200);
      const safeContent = sanitizeText(content, 2000);
      const safeContentFa = sanitizeText(contentFa, 2000);

      if (!safeSubjectFa || !safeContentFa) return;

      const newMsg: Message = {
        id: `msg-${Date.now()}`,
        senderId: senderEntity?.id || user?.entityId || 'admin-1',
        senderName: senderEntity?.name || user?.name || 'School Management',
        senderNameFa: senderEntity?.nameFa || user?.nameFa || 'مدیریت مجتمع آموزشی',
        senderAvatar: senderEntity?.avatar || user?.avatar || schoolAdminAccount.avatar,
        senderRole: activeRole,
        receiverId,
        receiverName: sanitizeText(receiverName, 120),
        receiverNameFa: sanitizeText(receiverNameFa, 120),
        subject: safeSubject,
        subjectFa: safeSubjectFa,
        content: safeContent,
        contentFa: safeContentFa,
        timestamp: 'هم‌اکنون',
        read: true
      };

      setMessages(prev => [newMsg, ...prev]);
      showToast(
        lang === 'fa' ? 'پیام ارسال شد' : 'Message Sent',
        lang === 'fa'
          ? `پیام شما برای ${newMsg.receiverNameFa} ارسال گردید.`
          : `Message sent to ${newMsg.receiverName}.`
      );
    },
    [showToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    const { language: lang } = stateRef.current;
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    showToast(
      lang === 'fa' ? 'همه اعلان‌ها خوانده شدند' : 'All Notifications Read',
      lang === 'fa'
        ? 'تمام اعلان‌ها علامت خوانده شده دریافت کردند.'
        : 'Notifications marked as read.'
    );
  }, [showToast]);

  // Teacher Mutators (Admin-only)
  const addTeacher = useCallback(
    (teacherData: Omit<Teacher, 'id'>): Teacher => {
      const { role: activeRole, language: lang } = stateRef.current;
      if (activeRole !== 'admin') {
        showToast(
          lang === 'fa' ? 'دسترسی غیرمجاز' : 'Access Denied',
          lang === 'fa'
            ? 'افزودن دبیر جدید تنها توسط مدیریت مدرسه مجاز است.'
            : 'Only administrators can add teachers.',
          'error'
        );
        return { ...teacherData, id: 'unauthorized' };
      }

      const newId = `t-${Date.now()}`;
      const newTeacher: Teacher = { ...teacherData, id: newId };
      setTeachers(prev => [newTeacher, ...prev]);

      if (newTeacher.subjectIds?.length) {
        setSubjects(prev =>
          prev.map(sub =>
            newTeacher.subjectIds.includes(sub.id)
              ? {
                  ...sub,
                  teacherId: newId,
                  teacherName: newTeacher.name,
                  teacherNameFa: newTeacher.nameFa
                }
              : sub
          )
        );
      }

      if (newTeacher.classIds?.length) {
        setClasses(prev =>
          prev.map(c =>
            newTeacher.classIds.includes(c.id) && !c.homeroomTeacherId
              ? {
                  ...c,
                  homeroomTeacherId: newId,
                  homeroomTeacherName: newTeacher.name,
                  homeroomTeacherNameFa: newTeacher.nameFa
                }
              : c
          )
        );
      }

      showToast(
        lang === 'fa' ? 'معلم جدید افزوده شد' : 'Teacher Added',
        lang === 'fa'
          ? `اطلاعات ${newTeacher.nameFa} با موفقیت در سامانه ثبت گردید.`
          : `${newTeacher.name} was added to faculty.`,
        'success'
      );
      return newTeacher;
    },
    [showToast]
  );

  const updateTeacher = useCallback(
    (id: string, data: Partial<Teacher>) => {
      const { role: activeRole, language: lang } = stateRef.current;
      if (activeRole !== 'admin') return;
      setTeachers(prev => prev.map(tc => (tc.id === id ? { ...tc, ...data } : tc)));
      showToast(
        lang === 'fa' ? 'پروفایل معلم به‌روزرسانی شد' : 'Teacher Updated',
        lang === 'fa'
          ? 'اطلاعات پرسنلی دبیر با موفقیت ذخیره گردید.'
          : 'Teacher profile updated.',
        'success'
      );
    },
    [showToast]
  );

  const deleteTeacher = useCallback(
    (id: string) => {
      const { role: activeRole, teachers: curTeachers, language: lang } = stateRef.current;
      if (activeRole !== 'admin') return;
      const target = curTeachers.find(tc => tc.id === id);
      setTeachers(prev => prev.filter(tc => tc.id !== id));
      setClasses(prev =>
        prev.map(c =>
          c.homeroomTeacherId === id
            ? {
                ...c,
                homeroomTeacherId: '',
                homeroomTeacherName: '',
                homeroomTeacherNameFa: 'بدون دبیر راهنما'
              }
            : c
        )
      );
      showToast(
        lang === 'fa' ? 'معلم حذف شد' : 'Teacher Deleted',
        lang === 'fa'
          ? `اطلاعات ${target?.nameFa || 'معلم'} از سامانه خارج گردید.`
          : 'Teacher record removed.',
        'info'
      );
    },
    [showToast]
  );

  const toggleTeacherStatus = useCallback(
    (id: string) => {
      const { role: activeRole, language: lang } = stateRef.current;
      if (activeRole !== 'admin') return;
      setTeachers(prev =>
        prev.map(tc =>
          tc.id === id
            ? { ...tc, status: tc.status === 'active' ? 'on_leave' : 'active' }
            : tc
        )
      );
      showToast(
        lang === 'fa' ? 'تغییر وضعیت همکاری' : 'Status Toggled',
        lang === 'fa' ? 'وضعیت فعالیت معلم با موفقیت به‌روزرسانی شد.' : 'Teacher status updated.'
      );
    },
    [showToast]
  );

  // Class Mutators (Admin-only)
  const addClass = useCallback(
    (
      classData: Omit<ClassRoom, 'id' | 'studentCount' | 'averageGpa' | 'attendanceRate'>
    ): ClassRoom => {
      const { role: activeRole, language: lang } = stateRef.current;
      if (activeRole !== 'admin') {
        showToast(
          lang === 'fa' ? 'دسترسی غیرمجاز' : 'Access Denied',
          lang === 'fa'
            ? 'تعریف کلاس جدید تنها در اختیار مدیریت مدرسه است.'
            : 'Only administrators can create classes.',
          'error'
        );
        return {
          ...classData,
          id: 'unauthorized',
          studentCount: 0,
          averageGpa: 0,
          attendanceRate: 0
        };
      }

      const newId = `c-${Date.now()}`;
      const newClass: ClassRoom = {
        ...classData,
        id: newId,
        studentCount: 0,
        averageGpa: 17.5,
        attendanceRate: 100,
        status: classData.status || 'active'
      };
      setClasses(prev => [newClass, ...prev]);

      if (newClass.homeroomTeacherId) {
        setTeachers(prev =>
          prev.map(tc =>
            tc.id === newClass.homeroomTeacherId && !tc.classIds.includes(newId)
              ? {
                  ...tc,
                  classIds: [...tc.classIds, newId],
                  classNames: [...tc.classNames, newClass.name],
                  classNamesFa: [...(tc.classNamesFa || []), newClass.nameFa]
                }
              : tc
          )
        );
      }

      showToast(
        lang === 'fa' ? 'کلاس جدید ایجاد شد' : 'Class Created',
        lang === 'fa'
          ? `کلاس «${newClass.nameFa}» با موفقیت تعریف گردید.`
          : `${newClass.name} created successfully.`,
        'success'
      );
      return newClass;
    },
    [showToast]
  );

  const updateClass = useCallback(
    (id: string, data: Partial<ClassRoom>) => {
      const { role: activeRole, language: lang } = stateRef.current;
      if (activeRole !== 'admin') return;
      setClasses(prev => prev.map(c => (c.id === id ? { ...c, ...data } : c)));
      showToast(
        lang === 'fa' ? 'اطلاعات کلاس ویرایش شد' : 'Class Updated',
        lang === 'fa' ? 'تغییرات مشخصات کلاس با موفقیت ذخیره شد.' : 'Class details updated.',
        'success'
      );
    },
    [showToast]
  );

  const deleteClass = useCallback(
    (id: string) => {
      const { role: activeRole, classes: curClasses, language: lang } = stateRef.current;
      if (activeRole !== 'admin') return;
      const target = curClasses.find(c => c.id === id);
      setClasses(prev => prev.filter(c => c.id !== id));
      setStudents(prev =>
        prev.map(s =>
          s.classId === id ? { ...s, classId: '', className: '', classNameFa: 'بدون کلاس' } : s
        )
      );
      showToast(
        lang === 'fa' ? 'کلاس حذف شد' : 'Class Deleted',
        lang === 'fa'
          ? `کلاس «${target?.nameFa || ''}» با موفقیت حذف گردید.`
          : 'Class deleted successfully.',
        'info'
      );
    },
    [showToast]
  );

  const addStudentToClass = useCallback(
    (classId: string, studentId: string) => {
      const {
        role: activeRole,
        classes: curClasses,
        students: curStudents,
        language: lang
      } = stateRef.current;
      if (activeRole !== 'admin') return;

      const cls = curClasses.find(c => c.id === classId);
      const st = curStudents.find(s => s.id === studentId);
      if (!cls || !st) return;

      setStudents(prev =>
        prev.map(s =>
          s.id === studentId
            ? {
                ...s,
                classId: cls.id,
                className: cls.name,
                classNameFa: cls.nameFa,
                grade: cls.grade
              }
            : s
        )
      );

      setClasses(prev =>
        prev.map(c => (c.id === classId ? { ...c, studentCount: c.studentCount + 1 } : c))
      );

      showToast(
        lang === 'fa' ? 'دانش‌آموز به کلاس اضافه شد' : 'Student Assigned',
        lang === 'fa'
          ? `${st.nameFa} با موفقیت به کلاس ${cls.nameFa} منتقل شد.`
          : `${st.name} added to ${cls.name}.`,
        'success'
      );
    },
    [showToast]
  );

  const removeStudentFromClass = useCallback(
    (classId: string, studentId: string) => {
      const { role: activeRole, students: curStudents, language: lang } = stateRef.current;
      if (activeRole !== 'admin') return;

      const st = curStudents.find(s => s.id === studentId);
      setStudents(prev =>
        prev.map(s =>
          s.id === studentId
            ? { ...s, classId: '', className: '', classNameFa: 'بدون کلاس' }
            : s
        )
      );

      setClasses(prev =>
        prev.map(c =>
          c.id === classId ? { ...c, studentCount: Math.max(0, c.studentCount - 1) } : c
        )
      );

      showToast(
        lang === 'fa' ? 'دانش‌آموز از کلاس خارج شد' : 'Student Removed',
        lang === 'fa'
          ? `${st?.nameFa || 'دانش‌آموز'} از فهرست این کلاس خارج گردید.`
          : 'Student removed from class.'
      );
    },
    [showToast]
  );

  // Subject Mutators (Admin-only)
  const addSubject = useCallback(
    (subjectData: Omit<Subject, 'id'>): Subject => {
      const { role: activeRole, language: lang } = stateRef.current;
      if (activeRole !== 'admin') {
        showToast(
          lang === 'fa' ? 'دسترسی غیرمجاز' : 'Access Denied',
          lang === 'fa'
            ? 'تعریف درس جدید تنها در اختیار مدیریت مدرسه است.'
            : 'Only administrators can create subjects.',
          'error'
        );
        return { ...subjectData, id: 'unauthorized' };
      }

      const newId = `sub-${Date.now()}`;
      const newSub: Subject = { ...subjectData, id: newId };
      setSubjects(prev => [newSub, ...prev]);

      if (newSub.teacherId) {
        setTeachers(prev =>
          prev.map(tc =>
            tc.id === newSub.teacherId && !tc.subjectIds.includes(newId)
              ? {
                  ...tc,
                  subjectIds: [...tc.subjectIds, newId],
                  subjectNames: [...tc.subjectNames, newSub.name],
                  subjectNamesFa: [...tc.subjectNamesFa, newSub.nameFa]
                }
              : tc
          )
        );
      }

      showToast(
        lang === 'fa' ? 'درس جدید تعریف شد' : 'Subject Created',
        lang === 'fa'
          ? `عنوان درسی «${newSub.nameFa}» در سیستم به ثبت رسید.`
          : `${newSub.name} created successfully.`,
        'success'
      );
      return newSub;
    },
    [showToast]
  );

  const updateSubject = useCallback(
    (id: string, data: Partial<Subject>) => {
      const { role: activeRole, language: lang } = stateRef.current;
      if (activeRole !== 'admin') return;
      setSubjects(prev => prev.map(s => (s.id === id ? { ...s, ...data } : s)));
      showToast(
        lang === 'fa' ? 'درس به‌روزرسانی شد' : 'Subject Updated',
        lang === 'fa' ? 'مشخصات درس و کادر آموزشی ویرایش شد.' : 'Subject updated.',
        'success'
      );
    },
    [showToast]
  );

  const deleteSubject = useCallback(
    (id: string) => {
      const { role: activeRole, subjects: curSubjects, language: lang } = stateRef.current;
      if (activeRole !== 'admin') return;
      const target = curSubjects.find(s => s.id === id);
      setSubjects(prev => prev.filter(s => s.id !== id));
      showToast(
        lang === 'fa' ? 'درس حذف شد' : 'Subject Deleted',
        lang === 'fa' ? `درس «${target?.nameFa || ''}» حذف گردید.` : 'Subject deleted.',
        'info'
      );
    },
    [showToast]
  );

  const assignSubjectToClass = useCallback(
    (subjectId: string, classId: string) => {
      const { role: activeRole, language: lang } = stateRef.current;
      if (activeRole !== 'admin') return;
      setSubjects(prev =>
        prev.map(s => {
          if (s.id === subjectId) {
            const current = s.assignedClassIds || [];
            if (!current.includes(classId)) {
              return { ...s, assignedClassIds: [...current, classId] };
            }
          }
          return s;
        })
      );
      showToast(
        lang === 'fa' ? 'درس به کلاس تخصیص یافت' : 'Assigned to Class',
        lang === 'fa' ? 'درس به سرفصل آموزشی کلاس افزوده شد.' : 'Subject assigned to class.'
      );
    },
    [showToast]
  );

  // Student Mutators (Admin-only)
  const addStudent = useCallback(
    (
      studentData: Omit<Student, 'id' | 'attendanceRate' | 'absencesCount' | 'averageGrade'>
    ): Student => {
      const { role: activeRole, language: lang } = stateRef.current;
      if (activeRole !== 'admin') {
        showToast(
          lang === 'fa' ? 'دسترسی غیرمجاز' : 'Access Denied',
          lang === 'fa'
            ? 'ثبت‌نام دانش‌آموز جدید تنها در اختیار مدیریت مدرسه است.'
            : 'Only administrators can enroll students.',
          'error'
        );
        return {
          ...studentData,
          id: 'unauthorized',
          attendanceRate: 0,
          absencesCount: 0,
          averageGrade: 0
        };
      }

      const newId = `s-${Date.now()}`;
      const newStudent: Student = {
        ...studentData,
        name: sanitizeText(studentData.name, 120),
        nameFa: sanitizeText(studentData.nameFa, 120),
        id: newId,
        attendanceRate: 100,
        absencesCount: 0,
        averageGrade: 18.5
      };
      setStudents(prev => [newStudent, ...prev]);

      if (newStudent.classId) {
        setClasses(prev =>
          prev.map(c =>
            c.id === newStudent.classId ? { ...c, studentCount: c.studentCount + 1 } : c
          )
        );
      }

      showToast(
        lang === 'fa' ? 'دانش‌آموز ثبت‌نام شد' : 'Student Registered',
        lang === 'fa'
          ? `پرونده تحصیلی ${newStudent.nameFa} با موفقیت تشکیل شد.`
          : `${newStudent.name} enrolled.`,
        'success'
      );
      return newStudent;
    },
    [showToast]
  );

  const updateStudent = useCallback(
    (id: string, data: Partial<Student>) => {
      const { role: activeRole, language: lang } = stateRef.current;
      if (activeRole !== 'admin') return;
      setStudents(prev => prev.map(s => (s.id === id ? { ...s, ...data } : s)));
      showToast(
        lang === 'fa' ? 'پرونده دانش‌آموز ویرایش شد' : 'Student Updated',
        lang === 'fa' ? 'تغییرات مشخصات دانش‌آموز ذخیره شد.' : 'Student profile updated.',
        'success'
      );
    },
    [showToast]
  );

  const deleteStudent = useCallback(
    (id: string) => {
      const { role: activeRole, students: curStudents, language: lang } = stateRef.current;
      if (activeRole !== 'admin') return;
      const target = curStudents.find(s => s.id === id);
      setStudents(prev => prev.filter(s => s.id !== id));
      if (target?.classId) {
        setClasses(prev =>
          prev.map(c =>
            c.id === target.classId ? { ...c, studentCount: Math.max(0, c.studentCount - 1) } : c
          )
        );
      }
      showToast(
        lang === 'fa' ? 'دانش‌آموز حذف شد' : 'Student Removed',
        lang === 'fa'
          ? `پرونده ${target?.nameFa || 'دانش‌آموز'} از سیستم حذف گردید.`
          : 'Student deleted.',
        'info'
      );
    },
    [showToast]
  );

  const contextValue = useMemo<AppContextType>(
    () => ({
      authenticatedUser,
      loginWithNationalCode,
      logout,
      changePassword,
      currentStudentId,
      currentStudent,
      currentParentId,
      currentParent,
      role,
      setRole,
      language,
      setLanguage,
      direction,
      activeTab: resolveAuthorizedTab(role, activeTabState),
      setActiveTab,
      selectedParentChildId,
      setSelectedParentChildId,
      students,
      teachers,
      parents,
      classes,
      subjects,
      timetable,
      attendance,
      grades,
      assignments,
      exams,
      examSubmissions,
      materials,
      messages,
      notifications,
      calendarEvents,
      invoices,
      markAttendance,
      markAllAttendance,
      markClassAttendanceBulk,
      addAssignment,
      submitAssignment,
      gradeAssignment,
      addGrade,
      addBatchGrades,
      addExam,
      updateExam,
      deleteExam,
      submitExam,
      gradeExamSubmission,
      payInvoice,
      sendMessage,
      markNotificationRead,
      markAllNotificationsRead,
      addTimetableSlot,
      deleteTimetableSlot,
      currentTeacherId,
      setCurrentTeacherId,
      currentTeacher,
      getTeacherClasses,
      getTeacherSubjects,
      isTeacherAuthorizedForClass,
      isTeacherAuthorizedForSubject,
      addTeacher,
      updateTeacher,
      deleteTeacher,
      toggleTeacherStatus,
      addClass,
      updateClass,
      deleteClass,
      addStudentToClass,
      removeStudentFromClass,
      addSubject,
      updateSubject,
      deleteSubject,
      assignSubjectToClass,
      addStudent,
      updateStudent,
      deleteStudent,
      isSearchOpen,
      setIsSearchOpen,
      showToast,
      t
    }),
    [
      authenticatedUser,
      loginWithNationalCode,
      logout,
      changePassword,
      currentStudentId,
      currentStudent,
      currentParentId,
      currentParent,
      role,
      setRole,
      language,
      setLanguage,
      direction,
      activeTabState,
      setActiveTab,
      selectedParentChildId,
      students,
      teachers,
      parents,
      classes,
      subjects,
      timetable,
      attendance,
      grades,
      assignments,
      exams,
      examSubmissions,
      materials,
      messages,
      notifications,
      calendarEvents,
      invoices,
      markAttendance,
      markAllAttendance,
      markClassAttendanceBulk,
      addAssignment,
      submitAssignment,
      gradeAssignment,
      addGrade,
      addBatchGrades,
      addExam,
      updateExam,
      deleteExam,
      submitExam,
      gradeExamSubmission,
      payInvoice,
      sendMessage,
      markNotificationRead,
      markAllNotificationsRead,
      addTimetableSlot,
      deleteTimetableSlot,
      currentTeacherId,
      setCurrentTeacherId,
      currentTeacher,
      getTeacherClasses,
      getTeacherSubjects,
      isTeacherAuthorizedForClass,
      isTeacherAuthorizedForSubject,
      addTeacher,
      updateTeacher,
      deleteTeacher,
      toggleTeacherStatus,
      addClass,
      updateClass,
      deleteClass,
      addStudentToClass,
      removeStudentFromClass,
      addSubject,
      updateSubject,
      deleteSubject,
      assignSubjectToClass,
      addStudent,
      updateStudent,
      deleteStudent,
      isSearchOpen,
      showToast,
      t
    ]
  );

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ToastProvider>
    <AppProviderInner>{children}</AppProviderInner>
  </ToastProvider>
);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
