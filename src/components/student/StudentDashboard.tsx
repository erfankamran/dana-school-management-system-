import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Award,
  CalendarDays,
  FileCheck2,
  HelpCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  AlertCircle
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { StatCard } from '../ui/stat-card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

export const StudentDashboard: React.FC = () => {
  const {
    students,
    grades,
    assignments,
    exams,
    materials,
    timetable,
    language,
    setActiveTab,
    t
  } = useApp();

  const student = students.find(s => s.id === 's-1') || students[0];
  const studentGrades = grades.filter(g => g.studentId === student.id);
  const pendingAssignments = assignments.filter(
    a => a.classId === student.classId && a.studentSubmissionStatus === 'pending'
  );
  const todayClasses = timetable.filter(
    s => s.classId === student.classId && (s.day === 'Saturday' || s.day === 'Sunday')
  );

  return (
    <div id="student-dashboard-view" className="space-y-6">
      {/* 1. Header: Context & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900">
              {t.studentDashboardGreeting} {language === 'fa' ? student.nameFa : student.name}
            </h2>
            <Badge variant="neutral" className="text-[10px] font-normal">
              {student.classNameFa}
            </Badge>
          </div>
          <p className="text-xs text-zinc-500 leading-relaxed max-w-xl">
            {t.studentMotivation}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setActiveTab('exams')}
            className="gap-1.5"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{t.takeExam}</span>
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={() => setActiveTab('grades')}
            className="gap-1.5"
          >
            <Award className="w-3.5 h-3.5" />
            <span>{t.myGrades}</span>
          </Button>
        </div>
      </div>

      {/* 2. 4 Compact KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label={t.gpaScore}
          value={student.averageGrade}
          subtext={t.scoreOutOf20}
          change="0.4"
          isPositive={true}
          icon={Award}
        />
        <StatCard
          label={t.rankInClass}
          value="۲"
          subtext={language === 'fa' ? 'در بین ۲۸ همکلاسی' : 'Rank out of 28'}
          icon={BookOpen}
        />
        <StatCard
          label={t.childAttendance}
          value={`${student.attendanceRate}%`}
          subtext={language === 'fa' ? 'حضور مستمر' : 'Good standing'}
          icon={CheckCircle2}
        />
        <StatCard
          label={t.childPendingTasks}
          value={pendingAssignments.length}
          subtext={language === 'fa' ? 'تکلیف در دست انجام' : 'Due assignments'}
          icon={FileCheck2}
        />
      </div>

      {/* 3. Schedule & Due Assignments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Schedule */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-zinc-100">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-zinc-400" />
              <CardTitle className="text-sm font-semibold">
                {language === 'fa' ? 'برنامه درسی امروز' : 'My Classes Today'}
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
            {todayClasses.map((cls, idx) => (
              <div
                key={cls.id}
                className="px-5 py-3.5 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-md bg-zinc-100 text-zinc-700 flex items-center justify-center font-medium text-xs">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="text-xs font-medium text-zinc-900">
                      {language === 'fa' ? cls.subjectNameFa : cls.subjectName}
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      {cls.timeRange} • {language === 'fa' ? cls.teacherNameFa : cls.teacherName}
                    </p>
                  </div>
                </div>
                <Badge variant="outline" className="text-[10px]">
                  {cls.room}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Due Assignments */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-zinc-100">
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-zinc-400" />
              <CardTitle className="text-sm font-semibold">
                {language === 'fa' ? 'تکالیف نیازمند ارسال' : 'Assignments Due'}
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
            {assignments.slice(0, 3).map(asg => (
              <div
                key={asg.id}
                className="px-5 py-3.5 flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-medium text-zinc-900">
                    {language === 'fa' ? asg.titleFa : asg.title}
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    {language === 'fa' ? asg.subjectNameFa : asg.subjectName} • مهلت: {asg.dueDate}
                  </p>
                </div>
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => setActiveTab('assignments')}
                  className="text-[11px] h-7 px-2.5"
                >
                  {t.submitAssignment}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* 4. Recent Grades & Materials */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Evaluated Grades */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-zinc-100">
            <CardTitle className="text-sm font-semibold">
              {language === 'fa' ? 'آخرین نمرات ثبت شده' : 'Recent Grades'}
            </CardTitle>
            <button
              onClick={() => setActiveTab('grades')}
              className="text-xs text-zinc-600 hover:text-zinc-950 font-medium"
            >
              {t.viewAll}
            </button>
          </CardHeader>

          <CardContent className="p-0 divide-y divide-zinc-100">
            {studentGrades.map(g => (
              <div
                key={g.id}
                className="px-5 py-3 flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-medium text-zinc-900">
                    {language === 'fa' ? g.subjectNameFa : g.subjectName}
                  </p>
                  <p className="text-[11px] text-zinc-400">
                    {g.date} • {g.teacherName}
                  </p>
                </div>
                <div className="text-end">
                  <span className="text-xs font-semibold text-zinc-900">
                    {g.score} / {g.maxScore}
                  </span>
                  <p className="text-[10px] text-zinc-400">نمره آزمون</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Handouts & Study Materials */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-zinc-100">
            <CardTitle className="text-sm font-semibold">
              {language === 'fa' ? 'جزوات و منابع جدید' : 'Learning Handouts'}
            </CardTitle>
            <button
              onClick={() => setActiveTab('materials')}
              className="text-xs text-zinc-600 hover:text-zinc-950 font-medium"
            >
              {t.viewAll}
            </button>
          </CardHeader>

          <CardContent className="p-0 divide-y divide-zinc-100">
            {materials.map(m => (
              <div
                key={m.id}
                className="px-5 py-3 flex items-center justify-between hover:bg-zinc-50/80 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-md bg-zinc-100 text-zinc-700 flex items-center justify-center font-mono text-[10px] uppercase font-semibold">
                    {m.format}
                  </span>
                  <div>
                    <p className="text-xs font-medium text-zinc-900">
                      {language === 'fa' ? m.titleFa : m.title}
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      {language === 'fa' ? m.subjectNameFa : m.subjectName} • {m.fileSize}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('materials')}
                  className="p-1.5 text-zinc-400 hover:text-zinc-900 rounded transition-colors"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
