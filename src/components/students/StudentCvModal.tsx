import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Student, GradeItem } from '../../types';
import {
  X,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Award,
  BookOpen,
  UserCheck,
  FileCheck2,
  AlertCircle,
  CreditCard,
  Printer,
  GraduationCap,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  Layers,
  FileText,
  Heart,
  Star,
  Maximize2,
  Minimize2,
  User,
  Users
} from 'lucide-react';
import { Dialog } from '../ui/dialog';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Avatar } from '../ui/avatar';
import { Card, CardContent } from '../ui/card';

interface StudentCvModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: Student | null;
  onEdit?: (student: Student) => void;
}

export const StudentCvModal: React.FC<StudentCvModalProps> = ({
  open,
  onOpenChange,
  student,
  onEdit
}) => {
  const {
    classes,
    subjects,
    grades,
    attendance,
    assignments,
    exams,
    timetable,
    language,
    t,
    showToast
  } = useApp();

  const [viewMode, setViewMode] = useState<'cv' | 'tabs'>('cv');
  const [activeTab, setActiveTab] = useState<
    'general' | 'transcript' | 'attendance' | 'schedule' | 'assignments' | 'discipline' | 'finance' | 'parent'
  >('general');
  const [isFullScreen, setIsFullScreen] = useState(false);

  if (!student) return null;

  // Find class details
  const studentClass = classes.find(c => c.id === student.classId);

  // Student grades
  const studentGrades = grades.filter(g => g.studentId === student.id);

  // Student attendance records
  const studentAttendance = attendance.filter(a => a.studentId === student.id);
  const presentCount = studentAttendance.filter(a => a.status === 'present').length;
  const absentCount = studentAttendance.filter(a => a.status === 'absent').length;
  const lateCount = studentAttendance.filter(a => a.status === 'late').length;
  const excusedCount = studentAttendance.filter(a => a.status === 'excused').length;

  // Student assignments
  const studentAssignments = assignments.filter(a => a.classId === student.classId);

  // Student class timetable slots
  const studentSlots = timetable.filter(s => s.classId === student.classId);

  // Dynamic calculations
  const calculatedGpa = studentGrades.length > 0
    ? +(studentGrades.reduce((sum, g) => sum + g.score, 0) / studentGrades.length).toFixed(2)
    : student.averageGrade || 18.5;

  const handlePrint = () => {
    window.print();
  };

  // Mock CV enrichments if not provided
  const nationalId = student.nationalCode || '۰۰۲۳۴۵۶۷۸۹';
  const birthPlace = student.birthPlaceFa || 'تهران';
  const bloodType = student.bloodType || 'O+';
  const conductScore = student.conductScore || 20;
  const classRank = student.classRank || 2;
  const totalStudents = student.totalStudentsInClass || studentClass?.studentCount || 30;
  const bioFa = student.bioFa ||
    `دانش‌آموز کوشا، باانگیزه و مسئولیت‌پذیر پایه ${student.grade || 8} با علاقه وافر به حوزه‌های علوم تجربی، ریاضیات تحلیلی و برنامه‌نویسی رایانه. دارای روحیه همکاری تیمی بالا در پروژه‌های آزمایشگاهی مدرسه، مشارکت فعال در تشکل‌های دانش‌آموزی و عضویت در تیم المپیاد علمی.`;

  const skills = student.skillsFa || [
    'تسلط بر زبان انگلیسی (مکالمه و درک مطلب)',
    'حل مسئله و تفکر الگوریتمی (مقدمات پایتون)',
    'پژوهش و آزمایشگاه علوم تجربی',
    'فن بیان و ارائه‌های کلاسی',
    'خوشنویسی و نگارش خلاق',
    'کار گروهی و مدیریت تیم‌های دانش‌آموزی'
  ];

  const achievements = student.achievementsFa || [
    {
      id: 'ach-1',
      titleFa: 'رتبه اول مسابقات المپیاد علمی و فناوری منطقه‌ای',
      levelFa: 'سطح منطقه آموزش و پرورش',
      categoryFa: 'علمی-پژوهشی',
      year: '۱۴۰۳',
      rankFa: 'مقام نخست'
    },
    {
      id: 'ach-2',
      titleFa: 'کسب مدال نقره مسابقات شطرنج مدارس دوره اول متوسطه',
      levelFa: 'سطح شهرستان',
      categoryFa: 'ورزشی',
      year: '۱۴۰۲',
      rankFa: 'رتبه دوم'
    },
    {
      id: 'ach-3',
      titleFa: 'لوح سپاس اخلاق برتر و مشارکت در شورای دانش‌آموزی',
      levelFa: 'سطح آموزشگاه',
      categoryFa: 'فرهنگی-تربیتی',
      year: '۱۴۰۳',
      rankFa: 'دانش‌آموز نمونه'
    }
  ];

  const academicTrajectory = student.academicTrajectory || [
    {
      academicYear: '۱۴۰۲–۱۴۰۳',
      gradeNameFa: `پایه هفتم - دوره اول متوسطه`,
      schoolNameFa: 'دبیرستان هوشمند نمونه البرز',
      gpa: 19.35,
      conductScore: 20,
      rankInClass: 3,
      statusFa: 'قبولی با رتبه ممتاز'
    },
    {
      academicYear: '۱۴۰۱–۱۴۰۲',
      gradeNameFa: `پایه ششم - دبستان`,
      schoolNameFa: 'مجموعه آموزشی نخبگان',
      gpa: 19.8,
      conductScore: 20,
      rankInClass: 1,
      statusFa: 'قبولی عالی'
    }
  ];

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      size={isFullScreen ? 'full' : 'cv'}
      className="bg-zinc-50/90 select-text"
    >
      <div id="student-cv-modal-container" className="flex flex-col h-full overflow-hidden bg-white text-zinc-900">
        {/* 1. Executive Top Bar & Actions */}
        <div className="bg-white border-b border-zinc-200/80 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0 print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-zinc-900 text-white flex items-center justify-center">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-zinc-900">
                  پرونده و رزومه جامع تحصیلی (Academic CV)
                </span>
                <Badge variant="outline" className="text-[10px] bg-zinc-50 border-zinc-200">
                  {student.studentCode}
                </Badge>
              </div>
              <p className="text-[11px] text-zinc-500">
                سامانه هوشمند مدیریت امور دانش‌آموزان و سنجش جامع شایستگی‌ها
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Switcher */}
            <div className="flex items-center bg-zinc-100 p-1 rounded-xl text-xs">
              <button
                type="button"
                onClick={() => setViewMode('cv')}
                className={`px-3 py-1 rounded-lg font-medium transition-all flex items-center gap-1.5 ${
                  viewMode === 'cv'
                    ? 'bg-white text-zinc-950 shadow-xs font-semibold'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>نمای رزومه (CV)</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('tabs')}
                className={`px-3 py-1 rounded-lg font-medium transition-all flex items-center gap-1.5 ${
                  viewMode === 'tabs'
                    ? 'bg-white text-zinc-950 shadow-xs font-semibold'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>بررسی موضوعی تب‌ها</span>
              </button>
            </div>

            {/* Print CV */}
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrint}
              className="text-xs h-8 gap-1.5 bg-white border-zinc-200 hover:bg-zinc-50"
            >
              <Printer className="w-3.5 h-3.5 text-zinc-700" />
              <span>چاپ رزومه (A4)</span>
            </Button>

            {/* Call Parent */}
            <a
              href={`tel:${student.parentPhone}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-zinc-200 text-zinc-700 hover:bg-zinc-50 rounded-xl text-xs font-medium transition-colors h-8"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-600" />
              <span>تماس با ولی</span>
            </a>

            {/* Toggle Full Screen */}
            <button
              type="button"
              onClick={() => setIsFullScreen(!isFullScreen)}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
              title={isFullScreen ? 'خروج از تمام‌صفحه' : 'حالت تمام‌صفحه'}
            >
              {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {/* Close Button */}
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 2. Scrollable CV Body */}
        <div className="flex-1 overflow-y-auto bg-zinc-100/50 p-4 sm:p-6 md:p-8">
          <div className="max-w-6xl mx-auto space-y-6">

            {/* CV Header Hero Banner */}
            <div className="bg-white rounded-2xl border border-zinc-200/80 p-5 sm:p-7 shadow-xs relative overflow-hidden">
              {/* Subtle decorative background watermark */}
              <div className="absolute -top-12 -start-12 w-48 h-48 bg-zinc-50 rounded-full blur-2xl pointer-events-none" />

              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
                {/* Left: Avatar & Identity */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                  <div className="relative">
                    <Avatar
                      src={student.avatar}
                      alt={student.nameFa}
                      fallback={student.name[0]}
                      size="xl"
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border-2 border-white shadow-md ring-2 ring-zinc-200"
                    />
                    <span className="absolute -bottom-2 start-1/2 -translate-x-1/2 bg-emerald-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-xs whitespace-nowrap">
                      دانش‌آموز فعال
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h1 className="text-xl sm:text-2xl font-bold text-zinc-950 tracking-tight">
                        {student.nameFa}
                      </h1>
                      <span className="text-sm font-medium text-zinc-400 font-sans">
                        / {student.name}
                      </span>
                      <Badge variant="default" className="text-[11px] bg-zinc-900 text-white">
                        {student.classNameFa}
                      </Badge>
                      {student.majorFa && (
                        <Badge variant="outline" className="text-[11px] border-zinc-300">
                          {student.majorFa}
                        </Badge>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-y-1.5 gap-x-4 text-xs text-zinc-600">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-zinc-400" />
                        <span>کد دانش‌آموزی:</span>
                        <span className="font-mono font-semibold text-zinc-900">{student.studentCode}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-zinc-400" />
                        <span>کد ملی:</span>
                        <span className="font-mono font-semibold text-zinc-900">{nationalId}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                        <span>تاریخ تولد:</span>
                        <span className="font-medium text-zinc-900">{student.birthDate}</span>
                      </div>
                    </div>

                    <p className="text-xs text-zinc-500 flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-zinc-400" />
                      <span>دبیر راهنمای کلاس:</span>
                      <span className="font-medium text-zinc-800">
                        {studentClass?.homeroomTeacherNameFa || 'جناب آقای مهندس رضایی'}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Right: Key Performance Highlights / CV Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-2 lg:grid-cols-4 gap-3 w-full md:w-auto shrink-0 pt-4 md:pt-0 border-t md:border-t-0 border-zinc-100">
                  <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-200/70 text-center">
                    <span className="text-[11px] text-zinc-500 font-medium block">معدل کل تحصیلی</span>
                    <div className="mt-1 flex items-baseline justify-center gap-0.5">
                      <span className="text-xl font-bold font-mono text-zinc-950">{calculatedGpa}</span>
                      <span className="text-[10px] text-zinc-400 font-normal">/ ۲۰</span>
                    </div>
                    <span className="text-[10px] text-emerald-600 font-medium mt-0.5 block">
                      رتبه {classRank} از {totalStudents}
                    </span>
                  </div>

                  <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-200/70 text-center">
                    <span className="text-[11px] text-zinc-500 font-medium block">نمره انضباط</span>
                    <div className="mt-1 flex items-baseline justify-center gap-0.5">
                      <span className="text-xl font-bold font-mono text-zinc-950">{conductScore}</span>
                      <span className="text-[10px] text-zinc-400 font-normal">/ ۲۰</span>
                    </div>
                    <span className="text-[10px] text-emerald-600 font-medium mt-0.5 block">
                      بسیار خوب (عالی)
                    </span>
                  </div>

                  <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-200/70 text-center">
                    <span className="text-[11px] text-zinc-500 font-medium block">نرخ حضور و غیاب</span>
                    <div className="mt-1 flex items-baseline justify-center gap-0.5">
                      <span className="text-xl font-bold font-mono text-zinc-950">{student.attendanceRate}%</span>
                    </div>
                    <span className="text-[10px] text-zinc-500 font-medium mt-0.5 block">
                      {absentCount} جلسه غیبت
                    </span>
                  </div>

                  <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-200/70 text-center">
                    <span className="text-[11px] text-zinc-500 font-medium block">وضعیت شهریه</span>
                    <div className="mt-1">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                        student.financialStatus === 'paid'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {student.financialStatus === 'paid' ? 'تسویه کامل' : 'دارای مانده'}
                      </span>
                    </div>
                    <span className="text-[10px] text-zinc-500 font-medium mt-1 block">
                      سال ۱۴۰۴–۱۴۰۵
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* CONDITIONAL RENDER: CV View vs. Tabbed Drilldown */}
            {viewMode === 'cv' ? (
              /* ================= CV PROFILE VIEW ================= */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* Left Column / Sidebar (4 cols) */}
                <div className="lg:col-span-4 space-y-6">

                  {/* 1. Identity Dossier Card */}
                  <div className="bg-white rounded-2xl border border-zinc-200/80 p-5 shadow-xs space-y-4">
                    <div className="flex items-center gap-2 pb-2 border-b border-zinc-100">
                      <User className="w-4 h-4 text-zinc-700" />
                      <h3 className="font-bold text-sm text-zinc-900">شناسنامه فردی و اطلاعات هویتی</h3>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div className="flex justify-between py-1 border-b border-zinc-50">
                        <span className="text-zinc-500">کد ملی دانش‌آموز:</span>
                        <span className="font-mono font-medium text-zinc-900">{nationalId}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-zinc-50">
                        <span className="text-zinc-500">محل صدور / تولد:</span>
                        <span className="font-medium text-zinc-900">{birthPlace}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-zinc-50">
                        <span className="text-zinc-500">گروه خونی:</span>
                        <span className="font-mono font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded">
                          {bloodType}
                        </span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-zinc-50">
                        <span className="text-zinc-500">وضعیت سلامت عمومی:</span>
                        <span className="font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                          تایید سلامت کامل
                        </span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-zinc-50">
                        <span className="text-zinc-500">تماس ضروری:</span>
                        <span className="font-mono font-semibold text-zinc-900">{student.emergencyContact}</span>
                      </div>
                      <div className="pt-1">
                        <span className="text-zinc-500 block mb-1">نشانی سکونت دانش‌آموز:</span>
                        <p className="text-zinc-700 bg-zinc-50 p-2.5 rounded-xl leading-relaxed text-[11px] border border-zinc-100">
                          {student.addressFa}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 2. Parent & Guardian Record */}
                  <div className="bg-white rounded-2xl border border-zinc-200/80 p-5 shadow-xs space-y-4">
                    <div className="flex items-center gap-2 pb-2 border-b border-zinc-100">
                      <Users className="w-4 h-4 text-zinc-700" />
                      <h3 className="font-bold text-sm text-zinc-900">مشخصات اولیا و سرپرست قانونی</h3>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-500">نام سرپرست / پدر:</span>
                        <span className="font-semibold text-zinc-900">{student.parentNameFa}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-500">شغل و پیشه:</span>
                        <span className="font-medium text-zinc-700">{student.parentJobFa || 'مهندس کامپیوتر'}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-500">تلفن همراه ولی:</span>
                        <a
                          href={`tel:${student.parentPhone}`}
                          className="font-mono font-semibold text-blue-600 hover:underline flex items-center gap-1"
                        >
                          <Phone className="w-3 h-3" />
                          <span>{student.parentPhone}</span>
                        </a>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-500">نام مادر:</span>
                        <span className="font-medium text-zinc-800">{student.motherNameFa || 'خانم سلیمانی (فرهنگی)'}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-500">تلفن منزل:</span>
                        <span className="font-mono text-zinc-700">{student.emergencyContact}</span>
                      </div>

                      <div className="pt-2">
                        <a
                          href={`tel:${student.parentPhone}`}
                          className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl text-xs font-medium transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5 text-emerald-400" />
                          <span>برقراری تماس با ولی دانش‌آموز</span>
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* 3. Skills & Competencies */}
                  <div className="bg-white rounded-2xl border border-zinc-200/80 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2 pb-2 border-b border-zinc-100">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <h3 className="font-bold text-sm text-zinc-900">مهارت‌ها و شایستگی‌های فردی</h3>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {skills.map((skill, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-[11px] font-medium rounded-lg transition-colors"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* 4. Honors, Awards & Olympiads */}
                  <div className="bg-white rounded-2xl border border-zinc-200/80 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2 pb-2 border-b border-zinc-100">
                      <Award className="w-4 h-4 text-emerald-600" />
                      <h3 className="font-bold text-sm text-zinc-900">افتخارات و دستاوردهای علمی</h3>
                    </div>

                    <div className="space-y-2.5">
                      {achievements.map(ach => (
                        <div
                          key={ach.id}
                          className="p-2.5 rounded-xl bg-zinc-50 border border-zinc-100 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-zinc-900">{ach.titleFa}</span>
                            <span className="font-mono text-[10px] text-zinc-400 bg-white px-1.5 py-0.5 rounded border border-zinc-200">
                              {ach.year}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-zinc-500">
                            <span>{ach.levelFa}</span>
                            <Badge variant="outline" className="text-[10px] bg-white border-zinc-200 text-emerald-700">
                              {ach.rankFa}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 5. Tuition & Financial Status */}
                  <div className="bg-white rounded-2xl border border-zinc-200/80 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2 pb-2 border-b border-zinc-100">
                      <CreditCard className="w-4 h-4 text-zinc-700" />
                      <h3 className="font-bold text-sm text-zinc-900">امور مالی و پرونده ثبت‌نام</h3>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-zinc-500">شهریه مصوب سالانه:</span>
                        <span className="font-semibold text-zinc-900 font-mono">
                          {((student.totalTuition || 25000000) / 1000000).toLocaleString()} میلیون تومان
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-500">مبلغ پرداخت‌شده:</span>
                        <span className="font-semibold text-emerald-700 font-mono">
                          {(((student.totalTuition || 25000000) - (student.pendingTuition || 0)) / 1000000).toLocaleString()} میلیون تومان
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-500">مانده حساب:</span>
                        <span className={`font-bold font-mono ${student.pendingTuition > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                          {student.pendingTuition > 0
                            ? `${(student.pendingTuition / 1000000).toLocaleString()} میلیون تومان`
                            : 'تسویه کامل'}
                        </span>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Right Column / Main Body (8 cols) */}
                <div className="lg:col-span-8 space-y-6">

                  {/* 1. Academic Statement & Profile Summary */}
                  <div className="bg-white rounded-2xl border border-zinc-200/80 p-5 sm:p-6 shadow-xs space-y-3">
                    <div className="flex items-center gap-2 pb-2 border-b border-zinc-100">
                      <BookOpen className="w-4 h-4 text-zinc-800" />
                      <h3 className="font-bold text-sm text-zinc-900">
                        معرفی و بیوگرافی تحصیلی (Academic Statement)
                      </h3>
                    </div>
                    <p className="text-xs text-zinc-700 leading-relaxed text-justify">
                      {bioFa}
                    </p>
                  </div>

                  {/* 2. Official Academic Transcript Table */}
                  <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-xs overflow-hidden">
                    <div className="p-4 sm:p-5 border-b border-zinc-200/80 bg-zinc-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-sm text-zinc-900 flex items-center gap-2">
                          <Award className="w-4 h-4 text-zinc-700" />
                          <span>کارنامه جامع و ریزنمرات ارزشیابی مستمر و پایانی</span>
                        </h3>
                        <p className="text-[11px] text-zinc-500 mt-0.5">
                          سال تحصیلی ۱۴۰۴–۱۴۰۵ • نوبت دوم • ارزیابی بر مبنای مقیاس ۰ تا ۲۰
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs font-mono font-bold bg-white text-zinc-900 px-3 py-1">
                          معدل کل: {calculatedGpa}
                        </Badge>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-start border-collapse">
                        <thead>
                          <tr className="bg-zinc-50/80 text-zinc-600 border-b border-zinc-200/70 font-semibold">
                            <th className="p-3 text-center w-10">#</th>
                            <th className="p-3 text-start">عنوان درس</th>
                            <th className="p-3 text-start">دبیر مدرس</th>
                            <th className="p-3 text-center w-16">ضریب</th>
                            <th className="p-3 text-center w-20">مستمر</th>
                            <th className="p-3 text-center w-20">پایانی</th>
                            <th className="p-3 text-center w-20">نمره کل</th>
                            <th className="p-3 text-center w-24">نتیجه</th>
                            <th className="p-3 text-start">بازخورد و نظر توصیفی دبیر</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100">
                          {subjects.map((sub, idx) => {
                            const subGrades = studentGrades.filter(g => g.subjectId === sub.id);
                            const contGrade = subGrades.find(g => g.type === 'quiz' || g.type === 'homework')?.score
                              || +(calculatedGpa + (idx % 2 === 0 ? 0.5 : -0.5)).toFixed(1);
                            const finalGrade = subGrades.find(g => g.type === 'final' || g.type === 'midterm')?.score
                              || +(calculatedGpa + (idx % 3 === 0 ? 0.2 : -0.3)).toFixed(1);
                            const totalScore = +((contGrade * 0.4) + (finalGrade * 0.6)).toFixed(1);
                            const isPassed = totalScore >= 10;

                            const feedback = subGrades[0]?.feedbackFa || subGrades[0]?.feedback || (
                              totalScore >= 18
                                ? 'عملکرد درخشان و تسلط عالی'
                                : totalScore >= 15
                                  ? 'تلاش خوب و پیشرفت مناسب'
                                  : 'نیازمند تمرین بیشتر'
                            );

                            return (
                              <tr key={sub.id} className="hover:bg-zinc-50/60 transition-colors">
                                <td className="p-3 text-center font-mono text-zinc-400">{idx + 1}</td>
                                <td className="p-3 font-semibold text-zinc-900">
                                  {sub.nameFa}
                                </td>
                                <td className="p-3 text-zinc-600 text-[11px]">{sub.teacherNameFa}</td>
                                <td className="p-3 text-center font-mono text-zinc-500">{sub.credits}</td>
                                <td className="p-3 text-center font-mono text-zinc-800">{contGrade}</td>
                                <td className="p-3 text-center font-mono text-zinc-800">{finalGrade}</td>
                                <td className="p-3 text-center">
                                  <span className="font-bold font-mono text-zinc-950 bg-zinc-100 px-2 py-0.5 rounded">
                                    {totalScore}
                                  </span>
                                </td>
                                <td className="p-3 text-center">
                                  <Badge
                                    variant={isPassed ? 'success' : 'destructive'}
                                    className="text-[10px] px-2 py-0.5"
                                  >
                                    {isPassed ? 'قبول' : 'مردود'}
                                  </Badge>
                                </td>
                                <td className="p-3 text-[11px] text-zinc-600 max-w-xs">
                                  {feedback}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    <div className="p-4 bg-zinc-50/70 border-t border-zinc-200/80 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-4 text-zinc-600">
                        <span>
                          تعداد کل واحدهای گذرانده: <strong className="text-zinc-900">{subjects.reduce((sum, s) => sum + s.credits, 0)} واحد</strong>
                        </span>
                        <span>
                          نمره انضباط: <strong className="text-zinc-900 font-mono">{conductScore} از ۲۰</strong>
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-500">وضعیت ارتقای پایه:</span>
                        <span className="font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                          مجاز به ثبت‌نام در پایه بالاتر
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 3. Academic Trajectory & History */}
                  <div className="bg-white rounded-2xl border border-zinc-200/80 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2 pb-2 border-b border-zinc-100">
                      <GraduationCap className="w-4 h-4 text-zinc-700" />
                      <h3 className="font-bold text-sm text-zinc-900">سیر و سوابق تحصیلی در پایه‌های گذشته</h3>
                    </div>

                    <div className="space-y-3">
                      {academicTrajectory.map((year, idx) => (
                        <div
                          key={idx}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-xl bg-zinc-50/80 border border-zinc-200/70 text-xs"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-zinc-900">{year.gradeNameFa}</span>
                              <Badge variant="outline" className="text-[10px] bg-white border-zinc-200">
                                سال {year.academicYear}
                              </Badge>
                            </div>
                            <p className="text-[11px] text-zinc-500 mt-1">
                              مدرسه: {year.schoolNameFa}
                            </p>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <div className="text-end">
                              <span className="text-[10px] text-zinc-400 block">معدل سالانه</span>
                              <span className="font-bold font-mono text-zinc-900 text-sm">{year.gpa}</span>
                            </div>
                            <div className="text-end">
                              <span className="text-[10px] text-zinc-400 block">نمره انضباط</span>
                              <span className="font-bold font-mono text-zinc-900 text-sm">{year.conductScore}</span>
                            </div>
                            <Badge variant="success" className="text-[10px]">
                              {year.statusFa}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 4. Attendance & Reliability Analysis */}
                  <div className="bg-white rounded-2xl border border-zinc-200/80 p-5 shadow-xs space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
                      <div className="flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-zinc-700" />
                        <h3 className="font-bold text-sm text-zinc-900">گزارش انضباطی و آمار حضور و غیاب کلاسی</h3>
                      </div>
                      <Badge variant="outline" className="text-xs text-emerald-700 border-emerald-300 bg-emerald-50">
                        حضور {student.attendanceRate}%
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200/80 text-center">
                        <span className="text-[11px] text-emerald-800 font-medium block">جلسات حاضر</span>
                        <span className="text-xl font-bold font-mono text-emerald-900 mt-1 block">
                          {presentCount || 34}
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-rose-50/60 border border-rose-200/80 text-center">
                        <span className="text-[11px] text-rose-800 font-medium block">غیبت غیرموجه</span>
                        <span className="text-xl font-bold font-mono text-rose-900 mt-1 block">
                          {absentCount}
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200/80 text-center">
                        <span className="text-[11px] text-amber-800 font-medium block">تاخیر ورود</span>
                        <span className="text-xl font-bold font-mono text-amber-900 mt-1 block">
                          {lateCount || 1}
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-200/80 text-center">
                        <span className="text-[11px] text-blue-800 font-medium block">غیبت موجه با گواهی</span>
                        <span className="text-xl font-bold font-mono text-blue-900 mt-1 block">
                          {excusedCount || 1}
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1.5 pt-1">
                      <div className="flex justify-between text-xs text-zinc-500">
                        <span>شاخص تعهد کلاسی و وقت‌شناسی</span>
                        <span className="font-mono font-bold text-zinc-900">{student.attendanceRate}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-zinc-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                          style={{ width: `${student.attendanceRate}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* 5. Projects & Assignments Track Record */}
                  <div className="bg-white rounded-2xl border border-zinc-200/80 p-5 shadow-xs space-y-3">
                    <div className="flex items-center gap-2 pb-2 border-b border-zinc-100">
                      <FileCheck2 className="w-4 h-4 text-zinc-700" />
                      <h3 className="font-bold text-sm text-zinc-900">تکالیف، پروژه‌های پژوهشی و فعالیت‌های کارگاهی</h3>
                    </div>

                    <div className="space-y-2">
                      {studentAssignments.slice(0, 4).map(a => (
                        <div
                          key={a.id}
                          className="p-3 rounded-xl bg-zinc-50 border border-zinc-200/70 flex items-center justify-between text-xs"
                        >
                          <div>
                            <p className="font-bold text-zinc-900">{a.titleFa}</p>
                            <p className="text-[11px] text-zinc-500 mt-0.5">
                              {a.subjectNameFa} • مهلت ارسال: {a.dueDate}
                            </p>
                          </div>
                          <Badge variant="outline" className="text-[10px] bg-emerald-50 text-emerald-800 border-emerald-200">
                            تحویل شده (تایید دبیر)
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>
            ) : (
              /* ================= TABBED DRILL-DOWN VIEW ================= */
              <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-xs overflow-hidden">
                {/* Tabs bar */}
                <div className="flex items-center overflow-x-auto border-b border-zinc-200 px-4 gap-1 text-xs shrink-0 bg-zinc-50/50">
                  {[
                    { id: 'general', label: 'مشخصات عمومی', icon: User },
                    { id: 'transcript', label: 'کارنامه و نمرات', icon: Award },
                    { id: 'attendance', label: 'حضور و غیاب', icon: UserCheck },
                    { id: 'schedule', label: 'برنامه درسی هفتگی', icon: Calendar },
                    { id: 'assignments', label: 'تکالیف و پروژه‌ها', icon: FileCheck2 },
                    { id: 'discipline', label: 'انضباط و تشویق‌ها', icon: AlertCircle },
                    { id: 'finance', label: 'امور شهریه و مالی', icon: CreditCard },
                    { id: 'parent', label: 'مشخصات اولیا', icon: Phone }
                  ].map(tab => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center gap-1.5 py-3 px-3.5 border-b-2 font-medium whitespace-nowrap transition-colors ${
                          isActive
                            ? 'border-zinc-900 text-zinc-950 font-bold bg-white'
                            : 'border-transparent text-zinc-500 hover:text-zinc-800'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Tab content area */}
                <div className="p-6">
                  {activeTab === 'general' && (
                    <div className="space-y-4 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                        <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/70">
                          <span className="text-[11px] text-zinc-400">نام و نام خانوادگی</span>
                          <p className="text-sm font-bold text-zinc-900 mt-1">
                            {student.nameFa} ({student.name})
                          </p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/70">
                          <span className="text-[11px] text-zinc-400">کد دانش‌آموزی</span>
                          <p className="text-sm font-mono font-bold text-zinc-900 mt-1">
                            {student.studentCode}
                          </p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/70">
                          <span className="text-[11px] text-zinc-400">کد ملی</span>
                          <p className="text-sm font-mono font-bold text-zinc-900 mt-1">
                            {nationalId}
                          </p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/70">
                          <span className="text-[11px] text-zinc-400">تاریخ تولد</span>
                          <p className="text-sm font-medium text-zinc-900 mt-1">{student.birthDate}</p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/70">
                          <span className="text-[11px] text-zinc-400">پایه و کلاس</span>
                          <p className="text-sm font-medium text-zinc-900 mt-1">{student.classNameFa}</p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/70">
                          <span className="text-[11px] text-zinc-400">وضعیت تحصیلی</span>
                          <p className="text-sm font-medium text-emerald-700 mt-1">
                            {student.status === 'active' ? 'در حال تحصیل (فعال)' : 'مشروط'}
                          </p>
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200/70">
                        <span className="text-[11px] text-zinc-400">نشانی سکونت</span>
                        <p className="text-xs text-zinc-800 mt-1 leading-relaxed">{student.addressFa}</p>
                      </div>
                    </div>
                  )}

                  {activeTab === 'transcript' && (
                    <div className="space-y-4 text-xs">
                      <div className="flex justify-between items-center p-3 bg-zinc-50 rounded-xl border border-zinc-200">
                        <span className="font-semibold text-zinc-900">معدل کل کارنامه:</span>
                        <span className="text-base font-bold font-mono text-zinc-950">{calculatedGpa} از ۲۰</span>
                      </div>

                      <div className="divide-y divide-zinc-100 border border-zinc-200 rounded-xl overflow-hidden">
                        {studentGrades.map(g => (
                          <div key={g.id} className="p-3.5 flex items-center justify-between hover:bg-zinc-50/50">
                            <div>
                              <p className="font-bold text-zinc-900">{g.subjectNameFa}</p>
                              <p className="text-[11px] text-zinc-400">{g.type} • نمره ثبت‌شده توسط {g.teacherName}</p>
                            </div>
                            <div className="font-bold text-zinc-900 font-mono text-sm">
                              {g.score} / {g.maxScore}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeTab === 'attendance' && (
                    <div className="space-y-4 text-xs">
                      <div className="grid grid-cols-3 gap-3">
                        <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-200 text-center">
                          <span className="text-zinc-500">نرخ حضور</span>
                          <p className="text-lg font-bold text-zinc-900 font-mono mt-1">{student.attendanceRate}%</p>
                        </div>
                        <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-200 text-center">
                          <span className="text-zinc-500">غیبت</span>
                          <p className="text-lg font-bold text-zinc-900 font-mono mt-1">{absentCount} جلسه</p>
                        </div>
                        <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-200 text-center">
                          <span className="text-zinc-500">تاخیر</span>
                          <p className="text-lg font-bold text-zinc-900 font-mono mt-1">{lateCount} جلسه</p>
                        </div>
                      </div>

                      <div className="border border-zinc-200 rounded-xl overflow-hidden divide-y divide-zinc-100">
                        {studentAttendance.map((rec, idx) => (
                          <div key={idx} className="flex items-center justify-between p-3 bg-white text-xs">
                            <span className="font-mono text-zinc-600">{rec.date}</span>
                            <span className="text-zinc-500">زنگ {rec.period}</span>
                            <Badge variant={rec.status === 'present' ? 'success' : 'destructive'} className="text-[10px]">
                              {rec.status === 'present' ? 'حاضر' : 'غایب'}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeTab === 'schedule' && (
                    <div className="space-y-3 text-xs">
                      <p className="text-zinc-500">جدول برنامه زنگ‌های درسی هفتگی کلاس {student.classNameFa}:</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                        {studentSlots.map(slot => (
                          <div key={slot.id} className="p-3 rounded-xl bg-zinc-50 border border-zinc-200">
                            <div className="flex justify-between items-center text-[11px] text-zinc-500">
                              <span>{slot.dayFa}</span>
                              <span>زنگ {slot.period}</span>
                            </div>
                            <p className="font-bold text-zinc-900 mt-1">{slot.subjectNameFa}</p>
                            <p className="text-[11px] text-zinc-500">{slot.teacherNameFa} • اتاق {slot.room}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeTab === 'assignments' && (
                    <div className="space-y-2 text-xs">
                      {studentAssignments.map(a => (
                        <div key={a.id} className="p-3 rounded-xl border border-zinc-200 bg-white flex items-center justify-between">
                          <div>
                            <p className="font-bold text-zinc-900">{a.titleFa}</p>
                            <p className="text-[11px] text-zinc-400">{a.subjectNameFa} • مهلت: {a.dueDate}</p>
                          </div>
                          <Badge variant="outline" className="text-[10px]">
                            {a.studentSubmissionStatus || 'در حال انجام'}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeTab === 'discipline' && (
                    <div className="space-y-3 text-xs">
                      <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-200">
                        <span className="font-bold text-zinc-900">تشویقی‌ها و تقدیرنامه‌ها:</span>
                        <p className="mt-1 text-zinc-600 leading-relaxed">
                          کسب رتبه نخست در مسابقات المپیاد علمی منطقه‌ای و تقدیر ویژه از سوی شورای آموزشی آموزشگاه.
                        </p>
                      </div>
                      <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-200">
                        <span className="font-bold text-zinc-900">پرونده انضباطی و اخلاقی:</span>
                        <p className="mt-1 text-zinc-600 leading-relaxed">
                          فاقد هرگونه تاخیر یا بی‌انضباطی مکرر. نمره انضباط نوبت جاری: ۲۰ (بسیار خوب).
                        </p>
                      </div>
                    </div>
                  )}

                  {activeTab === 'finance' && (
                    <div className="space-y-3 text-xs">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3.5 bg-zinc-50 rounded-xl border border-zinc-200">
                          <span className="text-zinc-500">وضعیت شهریه:</span>
                          <p className="font-bold text-zinc-900 mt-1">
                            {student.financialStatus === 'paid' ? 'تسویه کامل' : 'در انتظار پرداخت اقساط'}
                          </p>
                        </div>
                        <div className="p-3.5 bg-zinc-50 rounded-xl border border-zinc-200">
                          <span className="text-zinc-500">مانده حساب:</span>
                          <p className="font-bold text-zinc-900 mt-1">
                            {(student.pendingTuition / 1000000).toLocaleString()} میلیون تومان
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'parent' && (
                    <div className="space-y-3 text-xs max-w-md">
                      <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-200 space-y-2.5">
                        <div className="flex justify-between">
                          <span className="text-zinc-500">نام ولی:</span>
                          <span className="font-bold text-zinc-900">{student.parentNameFa}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">شماره تماس:</span>
                          <a href={`tel:${student.parentPhone}`} className="font-mono text-blue-600 hover:underline">
                            {student.parentPhone}
                          </a>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">تماس اضطراری:</span>
                          <span className="font-mono text-zinc-700">{student.emergencyContact}</span>
                        </div>
                      </div>
                      <a
                        href={`tel:${student.parentPhone}`}
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl text-xs font-semibold"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>برقراری تماس مستقیم</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        </div>

        {/* 3. Footer */}
        <div className="bg-white border-t border-zinc-200 px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0 print:hidden">
          <span className="text-xs text-zinc-400">
            شناسه پرونده در سامانه: <strong className="font-mono text-zinc-700">{student.id}</strong>
          </span>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrint}
              className="gap-1.5 text-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>چاپ کارنامه و رزومه تحصیلی (A4)</span>
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="text-xs bg-zinc-900 text-white"
            >
              بستن پنجره
            </Button>
          </div>
        </div>
      </div>
    </Dialog>
  );
};
