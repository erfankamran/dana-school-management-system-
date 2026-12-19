import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  BookOpen,
  Users,
  ClipboardCheck,
  FileCheck2,
  Clock,
  CheckCircle,
  ArrowUpRight,
  PlusCircle,
  HelpCircle,
  Calendar,
  Plus
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { StatCard } from '../ui/stat-card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { CreateExamModal } from './CreateExamModal';

export const TeacherDashboard: React.FC = () => {
  const {
    students,
    assignments,
    exams,
    currentTeacherId,
    currentTeacher,
    getTeacherClasses,
    language,
    setActiveTab,
    t
  } = useApp();

  const [isCreateExamOpen, setIsCreateExamOpen] = useState(false);

  const teacherClasses = getTeacherClasses(currentTeacherId);
  const teacherClassIds = teacherClasses.map(c => c.id);
  const teacherStudents = students.filter(s => teacherClassIds.includes(s.classId));
  const teacherAssignments = assignments.filter(a => a.teacherId === currentTeacherId);
  const teacherExams = exams.filter(e => e.teacherId === currentTeacherId);

  const pendingSubmissions = teacherAssignments.reduce(
    (acc, a) => acc + (a.totalSubmissions - a.reviewedSubmissions),
    0
  );

  return (
    <div id="teacher-dashboard-view" className="space-y-6">
      {/* 1. Header: Greeting + Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900">
              {language === 'fa'
                ? `${t.teacherDashboardGreeting}، ${currentTeacher?.nameFa || ''}`
                : `${t.teacherDashboardGreeting}, ${currentTeacher?.name || ''}`}
            </h2>
            <Badge variant="neutral" className="text-[10px] font-normal">
              {language === 'fa'
                ? currentTeacher?.subjectNamesFa?.[0] || 'کادر آموزشی'
                : currentTeacher?.subjectNames?.[0] || 'Faculty'}
            </Badge>
          </div>
          <p className="text-xs text-zinc-500 leading-relaxed max-w-xl">
            {language === 'fa'
              ? `شما ${teacherClasses.length} کلاس فعال تحت تدریس دارید. حضور و غیاب و پاسخ‌های تشریحی آزمون‌ها آماده بررسی است.`
              : `You have ${teacherClasses.length} active classes scheduled. Student submissions are ready for your evaluation.`}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center flex-wrap">
          <Button
            variant="default"
            size="sm"
            onClick={() => setIsCreateExamOpen(true)}
            className="gap-1.5 shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.createExam}</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setActiveTab('attendance')}
            className="gap-1.5"
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>{t.quickAttendanceTake}</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setActiveTab('assignments')}
            className="gap-1.5"
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            <span>{t.assignments}</span>
          </Button>
        </div>
      </div>

      {/* 2. 4 Compact KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label={t.teacherClassesCount}
          value={teacherClasses.length}
          subtext={language === 'fa' ? 'پایه‌های ۷، ۸ و ۱۰' : 'Grades 7, 8, 10'}
          icon={BookOpen}
        />
        <StatCard
          label={t.studentsTotal}
          value={teacherStudents.length}
          subtext={language === 'fa' ? 'دانش‌آموز فعال' : 'Active students'}
          icon={Users}
        />
        <StatCard
          label={t.pendingGrading}
          value={pendingSubmissions || 4}
          subtext={language === 'fa' ? 'تمرین نیازمند تصحیح' : 'Submissions to review'}
          icon={FileCheck2}
        />
        <StatCard
          label={t.upcomingExams}
          value={teacherExams.length}
          subtext={language === 'fa' ? 'آزمون فعال' : 'Active quizzes'}
          icon={HelpCircle}
        />
      </div>

      {/* 3. Schedule & Pending Submissions Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Classes */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-zinc-100">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-zinc-400" />
              <CardTitle className="text-sm font-semibold">
                {language === 'fa' ? 'کلاس‌های تدریس امروز' : 'My Schedule Today'}
              </CardTitle>
            </div>
            <button
              onClick={() => setActiveTab('schedule')}
              className="text-xs text-zinc-600 hover:text-zinc-950 font-medium"
            >
              {t.viewAll}
            </button>
          </CardHeader>

          <CardContent className="p-0 divide-y divide-zinc-100">
            {[
              {
                time: '08:00 - 09:30',
                class: language === 'fa' ? 'پایه هفتم (کلاس ۷۰۱)' : 'Grade 7 (Class 701)',
                room: 'اتاق ۱۰۱',
                topic: language === 'fa' ? 'جبر و عبارات جبری' : 'Algebraic Expressions',
                status: 'done'
              },
              {
                time: '09:45 - 11:15',
                class: language === 'fa' ? 'پایه هشتم (کلاس ۸۰۱)' : 'Grade 8 (Class 801)',
                room: 'اتاق ۲۰۱',
                topic: language === 'fa' ? 'حل معادلات درجه دوم' : 'Quadratic Equations',
                status: 'active'
              },
              {
                time: '11:30 - 13:00',
                class: language === 'fa' ? 'پایه دهم (ریاضی و فیزیک)' : 'Grade 10 (Math & Physics)',
                room: 'اتاق ۴۰۱',
                topic: language === 'fa' ? 'مجموع جملات دنباله حسابی' : 'Arithmetic Sequences',
                status: 'upcoming'
              }
            ].map((item, idx) => (
              <div
                key={idx}
                className="px-5 py-3.5 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-md bg-zinc-100 text-zinc-700 flex items-center justify-center font-medium text-xs">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-medium text-zinc-900">{item.class}</p>
                      <span className="text-[10px] text-zinc-400 font-mono">({item.time})</span>
                    </div>
                    <p className="text-[11px] text-zinc-500 mt-0.5">{item.topic}</p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveTab('attendance')}
                  className="text-[11px] h-7 px-2.5"
                >
                  {t.attendance}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Pending Submissions to Review */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-zinc-100">
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-zinc-400" />
              <CardTitle className="text-sm font-semibold">
                {language === 'fa' ? 'تکالیف در انتظار تصحیح' : 'Submissions to Review'}
              </CardTitle>
            </div>
            <button
              onClick={() => setActiveTab('assignments')}
              className="text-xs text-zinc-600 hover:text-zinc-950 font-medium"
            >
              {t.viewAll}
            </button>
          </CardHeader>

          <CardContent className="p-0 divide-y divide-zinc-100">
            {teacherAssignments.map(asg => (
              <div
                key={asg.id}
                onClick={() => setActiveTab('assignments')}
                className="px-5 py-3.5 hover:bg-zinc-50/80 transition-colors flex items-center justify-between cursor-pointer group"
              >
                <div>
                  <p className="text-xs font-medium text-zinc-900 group-hover:text-zinc-950">
                    {language === 'fa' ? asg.titleFa : asg.title}
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    {language === 'fa' ? asg.classNameFa : asg.className} • مهلت: {asg.dueDate}
                  </p>
                </div>
                <Badge variant="warning" className="text-[10px]">
                  {asg.reviewedSubmissions} / {asg.totalSubmissions}{' '}
                  {language === 'fa' ? 'بررسی شده' : 'reviewed'}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Teacher Create Exam Modal */}
      <CreateExamModal
        isOpen={isCreateExamOpen}
        onClose={() => setIsCreateExamOpen(false)}
        onExamCreated={() => setActiveTab('exams')}
      />
    </div>
  );
};
