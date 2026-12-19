import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { AttendanceStatus } from '../../types';
import {
  UserCheck,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Info,
  Users,
  Lock
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Avatar } from '../ui/avatar';
import { Input } from '../ui/input';

interface QuickAttendanceModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultClassId?: string;
}

export const QuickAttendanceModal: React.FC<QuickAttendanceModalProps> = ({
  open,
  onOpenChange,
  defaultClassId
}) => {
  const {
    classes,
    students,
    subjects,
    role,
    currentTeacher,
    getTeacherClasses,
    getTeacherSubjects,
    markClassAttendanceBulk,
    attendance,
    showToast
  } = useApp();

  // Determine allowed classes and subjects for this teacher
  const isTeacherRole = role === 'teacher' && !!currentTeacher;
  const allowedClasses = isTeacherRole ? getTeacherClasses(currentTeacher.id) : classes;
  const allowedSubjects = isTeacherRole ? getTeacherSubjects(currentTeacher.id) : subjects;

  const [selectedClassId, setSelectedClassId] = useState<string>(
    defaultClassId || allowedClasses[0]?.id || classes[0]?.id || ''
  );
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    allowedSubjects[0]?.id || subjects[0]?.id || ''
  );
  const [selectedDate, setSelectedDate] = useState<string>('2026-09-08');
  const [selectedPeriod, setSelectedPeriod] = useState<number>(1);

  // Sync if defaultClassId changes
  useEffect(() => {
    if (defaultClassId) {
      setSelectedClassId(defaultClassId);
    } else if (allowedClasses[0]?.id && !allowedClasses.some(c => c.id === selectedClassId)) {
      setSelectedClassId(allowedClasses[0].id);
    }
  }, [defaultClassId, allowedClasses]);

  const classStudents = students.filter(s => s.classId === selectedClassId);

  // Current session status map
  const [studentStates, setStudentStates] = useState<
    Record<string, { status: AttendanceStatus; notes: string }>
  >({});

  // Initialize or load existing attendance for this class/date/period
  useEffect(() => {
    if (!open) return;
    const initialMap: Record<string, { status: AttendanceStatus; notes: string }> = {};
    classStudents.forEach(st => {
      const existing = attendance.find(
        a => a.studentId === st.id && a.date === selectedDate && a.period === selectedPeriod
      );
      initialMap[st.id] = {
        status: existing?.status || 'present',
        notes: existing?.notes || ''
      };
    });
    setStudentStates(initialMap);
  }, [open, selectedClassId, selectedDate, selectedPeriod, attendance]);

  const setStatus = (studentId: string, status: AttendanceStatus) => {
    setStudentStates(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        status
      }
    }));
  };

  const setNote = (studentId: string, notes: string) => {
    setStudentStates(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        notes
      }
    }));
  };

  const markAllPresent = () => {
    setStudentStates(prev => {
      const updated = { ...prev };
      classStudents.forEach(st => {
        updated[st.id] = {
          ...updated[st.id],
          status: 'present'
        };
      });
      return updated;
    });
    showToast('همه حاضر شدند', 'تمام دانش‌آموزان به عنوان حاضر علامت‌گذاری شدند.');
  };

  const handleSave = () => {
    const records = classStudents.map(st => ({
      studentId: st.id,
      status: studentStates[st.id]?.status || 'present',
      notes: studentStates[st.id]?.notes || ''
    }));

    markClassAttendanceBulk(selectedClassId, selectedDate, selectedPeriod, records);
    onOpenChange(false);
  };

  const presentCount = classStudents.filter(st => studentStates[st.id]?.status === 'present').length;
  const absentCount = classStudents.filter(st => studentStates[st.id]?.status === 'absent').length;
  const lateCount = classStudents.filter(st => studentStates[st.id]?.status === 'late').length;
  const excusedCount = classStudents.filter(st => studentStates[st.id]?.status === 'excused').length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col p-0 overflow-hidden bg-white border-zinc-200">
        {/* Header */}
        <DialogHeader className="p-5 border-b border-zinc-200 bg-zinc-50/70">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <DialogTitle className="text-lg font-bold text-zinc-900 flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-zinc-800" />
                <span>ثبت سریع حضور و غیاب کلاسی</span>
              </DialogTitle>
              <p className="text-xs text-zinc-500 mt-1">
                ثبت وضعیت حضور جلسه کلاسی، ثبت تاخیرها، غیبت‌ها و یادداشت‌های انضباطی
              </p>
            </div>

            {isTeacherRole && currentTeacher && (
              <Badge variant="outline" className="text-[11px] gap-1.5 self-start py-1 px-2.5 bg-amber-50 text-amber-900 border-amber-200">
                <Lock className="w-3.5 h-3.5" />
                <span>دسترسی اختصاصی: {currentTeacher.nameFa}</span>
              </Badge>
            )}
          </div>
        </DialogHeader>

        {/* Filters and Class Selector */}
        <div className="p-4 bg-zinc-50 border-b border-zinc-200 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            {/* Class */}
            <div>
              <label className="text-[11px] font-semibold text-zinc-600 mb-1 block">کلاس درس:</label>
              <select
                value={selectedClassId}
                onChange={e => setSelectedClassId(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-zinc-200 bg-white text-xs text-zinc-900"
              >
                {allowedClasses.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.nameFa}
                  </option>
                ))}
              </select>
            </div>

            {/* Subject */}
            <div>
              <label className="text-[11px] font-semibold text-zinc-600 mb-1 block">درس مربوطه:</label>
              <select
                value={selectedSubjectId}
                onChange={e => setSelectedSubjectId(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-zinc-200 bg-white text-xs text-zinc-900"
              >
                {allowedSubjects.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.nameFa} ({s.code})
                  </option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div>
              <label className="text-[11px] font-semibold text-zinc-600 mb-1 block">تاریخ جلسه:</label>
              <Input
                type="date"
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
                className="h-9 text-xs bg-white"
              />
            </div>

            {/* Period */}
            <div>
              <label className="text-[11px] font-semibold text-zinc-600 mb-1 block">زنگ درسی:</label>
              <select
                value={selectedPeriod}
                onChange={e => setSelectedPeriod(Number(e.target.value))}
                className="w-full h-9 px-2.5 rounded-lg border border-zinc-200 bg-white text-xs text-zinc-900"
              >
                <option value={1}>زنگ ۱ (۰۸:۰۰ - ۰۹:۳۰)</option>
                <option value={2}>زنگ ۲ (۰۹:۴۵ - ۱۱:۱۵)</option>
                <option value={3}>زنگ ۳ (۱۱:۳۰ - ۱۳:۰۰)</option>
                <option value={4}>زنگ ۴ (۱۳:۱۵ - ۱۴:۳۰)</option>
              </select>
            </div>
          </div>

          {/* Quick Metrics & Actions Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-200">
            <div className="flex items-center gap-3 text-xs">
              <span className="text-zinc-500">آمار جلسه:</span>
              <span className="text-emerald-700 font-bold">{presentCount} حاضر</span>
              <span className="text-rose-600 font-bold">{absentCount} غایب</span>
              <span className="text-amber-600 font-bold">{lateCount} تاخیر</span>
              <span className="text-blue-600 font-bold">{excusedCount} موجه</span>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={markAllPresent}
              className="text-xs h-8 gap-1.5 bg-white border-zinc-300 hover:bg-zinc-100"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>علامت‌گذاری «همه حاضر»</span>
            </Button>
          </div>
        </div>

        {/* Student Attendance List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {classStudents.length === 0 ? (
            <div className="p-8 text-center text-zinc-500 text-xs">
              دانش‌آموزی در این کلاس یافت نشد.
            </div>
          ) : (
            classStudents.map((st, idx) => {
              const currentStatus = studentStates[st.id]?.status || 'present';
              const currentNotes = studentStates[st.id]?.notes || '';

              return (
                <div
                  key={st.id}
                  className={`p-3 rounded-xl border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    currentStatus === 'absent'
                      ? 'bg-rose-50/50 border-rose-200'
                      : currentStatus === 'late'
                      ? 'bg-amber-50/50 border-amber-200'
                      : currentStatus === 'excused'
                      ? 'bg-blue-50/50 border-blue-200'
                      : 'bg-white border-zinc-200'
                  }`}
                >
                  {/* Student info */}
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-zinc-400 w-5">{idx + 1}</span>
                    <Avatar src={st.avatar} alt={st.nameFa} fallback={st.nameFa[0]} size="sm" />
                    <div>
                      <p className="text-xs font-bold text-zinc-900">{st.nameFa}</p>
                      <p className="text-[11px] text-zinc-400 font-mono">کد: {st.studentCode}</p>
                    </div>
                  </div>

                  {/* Status buttons & note */}
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Status Pill Group */}
                    <div className="flex items-center bg-zinc-100 p-1 rounded-xl gap-1">
                      <button
                        type="button"
                        onClick={() => setStatus(st.id, 'present')}
                        className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-colors ${
                          currentStatus === 'present'
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'text-zinc-600 hover:text-zinc-900'
                        }`}
                      >
                        حاضر
                      </button>

                      <button
                        type="button"
                        onClick={() => setStatus(st.id, 'absent')}
                        className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-colors ${
                          currentStatus === 'absent'
                            ? 'bg-rose-600 text-white shadow-xs'
                            : 'text-zinc-600 hover:text-zinc-900'
                        }`}
                      >
                        غایب
                      </button>

                      <button
                        type="button"
                        onClick={() => setStatus(st.id, 'late')}
                        className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-colors ${
                          currentStatus === 'late'
                            ? 'bg-amber-500 text-white shadow-xs'
                            : 'text-zinc-600 hover:text-zinc-900'
                        }`}
                      >
                        تاخیر
                      </button>

                      <button
                        type="button"
                        onClick={() => setStatus(st.id, 'excused')}
                        className={`px-2.5 py-1 text-xs rounded-lg font-medium transition-colors ${
                          currentStatus === 'excused'
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'text-zinc-600 hover:text-zinc-900'
                        }`}
                      >
                        موجه
                      </button>
                    </div>

                    {/* Note input */}
                    <Input
                      type="text"
                      placeholder="یادداشت / علت غیبت..."
                      value={currentNotes}
                      onChange={e => setNote(st.id, e.target.value)}
                      className="h-8 text-xs w-36 sm:w-44 bg-white"
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <DialogFooter className="p-4 bg-zinc-50 border-t border-zinc-200 flex items-center justify-between">
          <p className="text-xs text-zinc-500">
            * وضعیت ثبت‌شده به پنل اولیا و کارنامه انضباطی انتقال می‌یابد.
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
              انصراف
            </Button>
            <Button variant="default" size="sm" onClick={handleSave} className="bg-zinc-900 text-white">
              ذخیره نهایی حضور و غیاب
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
