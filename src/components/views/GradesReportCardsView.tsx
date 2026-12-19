import React, { useState, useMemo, useDeferredValue } from 'react';
import { useApp } from '../../context/AppContext';
import { GradeItem } from '../../types';
import {
  Search,
  Plus,
  Printer,
  X,
  Lock,
  Zap
} from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell
} from '../ui/table';
import { QuickGradingModal } from '../classes/QuickGradingModal';
import { PrintExportModal } from '../common/PrintExportModal';

export const GradesReportCardsView: React.FC = () => {
  const {
    role,
    authenticatedUser,
    currentTeacherId,
    setCurrentTeacherId,
    currentTeacher,
    currentStudent,
    currentParent,
    selectedParentChildId,
    setSelectedParentChildId,
    getTeacherClasses,
    getTeacherSubjects,
    teachers,
    grades,
    classes,
    subjects,
    students,
    addGrade,
    language,
    t
  } = useApp();

  const isTeacherRole = role === 'teacher' && !!currentTeacher;
  const isStudentRole = role === 'student';
  const isParentRole = role === 'parent';

  const parentChildren = useMemo(() => {
    if (!isParentRole || !currentParent) return [];
    return students.filter(s => currentParent.childrenIds.includes(s.id));
  }, [isParentRole, currentParent, students]);

  const activeParentChild = useMemo(() => {
    if (!isParentRole) return undefined;
    return parentChildren.find(c => c.id === selectedParentChildId) || parentChildren[0];
  }, [isParentRole, parentChildren, selectedParentChildId]);

  const scopedStudentId = isStudentRole
    ? currentStudent?.id
    : isParentRole
    ? activeParentChild?.id
    : undefined;

  const scopedStudentClassId = isStudentRole
    ? currentStudent?.classId
    : isParentRole
    ? activeParentChild?.classId
    : undefined;

  const allowedClasses = useMemo(() => {
    if (isTeacherRole && currentTeacher) return getTeacherClasses(currentTeacher.id);
    if ((isStudentRole || isParentRole) && scopedStudentClassId) {
      return classes.filter(c => c.id === scopedStudentClassId);
    }
    return classes;
  }, [isTeacherRole, currentTeacher, getTeacherClasses, isStudentRole, isParentRole, scopedStudentClassId, classes]);

  const allowedSubjects = useMemo(
    () => (isTeacherRole && currentTeacher ? getTeacherSubjects(currentTeacher.id) : subjects),
    [isTeacherRole, currentTeacher, getTeacherSubjects, subjects]
  );

  const [selectedClassId, setSelectedClassId] = useState(
    allowedClasses[0]?.id || classes[0]?.id || 'c-8a'
  );
  const [selectedSubjectId, setSelectedSubjectId] = useState(
    isTeacherRole ? (allowedSubjects[0]?.id || 'all') : 'all'
  );
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);

  // Modals
  const [isQuickGradingOpen, setIsQuickGradingOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  // Individual Add grade modal
  const [isAddGradeModalOpen, setIsAddGradeModalOpen] = useState(false);
  const [targetStudentId, setTargetStudentId] = useState(students[0]?.id || 's-1');
  const [gradeScore, setGradeScore] = useState(19.5);
  const [gradeExamType, setGradeExamType] = useState('مستمر نوبت اول');
  const [gradeSubjectId, setGradeSubjectId] = useState(allowedSubjects[0]?.id || subjects[0]?.id || 'sub-math');
  const [gradeFeedback, setGradeFeedback] = useState('عملکرد بسیار ممتاز در حل مسائل جبری');

  const activeClassId = allowedClasses.some(c => c.id === selectedClassId)
    ? selectedClassId
    : allowedClasses[0]?.id || classes[0]?.id || '';

  const studentsById = useMemo(
    () => new Map(students.map(s => [s.id, s])),
    [students]
  );

  const allowedSubjectIdSet = useMemo(
    () => new Set(allowedSubjects.map(s => s.id)),
    [allowedSubjects]
  );

  const classStudents = useMemo(
    () => students.filter(s => s.classId === activeClassId),
    [students, activeClassId]
  );

  const filteredGrades = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return grades.filter(g => {
      if (isStudentRole || isParentRole) {
        if (!scopedStudentId || g.studentId !== scopedStudentId) return false;
      } else {
        const student = studentsById.get(g.studentId);
        if (student?.classId !== activeClassId) return false;
      }

      // Teacher permission filter: teachers can only see grades for their own subjects
      const matchesSubject = isTeacherRole
        ? (selectedSubjectId === 'all'
            ? allowedSubjectIdSet.has(g.subjectId)
            : g.subjectId === selectedSubjectId)
        : (selectedSubjectId === 'all' || g.subjectId === selectedSubjectId);

      if (!matchesSubject) return false;
      if (!q) return true;

      return (
        g.studentName.toLowerCase().includes(q) ||
        g.studentNameFa.toLowerCase().includes(q) ||
        g.subjectNameFa.toLowerCase().includes(q) ||
        g.subjectName.toLowerCase().includes(q)
      );
    });
  }, [
    grades,
    deferredSearch,
    isStudentRole,
    isParentRole,
    scopedStudentId,
    studentsById,
    activeClassId,
    isTeacherRole,
    selectedSubjectId,
    allowedSubjectIdSet
  ]);

  const handleSaveGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (role !== 'admin' && role !== 'teacher') return;
    const st = studentsById.get(targetStudentId);
    const sub = subjects.find(s => s.id === gradeSubjectId);
    if (!st || !sub) return;

    const gradeTypeMap: Record<string, GradeItem['type']> = {
      'مستمر نوبت اول': 'quiz',
      'آزمون میان‌ترم': 'midterm',
      'پایانی نوبت اول': 'final',
      'مستمر نوبت دوم': 'quiz',
      'پایانی نوبت دوم': 'final',
      'پرسش کلاسی': 'participation'
    };

    addGrade({
      studentId: st.id,
      studentName: st.name,
      studentNameFa: st.nameFa,
      subjectId: sub.id,
      subjectName: sub.name,
      subjectNameFa: sub.nameFa,
      classId: st.classId,
      teacherId: currentTeacher?.id || 't-1',
      teacherName: currentTeacher?.name || 'Teacher',
      score: Math.min(20, Math.max(0, gradeScore)),
      maxScore: 20,
      type: gradeTypeMap[gradeExamType] || 'midterm',
      date: new Date().toISOString().split('T')[0],
      feedback: gradeFeedback,
      feedbackFa: gradeFeedback
    });

    setIsAddGradeModalOpen(false);
  };

  return (
    <div id="grades-view" className="space-y-5">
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
                شما صرفاً مجاز به ثبت نمره و ارزشیابی برای دروس تخصصی خود (
                {allowedSubjects.map(s => s.nameFa).join('، ')}
                ) در کلاس‌های منتسب هستید.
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

      {/* 1. Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900">
            {t.grades}
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            {language === 'fa'
              ? 'دفتر نمرات تحصیلی و ارزیابی‌های مستمر و پایانی دانش‌آموزان'
              : 'Continuous assessment gradebook and evaluation records.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(role === 'admin' || role === 'teacher') && (
            <>
              <Button
                size="sm"
                onClick={() => setIsQuickGradingOpen(true)}
                className="gap-1.5 bg-zinc-900 text-white hover:bg-zinc-800"
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>ثبت نمرات کلاسی</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsAddGradeModalOpen(true)}
                className="gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>ثبت نمره انفرادی</span>
              </Button>
            </>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsPrintModalOpen(true)}
            className="gap-1.5"
          >
            <Printer className="w-3.5 h-3.5 text-zinc-600" />
            <span>چاپ کارنامه و لیست</span>
          </Button>
        </div>
      </div>

      {/* 2. Filter Bar */}
      <div className="bg-white p-3.5 rounded-xl border border-zinc-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-zinc-400 absolute start-3 top-1/2 -translate-y-1/2" />
          <Input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={language === 'fa' ? 'جستجوی دانش‌آموز یا نام درس...' : 'Search student or subject...'}
            className="ps-9 h-9 text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Parent Child Selector */}
          {isParentRole && parentChildren.length > 0 && (
            <select
              value={activeParentChild?.id || ''}
              onChange={e => setSelectedParentChildId(e.target.value)}
              className="h-9 text-xs bg-white border border-zinc-200 rounded-lg px-2.5 text-zinc-700 focus:outline-hidden font-medium"
            >
              {parentChildren.map(child => (
                <option key={child.id} value={child.id}>
                  {language === 'fa' ? child.nameFa : child.name}
                </option>
              ))}
            </select>
          )}

          {/* Class Filter (Admin & Teacher only) */}
          {!isStudentRole && !isParentRole && (
            <select
              value={activeClassId}
              onChange={e => setSelectedClassId(e.target.value)}
              className="h-9 text-xs bg-white border border-zinc-200 rounded-lg px-2.5 text-zinc-700 focus:outline-hidden"
            >
              {allowedClasses.map(c => (
                <option key={c.id} value={c.id}>
                  {language === 'fa' ? c.nameFa : c.name}
                </option>
              ))}
            </select>
          )}

          {/* Subject Filter */}
          <select
            value={selectedSubjectId}
            onChange={e => setSelectedSubjectId(e.target.value)}
            className="h-9 text-xs bg-white border border-zinc-200 rounded-lg px-2.5 text-zinc-700 focus:outline-hidden font-medium"
          >
            <option value="all">
              {isTeacherRole ? 'تمام دروس تحت تدریس من' : (language === 'fa' ? 'تمام دروس' : 'All Subjects')}
            </option>
            {allowedSubjects.map(s => (
              <option key={s.id} value={s.id}>
                {language === 'fa' ? s.nameFa : s.name} ({s.code})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 3. Mobile Card List */}
      <div className="space-y-2.5 md:hidden">
        {filteredGrades.map(g => (
          <Card key={g.id}>
            <CardContent className="p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-xs text-zinc-900">
                  {language === 'fa' ? g.studentNameFa : g.studentName}
                </span>
                <span className="text-base font-bold text-zinc-900 font-mono">
                  {g.score}
                  <span className="text-xs text-zinc-400 font-normal"> / {g.maxScore || 20}</span>
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span>{language === 'fa' ? g.subjectNameFa : g.subjectName}</span>
                <span>{g.type}</span>
              </div>
              {(g.feedbackFa || g.feedback) && (
                <p className="text-[11px] text-zinc-600 bg-zinc-50 p-2 rounded-md">
                  {g.feedbackFa || g.feedback}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 4. Desktop Table */}
      <div className="hidden md:block bg-white rounded-xl border border-zinc-200/80 shadow-xs overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-zinc-50/50">
              <TableHead className="w-12 text-center text-xs">#</TableHead>
              <TableHead className="text-xs">{language === 'fa' ? 'نام دانش‌آموز' : 'Student'}</TableHead>
              <TableHead className="text-xs">{language === 'fa' ? 'عنوان درس' : 'Subject'}</TableHead>
              <TableHead className="text-xs">{language === 'fa' ? 'نوبت آزمون / نوع' : 'Exam Type'}</TableHead>
              <TableHead className="text-xs text-center">{language === 'fa' ? 'نمره مکتسبه' : 'Score'}</TableHead>
              <TableHead className="text-xs">{language === 'fa' ? 'بازخورد توصیفی دبیر' : 'Teacher Feedback'}</TableHead>
              <TableHead className="text-xs text-center">{language === 'fa' ? 'تاریخ ثبت' : 'Date'}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredGrades.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-xs text-zinc-500">
                  نمره‌ای برای این فیلتر یافت نشد.
                </TableCell>
              </TableRow>
            ) : (
              filteredGrades.map((g, idx) => (
                <TableRow key={g.id}>
                  <TableCell className="text-center text-xs font-mono text-zinc-400">
                    {idx + 1}
                  </TableCell>
                  <TableCell className="font-medium text-xs text-zinc-900">
                    {language === 'fa' ? g.studentNameFa : g.studentName}
                  </TableCell>
                  <TableCell className="text-xs text-zinc-700 font-medium">
                    {language === 'fa' ? g.subjectNameFa : g.subjectName}
                  </TableCell>
                  <TableCell className="text-xs text-zinc-600">
                    <Badge variant="outline" className="text-[10px]">
                      {g.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <span className="font-bold text-xs text-zinc-900 font-mono bg-zinc-50 px-2 py-1 rounded-md border border-zinc-200">
                      {g.score}
                      <span className="text-[10px] text-zinc-400 font-normal"> / 20</span>
                    </span>
                  </TableCell>
                  <TableCell className="text-xs text-zinc-600 max-w-xs truncate">
                    {g.feedbackFa || g.feedback || '-'}
                  </TableCell>
                  <TableCell className="text-center text-xs text-zinc-400 font-mono">
                    {g.date}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Individual Add Grade Modal */}
      {isAddGradeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
              <h3 className="text-sm font-bold text-zinc-900">ثبت نمره انفرادی دانش‌آموز</h3>
              <button
                onClick={() => setIsAddGradeModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveGrade} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-zinc-700 block mb-1">دانش‌آموز:</label>
                <select
                  value={targetStudentId}
                  onChange={e => setTargetStudentId(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-zinc-200 bg-zinc-50 text-xs"
                >
                  {classStudents.map(st => (
                    <option key={st.id} value={st.id}>
                      {st.nameFa} (کد: {st.studentCode})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-zinc-700 block mb-1">درس:</label>
                <select
                  value={gradeSubjectId}
                  onChange={e => setGradeSubjectId(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-zinc-200 bg-zinc-50 text-xs font-medium"
                >
                  {allowedSubjects.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.nameFa} ({s.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-zinc-700 block mb-1">نمره مکتسبه (از ۲۰):</label>
                  <Input
                    type="number"
                    min="0"
                    max="20"
                    step="0.25"
                    value={gradeScore}
                    onChange={e => setGradeScore(parseFloat(e.target.value) || 0)}
                    className="h-9 text-xs font-bold"
                    required
                  />
                </div>

                <div>
                  <label className="font-semibold text-zinc-700 block mb-1">نوع ارزشیابی:</label>
                  <select
                    value={gradeExamType}
                    onChange={e => setGradeExamType(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-zinc-200 bg-zinc-50 text-xs"
                  >
                    <option value="مستمر نوبت اول">مستمر نوبت اول</option>
                    <option value="آزمون میان‌ترم">آزمون میان‌ترم</option>
                    <option value="پایانی نوبت اول">پایانی نوبت اول</option>
                    <option value="مستمر نوبت دوم">مستمر نوبت دوم</option>
                    <option value="پایانی نوبت دوم">پایانی نوبت دوم</option>
                    <option value="پرسش کلاسی">پرسش کلاسی</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-zinc-700 block mb-1">بازخورد کیفی دبیر:</label>
                <Textarea
                  value={gradeFeedback}
                  onChange={e => setGradeFeedback(e.target.value)}
                  rows={2}
                  className="text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-zinc-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsAddGradeModalOpen(false)}
                >
                  انصراف
                </Button>
                <Button type="submit" variant="default" size="sm" className="bg-zinc-900 text-white">
                  ذخیره در کارنامه
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Grading Modal (Admin/Teacher only) */}
      {(role === 'admin' || role === 'teacher') && (
        <QuickGradingModal
          open={isQuickGradingOpen}
          onOpenChange={setIsQuickGradingOpen}
          defaultClassId={activeClassId}
          defaultSubjectId={selectedSubjectId !== 'all' ? selectedSubjectId : undefined}
        />
      )}

      {/* Print / Export Modal */}
      <PrintExportModal
        open={isPrintModalOpen}
        onOpenChange={setIsPrintModalOpen}
        defaultClassId={activeClassId}
        defaultStudentId={scopedStudentId}
        defaultMode="reportCard"
      />
    </div>
  );
};
