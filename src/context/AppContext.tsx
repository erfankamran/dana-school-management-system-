import React, { createContext, useContext, useState, useEffect } from 'react';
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
  initialMaterials,
  initialMessages,
  initialNotifications,
  initialCalendarEvents,
  initialInvoices
} from '../data/mockData';
import { translations } from '../translations';

export interface Toast {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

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
  materials: LearningMaterial[];
  messages: Message[];
  notifications: NotificationItem[];
  calendarEvents: CalendarEvent[];
  invoices: Invoice[];

  // Mutators
  markAttendance: (studentId: string, classId: string, date: string, period: number, status: AttendanceStatus, notes?: string) => void;
  markAllAttendance: (classId: string, date: string, period: number, status: AttendanceStatus) => void;
  markClassAttendanceBulk: (classId: string, date: string, period: number, records: Array<{ studentId: string; status: AttendanceStatus; notes?: string }>) => void;
  addAssignment: (asg: Omit<Assignment, 'id' | 'totalSubmissions' | 'reviewedSubmissions'>) => void;
  submitAssignment: (assignmentId: string, note?: string) => void;
  gradeAssignment: (assignmentId: string, score: number, feedback: string) => void;
  addGrade: (grade: Omit<GradeItem, 'id'>) => void;
  addBatchGrades: (newGrades: Array<Omit<GradeItem, 'id'>>) => void;
  addExam: (examData: Omit<Exam, 'id' | 'questionsCount' | 'totalScore'>) => Exam;
  updateExam: (id: string, data: Partial<Exam>) => void;
  deleteExam: (id: string) => void;
  submitExam: (examId: string, userAnswers: Record<string, any>) => { score: number; passed: boolean };
  payInvoice: (invoiceId: string) => void;
  sendMessage: (receiverId: string, receiverName: string, receiverNameFa: string, subject: string, subjectFa: string, content: string, contentFa: string) => void;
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
  addClass: (classData: Omit<ClassRoom, 'id' | 'studentCount' | 'averageGpa' | 'attendanceRate'>) => ClassRoom;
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
  addStudent: (studentData: Omit<Student, 'id' | 'attendanceRate' | 'absencesCount' | 'averageGrade'>) => Student;
  updateStudent: (id: string, data: Partial<Student>) => void;
  deleteStudent: (id: string) => void;

  // UI States
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  toasts: Toast[];
  showToast: (title: string, message: string, type?: Toast['type']) => void;
  removeToast: (id: string) => void;
  t: typeof translations.fa;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRoleState] = useState<Role>('admin');
  const [language, setLanguageState] = useState<Language>('fa');
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedParentChildId, setSelectedParentChildId] = useState<string>('s-1'); // Mohammad Rezaei

  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [teachers, setTeachers] = useState<Teacher[]>(initialTeachers);
  const [parents, setParents] = useState<Parent[]>(initialParents);
  const [classes, setClasses] = useState<ClassRoom[]>(initialClasses);
  const [subjects, setSubjects] = useState<Subject[]>(initialSubjects);
  const [timetable, setTimetable] = useState<TimetableSlot[]>(initialTimetable);
  const [currentTeacherId, setCurrentTeacherId] = useState<string>('t-1');
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(initialAttendance);
  const [grades, setGrades] = useState<GradeItem[]>(initialGrades);
  const [assignments, setAssignments] = useState<Assignment[]>(initialAssignments);
  const [exams, setExams] = useState<Exam[]>(initialExams);
  const [materials, setMaterials] = useState<LearningMaterial[]>(initialMaterials);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>(initialCalendarEvents);
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const direction = language === 'fa' ? 'rtl' : 'ltr';
  const t = translations[language];

  useEffect(() => {
    document.documentElement.dir = direction;
    document.documentElement.lang = language;
  }, [direction, language]);

  const showToast = (title: string, message: string, type: Toast['type'] = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const setRole = (newRole: Role) => {
    setRoleState(newRole);
    setActiveTab('dashboard');
    showToast(
      language === 'fa' ? 'تغییر نقش کاربری' : 'Role Switched',
      language === 'fa' ? `پرتال با دسترسی ${t[newRole]} بارگذاری شد.` : `Switched to ${newRole} view.`,
      'info'
    );
  };

  const setLanguage = (newLang: Language) => {
    setLanguageState(newLang);
    showToast(
      newLang === 'fa' ? 'تغییر زبان' : 'Language Changed',
      newLang === 'fa' ? 'سامانه به زبان فارسی و راست‌چین تنظیم شد.' : 'System set to English (LTR).',
      'info'
    );
  };

  // Mutator: Mark attendance for single student
  const markAttendance = (
    studentId: string,
    classId: string,
    date: string,
    period: number,
    status: AttendanceStatus,
    notes?: string
  ) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;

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
        notes
      };

      if (existingIdx >= 0) {
        const copy = [...prev];
        copy[existingIdx] = newRecord;
        return copy;
      }
      return [newRecord, ...prev];
    });

    // If marked absent, push an urgent notification for parents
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
      language === 'fa' ? 'حضور و غیاب ثبت شد' : 'Attendance Updated',
      language === 'fa' ? `وضعیت ${student.nameFa} به عنوان ${t[status]} ثبت گردید.` : `Status for ${student.name} saved as ${status}.`
    );
  };

  // Mutator: Mark all attendance
  const markAllAttendance = (
    classId: string,
    date: string,
    period: number,
    status: AttendanceStatus
  ) => {
    const classStudents = students.filter(s => s.classId === classId);
    setAttendance(prev => {
      // remove old records for this class, date, period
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
      language === 'fa' ? 'عملیات گروهی حضور و غیاب' : 'Bulk Attendance Marked',
      language === 'fa' ? `تمامی دانش‌آموزان کلاس ${t[status]} ثبت شدند.` : `All students set to ${status}.`
    );
  };

  // Mutator: Bulk Attendance with custom statuses
  const markClassAttendanceBulk = (
    classId: string,
    date: string,
    period: number,
    records: Array<{ studentId: string; status: AttendanceStatus; notes?: string }>
  ) => {
    setAttendance(prev => {
      const studentIds = new Set(records.map(r => r.studentId));
      const filtered = prev.filter(
        a => !(a.classId === classId && a.date === date && a.period === period && studentIds.has(a.studentId))
      );

      const additions: AttendanceRecord[] = records.map(r => {
        const student = students.find(s => s.id === r.studentId);
        return {
          id: `att-${Date.now()}-${r.studentId}`,
          studentId: r.studentId,
          studentName: student?.name || '',
          studentNameFa: student?.nameFa || '',
          classId,
          className: student?.className || '',
          date,
          period,
          status: r.status,
          notes: r.notes || ''
        };
      });

      return [...additions, ...filtered];
    });

    showToast(
      language === 'fa' ? 'حضور و غیاب کلاسی ثبت شد' : 'Class Attendance Saved',
      language === 'fa' ? `اطلاعات حضور و غیاب ${records.length} دانش‌آموز با موفقیت ذخیره گردید.` : `${records.length} attendance records saved.`
    );
  };

  // Mutator: Add Assignment
  const addAssignment = (asg: Omit<Assignment, 'id' | 'totalSubmissions' | 'reviewedSubmissions'>) => {
    const newAsg: Assignment = {
      ...asg,
      id: `asg-${Date.now()}`,
      totalSubmissions: 0,
      reviewedSubmissions: 0
    };
    setAssignments(prev => [newAsg, ...prev]);
    showToast(
      language === 'fa' ? 'تکلیف جدید ایجاد شد' : 'Assignment Created',
      language === 'fa' ? `تکلیف "${asg.titleFa}" برای دانش‌آموزان ارسال شد.` : `Assignment "${asg.title}" has been published.`
    );
  };

  // Mutator: Submit Assignment (by student)
  const submitAssignment = (assignmentId: string, note?: string) => {
    setAssignments(prev =>
      prev.map(a => {
        if (a.id === assignmentId) {
          return {
            ...a,
            studentSubmissionStatus: 'submitted',
            totalSubmissions: a.totalSubmissions + 1,
            studentFeedback: note || (language === 'fa' ? 'ارسال شد و در انتظار بررسی دبیر' : 'Submitted, pending review')
          };
        }
        return a;
      })
    );
    showToast(
      language === 'fa' ? 'تکلیف با موفقیت ارسال شد' : 'Assignment Submitted',
      language === 'fa' ? 'پاسخ شما برای دبیر مربوطه ارسال گردید.' : 'Your submission was sent to the teacher.'
    );
  };

  // Mutator: Grade assignment
  const gradeAssignment = (assignmentId: string, score: number, feedback: string) => {
    setAssignments(prev =>
      prev.map(a => {
        if (a.id === assignmentId) {
          return {
            ...a,
            studentSubmissionStatus: 'graded',
            studentScore: score,
            studentFeedback: feedback,
            reviewedSubmissions: a.reviewedSubmissions + 1
          };
        }
        return a;
      })
    );
    showToast(
      language === 'fa' ? 'نمره تکلیف ثبت شد' : 'Assignment Graded',
      language === 'fa' ? `نمره ${score} از ۲۰ با موفقیت ثبت گردید.` : `Score of ${score} / 20 recorded.`
    );
  };

  // Mutator: Add Grade
  const addGrade = (grade: Omit<GradeItem, 'id'>) => {
    const newGrade: GradeItem = {
      ...grade,
      id: `gr-${Date.now()}`
    };
    setGrades(prev => [newGrade, ...prev]);

    // Recalculate student average
    setStudents(prev =>
      prev.map(st => {
        if (st.id === grade.studentId) {
          const studentGrades = [newGrade, ...grades.filter(g => g.studentId === st.id)];
          const avg = +(studentGrades.reduce((acc, g) => acc + g.score, 0) / studentGrades.length).toFixed(2);
          return { ...st, averageGrade: avg };
        }
        return st;
      })
    );

    showToast(
      language === 'fa' ? 'نمره جدید ثبت گردید' : 'Grade Recorded',
      language === 'fa' ? `نمره ${grade.score} برای ${grade.studentNameFa} ثبت شد.` : `Grade ${grade.score} added for ${grade.studentName}.`
    );
  };

  // Mutator: Add Batch Grades
  const addBatchGrades = (newGrades: Array<Omit<GradeItem, 'id'>>) => {
    const additions: GradeItem[] = newGrades.map(g => ({
      ...g,
      id: `gr-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`
    }));

    setGrades(prev => [...additions, ...prev]);

    // Recalculate averageGrade for each affected student
    const studentIds = Array.from(new Set(newGrades.map(g => g.studentId)));
    setStudents(prevStudents =>
      prevStudents.map(student => {
        if (!studentIds.includes(student.id)) return student;
        const allStudentGrades = [
          ...additions.filter(g => g.studentId === student.id),
          ...grades.filter(g => g.studentId === student.id)
        ];
        if (allStudentGrades.length === 0) return student;
        const avg = +(allStudentGrades.reduce((acc, g) => acc + g.score, 0) / allStudentGrades.length).toFixed(2);
        return {
          ...student,
          averageGrade: avg
        };
      })
    );

    showToast(
      language === 'fa' ? 'نمرات کلاسی ثبت شد' : 'Grades Recorded',
      language === 'fa' ? `نمرات ${newGrades.length} دانش‌آموز در کارنامه ثبت و معدل‌ها به‌روزرسانی شد.` : `Recorded ${newGrades.length} grades.`
    );
  };

  // Timetable Mutators with Conflict Detection
  const addTimetableSlot = (slot: Omit<TimetableSlot, 'id'>) => {
    // 1. Teacher conflict
    const teacherConflict = timetable.find(
      s => s.day === slot.day && s.period === slot.period && (s.teacherId === slot.teacherId || s.teacherNameFa === slot.teacherNameFa)
    );
    if (teacherConflict) {
      const msg = language === 'fa'
        ? `تداخل دبیر: ${slot.teacherNameFa} در روز ${slot.dayFa} زنگ ${slot.period} در ${teacherConflict.classNameFa} کلاس دارد!`
        : `Teacher conflict: ${slot.teacherName} already teaching at this time!`;
      showToast(language === 'fa' ? 'خطای تداخل برنامه' : 'Schedule Conflict', msg, 'error');
      return { success: false, error: msg };
    }

    // 2. Class conflict
    const classConflict = timetable.find(
      s => s.day === slot.day && s.period === slot.period && s.classId === slot.classId
    );
    if (classConflict) {
      const msg = language === 'fa'
        ? `تداخل کلاس: این کلاس در روز ${slot.dayFa} زنگ ${slot.period} درس «${classConflict.subjectNameFa}» دارد!`
        : `Class conflict: this class already has a lesson at this time!`;
      showToast(language === 'fa' ? 'خطای تداخل برنامه' : 'Schedule Conflict', msg, 'error');
      return { success: false, error: msg };
    }

    // 3. Room conflict
    const roomConflict = timetable.find(
      s => s.day === slot.day && s.period === slot.period && s.room === slot.room
    );
    if (roomConflict) {
      const msg = language === 'fa'
        ? `تداخل فضا: اتاق ${slot.room} در این زنگ در اختیار ${roomConflict.classNameFa} است!`
        : `Room conflict: Room ${slot.room} is occupied!`;
      showToast(language === 'fa' ? 'خطای تداخل مکان' : 'Room Conflict', msg, 'error');
      return { success: false, error: msg };
    }

    const newSlot: TimetableSlot = {
      ...slot,
      id: `slot-${Date.now()}`
    };

    setTimetable(prev => [...prev, newSlot]);
    showToast(
      language === 'fa' ? 'زنگ درسی ثبت شد' : 'Slot Added',
      language === 'fa' ? `درس ${slot.subjectNameFa} برای ${slot.classNameFa} در برنامه ثبت شد.` : `Slot added to timetable.`
    );
    return { success: true };
  };

  const deleteTimetableSlot = (id: string) => {
    setTimetable(prev => prev.filter(s => s.id !== id));
    showToast(
      language === 'fa' ? 'زنگ درسی حذف شد' : 'Slot Deleted',
      language === 'fa' ? 'جلسه درسی از جدول برنامه هفتگی حذف گردید.' : 'Slot removed from schedule.'
    );
  };

  // Teacher Scoping Helpers
  const currentTeacher = teachers.find(t => t.id === currentTeacherId) || teachers[0];

  const getTeacherSubjects = (tId: string) => {
    const t = teachers.find(x => x.id === tId);
    if (!t) return [];
    return subjects.filter(
      s => s.teacherId === tId || (t.nameFa && s.teacherNameFa === t.nameFa) || t.subjectIds?.includes(s.id)
    );
  };

  const getTeacherClasses = (tId: string) => {
    const t = teachers.find(x => x.id === tId);
    if (!t) return [];
    const tSubjects = getTeacherSubjects(tId);
    const subjectClassIds = tSubjects.flatMap(s => s.assignedClassIds || []);
    const subjectGrades = tSubjects.map(s => s.grade);

    return classes.filter(
      c =>
        c.homeroomTeacherId === tId ||
        t.classIds?.includes(c.id) ||
        subjectClassIds.includes(c.id) ||
        subjectGrades.includes(c.grade)
    );
  };

  const isTeacherAuthorizedForClass = (tId: string, classId: string) => {
    const allowed = getTeacherClasses(tId);
    return allowed.some(c => c.id === classId);
  };

  const isTeacherAuthorizedForSubject = (tId: string, subjectId: string) => {
    const allowed = getTeacherSubjects(tId);
    return allowed.some(s => s.id === subjectId);
  };

  // Mutators: Exams (Create, Update, Delete, Submit)
  const addExam = (examData: Omit<Exam, 'id' | 'questionsCount' | 'totalScore'>): Exam => {
    const totalScore = examData.questions.reduce((sum, q) => sum + (q.score || 0), 0);
    const newExam: Exam = {
      ...examData,
      id: `ex-${Date.now()}`,
      questionsCount: examData.questions.length,
      totalScore: totalScore > 0 ? totalScore : 20
    };

    setExams(prev => [newExam, ...prev]);

    showToast(
      language === 'fa' ? 'آزمون جدید با موفقیت ایجاد شد' : 'Exam Created Successfully',
      language === 'fa'
        ? `آزمون «${newExam.titleFa}» با ${newExam.questionsCount} سوال برای کلاس ثبت گردید.`
        : `Exam "${newExam.title}" with ${newExam.questionsCount} questions is now published.`,
      'success'
    );

    return newExam;
  };

  const updateExam = (id: string, data: Partial<Exam>) => {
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
      language === 'fa' ? 'آزمون به‌روزرسانی شد' : 'Exam Updated',
      language === 'fa' ? 'تغییرات آزمون با موفقیت ذخیره گردید.' : 'Exam details have been updated.',
      'info'
    );
  };

  const deleteExam = (id: string) => {
    setExams(prev => prev.filter(ex => ex.id !== id));
    showToast(
      language === 'fa' ? 'آزمون حذف شد' : 'Exam Deleted',
      language === 'fa' ? 'آزمون مورد نظر از سامانه حذف گردید.' : 'The selected exam has been removed.',
      'info'
    );
  };

  // Mutator: Submit Exam Answers & calculate score
  const submitExam = (examId: string, userAnswers: Record<string, any>) => {
    const exam = exams.find(e => e.id === examId);
    if (!exam) return { score: 0, passed: false };

    let calculatedScore = 0;
    exam.questions.forEach(q => {
      const userAns = userAnswers[q.id];
      if (userAns !== undefined && userAns === q.correctAnswer) {
        calculatedScore += q.score;
      }
    });

    const passed = calculatedScore >= exam.passingScore;

    setExams(prev =>
      prev.map(e => {
        if (e.id === examId) {
          return {
            ...e,
            status: 'completed',
            studentResult: {
              score: calculatedScore,
              passed,
              submittedAt: new Date().toLocaleTimeString()
            }
          };
        }
        return e;
      })
    );

    showToast(
      language === 'fa' ? 'آزمون آنلاین ثبت شد' : 'Exam Submitted',
      language === 'fa'
        ? `نمره نهایی شما: ${calculatedScore} از ${exam.totalScore} (${passed ? 'قبول' : 'تجدید'})`
        : `Final score: ${calculatedScore} / ${exam.totalScore} (${passed ? 'Passed' : 'Needs Review'})`
    );

    return { score: calculatedScore, passed };
  };

  // Mutator: Pay Tuition Invoice
  const payInvoice = (invoiceId: string) => {
    setInvoices(prev =>
      prev.map(inv => {
        if (inv.id === invoiceId) {
          return {
            ...inv,
            paidAmount: inv.amount,
            status: 'paid',
            paymentDate: new Date().toISOString().split('T')[0],
            paymentMethod: 'Online Gateway (Saman / Mellat)',
            paymentMethodFa: 'درگاه آنلاین شاپرک (سامان / ملت)'
          };
        }
        return inv;
      })
    );

    // Also update student pending tuition
    const targetInvoice = invoices.find(i => i.id === invoiceId);
    if (targetInvoice) {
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
    }

    showToast(
      language === 'fa' ? 'پرداخت شهریه با موفقیت انجام شد' : 'Payment Successful',
      language === 'fa' ? 'تراکنش تایید و رسید مالی صادر گردید.' : 'Tuition invoice marked as Paid.',
      'success'
    );
  };

  // Mutator: Send internal message
  const sendMessage = (
    receiverId: string,
    receiverName: string,
    receiverNameFa: string,
    subject: string,
    subjectFa: string,
    content: string,
    contentFa: string
  ) => {
    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      senderId: role === 'parent' ? 'p-1' : role === 'teacher' ? 't-1' : role === 'student' ? 's-1' : 'admin-1',
      senderName:
        role === 'parent'
          ? 'Eng. Ahmad Rezaei'
          : role === 'teacher'
          ? 'Dr. Alireza Tehrani'
          : role === 'student'
          ? 'Mohammad Rezaei'
          : 'School Management',
      senderNameFa:
        role === 'parent'
          ? 'مهندس احمد رضایی'
          : role === 'teacher'
          ? 'دکتر علیرضا تهرانی'
          : role === 'student'
          ? 'محمد رضایی'
          : 'مدیریت مجتمع آموزشی',
      senderAvatar:
        role === 'parent'
          ? 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'
          : role === 'teacher'
          ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
          : role === 'student'
          ? 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80'
          : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      senderRole: role,
      receiverId,
      receiverName,
      receiverNameFa,
      subject,
      subjectFa,
      content,
      contentFa,
      timestamp: 'Just now',
      read: true
    };
    setMessages(prev => [newMsg, ...prev]);
    showToast(
      language === 'fa' ? 'پیام ارسال شد' : 'Message Sent',
      language === 'fa' ? `پیام شما برای ${receiverNameFa} ارسال گردید.` : `Message sent to ${receiverName}.`
    );
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    showToast(
      language === 'fa' ? 'همه اعلان‌ها خوانده شدند' : 'All Notifications Read',
      language === 'fa' ? 'تمام اعلان‌ها علامت خوانده شده دریافت کردند.' : 'Notifications marked as read.'
    );
  };

  // Teacher mutators
  const addTeacher = (teacherData: Omit<Teacher, 'id'>): Teacher => {
    const newId = `t-${Date.now()}`;
    const newTeacher: Teacher = {
      ...teacherData,
      id: newId
    };
    setTeachers(prev => [newTeacher, ...prev]);

    // If teacher has assigned subjects, update those subjects
    if (newTeacher.subjectIds && newTeacher.subjectIds.length > 0) {
      setSubjects(prev =>
        prev.map(sub => {
          if (newTeacher.subjectIds.includes(sub.id)) {
            return {
              ...sub,
              teacherId: newId,
              teacherName: newTeacher.name,
              teacherNameFa: newTeacher.nameFa
            };
          }
          return sub;
        })
      );
    }

    // If teacher has assigned classes, update those classes' homeroom if empty
    if (newTeacher.classIds && newTeacher.classIds.length > 0) {
      setClasses(prev =>
        prev.map(c => {
          if (newTeacher.classIds.includes(c.id) && !c.homeroomTeacherId) {
            return {
              ...c,
              homeroomTeacherId: newId,
              homeroomTeacherName: newTeacher.name,
              homeroomTeacherNameFa: newTeacher.nameFa
            };
          }
          return c;
        })
      );
    }

    showToast(
      language === 'fa' ? 'معلم جدید افزوده شد' : 'Teacher Added',
      language === 'fa' ? `اطلاعات ${newTeacher.nameFa} با موفقیت در سامانه ثبت گردید.` : `${newTeacher.name} was added to faculty.`,
      'success'
    );
    return newTeacher;
  };

  const updateTeacher = (id: string, data: Partial<Teacher>) => {
    setTeachers(prev =>
      prev.map(t => (t.id === id ? { ...t, ...data } : t))
    );
    showToast(
      language === 'fa' ? 'پروفایل معلم به‌روزرسانی شد' : 'Teacher Updated',
      language === 'fa' ? 'اطلاعات پرسنلی دبیر با موفقیت ذخیره گردید.' : 'Teacher profile updated.',
      'success'
    );
  };

  const deleteTeacher = (id: string) => {
    const target = teachers.find(t => t.id === id);
    setTeachers(prev => prev.filter(t => t.id !== id));
    setClasses(prev =>
      prev.map(c => (c.homeroomTeacherId === id ? { ...c, homeroomTeacherId: '', homeroomTeacherName: '', homeroomTeacherNameFa: 'بدون دبیر راهنما' } : c))
    );
    showToast(
      language === 'fa' ? 'معلم حذف شد' : 'Teacher Deleted',
      language === 'fa' ? `اطلاعات ${target?.nameFa || 'معلم'} از سامانه خارج گردید.` : 'Teacher record removed.',
      'info'
    );
  };

  const toggleTeacherStatus = (id: string) => {
    setTeachers(prev =>
      prev.map(t => {
        if (t.id === id) {
          const nextStatus = t.status === 'active' ? 'on_leave' : 'active';
          return { ...t, status: nextStatus };
        }
        return t;
      })
    );
    showToast(
      language === 'fa' ? 'تغییر وضعیت همکاری' : 'Status Toggled',
      language === 'fa' ? 'وضعیت فعالیت معلم با موفقیت به‌روزرسانی شد.' : 'Teacher status updated.'
    );
  };

  // Class mutators
  const addClass = (classData: Omit<ClassRoom, 'id' | 'studentCount' | 'averageGpa' | 'attendanceRate'>): ClassRoom => {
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
        prev.map(t => {
          if (t.id === newClass.homeroomTeacherId && !t.classIds.includes(newId)) {
            return {
              ...t,
              classIds: [...t.classIds, newId],
              classNames: [...t.classNames, newClass.name],
              classNamesFa: [...(t.classNamesFa || []), newClass.nameFa]
            };
          }
          return t;
        })
      );
    }

    showToast(
      language === 'fa' ? 'کلاس جدید ایجاد شد' : 'Class Created',
      language === 'fa' ? `کلاس «${newClass.nameFa}» با موفقیت تعریف گردید.` : `${newClass.name} created successfully.`,
      'success'
    );
    return newClass;
  };

  const updateClass = (id: string, data: Partial<ClassRoom>) => {
    setClasses(prev =>
      prev.map(c => (c.id === id ? { ...c, ...data } : c))
    );
    showToast(
      language === 'fa' ? 'اطلاعات کلاس ویرایش شد' : 'Class Updated',
      language === 'fa' ? 'تغییرات مشخصات کلاس با موفقیت ذخیره شد.' : 'Class details updated.',
      'success'
    );
  };

  const deleteClass = (id: string) => {
    const target = classes.find(c => c.id === id);
    setClasses(prev => prev.filter(c => c.id !== id));
    setStudents(prev =>
      prev.map(s => (s.classId === id ? { ...s, classId: '', className: '', classNameFa: 'بدون کلاس' } : s))
    );
    showToast(
      language === 'fa' ? 'کلاس حذف شد' : 'Class Deleted',
      language === 'fa' ? `کلاس «${target?.nameFa || ''}» با موفقیت حذف گردید.` : 'Class deleted successfully.',
      'info'
    );
  };

  const addStudentToClass = (classId: string, studentId: string) => {
    const cls = classes.find(c => c.id === classId);
    const st = students.find(s => s.id === studentId);
    if (!cls || !st) return;

    setStudents(prev =>
      prev.map(s => {
        if (s.id === studentId) {
          return {
            ...s,
            classId: cls.id,
            className: cls.name,
            classNameFa: cls.nameFa,
            grade: cls.grade
          };
        }
        return s;
      })
    );

    setClasses(prev =>
      prev.map(c => (c.id === classId ? { ...c, studentCount: c.studentCount + 1 } : c))
    );

    showToast(
      language === 'fa' ? 'دانش‌آموز به کلاس اضافه شد' : 'Student Assigned',
      language === 'fa' ? `${st.nameFa} با موفقیت به کلاس ${cls.nameFa} منتقل شد.` : `${st.name} added to ${cls.name}.`,
      'success'
    );
  };

  const removeStudentFromClass = (classId: string, studentId: string) => {
    const st = students.find(s => s.id === studentId);
    setStudents(prev =>
      prev.map(s => {
        if (s.id === studentId) {
          return {
            ...s,
            classId: '',
            className: '',
            classNameFa: 'بدون کلاس'
          };
        }
        return s;
      })
    );

    setClasses(prev =>
      prev.map(c => (c.id === classId ? { ...c, studentCount: Math.max(0, c.studentCount - 1) } : c))
    );

    showToast(
      language === 'fa' ? 'دانش‌آموز از کلاس خارج شد' : 'Student Removed',
      language === 'fa' ? `${st?.nameFa || 'دانش‌آموز'} از فهرست این کلاس خارج گردید.` : 'Student removed from class.'
    );
  };

  // Subject mutators
  const addSubject = (subjectData: Omit<Subject, 'id'>): Subject => {
    const newId = `sub-${Date.now()}`;
    const newSub: Subject = {
      ...subjectData,
      id: newId
    };
    setSubjects(prev => [newSub, ...prev]);

    if (newSub.teacherId) {
      setTeachers(prev =>
        prev.map(t => {
          if (t.id === newSub.teacherId && !t.subjectIds.includes(newId)) {
            return {
              ...t,
              subjectIds: [...t.subjectIds, newId],
              subjectNames: [...t.subjectNames, newSub.name],
              subjectNamesFa: [...t.subjectNamesFa, newSub.nameFa]
            };
          }
          return t;
        })
      );
    }

    showToast(
      language === 'fa' ? 'درس جدید تعریف شد' : 'Subject Created',
      language === 'fa' ? `عنوان درسی «${newSub.nameFa}» در سیستم به ثبت رسید.` : `${newSub.name} created successfully.`,
      'success'
    );
    return newSub;
  };

  const updateSubject = (id: string, data: Partial<Subject>) => {
    setSubjects(prev =>
      prev.map(s => (s.id === id ? { ...s, ...data } : s))
    );
    showToast(
      language === 'fa' ? 'درس به‌روزرسانی شد' : 'Subject Updated',
      language === 'fa' ? 'مشخصات درس و کادر آموزشی ویرایش شد.' : 'Subject updated.',
      'success'
    );
  };

  const deleteSubject = (id: string) => {
    const target = subjects.find(s => s.id === id);
    setSubjects(prev => prev.filter(s => s.id !== id));
    showToast(
      language === 'fa' ? 'درس حذف شد' : 'Subject Deleted',
      language === 'fa' ? `درس «${target?.nameFa || ''}» حذف گردید.` : 'Subject deleted.',
      'info'
    );
  };

  const assignSubjectToClass = (subjectId: string, classId: string) => {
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
      language === 'fa' ? 'درس به کلاس تخصیص یافت' : 'Assigned to Class',
      language === 'fa' ? 'درس به سرفصل آموزشی کلاس افزوده شد.' : 'Subject assigned to class.'
    );
  };

  // Student mutators
  const addStudent = (studentData: Omit<Student, 'id' | 'attendanceRate' | 'absencesCount' | 'averageGrade'>): Student => {
    const newId = `s-${Date.now()}`;
    const newStudent: Student = {
      ...studentData,
      id: newId,
      attendanceRate: 100,
      absencesCount: 0,
      averageGrade: 18.5
    };
    setStudents(prev => [newStudent, ...prev]);

    if (newStudent.classId) {
      setClasses(prev =>
        prev.map(c => (c.id === newStudent.classId ? { ...c, studentCount: c.studentCount + 1 } : c))
      );
    }

    showToast(
      language === 'fa' ? 'دانش‌آموز ثبت‌نام شد' : 'Student Registered',
      language === 'fa' ? `پرونده تحصیلی ${newStudent.nameFa} با موفقیت تشکیل شد.` : `${newStudent.name} enrolled.`,
      'success'
    );
    return newStudent;
  };

  const updateStudent = (id: string, data: Partial<Student>) => {
    setStudents(prev =>
      prev.map(s => (s.id === id ? { ...s, ...data } : s))
    );
    showToast(
      language === 'fa' ? 'پرونده دانش‌آموز ویرایش شد' : 'Student Updated',
      language === 'fa' ? 'تغییرات مشخصات دانش‌آموز ذخیره شد.' : 'Student profile updated.',
      'success'
    );
  };

  const deleteStudent = (id: string) => {
    const target = students.find(s => s.id === id);
    setStudents(prev => prev.filter(s => s.id !== id));
    if (target?.classId) {
      setClasses(prev =>
        prev.map(c => (c.id === target.classId ? { ...c, studentCount: Math.max(0, c.studentCount - 1) } : c))
      );
    }
    showToast(
      language === 'fa' ? 'دانش‌آموز حذف شد' : 'Student Removed',
      language === 'fa' ? `پرونده ${target?.nameFa || 'دانش‌آموز'} از سیستم حذف گردید.` : 'Student deleted.',
      'info'
    );
  };

  return (
    <AppContext.Provider
      value={{
        role,
        setRole,
        language,
        setLanguage,
        direction,
        activeTab,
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
        toasts,
        showToast,
        removeToast,
        t
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
