import React, { useState, useMemo, useDeferredValue } from 'react';
import { useApp } from '../../context/AppContext';
import { AttendanceStatus } from '../../types';
import {
  Save,
  CheckCheck,
  Search,
  Users,
  Printer,
  Zap,
  Lock
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Avatar } from '../ui/avatar';
import { Input } from '../ui/input';
import { QuickAttendanceModal } from '../classes/QuickAttendanceModal';
import { PrintExportModal } from '../common/PrintExportModal';

export const AttendanceView: React.FC = () => {
  const {
    students,
    classes,
    teachers,
    attendance,
    markAttendance,
    markAllAttendance,
    role,
    authenticatedUser,
    currentTeacherId,
    setCurrentTeacherId,
    currentTeacher,
    currentStudent,
    currentParent,
    getTeacherClasses,
    language,
    t,
    showToast
  } = useApp();

  const isTeacherRole = role === 'teacher' && !!currentTeacher;
  const isStudentRole = role === 'student';
  const isParentRole = role === 'parent';
  const canEditAttendance = role === 'admin' || role === 'teacher';

  const allowedClasses = useMemo(() => {
    if (isTeacherRole && currentTeacher) return getTeacherClasses(currentTeacher.id);
    if (isStudentRole && currentStudent) {
      return classes.filter(c => c.id === currentStudent.classId);
    }
    if (isParentRole && currentParent) {
      const childClassIds = new Set(
        students.filter(s => currentParent.childrenIds.includes(s.id)).map(s => s.classId)
      );
      return classes.filter(c => childClassIds.has(c.id));
    }
    return classes;
  }, [isTeacherRole, currentTeacher, getTeacherClasses, isStudentRole, currentStudent, isParentRole, currentParent, students, classes]);

  const [selectedClassId, setSelectedClassId] = useState<string>(
    allowedClasses[0]?.id || classes[0]?.id || 'c-8a'
  );
  const [selectedDate, setSelectedDate] = useState<string>('2026-09-08');
  const [selectedPeriod, setSelectedPeriod] = useState<number>(1);
  const [searchFilter, setSearchFilter] = useState<string>('');
  const deferredSearch = useDeferredValue(searchFilter);

  // Modals
  const [isQuickAttendanceOpen, setIsQuickAttendanceOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  // Sync if selectedClass is not in allowed classes
  const activeClassId = allowedClasses.some(c => c.id === selectedClassId)
    ? selectedClassId
    : allowedClasses[0]?.id || classes[0]?.id || '';

  const classStudents = useMemo(() => {
    if (isStudentRole) {
      return currentStudent ? [currentStudent] : [];
    }
    if (isParentRole && currentParent) {
      const childIds = new Set(currentParent.childrenIds);
      return students.filter(s => childIds.has(s.id) && s.classId === activeClassId);
    }
    return students.filter(s => s.classId === activeClassId);
  }, [isStudentRole, currentStudent, isParentRole, currentParent, students, activeClassId]);

  const filteredStudents = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    if (!q) return classStudents;
    return classStudents.filter(
      s =>
        s.name.toLowerCase().includes(q) ||
        s.nameFa.includes(q) ||
        s.studentCode.toLowerCase().includes(q)
    );
  }, [classStudents, deferredSearch]);

  const attendanceRecordByStudent = useMemo(() => {
    const map = new Map<string, (typeof attendance)[number]>();
    for (const rec of attendance) {
      if (rec.date === selectedDate && rec.period === selectedPeriod) {
        map.set(rec.studentId, rec);
      }
    }
    return map;
  }, [attendance, selectedDate, selectedPeriod]);

  const { currentAttendanceMap, presentCount, absentCount, lateCount, excusedCount } = useMemo(() => {
    const statusMap = new Map<string, { status: AttendanceStatus; notes: string }>();
    let present = 0;
    let absent = 0;
    let late = 0;
    let excused = 0;

    for (const student of classStudents) {
      const record = attendanceRecordByStudent.get(student.id);
      const status: AttendanceStatus = record?.status || 'present';
      statusMap.set(student.id, { status, notes: record?.notes || '' });
      if (status === 'present') present += 1;
      else if (status === 'absent') absent += 1;
      else if (status === 'late') late += 1;
      else if (status === 'excused') excused += 1;
    }

    return {
      currentAttendanceMap: statusMap,
      presentCount: present,
      absentCount: absent,
      lateCount: late,
      excusedCount: excused
    };
  }, [classStudents, attendanceRecordByStudent]);

  const handleStatusChange = (studentId: string, status: AttendanceStatus, notes?: string) => {
    if (!canEditAttendance) return;
    markAttendance(studentId, activeClassId, selectedDate, selectedPeriod, status, notes);
  };

  const handleMarkAllPresent = () => {
    if (!canEditAttendance) return;
    markAllAttendance(activeClassId, selectedDate, selectedPeriod, 'present');
  };

  const handleSaveSession = () => {
    if (!canEditAttendance) return;
    showToast(
      language === 'fa' ? 'دفتر ثبت حضور و غیاب ذخیره شد' : 'Attendance Session Saved',
      language === 'fa'
        ? `گزارش حضور و غیاب برای زنگ ${selectedPeriod} تاریخ ${selectedDate} با موفقیت نهایی گردید.`
        : `Attendance finalized for Period ${selectedPeriod} on ${selectedDate}.`,
      'success'
    );
  };

  return (
    <div id="attendance-view" className="space-y-5">
      {/* Teacher Role Scoping Notice */}
      {isTeacherRole && currentTeacher && (
        <div className="bg-amber-50/80 border border-amber-200/90 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-amber-950">سطح دسترسی اختصاصی دبیر:</span>
                <Badge variant="outline" className="bg-white text-amber-900 border-amber-300 text-[11px] font-semibold">
                  {currentTeacher.nameFa}
                </Badge>
              </div>
              <p className="text-[11px] text-amber-800 mt-0.5">
                طبق سیاست امنیتی، شما صرفاً مجاز به ثبت حضور و غیاب در {allowedClasses.length} کلاس تحت تدریس خود هستید.
              </p>
            </div>
          </div>

          {authenticatedUser?.role === 'admin' && (
            <div className="flex items-center gap-2 self-end sm:self-center">
              <span className="text-[11px] text-zinc-500">تغییر حساب دبیر:</span>
              <select
                value={currentTeacherId}
                onChange={e => setCurrentTeacherId(e.target.value)}
                className="h-8 px-2 rounded-lg border border-amber-300 bg-white text-xs text-zinc-800 font-medium"
              >
                {teachers.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.nameFa} ({t.specialtyFa || t.specialty})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {/* 1. Header & Quick Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900">
            {t.attendance}
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            {language === 'fa'
              ? canEditAttendance
                ? 'ثبت برخط و هوشمند حضور و غیاب با امکان گزارش‌گیری و صدور خروجی A4 و اکسل'
                : 'مشاهده وضعیت حضور و غیاب ثبت‌شده بر اساس زنگ و تاریخ'
              : canEditAttendance
              ? 'Record class attendance with automated notification dispatch to guardians.'
              : 'View recorded attendance status by date and period.'}
          </p>
        </div>

        {canEditAttendance && (
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
            <Button
              variant="default"
              size="sm"
              onClick={() => setIsQuickAttendanceOpen(true)}
              className="gap-1.5 bg-zinc-900 text-white hover:bg-zinc-800"
            >
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>ثبت سریع کلاسی</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsPrintModalOpen(true)}
              className="gap-1.5"
            >
              <Printer className="w-3.5 h-3.5 text-zinc-600" />
              <span>چاپ لیست و اکسل</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleMarkAllPresent}
              className="gap-1.5"
            >
              <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>{t.markAllPresent}</span>
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={handleSaveSession}
              className="gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{language === 'fa' ? 'ذخیره جلسه' : 'Save'}</span>
            </Button>
          </div>
        )}
      </div>

      {/* 2. Filter Bar: Class, Date, Period */}
      <div className="bg-white p-3.5 rounded-xl border border-zinc-200/80 grid grid-cols-1 sm:grid-cols-3 gap-3 shadow-xs">
        <div>
          <label className="block text-xs font-medium text-zinc-600 mb-1">{t.classes}</label>
          <select
            value={activeClassId}
            onChange={e => setSelectedClassId(e.target.value)}
            disabled={allowedClasses.length <= 1}
            className="w-full h-9 text-xs bg-white border border-zinc-200 rounded-lg px-2.5 text-zinc-800 focus:outline-hidden disabled:opacity-70"
          >
            {allowedClasses.map(c => (
              <option key={c.id} value={c.id}>
                {language === 'fa' ? c.nameFa : c.name}
                {canEditAttendance ? ` (${c.studentCount} دانش‌آموز)` : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-600 mb-1">{language === 'fa' ? 'تاریخ' : 'Date'}</label>
          <Input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            className="h-9 text-xs"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-600 mb-1">{language === 'fa' ? 'زنگ / نوبت' : 'Period'}</label>
          <select
            value={selectedPeriod}
            onChange={e => setSelectedPeriod(Number(e.target.value))}
            className="w-full h-9 text-xs bg-white border border-zinc-200 rounded-lg px-2.5 text-zinc-800 focus:outline-hidden"
          >
            <option value={1}>{language === 'fa' ? 'زنگ ۱ (۰۸:۰۰ - ۰۹:۳۰)' : 'Period 1 (08:00 - 09:30)'}</option>
            <option value={2}>{language === 'fa' ? 'زنگ ۲ (۰۹:۴۵ - ۱۱:۱۵)' : 'Period 2 (09:45 - 11:15)'}</option>
            <option value={3}>{language === 'fa' ? 'زنگ ۳ (۱۱:۳۰ - ۱۳:۰۰)' : 'Period 3 (11:30 - 13:00)'}</option>
            <option value={4}>{language === 'fa' ? 'زنگ ۴ (۱۳:۱۵ - ۱۴:۳۰)' : 'Period 4 (13:15 - 14:30)'}</option>
          </select>
        </div>
      </div>

      {/* 3. Session Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 bg-zinc-50 border border-zinc-200/70 rounded-lg flex items-center justify-between">
          <div>
            <span className="text-xs text-zinc-500 font-medium">{t.present}</span>
            <p className="text-lg font-semibold text-zinc-900 mt-0.5">{presentCount}</p>
          </div>
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
        </div>

        <div className="p-3 bg-zinc-50 border border-zinc-200/70 rounded-lg flex items-center justify-between">
          <div>
            <span className="text-xs text-zinc-500 font-medium">{t.absent}</span>
            <p className="text-lg font-semibold text-zinc-900 mt-0.5">{absentCount}</p>
          </div>
          <span className="w-2 h-2 rounded-full bg-rose-500" />
        </div>

        <div className="p-3 bg-zinc-50 border border-zinc-200/70 rounded-lg flex items-center justify-between">
          <div>
            <span className="text-xs text-zinc-500 font-medium">{t.late}</span>
            <p className="text-lg font-semibold text-zinc-900 mt-0.5">{lateCount}</p>
          </div>
          <span className="w-2 h-2 rounded-full bg-amber-500" />
        </div>

        <div className="p-3 bg-zinc-50 border border-zinc-200/70 rounded-lg flex items-center justify-between">
          <div>
            <span className="text-xs text-zinc-500 font-medium">{t.excused}</span>
            <p className="text-lg font-semibold text-zinc-900 mt-0.5">{excusedCount}</p>
          </div>
          <span className="w-2 h-2 rounded-full bg-blue-500" />
        </div>
      </div>

      {/* 4. Student Roster Attendance Card */}
      <Card className="border-zinc-200/80 shadow-xs">
        <CardHeader className="pb-3 border-b border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-zinc-500" />
            <CardTitle className="text-sm font-semibold">
              {language === 'fa' ? 'فهرست دانش‌آموزان کلاس' : 'Class Roster'}
            </CardTitle>
            <Badge variant="secondary" className="text-xs">
              {filteredStudents.length} {language === 'fa' ? 'نفر' : 'students'}
            </Badge>
          </div>

          <div className="w-full sm:w-64 relative">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute start-2.5 top-1/2 -translate-y-1/2" />
            <Input
              type="text"
              placeholder={language === 'fa' ? 'جستجوی دانش‌آموز...' : 'Search student...'}
              value={searchFilter}
              onChange={e => setSearchFilter(e.target.value)}
              className="h-8 text-xs ps-8"
            />
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="divide-y divide-zinc-100">
            {filteredStudents.map((student, idx) => {
              const record = currentAttendanceMap.get(student.id);
              const currentStatus = record?.status || 'present';

              const statusBadgeStyles: Record<AttendanceStatus, string> = {
                present: 'bg-emerald-600 text-white',
                absent: 'bg-rose-600 text-white',
                late: 'bg-amber-500 text-white',
                excused: 'bg-blue-600 text-white'
              };
              const statusLabelMap: Record<AttendanceStatus, string> = {
                present: t.present,
                absent: t.absent,
                late: t.late,
                excused: t.excused
              };

              return (
                <div
                  key={student.id}
                  className="p-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-zinc-50/60 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-zinc-400 font-mono w-5">
                      {idx + 1}
                    </span>
                    <Avatar
                      src={student.avatar}
                      alt={student.nameFa}
                      fallback={student.nameFa[0]}
                      size="sm"
                    />
                    <div>
                      <h4 className="text-xs font-semibold text-zinc-900">
                        {language === 'fa' ? student.nameFa : student.name}
                      </h4>
                      <p className="text-[11px] text-zinc-400 font-mono">
                        {student.studentCode}
                      </p>
                    </div>
                  </div>

                  {/* Status Badges (Read-only for Student/Parent) or Controls (Admin/Teacher) */}
                  {canEditAttendance ? (
                    <div className="flex items-center gap-1.5 self-end sm:self-center">
                      {(['present', 'absent', 'late', 'excused'] as AttendanceStatus[]).map(status => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => handleStatusChange(student.id, status)}
                          className={`px-2.5 py-1 text-xs rounded-md transition-colors font-medium ${
                            currentStatus === status
                              ? statusBadgeStyles[status]
                              : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                          }`}
                        >
                          {statusLabelMap[status]}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <span
                      className={`px-3 py-1 text-xs rounded-md font-medium self-end sm:self-center ${statusBadgeStyles[currentStatus]}`}
                    >
                      {statusLabelMap[currentStatus]}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Quick Attendance & Print Modals (Admin/Teacher only) */}
      {canEditAttendance && (
        <>
          <QuickAttendanceModal
            open={isQuickAttendanceOpen}
            onOpenChange={setIsQuickAttendanceOpen}
            defaultClassId={activeClassId}
          />
          <PrintExportModal
            open={isPrintModalOpen}
            onOpenChange={setIsPrintModalOpen}
            defaultClassId={activeClassId}
            defaultMode="roster"
          />
        </>
      )}
    </div>
  );
};
