import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Users,
  Award,
  CalendarCheck,
  CreditCard,
  MessageSquare,
  CheckCircle2,
  Clock,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { StatCard } from '../ui/stat-card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Avatar } from '../ui/avatar';

export const ParentDashboard: React.FC = () => {
  const {
    students,
    currentParent,
    grades,
    invoices,
    selectedParentChildId,
    setSelectedParentChildId,
    payInvoice,
    language,
    setActiveTab,
    t
  } = useApp();

  const myChildren = currentParent?.childrenIds?.length
    ? students.filter(s => currentParent.childrenIds.includes(s.id))
    : students.filter(s => s.id === 's-1' || s.id === 's-27');
  const currentChild =
    myChildren.find(c => c.id === selectedParentChildId) || myChildren[0] || students[0];

  const childGrades = grades.filter(g => g.studentId === currentChild.id);
  const childInvoices = invoices.filter(i => i.studentId === currentChild.id);
  const pendingInvoice = childInvoices.find(i => i.status !== 'paid');

  const formatToman = (num: number) => {
    return (num / 1000000).toLocaleString() + ' ' + (language === 'fa' ? 'میلیون تومان' : 'M Toman');
  };

  return (
    <div id="parent-dashboard-view" className="space-y-6">
      {/* 1. Header: Child Switcher & Context */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900">
              {t.parentDashboardGreeting}
            </h2>
            <Badge variant="neutral" className="text-[10px] font-normal">
              {language === 'fa' ? 'پورتال اولیا' : 'Parent Portal'}
            </Badge>
          </div>
          <p className="text-xs text-zinc-500 leading-relaxed max-w-xl">
            {language === 'fa'
              ? 'گزارش پیشرفت تحصیلی، وضعیت حضور و امور مالی فرزندان شما.'
              : 'Overview of academic performance, attendance, and tuition.'}
          </p>
        </div>

        {/* Compact Child Selector */}
        <div className="flex items-center gap-1.5 p-1 bg-zinc-100/80 rounded-lg border border-zinc-200/60 self-start sm:self-center">
          {myChildren.map(child => {
            const isSelected = child.id === currentChild.id;
            return (
              <button
                key={child.id}
                onClick={() => setSelectedParentChildId(child.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs transition-colors ${
                  isSelected
                    ? 'bg-white text-zinc-900 font-medium shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <Avatar src={child.avatar} alt={child.name} fallback={child.name[0]} size="sm" className="w-5 h-5" />
                <span>{language === 'fa' ? child.nameFa : child.name}</span>
                <span className="text-[10px] text-zinc-400">({child.grade})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Selected Child Profile Summary (Clean & Calm) */}
      <Card>
        <CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar
              src={currentChild.avatar}
              alt={currentChild.name}
              fallback={currentChild.name[0]}
              size="lg"
              className="w-14 h-14 ring-1 ring-zinc-200"
            />
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <h3 className="text-base font-semibold text-zinc-900">
                  {language === 'fa' ? currentChild.nameFa : currentChild.name}
                </h3>
                <Badge variant="outline" className="text-[10px]">
                  {currentChild.classNameFa}
                </Badge>
              </div>
              <p className="text-xs text-zinc-500">
                {language === 'fa'
                  ? `کد پرونده دانش‌آموزی: ${currentChild.studentCode}`
                  : `Student ID: ${currentChild.studentCode}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start md:self-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveTab('messages')}
              className="gap-1.5"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{language === 'fa' ? 'ارتباط با معلم' : 'Message Teacher'}</span>
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={() => setActiveTab('grades')}
              className="gap-1.5"
            >
              <Award className="w-3.5 h-3.5" />
              <span>{language === 'fa' ? 'مشاهده کارنامه' : 'View Report Card'}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 3. 4 Compact KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label={t.childGpa}
          value={currentChild.averageGrade}
          subtext={t.scoreOutOf20}
          icon={Award}
        />
        <StatCard
          label={t.childAttendance}
          value={`${currentChild.attendanceRate}%`}
          subtext={language === 'fa' ? 'حضور منظم' : 'Regular attendance'}
          icon={CalendarCheck}
        />
        <StatCard
          label={t.childPendingTasks}
          value="۱"
          subtext={language === 'fa' ? 'تکلیف نیازمند بررسی' : 'Pending homework'}
          icon={Clock}
        />
        <StatCard
          label={language === 'fa' ? 'وضعیت شهریه' : 'Tuition Status'}
          value={formatToman(currentChild.pendingTuition)}
          subtext={currentChild.pendingTuition === 0 ? 'تسویه کامل' : 'در انتظار پرداخت'}
          icon={CreditCard}
        />
      </div>

      {/* 4. Tuition Payment Prompt (If pending) */}
      {pendingInvoice && (
        <div
          id="parent-tuition-alert"
          className="p-4 bg-zinc-50 border border-zinc-200/80 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-zinc-900 text-white rounded-lg shrink-0">
              <CreditCard className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-xs font-semibold text-zinc-900">
                  {language === 'fa' ? pendingInvoice.descriptionFa : pendingInvoice.description}
                </p>
                <Badge variant="warning" className="text-[10px]">
                  {t.pending}
                </Badge>
              </div>
              <p className="text-xs text-zinc-500 mt-0.5">
                {language === 'fa'
                  ? `مبلغ قابل پرداخت: ${formatToman(
                      pendingInvoice.amount - pendingInvoice.paidAmount
                    )} • مهلت: ${pendingInvoice.dueDate}`
                  : `Amount due: ${formatToman(
                      pendingInvoice.amount - pendingInvoice.paidAmount
                    )} • Due: ${pendingInvoice.dueDate}`}
              </p>
            </div>
          </div>

          <Button
            variant="default"
            size="sm"
            onClick={() => payInvoice(pendingInvoice.id)}
            className="self-start md:self-center shrink-0"
          >
            {t.payNow} (شاپرک)
          </Button>
        </div>
      )}

      {/* 5. Attendance & Recent Grades */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance & Log */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-zinc-100">
            <div className="flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-zinc-400" />
              <CardTitle className="text-sm font-semibold">
                {language === 'fa' ? 'گزارش ورود و انضباط' : 'Attendance Log'}
              </CardTitle>
            </div>
            <button
              onClick={() => setActiveTab('attendance')}
              className="text-xs text-zinc-600 hover:text-zinc-950 font-medium"
            >
              {t.viewAll}
            </button>
          </CardHeader>

          <CardContent className="p-0 divide-y divide-zinc-100">
            {[
              {
                date: '۱۴۰۳/۰۷/۱۵',
                time: '۰۷:۴۵',
                status: 'present',
                note: 'ورود به موقع با سرویس مدرسه'
              },
              {
                date: '۱۴۰۳/۰۷/۱۴',
                time: '۰۷:۵۰',
                status: 'present',
                note: 'حضور منظم در کلاس'
              },
              {
                date: '۱۴۰۳/۰۷/۱۳',
                time: '۰۸:۱۰',
                status: 'late',
                note: '۱۰ دقیقه تاخیر به دلیل ترافیک'
              },
              {
                date: '۱۴۰۳/۰۷/۱۲',
                time: '۰۷:۴۲',
                status: 'present',
                note: 'حضور به موقع'
              }
            ].map((log, idx) => (
              <div
                key={idx}
                className="px-5 py-3 flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-zinc-900">{log.date}</span>
                    <span className="text-[10px] text-zinc-400 font-mono">({log.time})</span>
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-0.5">{log.note}</p>
                </div>
                <Badge
                  variant={log.status === 'present' ? 'success' : 'warning'}
                  className="text-[10px]"
                >
                  {log.status === 'present' ? t.present : t.late}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent Grades & Feedback */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-zinc-100">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-zinc-400" />
              <CardTitle className="text-sm font-semibold">
                {language === 'fa' ? 'آخرین ارزشیابی‌ها و نمرات' : 'Grades & Teacher Notes'}
              </CardTitle>
            </div>
            <button
              onClick={() => setActiveTab('grades')}
              className="text-xs text-zinc-600 hover:text-zinc-950 font-medium"
            >
              {t.viewAll}
            </button>
          </CardHeader>

          <CardContent className="p-0 divide-y divide-zinc-100">
            {childGrades.slice(0, 4).map(g => (
              <div
                key={g.id}
                className="px-5 py-3 flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-medium text-zinc-900">
                    {language === 'fa' ? g.subjectNameFa : g.subjectName}
                  </p>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    {g.feedbackFa || g.feedback || 'عملکرد تحصیلی عالی و مشارکت فعال'}
                  </p>
                </div>
                <div className="text-end">
                  <span className="text-xs font-semibold text-zinc-900">
                    {g.score} / {g.maxScore}
                  </span>
                  <p className="text-[10px] text-zinc-400">{g.date}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
