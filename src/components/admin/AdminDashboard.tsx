import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  GraduationCap,
  Users2,
  BookOpen,
  UserCheck,
  UserX,
  CreditCard,
  FileCheck,
  ClipboardList,
  AlertCircle,
  ArrowUpRight,
  Clock,
  ChevronRight,
  ChevronLeft,
  Calendar as CalendarIcon,
  PlusCircle,
  FileText,
  Sparkles,
  Heart,
  Bookmark,
  Building2,
  Trophy,
  Cpu
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { StatCard } from '../ui/stat-card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Avatar } from '../ui/avatar';
import { Tabs, TabsList, TabsTrigger } from '../ui/tabs';

export const AdminDashboard: React.FC = () => {
  const {
    students,
    teachers,
    classes,
    attendance,
    exams,
    assignments,
    invoices,
    timetable,
    language,
    direction,
    setActiveTab,
    t
  } = useApp();

  const [activeChartTab, setActiveChartTab] = useState<'attendance' | 'academic' | 'finance'>('attendance');

  const totalStudentsCount = students.length;
  const totalTeachersCount = teachers.length;
  const totalClassesCount = classes.length;

  const todayAttendanceRecords = attendance.filter(a => a.date === '2026-09-08');
  const todayPresents = todayAttendanceRecords.filter(a => a.status === 'present').length;
  const todayAbsents = todayAttendanceRecords.filter(a => a.status === 'absent').length;
  const todayAttendanceRate =
    todayAttendanceRecords.length > 0
      ? Math.round((todayPresents / todayAttendanceRecords.length) * 100)
      : 96;

  const totalTuitionPending = invoices
    .filter(i => i.status !== 'paid')
    .reduce((acc, curr) => acc + (curr.amount - curr.paidAmount), 0);

  const upcomingExamsCount = exams.filter(e => e.status === 'upcoming').length;
  const pendingAssignmentsReview = assignments.reduce(
    (acc, curr) => acc + (curr.totalSubmissions - curr.reviewedSubmissions),
    0
  );

  const studentsNeedingAttention = students.filter(
    s => s.status === 'probation' || s.attendanceRate < 93 || s.averageGrade < 15
  ).slice(0, 5);

  const todayScheduleSlots = timetable.filter(s => s.day === 'Saturday' || s.day === 'Sunday').slice(0, 4);

  const formatToman = (num: number) => {
    return (num / 1000000).toLocaleString() + ' ' + (language === 'fa' ? 'میلیون تومان' : 'M Toman');
  };

  return (
    <div id="admin-dashboard-view" className="space-y-6">
      {/* 1. Header: Greeting + Context + Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900">
              {t.goodMorningAdmin}
            </h2>
            <Badge variant="neutral" className="font-normal text-[10px]">
              {language === 'fa' ? 'سال تحصیلی ۱۴۰۴–۱۴۰۵' : 'Term Fall 2025'}
            </Badge>
          </div>
          <p className="text-xs text-zinc-500 leading-relaxed max-w-xl">
            {t.adminGreetingSub}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setActiveTab('attendance')}
            className="gap-1.5"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>{t.markAttendance}</span>
          </Button>

          <Button
            variant="default"
            size="sm"
            onClick={() => setActiveTab('reports')}
            className="gap-1.5"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{t.reports}</span>
          </Button>
        </div>
      </div>

      {/* 2. Urgent Attention Alert Banner (Calm & Restrained) */}
      <div
        id="admin-urgent-alerts"
        className="p-3.5 bg-amber-50/80 border border-amber-200/70 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-950"
      >
        <div className="flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <div className="text-xs">
            <span className="font-semibold text-amber-900">
              {t.urgentAlerts}:{' '}
            </span>
            <span className="text-amber-800">
              {language === 'fa'
                ? '۳ مورد غیبت ثبت شده و ۱ آزمون آنلاین در جریان است.'
                : '3 unexcused absences and 1 active online examination today.'}
            </span>
          </div>
        </div>

        <button
          onClick={() => setActiveTab('attendance')}
          className="text-xs font-medium text-amber-800 hover:text-amber-950 underline underline-offset-4 self-start sm:self-center"
        >
          {language === 'fa' ? 'بررسی فوری غیبت‌ها' : 'Review Absences'}
        </button>
      </div>

      {/* 3. 4 Compact Primary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label={t.totalStudents}
          value={totalStudentsCount.toLocaleString()}
          change="4.2%"
          isPositive={true}
          subtext={language === 'fa' ? 'نسبت به ماه گذشته' : 'from last month'}
          icon={GraduationCap}
        />
        <StatCard
          label={t.totalTeachers}
          value={totalTeachersCount}
          subtext={language === 'fa' ? 'دبیر در تمامی دروس' : 'Active faculty'}
          icon={Users2}
        />
        <StatCard
          label={t.todayAttendance}
          value={`${todayAttendanceRate}%`}
          change="1.5%"
          isPositive={true}
          subtext={language === 'fa' ? `${todayPresents} دانش‌آموز حاضر` : `${todayPresents} present`}
          icon={UserCheck}
        />
        <StatCard
          label={t.pendingTuition}
          value={formatToman(totalTuitionPending)}
          subtext={language === 'fa' ? 'قسط‌های دوم و سوم' : 'Pending balance'}
          icon={CreditCard}
        />
      </div>

      {/* 4. Secondary Quick Metrics Bar with Glassmorphism */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 glass-panel rounded-2xl text-xs border border-white/80 shadow-2xs">
        <div className="flex items-center justify-between px-2">
          <span className="text-zinc-500 font-medium">{t.totalClasses}</span>
          <span className="font-bold text-zinc-900">{totalClassesCount}</span>
        </div>
        <div className="flex items-center justify-between px-2 sm:border-s border-white/80">
          <span className="text-zinc-500 font-medium">{t.todayAbsences}</span>
          <span className="font-bold text-zinc-900">{todayAbsents || 3}</span>
        </div>
        <div className="flex items-center justify-between px-2 sm:border-s border-white/80">
          <span className="text-zinc-500 font-medium">{t.upcomingExams}</span>
          <span className="font-bold text-zinc-900">{upcomingExamsCount}</span>
        </div>
        <div className="flex items-center justify-between px-2 sm:border-s border-white/80">
          <span className="text-zinc-500 font-medium">{t.pendingAssignments}</span>
          <span className="font-bold text-zinc-900">{pendingAssignmentsReview}</span>
        </div>
      </div>

      {/* 4.5. Pinterest Promotional Showcase Spotlight */}
      <div className="glass-panel p-5 sm:p-6 rounded-3xl border border-white/90 shadow-[0_15px_40px_rgba(0,0,0,0.04)] relative overflow-hidden space-y-4">
        {/* Soft background glow */}
        <div className="absolute top-0 end-0 w-72 h-72 bg-gradient-to-br from-rose-400/15 to-pink-300/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold bg-rose-600 text-white shadow-xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{language === 'fa' ? 'ویترین رسمی و پین‌های مدرسه' : 'School Showcase & Pins'}</span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-zinc-900">
              {language === 'fa' ? 'جلوه‌های بصری، افتخارات و پروموت پردیس دانا' : 'Visual Highlights & Dana Campus Lookbook'}
            </h3>
            <p className="text-xs text-zinc-500">
              {language === 'fa'
                ? 'استایل پینترستی برای معرفی دستاوردهای علمی، المپیادها و امکانات پیشرفته مجتمع برای اولیا و داوطلبان.'
                : 'Pinterest-style showcase for presenting scientific achievements, olympiads and smart labs.'}
            </p>
          </div>

          <Button
            type="button"
            variant="pinterest"
            size="sm"
            onClick={() => setActiveTab('showcase')}
            className="gap-1.5 self-start sm:self-center shrink-0 shadow-sm"
          >
            <span>{language === 'fa' ? 'مشاهده همه پین‌ها در ویترین' : 'Explore All Pins'}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Button>
        </div>

        {/* 3 Prominent Featured Pins */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1 relative z-10">
          {/* Pin 1: AI Lab */}
          <div
            onClick={() => setActiveTab('showcase')}
            className="group rounded-2xl overflow-hidden glass-panel border border-white/80 hover:border-white shadow-2xs hover:shadow-md transition-all cursor-pointer bg-white/70"
          >
            <div className="relative h-44 overflow-hidden bg-zinc-100">
              <img
                src="https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600&auto=format&fit=crop&q=80"
                alt="AI Lab"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-2.5 end-2.5">
                <span className="glass-pill px-2.5 py-0.5 rounded-full text-[10px] font-bold text-zinc-900 shadow-2xs">
                  🔬 {language === 'fa' ? 'لابراتوار AI' : 'AI Lab'}
                </span>
              </div>
            </div>
            <div className="p-3.5 space-y-1">
              <h4 className="text-xs font-bold text-zinc-900 group-hover:text-rose-600 transition-colors line-clamp-1">
                {language === 'fa' ? 'آزمایشگاه مرجع هوش مصنوعی و رباتیک' : 'AI & Robotics Innovation Lab'}
              </h4>
              <p className="text-[11px] text-zinc-500 line-clamp-2">
                {language === 'fa' ? 'مجهز به بردهای پردازش عصبی و پرینترهای ۳بعدی صنعتی.' : 'Equipped with neural processors & 3D printers.'}
              </p>
              <div className="flex items-center justify-between pt-2 border-t border-white/60 text-[10px] text-zinc-400">
                <span>۳۴۲ پسند</span>
                <span className="text-rose-600 font-semibold flex items-center gap-1">
                  <Bookmark className="w-3 h-3 fill-current" /> ۱۲۹ پین
                </span>
              </div>
            </div>
          </div>

          {/* Pin 2: Math Olympiad Gold */}
          <div
            onClick={() => setActiveTab('showcase')}
            className="group rounded-2xl overflow-hidden glass-panel border border-white/80 hover:border-white shadow-2xs hover:shadow-md transition-all cursor-pointer bg-white/70"
          >
            <div className="relative h-44 overflow-hidden bg-zinc-100">
              <img
                src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=600&auto=format&fit=crop&q=80"
                alt="Honors"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-2.5 end-2.5">
                <span className="glass-pill px-2.5 py-0.5 rounded-full text-[10px] font-bold text-amber-700 shadow-2xs">
                  🏆 {language === 'fa' ? 'مدال طلا' : 'Gold Medal'}
                </span>
              </div>
            </div>
            <div className="p-3.5 space-y-1">
              <h4 className="text-xs font-bold text-zinc-900 group-hover:text-rose-600 transition-colors line-clamp-1">
                {language === 'fa' ? 'کسب مدال طلای المپیاد جهانی ریاضی' : 'International Math Olympiad Gold'}
              </h4>
              <p className="text-[11px] text-zinc-500 line-clamp-2">
                {language === 'fa' ? 'رتبه اول تیمی در میان ۴۲ کشور شرکت‌کننده در مسابقات.' : 'Ranked #1 overall team among 42 nations.'}
              </p>
              <div className="flex items-center justify-between pt-2 border-t border-white/60 text-[10px] text-zinc-400">
                <span>۸۹۴ پسند</span>
                <span className="text-rose-600 font-semibold flex items-center gap-1">
                  <Bookmark className="w-3 h-3 fill-current" /> ۴۱۸ پین
                </span>
              </div>
            </div>
          </div>

          {/* Pin 3: Observatory */}
          <div
            onClick={() => setActiveTab('showcase')}
            className="group rounded-2xl overflow-hidden glass-panel border border-white/80 hover:border-white shadow-2xs hover:shadow-md transition-all cursor-pointer bg-white/70"
          >
            <div className="relative h-44 overflow-hidden bg-zinc-100">
              <img
                src="https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=600&auto=format&fit=crop&q=80"
                alt="Observatory"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-2.5 end-2.5">
                <span className="glass-pill px-2.5 py-0.5 rounded-full text-[10px] font-bold text-sky-700 shadow-2xs">
                  🔭 {language === 'fa' ? 'رصدخانه پردیس' : 'Dome Observatory'}
                </span>
              </div>
            </div>
            <div className="p-3.5 space-y-1">
              <h4 className="text-xs font-bold text-zinc-900 group-hover:text-rose-600 transition-colors line-clamp-1">
                {language === 'fa' ? 'رصدخانه دیجیتال و کانون نجوم' : 'Digital Observatory & Astronomy'}
              </h4>
              <p className="text-[11px] text-zinc-500 line-clamp-2">
                {language === 'fa' ? 'تلسکوپ ۱۴ اینچ با ثبت طیف‌سنجی در شب‌های رصدی.' : '14-inch Schmidt-Cassegrain telescope.'}
              </p>
              <div className="flex items-center justify-between pt-2 border-t border-white/60 text-[10px] text-zinc-400">
                <span>۵۱۲ پسند</span>
                <span className="text-rose-600 font-semibold flex items-center gap-1">
                  <Bookmark className="w-3 h-3 fill-current" /> ۲۴۰ پین
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Main Analytics Area & Class Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Trend Visualizer */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100">
            <div>
              <CardTitle className="text-sm font-semibold">
                {activeChartTab === 'attendance'
                  ? t.attendanceTrend
                  : activeChartTab === 'academic'
                  ? t.academicTrend
                  : t.financeOverview}
              </CardTitle>
              <p className="text-xs text-zinc-400 mt-0.5">
                {language === 'fa' ? 'گزارش هفتگی و ماهانه پلتفرم' : 'Platform performance metrics'}
              </p>
            </div>

            <Tabs
              value={activeChartTab}
              onValueChange={v => setActiveChartTab(v as any)}
              className="w-auto"
            >
              <TabsList className="h-8">
                <TabsTrigger value="attendance" className="text-xs py-0.5 px-2.5">
                  {t.attendance}
                </TabsTrigger>
                <TabsTrigger value="academic" className="text-xs py-0.5 px-2.5">
                  {t.grades}
                </TabsTrigger>
                <TabsTrigger value="finance" className="text-xs py-0.5 px-2.5">
                  {t.finance}
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>

          <CardContent className="pt-6">
            <div className="h-56 w-full flex flex-col justify-end">
              {activeChartTab === 'attendance' && (
                <div className="h-full flex items-end justify-between gap-2.5 sm:gap-4 px-1">
                  {[
                    { day: language === 'fa' ? 'شنبه' : 'Sat', rate: 98, count: 102 },
                    { day: language === 'fa' ? '۱ش' : 'Sun', rate: 96, count: 100 },
                    { day: language === 'fa' ? '۲ش' : 'Mon', rate: 97, count: 101 },
                    { day: language === 'fa' ? '۳ش' : 'Tue', rate: 94, count: 98 },
                    { day: language === 'fa' ? '۴ش' : 'Wed', rate: 97, count: 101 },
                    { day: language === 'fa' ? '۵ش' : 'Thu', rate: 95, count: 99 }
                  ].map((item, idx) => (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 group">
                      <span className="text-[10px] font-medium text-zinc-500 opacity-0 group-hover:opacity-100 transition-opacity">
                        {item.rate}%
                      </span>
                      <div className="w-full bg-zinc-100 rounded-md h-36 flex items-end overflow-hidden p-0.5">
                        <div
                          className="w-full bg-zinc-900 rounded-sm transition-all duration-300 group-hover:bg-zinc-700"
                          style={{ height: `${(item.rate - 80) * 5}%` }}
                        />
                      </div>
                      <span className="text-[11px] text-zinc-500">{item.day}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeChartTab === 'academic' && (
                <div className="h-full flex items-end justify-between gap-3 px-1">
                  {[
                    { grade: language === 'fa' ? 'پایه ۷' : 'Gr 7', gpa: 17.6 },
                    { grade: language === 'fa' ? 'پایه ۸' : 'Gr 8', gpa: 18.2 },
                    { grade: language === 'fa' ? 'پایه ۹' : 'Gr 9', gpa: 18.1 },
                    { grade: language === 'fa' ? 'پایه ۱۰' : 'Gr 10', gpa: 18.7 },
                    { grade: language === 'fa' ? 'پایه ۱۱' : 'Gr 11', gpa: 18.9 },
                    { grade: language === 'fa' ? 'پایه ۱۲' : 'Gr 12', gpa: 19.1 }
                  ].map((item, idx) => (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 group">
                      <span className="text-[10px] font-medium text-zinc-500 opacity-0 group-hover:opacity-100 transition-opacity">
                        {item.gpa}
                      </span>
                      <div className="w-full bg-zinc-100 rounded-md h-36 flex items-end overflow-hidden p-0.5">
                        <div
                          className="w-full bg-zinc-800 rounded-sm transition-all duration-300"
                          style={{ height: `${(item.gpa / 20) * 100}%` }}
                        />
                      </div>
                      <span className="text-[11px] text-zinc-500">{item.grade}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeChartTab === 'finance' && (
                <div className="h-full flex flex-col justify-center gap-4 px-2">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-600">
                        {language === 'fa' ? 'شهریه وصول شده (قسط اول)' : 'Tuition Collected'}
                      </span>
                      <span className="font-semibold text-zinc-900">۷۵٪ (۶۷۵ میلیون تومان)</span>
                    </div>
                    <div className="w-full h-2 bg-zinc-100 rounded-full overflow-hidden flex">
                      <div className="h-full bg-zinc-900 rounded-full" style={{ width: '75%' }} />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-600">
                        {language === 'fa' ? 'در انتظار وصول (قسط دوم)' : 'Pending Balance'}
                      </span>
                      <span className="font-semibold text-zinc-900">۲۰٪ (۱۸۰ میلیون تومان)</span>
                    </div>
                    <div className="w-full h-2 bg-zinc-100 rounded-full overflow-hidden flex">
                      <div className="h-full bg-zinc-400 rounded-full" style={{ width: '20%' }} />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-600">
                        {language === 'fa' ? 'مطالبات معوق' : 'Overdue'}
                      </span>
                      <span className="font-semibold text-rose-600">۵٪ (۴۵ میلیون تومان)</span>
                    </div>
                    <div className="w-full h-2 bg-zinc-100 rounded-full overflow-hidden flex">
                      <div className="h-full bg-rose-500 rounded-full" style={{ width: '5%' }} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Right 1 Col: Class Performance Leaderboard */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-zinc-100">
            <div>
              <CardTitle className="text-sm font-semibold">
                {t.classComparison}
              </CardTitle>
              <p className="text-xs text-zinc-400 mt-0.5">
                {language === 'fa' ? 'میانگین معدل و انضباط' : 'Class averages'}
              </p>
            </div>
            <button
              onClick={() => setActiveTab('classes')}
              className="text-xs text-zinc-600 hover:text-zinc-950 font-medium"
            >
              {t.viewAll}
            </button>
          </CardHeader>

          <CardContent className="p-0 divide-y divide-zinc-100">
            {classes.slice(0, 5).map(cls => (
              <div
                key={cls.id}
                onClick={() => setActiveTab('classes')}
                className="px-5 py-3 hover:bg-zinc-50/80 transition-colors flex items-center justify-between cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-md bg-zinc-100 text-zinc-700 flex items-center justify-center font-medium text-xs">
                    {cls.grade}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-zinc-900 group-hover:text-zinc-950">
                      {language === 'fa' ? cls.nameFa : cls.name}
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      {cls.studentCount} {language === 'fa' ? 'دانش‌آموز' : 'students'}
                    </p>
                  </div>
                </div>
                <div className="text-end">
                  <span className="text-xs font-semibold text-zinc-900">{cls.averageGpa}</span>
                  <p className="text-[10px] text-emerald-600 font-medium">
                    {cls.attendanceRate}% {t.present}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* 6. Two-Column Area: Today's Schedule & Students Requiring Attention */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Schedule */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-zinc-100">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-zinc-400" />
              <CardTitle className="text-sm font-semibold">{t.todaySchedule}</CardTitle>
            </div>
            <button
              onClick={() => setActiveTab('schedule')}
              className="text-xs text-zinc-600 hover:text-zinc-950 font-medium"
            >
              {t.viewAll}
            </button>
          </CardHeader>

          <CardContent className="p-0 divide-y divide-zinc-100">
            {todayScheduleSlots.map(slot => (
              <div
                key={slot.id}
                className="px-5 py-3 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 text-[11px] font-mono rounded bg-zinc-100 text-zinc-700 border border-zinc-200/50">
                    {slot.timeRange}
                  </span>
                  <div>
                    <p className="text-xs font-medium text-zinc-900">
                      {language === 'fa' ? slot.subjectNameFa : slot.subjectName}
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      {language === 'fa' ? slot.classNameFa : slot.className} •{' '}
                      {language === 'fa' ? slot.teacherNameFa : slot.teacherName}
                    </p>
                  </div>
                </div>
                <Badge variant="outline" className="text-[10px]">
                  {slot.room}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Students Requiring Attention */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-zinc-100">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-zinc-400" />
              <CardTitle className="text-sm font-semibold">
                {t.studentsAttention}
              </CardTitle>
            </div>
            <button
              onClick={() => setActiveTab('students')}
              className="text-xs text-zinc-600 hover:text-zinc-950 font-medium"
            >
              {t.viewAll}
            </button>
          </CardHeader>

          <CardContent className="p-0 divide-y divide-zinc-100">
            {studentsNeedingAttention.map(s => (
              <div
                key={s.id}
                onClick={() => setActiveTab('students')}
                className="px-5 py-3 hover:bg-zinc-50/80 transition-colors flex items-center justify-between cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <Avatar src={s.avatar} alt={s.name} fallback={s.name[0]} size="sm" />
                  <div>
                    <p className="text-xs font-medium text-zinc-900 group-hover:text-zinc-950">
                      {language === 'fa' ? s.nameFa : s.name}
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      {language === 'fa' ? s.classNameFa : s.className} • {s.studentCode}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant="destructive" className="text-[10px]">
                    {language === 'fa' ? `معدل: ${s.averageGrade}` : `GPA: ${s.averageGrade}`}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
