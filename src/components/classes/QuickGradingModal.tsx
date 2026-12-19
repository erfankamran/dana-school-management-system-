import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { GradeItem } from '../../types';
import {
  Award,
  BookOpen,
  Calendar,
  Save,
  CheckCircle2,
  Lock,
  Sparkles,
  TrendingUp
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Avatar } from '../ui/avatar';
import { Input } from '../ui/input';

interface QuickGradingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultClassId?: string;
  defaultSubjectId?: string;
}

export const QuickGradingModal: React.FC<QuickGradingModalProps> = ({
  open,
  onOpenChange,
  defaultClassId,
  defaultSubjectId
}) => {
  const {
    classes,
    students,
    subjects,
    role,
    currentTeacher,
    getTeacherClasses,
    getTeacherSubjects,
    addBatchGrades,
    showToast
  } = useApp();

  const isTeacherRole = role === 'teacher' && !!currentTeacher;
  const allowedClasses = isTeacherRole ? getTeacherClasses(currentTeacher.id) : classes;
  const allowedSubjects = isTeacherRole ? getTeacherSubjects(currentTeacher.id) : subjects;

  const [selectedClassId, setSelectedClassId] = useState<string>(
    defaultClassId || allowedClasses[0]?.id || classes[0]?.id || ''
  );
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    defaultSubjectId || allowedSubjects[0]?.id || subjects[0]?.id || ''
  );
  const [examType, setExamType] = useState<string>('مستمر نوبت اول');
  const [examDate, setExamDate] = useState<string>('2026-09-08');

  // Synchronize when opened
  useEffect(() => {
    if (defaultClassId && allowedClasses.some(c => c.id === defaultClassId)) {
      setSelectedClassId(defaultClassId);
    } else if (allowedClasses[0]?.id && !allowedClasses.some(c => c.id === selectedClassId)) {
      setSelectedClassId(allowedClasses[0].id);
    }

    if (defaultSubjectId && allowedSubjects.some(s => s.id === defaultSubjectId)) {
      setSelectedSubjectId(defaultSubjectId);
    } else if (allowedSubjects[0]?.id && !allowedSubjects.some(s => s.id === selectedSubjectId)) {
      setSelectedSubjectId(allowedSubjects[0].id);
    }
  }, [defaultClassId, defaultSubjectId, allowedClasses, allowedSubjects]);

  const classStudents = students.filter(s => s.classId === selectedClassId);
  const currentSubject = subjects.find(s => s.id === selectedSubjectId) || subjects[0];
  const currentClass = classes.find(c => c.id === selectedClassId) || classes[0];

  // Grades entry state: studentId -> { score: number, feedback: string }
  const [gradesMap, setGradesMap] = useState<
    Record<string, { score: number | ''; feedback: string }>
  >({});

  useEffect(() => {
    if (!open) return;
    const initialMap: Record<string, { score: number | ''; feedback: string }> = {};
    classStudents.forEach(st => {
      initialMap[st.id] = {
        score: st.averageGrade ? Math.min(20, Math.max(10, Math.round(st.averageGrade))) : 18,
        feedback: ''
      };
    });
    setGradesMap(initialMap);
  }, [open, selectedClassId]);

  const setScore = (studentId: string, val: string) => {
    const num = val === '' ? '' : Math.min(20, Math.max(0, parseFloat(val) || 0));
    setGradesMap(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        score: num
      }
    }));
  };

  const setFeedback = (studentId: string, val: string) => {
    setGradesMap(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        feedback: val
      }
    }));
  };

  const handleSaveGrades = () => {
    if (!currentSubject) {
      showToast('خطا', 'لطفاً یک درس انتخاب نمایید.', 'error');
      return;
    }

    const gradeTypeMap: Record<string, GradeItem['type']> = {
      'مستمر نوبت اول': 'quiz',
      'آزمون میان‌ترم': 'midterm',
      'پایانی نوبت اول': 'final',
      'مستمر نوبت دوم': 'quiz',
      'پایانی نوبت دوم': 'final',
      'پرسش کلاسی و فعالیت': 'participation'
    };

    const itemsToSave = classStudents
      .filter(st => gradesMap[st.id]?.score !== '')
      .map(st => {
        const item = gradesMap[st.id];
        const fb = item.feedback || (Number(item.score) >= 17 ? 'عملکرد شایسته تقدیر' : 'تلاش مناسب، نیازمند تمرین بیشتر');
        return {
          studentId: st.id,
          studentName: st.name,
          studentNameFa: st.nameFa,
          subjectId: currentSubject.id,
          subjectName: currentSubject.name,
          subjectNameFa: currentSubject.nameFa,
          classId: selectedClassId,
          teacherId: currentTeacher?.id || 't-1',
          teacherName: currentTeacher?.name || 'Teacher',
          score: Number(item.score),
          maxScore: 20,
          type: gradeTypeMap[examType] || 'midterm',
          date: examDate,
          feedback: fb,
          feedbackFa: fb
        };
      });

    if (itemsToSave.length === 0) {
      showToast('خطا', 'هیچ نمره‌ای وارد نشده است.', 'warning');
      return;
    }

    addBatchGrades(itemsToSave);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col p-0 overflow-hidden bg-white border-zinc-200">
        <DialogHeader className="p-5 border-b border-zinc-200 bg-zinc-50/70">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <DialogTitle className="text-lg font-bold text-zinc-900 flex items-center gap-2">
                <Award className="w-5 h-5 text-zinc-800" />
                <span>ثبت نمرات کلاسی و ارزشیابی مستمر</span>
              </DialogTitle>
              <p className="text-xs text-zinc-500 mt-1">
                ثبت مستقیم نمرات، آزمون‌های کلاسی و بازخوردهای توصیفی دبیر با محاسبه خودکار کارنامه
              </p>
            </div>

            {isTeacherRole && currentTeacher && (
              <Badge variant="outline" className="text-[11px] gap-1.5 self-start py-1 px-2.5 bg-amber-50 text-amber-900 border-amber-200">
                <Lock className="w-3.5 h-3.5" />
                <span>نمره‌دهی مختص دروس {currentTeacher.nameFa}</span>
              </Badge>
            )}
          </div>
        </DialogHeader>

        {/* Controls */}
        <div className="p-4 bg-zinc-50 border-b border-zinc-200 grid grid-cols-1 sm:grid-cols-4 gap-3">
          {/* Class */}
          <div>
            <label className="text-[11px] font-semibold text-zinc-600 mb-1 block">کلاس هدف:</label>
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

          {/* Subject (Locked to teacher's subject if teacher) */}
          <div>
            <label className="text-[11px] font-semibold text-zinc-600 mb-1 block">درس و سرفصل:</label>
            <select
              value={selectedSubjectId}
              onChange={e => setSelectedSubjectId(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg border border-zinc-200 bg-white text-xs text-zinc-900 font-medium"
            >
              {allowedSubjects.map(s => (
                <option key={s.id} value={s.id}>
                  {s.nameFa} ({s.code})
                </option>
              ))}
            </select>
          </div>

          {/* Assessment Type */}
          <div>
            <label className="text-[11px] font-semibold text-zinc-600 mb-1 block">نوع ارزشیابی:</label>
            <select
              value={examType}
              onChange={e => setExamType(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg border border-zinc-200 bg-white text-xs text-zinc-900"
            >
              <option value="مستمر نوبت اول">مستمر نوبت اول</option>
              <option value="آزمون میان‌ترم">آزمون میان‌ترم</option>
              <option value="پایانی نوبت اول">پایانی نوبت اول</option>
              <option value="مستمر نوبت دوم">مستمر نوبت دوم</option>
              <option value="پایانی نوبت دوم">پایانی نوبت دوم</option>
              <option value="پرسش کلاسی و فعالیت">پرسش کلاسی و فعالیت</option>
            </select>
          </div>

          {/* Date */}
          <div>
            <label className="text-[11px] font-semibold text-zinc-600 mb-1 block">تاریخ ارزیابی:</label>
            <Input
              type="date"
              value={examDate}
              onChange={e => setExamDate(e.target.value)}
              className="h-9 text-xs bg-white"
            />
          </div>
        </div>

        {/* Student Grade Sheet */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {classStudents.length === 0 ? (
            <div className="p-8 text-center text-zinc-500 text-xs">
              دانش‌آموزی در این کلاس ثبت نشده است.
            </div>
          ) : (
            classStudents.map((st, idx) => {
              const currentItem = gradesMap[st.id] || { score: '', feedback: '' };

              return (
                <div
                  key={st.id}
                  className="bg-white p-3 rounded-xl border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-zinc-300 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-zinc-400 w-5">{idx + 1}</span>
                    <Avatar src={st.avatar} alt={st.nameFa} fallback={st.nameFa[0]} size="sm" />
                    <div>
                      <p className="text-xs font-bold text-zinc-900">{st.nameFa}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[11px] text-zinc-400 font-mono">کد: {st.studentCode}</span>
                        <span className="text-[11px] text-zinc-500">• معدل کل: {st.averageGrade}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Score input */}
                    <div className="flex items-center gap-1.5 bg-zinc-50 px-2 py-1 rounded-lg border border-zinc-200">
                      <span className="text-xs text-zinc-500">نمره:</span>
                      <Input
                        type="number"
                        min="0"
                        max="20"
                        step="0.25"
                        value={currentItem.score}
                        onChange={e => setScore(st.id, e.target.value)}
                        placeholder="از ۲۰"
                        className="w-18 h-7 text-xs font-bold text-center bg-white"
                      />
                      <span className="text-xs text-zinc-400">/ ۲۰</span>
                    </div>

                    {/* Feedback input */}
                    <Input
                      type="text"
                      placeholder="بازخورد کیفی دبیر (اختیاری)..."
                      value={currentItem.feedback}
                      onChange={e => setFeedback(st.id, e.target.value)}
                      className="h-8 text-xs w-44 sm:w-56 bg-zinc-50"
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
            * با ثبت این نمرات، معدل جدید هر دانش‌آموز بلافاصله محاسبه خواهد شد.
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
              انصراف
            </Button>
            <Button variant="default" size="sm" onClick={handleSaveGrades} className="bg-zinc-900 text-white">
              ثبت و اعمال در کارنامه
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
