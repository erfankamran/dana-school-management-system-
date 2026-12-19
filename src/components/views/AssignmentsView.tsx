import React, { useState, useMemo, useDeferredValue } from 'react';
import { useApp } from '../../context/AppContext';
import { Assignment } from '../../types';
import {
  FileCheck2,
  Plus,
  Search,
  Calendar,
  Clock,
  Send,
  Award,
  CheckCircle,
  X,
  FileText,
  Paperclip,
  CheckCheck
} from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';

export const AssignmentsView: React.FC = () => {
  const {
    role,
    currentTeacher,
    currentStudent,
    currentParent,
    selectedParentChildId,
    setSelectedParentChildId,
    students,
    getTeacherClasses,
    getTeacherSubjects,
    assignments,
    classes,
    subjects,
    addAssignment,
    submitAssignment,
    gradeAssignment,
    language,
    t
  } = useApp();

  const isTeacherRole = role === 'teacher' && !!currentTeacher;
  const isStudentRole = role === 'student';
  const isParentRole = role === 'parent';
  const canManageAssignments = role === 'teacher' || role === 'admin';

  const parentChildren = useMemo(() => {
    if (!isParentRole || !currentParent) return [];
    return students.filter(s => currentParent.childrenIds.includes(s.id));
  }, [isParentRole, currentParent, students]);

  const activeParentChild = useMemo(() => {
    if (!isParentRole) return undefined;
    return parentChildren.find(c => c.id === selectedParentChildId) || parentChildren[0];
  }, [isParentRole, parentChildren, selectedParentChildId]);

  const allowedSubjects = useMemo(
    () => (isTeacherRole && currentTeacher ? getTeacherSubjects(currentTeacher.id) : subjects),
    [isTeacherRole, currentTeacher, getTeacherSubjects, subjects]
  );

  const allowedClasses = useMemo(
    () => (isTeacherRole && currentTeacher ? getTeacherClasses(currentTeacher.id) : classes),
    [isTeacherRole, currentTeacher, getTeacherClasses, classes]
  );

  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearch = useDeferredValue(searchQuery);
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState('all');

  // Create Assignment Modal (Teachers/Admin)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTitleFa, setNewTitleFa] = useState('');
  const [newTitleEn, setNewTitleEn] = useState('');
  const [newSubjectId, setNewSubjectId] = useState(allowedSubjects[0]?.id || 'sub-math');
  const [newClassId, setNewClassId] = useState(allowedClasses[0]?.id || 'c-8a');
  const [newDueDate, setNewDueDate] = useState('2026-09-20');
  const [newDescFa, setNewDescFa] = useState('');

  // Submit Assignment Modal (Students only)
  const [submittingAssignment, setSubmittingAssignment] = useState<Assignment | null>(null);
  const [studentSubmissionText, setStudentSubmissionText] = useState('');

  // Grading Modal (Teachers/Admin)
  const [gradingAssignment, setGradingAssignment] = useState<Assignment | null>(null);
  const [gradeScore, setGradeScore] = useState<number>(19);
  const [gradeFeedback, setGradeFeedback] = useState<string>('پاسخ‌ها بسیار دقیق و منظم بود. احسنت.');

  const scopedAssignments = useMemo(() => {
    if (isStudentRole) {
      return currentStudent?.classId
        ? assignments.filter(a => a.classId === currentStudent.classId)
        : [];
    }
    if (isParentRole) {
      return activeParentChild?.classId
        ? assignments.filter(a => a.classId === activeParentChild.classId)
        : [];
    }
    if (isTeacherRole && currentTeacher) {
      const allowedClassIdSet = new Set(allowedClasses.map(c => c.id));
      const allowedSubjectIdSet = new Set(allowedSubjects.map(s => s.id));
      return assignments.filter(
        a =>
          a.teacherId === currentTeacher.id ||
          allowedClassIdSet.has(a.classId) ||
          allowedSubjectIdSet.has(a.subjectId)
      );
    }
    return assignments;
  }, [
    assignments,
    isStudentRole,
    currentStudent?.classId,
    isParentRole,
    activeParentChild?.classId,
    isTeacherRole,
    currentTeacher,
    allowedClasses,
    allowedSubjects
  ]);

  const filteredAssignments = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return scopedAssignments.filter(a => {
      const matchesSearch =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.titleFa.toLowerCase().includes(q) ||
        a.subjectName.toLowerCase().includes(q) ||
        a.subjectNameFa.toLowerCase().includes(q);
      const matchesSubject =
        selectedSubjectFilter === 'all' || a.subjectId === selectedSubjectFilter;
      return matchesSearch && matchesSubject;
    });
  }, [scopedAssignments, deferredSearch, selectedSubjectFilter]);

  const effectiveNewSubjectId = allowedSubjects.some(s => s.id === newSubjectId)
    ? newSubjectId
    : allowedSubjects[0]?.id || subjects[0]?.id || 'sub-math';

  const effectiveNewClassId = allowedClasses.some(c => c.id === newClassId)
    ? newClassId
    : allowedClasses[0]?.id || classes[0]?.id || 'c-8a';

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageAssignments || !newTitleFa) return;

    const sub = allowedSubjects.find(s => s.id === effectiveNewSubjectId) || subjects[0];
    const cls = allowedClasses.find(c => c.id === effectiveNewClassId) || classes[0];

    addAssignment({
      title: newTitleEn || newTitleFa,
      titleFa: newTitleFa,
      subjectId: sub?.id || effectiveNewSubjectId,
      subjectName: sub?.name || 'Mathematics',
      subjectNameFa: sub?.nameFa || 'ریاضیات',
      classId: cls?.id || effectiveNewClassId,
      className: cls?.name || 'Class 801',
      classNameFa: cls?.nameFa || 'کلاس ۸۰۱ (الف)',
      teacherId: currentTeacher?.id || 't-1',
      teacherName: currentTeacher?.name || 'Dr. Alireza Tehrani',
      teacherNameFa: currentTeacher?.nameFa || 'دکتر علیرضا تهرانی',
      dueDate: newDueDate,
      description: newDescFa,
      descriptionFa: newDescFa,
      priority: 'medium',
      attachmentsCount: 0,
      status: 'active',
      studentSubmissionStatus: 'pending'
    });

    setIsCreateModalOpen(false);
    setNewTitleFa('');
    setNewDescFa('');
  };

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isStudentRole || !submittingAssignment) return;
    submitAssignment(submittingAssignment.id, studentSubmissionText);
    setSubmittingAssignment(null);
    setStudentSubmissionText('');
  };

  const handleGradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageAssignments || !gradingAssignment) return;
    gradeAssignment(gradingAssignment.id, gradeScore, gradeFeedback);
    setGradingAssignment(null);
  };

  const filterSubjectsList = isTeacherRole ? allowedSubjects : subjects;

  return (
    <div id="assignments-view" className="space-y-5">
      {/* 1. Header & Filter Bar */}
      <div className="bg-white p-3.5 rounded-xl border border-zinc-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-zinc-400 absolute start-3 top-1/2 -translate-y-1/2" />
          <Input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder={language === 'fa' ? 'جستجوی تکلیف یا نام درس...' : 'Search assignments or subjects...'}
            className="ps-9 h-9 text-xs"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedSubjectFilter}
            onChange={e => setSelectedSubjectFilter(e.target.value)}
            className="h-9 text-xs bg-white border border-zinc-200 rounded-lg px-2.5 text-zinc-700 focus:outline-none focus:ring-1 focus:ring-zinc-950"
          >
            <option value="all">{language === 'fa' ? 'همه دروس' : 'All Subjects'}</option>
            {filterSubjectsList.map(s => (
              <option key={s.id} value={s.id}>
                {language === 'fa' ? s.nameFa : s.name}
              </option>
            ))}
          </select>

          {canManageAssignments && (
            <Button
              size="sm"
              onClick={() => setIsCreateModalOpen(true)}
              className="gap-1.5 h-9"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.createAssignment}</span>
            </Button>
          )}
        </div>
      </div>

      {/* Parent Child Selector */}
      {isParentRole && parentChildren.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 bg-zinc-50/70 p-2.5 rounded-xl border border-zinc-200/70 text-xs">
          <span className="text-zinc-500 font-medium">
            {language === 'fa' ? 'تکالیف فرزند:' : 'Child Assignments:'}
          </span>
          {parentChildren.map(child => (
            <button
              key={child.id}
              onClick={() => setSelectedParentChildId(child.id)}
              className={`px-3 py-1 rounded-lg transition-colors font-medium ${
                activeParentChild?.id === child.id
                  ? 'bg-zinc-900 text-white'
                  : 'bg-white text-zinc-600 border border-zinc-200 hover:bg-zinc-100'
              }`}
            >
              {child.nameFa} ({child.classNameFa})
            </button>
          ))}
        </div>
      )}

      {/* 2. Assignments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredAssignments.map(asg => (
          <Card
            key={asg.id}
            className="hover:border-zinc-300 transition-colors flex flex-col justify-between"
          >
            <CardContent className="p-4 flex flex-col justify-between h-full space-y-3">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <Badge variant="neutral" className="text-[11px]">
                    {language === 'fa' ? asg.subjectNameFa : asg.subjectName}
                  </Badge>
                  <Badge
                    variant={
                      asg.studentSubmissionStatus === 'graded'
                        ? 'success'
                        : asg.studentSubmissionStatus === 'submitted'
                        ? 'neutral'
                        : 'warning'
                    }
                    className="text-[10px]"
                  >
                    {asg.studentSubmissionStatus === 'graded'
                      ? 'تصحیح شده'
                      : asg.studentSubmissionStatus === 'submitted'
                      ? 'ارسال شده'
                      : 'در انتظار انجام'}
                  </Badge>
                </div>

                <h3 className="text-xs font-semibold text-zinc-900 leading-snug">
                  {language === 'fa' ? asg.titleFa : asg.title}
                </h3>

                <p className="text-[11px] text-zinc-500 mt-1.5 line-clamp-2 leading-relaxed">
                  {language === 'fa' ? asg.descriptionFa : asg.description}
                </p>

                <div className="mt-3 pt-2.5 border-t border-zinc-100 space-y-1.5 text-xs text-zinc-600">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400 text-[11px]">کلاس</span>
                    <span className="font-medium text-zinc-800">
                      {language === 'fa' ? asg.classNameFa : asg.className}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400 text-[11px]">مهلت تحویل</span>
                    <span className="font-mono text-zinc-900 font-medium">{asg.dueDate}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400 text-[11px]">دبیر مربوطه</span>
                    <span className="text-zinc-700">
                      {language === 'fa' ? asg.teacherNameFa : asg.teacherName}
                    </span>
                  </div>
                  {asg.studentScore !== undefined && (
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-zinc-400 text-[11px]">نمره ثبت شده</span>
                      <span className="font-semibold text-emerald-600">
                        {asg.studentScore} از ۲۰
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action buttons depending on role */}
              <div className="pt-2 border-t border-zinc-100 flex items-center gap-2">
                {role === 'student' && (
                  <Button
                    variant={asg.studentSubmissionStatus === 'pending' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSubmittingAssignment(asg)}
                    className="w-full text-xs h-8"
                  >
                    {asg.studentSubmissionStatus === 'pending'
                      ? t.submitAssignment
                      : language === 'fa'
                      ? 'مشاهده ارسال و بازخورد'
                      : 'View Feedback'}
                  </Button>
                )}

                {(role === 'teacher' || role === 'admin') && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setGradingAssignment(asg)}
                    className="w-full text-xs h-8"
                  >
                    {language === 'fa' ? 'بررسی و نمره‌دهی' : 'Review & Grade'}
                  </Button>
                )}

                {role === 'parent' && (
                  <div className="w-full text-center py-1.5 bg-zinc-50 rounded-lg text-xs text-zinc-500 font-medium">
                    {asg.studentSubmissionStatus === 'graded'
                      ? `نمره: ${asg.studentScore} از ۲۰`
                      : asg.studentSubmissionStatus === 'submitted'
                      ? 'ارسال شده (در انتظار نمره دبیر)'
                      : 'در انتظار انجام توسط فرزند'}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Create Assignment Modal */}
      {isCreateModalOpen && canManageAssignments && (
        <div
          id="create-assignment-backdrop"
          className="fixed inset-0 z-50 bg-zinc-950/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-100"
          onClick={() => setIsCreateModalOpen(false)}
        >
          <div
            id="create-assignment-modal"
            className="w-full max-w-lg bg-white rounded-xl p-5 shadow-xl border border-zinc-200 space-y-4"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <h3 className="text-sm font-semibold text-zinc-900">{t.createAssignment}</h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAssignment} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-zinc-700 mb-1">
                  عنوان تکلیف (فارسی)
                </label>
                <Input
                  type="text"
                  required
                  value={newTitleFa}
                  onChange={e => setNewTitleFa(e.target.value)}
                  placeholder="مثال: تمرینات فصل دوم - مثلثات و اتحادها"
                  className="h-9 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">درس مربوطه</label>
                  <select
                    value={effectiveNewSubjectId}
                    onChange={e => setNewSubjectId(e.target.value)}
                    className="w-full h-9 px-2.5 border border-zinc-200 rounded-lg text-xs bg-white text-zinc-800 focus:outline-none focus:ring-1 focus:ring-zinc-950"
                  >
                    {allowedSubjects.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.nameFa}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-zinc-700 mb-1">کلاس مخاطب</label>
                  <select
                    value={effectiveNewClassId}
                    onChange={e => setNewClassId(e.target.value)}
                    className="w-full h-9 px-2.5 border border-zinc-200 rounded-lg text-xs bg-white text-zinc-800 focus:outline-none focus:ring-1 focus:ring-zinc-950"
                  >
                    {allowedClasses.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.nameFa}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-zinc-700 mb-1">مهلت ارسال</label>
                <Input
                  type="date"
                  required
                  value={newDueDate}
                  onChange={e => setNewDueDate(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>

              <div>
                <label className="block font-medium text-zinc-700 mb-1">
                  شرح دستورالعمل و سوالات
                </label>
                <Textarea
                  rows={3}
                  value={newDescFa}
                  onChange={e => setNewDescFa(e.target.value)}
                  placeholder="سوالات صفحات ۴۵ تا ۴۸ کتاب به صورت دست‌نویس حل و ارسال شود..."
                  className="text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsCreateModalOpen(false)}
                >
                  {t.cancel}
                </Button>
                <Button type="submit" size="sm">
                  {t.save}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Student Submit Modal */}
      {submittingAssignment && isStudentRole && (
        <div
          id="student-submission-backdrop"
          className="fixed inset-0 z-50 bg-zinc-950/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-100"
          onClick={() => setSubmittingAssignment(null)}
        >
          <div
            id="student-submission-modal"
            className="w-full max-w-lg bg-white rounded-xl p-5 shadow-xl border border-zinc-200 space-y-4"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <h3 className="text-sm font-semibold text-zinc-900">
                {language === 'fa' ? 'ارسال پاسخ تکلیف' : 'Submit Assignment'}
              </h3>
              <button
                onClick={() => setSubmittingAssignment(null)}
                className="text-zinc-400 hover:text-zinc-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-200/70 text-xs">
              <h4 className="font-semibold text-zinc-900">
                {submittingAssignment.titleFa}
              </h4>
              <p className="text-zinc-500 mt-1">{submittingAssignment.descriptionFa}</p>
            </div>

            <form onSubmit={handleStudentSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-zinc-700 mb-1">
                  یادداشت و پاسخ دانش‌آموز
                </label>
                <Textarea
                  rows={4}
                  required
                  value={studentSubmissionText}
                  onChange={e => setStudentSubmissionText(e.target.value)}
                  placeholder="سلام استاد، کلیه تمرین‌های خواسته شده با تشریح کامل فرمول‌ها حل گردید..."
                  className="text-xs"
                />
              </div>

              <div className="p-4 border border-dashed border-zinc-300 rounded-lg text-center bg-zinc-50/50">
                <Paperclip className="w-5 h-5 text-zinc-400 mx-auto mb-1" />
                <span className="text-xs text-zinc-600 font-medium">
                  {language === 'fa' ? 'پیوست فایل پاسخ (PDF یا تصویر حل سوالات)' : 'Attach file'}
                </span>
                <p className="text-[10px] text-zinc-400 mt-0.5">حداکثر حجم فایل: ۲۰ مگابایت</p>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSubmittingAssignment(null)}
                >
                  {t.cancel}
                </Button>
                <Button type="submit" size="sm" className="gap-1.5">
                  <Send className="w-3 h-3" />
                  <span>{t.submitAssignment}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Teacher Grading Modal */}
      {gradingAssignment && canManageAssignments && (
        <div
          id="teacher-grading-backdrop"
          className="fixed inset-0 z-50 bg-zinc-950/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-100"
          onClick={() => setGradingAssignment(null)}
        >
          <div
            id="teacher-grading-modal"
            className="w-full max-w-lg bg-white rounded-xl p-5 shadow-xl border border-zinc-200 space-y-4"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <h3 className="text-sm font-semibold text-zinc-900">
                {language === 'fa' ? 'ثبت نمره و بازخورد استاد' : 'Grade Assignment'}
              </h3>
              <button
                onClick={() => setGradingAssignment(null)}
                className="text-zinc-400 hover:text-zinc-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-200/70 text-xs">
              <h4 className="font-semibold text-zinc-900">
                {gradingAssignment.titleFa}
              </h4>
              <p className="text-zinc-500 mt-0.5">
                کلاس: {gradingAssignment.classNameFa} • درس: {gradingAssignment.subjectNameFa}
              </p>
            </div>

            <form onSubmit={handleGradeSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-zinc-700 mb-1">نمره از ۲۰</label>
                <Input
                  type="number"
                  min="0"
                  max="20"
                  step="0.25"
                  required
                  value={gradeScore}
                  onChange={e => setGradeScore(Number(e.target.value))}
                  className="h-9 text-xs font-semibold text-emerald-600"
                />
              </div>

              <div>
                <label className="block font-medium text-zinc-700 mb-1">
                  بازخورد آموزشی به دانش‌آموز و اولیا
                </label>
                <Textarea
                  rows={3}
                  required
                  value={gradeFeedback}
                  onChange={e => setGradeFeedback(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setGradingAssignment(null)}
                >
                  {t.cancel}
                </Button>
                <Button type="submit" size="sm">
                  {language === 'fa' ? 'ثبت نمره' : 'Save Grade'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
