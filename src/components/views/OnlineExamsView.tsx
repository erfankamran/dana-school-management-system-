import React, { useState, useEffect, useMemo, useDeferredValue } from 'react';
import { useApp } from '../../context/AppContext';
import { Exam } from '../../types';
import {
  Clock,
  Play,
  Award,
  X,
  Check,
  Plus,
  Trash2,
  HelpCircle,
  Search,
  FileText,
  ClipboardCheck,
  MessageSquare,
  Hourglass
} from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { CreateExamModal } from '../teacher/CreateExamModal';
import { ExamGradingModal } from '../teacher/ExamGradingModal';

export const OnlineExamsView: React.FC = () => {
  const {
    role,
    exams,
    examSubmissions,
    students,
    currentStudent,
    currentParent,
    currentTeacherId,
    selectedParentChildId,
    setSelectedParentChildId,
    getTeacherClasses,
    submitExam,
    deleteExam,
    language,
    t
  } = useApp();

  // Create Exam Modal & Grading Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [gradingExam, setGradingExam] = useState<Exam | null>(null);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearch = useDeferredValue(searchQuery);
  const [statusFilter, setStatusFilter] = useState<'all' | 'upcoming' | 'ongoing' | 'completed'>('all');

  // Active exam in test-taking mode
  const [activeTakingExam, setActiveTakingExam] = useState<Exam | null>(null);
  const [userAnswers, setUserAnswers] = useState<Record<string, number | string>>({});
  const [examResult, setExamResult] = useState<{
    score: number;
    passed: boolean;
    gradingStatus?: 'auto_graded' | 'pending_review' | 'graded';
  } | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(30 * 60);

  const isParentRole = role === 'parent';
  const isStudentRole = role === 'student';
  const isTeacherRole = role === 'teacher';
  const canCreateExam = role === 'teacher' || role === 'admin';

  const parentChildren = useMemo(() => {
    if (!isParentRole || !currentParent) return [];
    return students.filter(s => currentParent.childrenIds.includes(s.id));
  }, [isParentRole, currentParent, students]);

  const activeParentChild = useMemo(() => {
    if (!isParentRole) return undefined;
    return parentChildren.find(c => c.id === selectedParentChildId) || parentChildren[0];
  }, [isParentRole, parentChildren, selectedParentChildId]);

  const teacherAllowedClassIds = useMemo(() => {
    if (!isTeacherRole) return new Set<string>();
    return new Set(getTeacherClasses(currentTeacherId).map(c => c.id));
  }, [isTeacherRole, getTeacherClasses, currentTeacherId]);

  // Timer countdown
  useEffect(() => {
    if (!activeTakingExam || examResult) return;
    const interval = setInterval(() => {
      setSecondsRemaining(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          handleSubmitAnswers();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [activeTakingExam, examResult]);

  const handleStartExam = (exam: Exam) => {
    if (isParentRole) return;
    setActiveTakingExam(exam);
    setUserAnswers({});
    setExamResult(null);
    setSecondsRemaining(exam.durationMinutes * 60);
  };

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    setUserAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  const handleEssayChange = (questionId: string, text: string) => {
    setUserAnswers(prev => ({
      ...prev,
      [questionId]: text
    }));
  };

  const handleSubmitAnswers = () => {
    if (!activeTakingExam || isParentRole) return;
    const result = submitExam(activeTakingExam.id, userAnswers);
    setExamResult(result);
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const targetStudentId = isStudentRole
    ? currentStudent?.id
    : isParentRole
    ? activeParentChild?.id
    : undefined;

  const answeredCount = activeTakingExam
    ? activeTakingExam.questions.filter(q => {
        const val = userAnswers[q.id];
        if (typeof val === 'number') return true;
        if (typeof val === 'string') return val.trim().length > 0;
        return false;
      }).length
    : 0;

  const scopedExams = useMemo(() => {
    if (isStudentRole) {
      return currentStudent?.classId
        ? exams.filter(ex => ex.classId === currentStudent.classId)
        : [];
    }
    if (isParentRole) {
      return activeParentChild?.classId
        ? exams.filter(ex => ex.classId === activeParentChild.classId)
        : [];
    }
    if (isTeacherRole) {
      return exams.filter(
        ex => ex.teacherId === currentTeacherId || teacherAllowedClassIds.has(ex.classId)
      );
    }
    return exams;
  }, [
    exams,
    isStudentRole,
    currentStudent?.classId,
    isParentRole,
    activeParentChild?.classId,
    isTeacherRole,
    currentTeacherId,
    teacherAllowedClassIds
  ]);

  // Filter exams
  const filteredExams = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return scopedExams.filter(exam => {
      const matchesSearch =
        !q ||
        exam.titleFa.toLowerCase().includes(q) ||
        exam.title.toLowerCase().includes(q) ||
        exam.subjectNameFa.toLowerCase().includes(q) ||
        exam.classNameFa.toLowerCase().includes(q);

      const matchesStatus = statusFilter === 'all' || exam.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [scopedExams, deferredSearch, statusFilter]);

  const submissionsByExamId = useMemo(() => {
    const map = new Map<string, typeof examSubmissions>();
    for (const sub of examSubmissions) {
      const arr = map.get(sub.examId);
      if (arr) arr.push(sub);
      else map.set(sub.examId, [sub]);
    }
    return map;
  }, [examSubmissions]);

  const scopedExamIds = useMemo(() => new Set(scopedExams.map(e => e.id)), [scopedExams]);

  const totalPendingSubmissions = useMemo(
    () =>
      examSubmissions.filter(
        s => scopedExamIds.has(s.examId) && s.gradingStatus === 'pending_review'
      ).length,
    [examSubmissions, scopedExamIds]
  );

  return (
    <div id="online-exams-view" className="space-y-5">
      {/* Exams list header with Create Exam Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1 border-b border-zinc-100">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900">
              {t.exams}
            </h2>
            <Badge variant="neutral" className="font-mono text-[11px]">
              {scopedExams.length} {language === 'fa' ? 'آزمون' : 'Exams'}
            </Badge>
            {canCreateExam && totalPendingSubmissions > 0 && (
              <Badge variant="warning" className="text-[11px] font-semibold gap-1">
                <Hourglass className="w-3 h-3" />
                <span>
                  {totalPendingSubmissions}{' '}
                  {language === 'fa' ? 'پاسخ‌نامه تشریحی در انتظار تصحیح' : 'Essay Reviews Pending'}
                </span>
              </Badge>
            )}
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            {isParentRole
              ? language === 'fa'
                ? 'مشاهده وضعیت آزمون‌ها، کارنامه و بازخورد دبیر برای فرزند شما (فقط خواندنی)'
                : 'Read-only overview of your child’s exams and teacher feedback.'
              : language === 'fa'
              ? 'سامانه هوشمند طراحی و برگزاری آزمون‌های تستی و تشریحی، زمان‌دار با تصحیح خودکار و بررسی نمره دبیر'
              : 'Smart online exam engine supporting objective auto-grading and essay teacher review.'}
          </p>
        </div>

        {/* Teacher / Admin Action Button */}
        {canCreateExam && (
          <Button
            id="create-exam-btn"
            variant="default"
            size="sm"
            onClick={() => setIsCreateModalOpen(true)}
            className="gap-2 shadow-xs shrink-0 self-start sm:self-center"
          >
            <Plus className="w-4 h-4" />
            <span>{t.createExam}</span>
          </Button>
        )}
      </div>

      {/* Parent Child Selector */}
      {isParentRole && parentChildren.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 bg-zinc-50/70 p-2.5 rounded-xl border border-zinc-200/70 text-xs">
          <span className="text-zinc-500 font-medium">
            {language === 'fa' ? 'انتخاب فرزند:' : 'Select Child:'}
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

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-50/70 p-2.5 rounded-xl border border-zinc-200/70">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 absolute start-2.5 top-1/2 -translate-y-1/2 text-zinc-400" />
          <Input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder={
              language === 'fa'
                ? 'جستجوی عنوان، درس یا کلاس...'
                : 'Search exam title, subject, class...'
            }
            className="h-8 text-xs ps-8 bg-white"
          />
        </div>

        {/* Status Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {(
            [
              { id: 'all', labelFa: 'همه آزمون‌ها', labelEn: 'All' },
              { id: 'upcoming', labelFa: 'برنامه‌ریزی شده', labelEn: 'Upcoming' },
              { id: 'ongoing', labelFa: 'در حال اجرا', labelEn: 'Ongoing' },
              { id: 'completed', labelFa: 'تکمیل شده', labelEn: 'Completed' }
            ] as const
          ).map(tab => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-2.5 py-1 rounded-lg text-xs transition-colors shrink-0 ${
                statusFilter === tab.id
                  ? 'bg-zinc-900 text-white font-medium shadow-2xs'
                  : 'bg-white text-zinc-600 hover:bg-zinc-100 border border-zinc-200'
              }`}
            >
              {language === 'fa' ? tab.labelFa : tab.labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* Exams Cards */}
      {filteredExams.length === 0 ? (
        <div className="p-12 text-center bg-zinc-50/50 rounded-2xl border border-dashed border-zinc-200 space-y-3">
          <div className="w-12 h-12 rounded-full bg-zinc-100 text-zinc-400 mx-auto flex items-center justify-center">
            <HelpCircle className="w-6 h-6" />
          </div>
          <p className="text-xs text-zinc-600 font-medium">
            {language === 'fa' ? 'هیچ آزمونی با این مشخصات یافت نشد.' : 'No exams found.'}
          </p>
          {canCreateExam && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsCreateModalOpen(true)}
              className="text-xs gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{language === 'fa' ? 'ایجاد اولین آزمون' : 'Create First Exam'}</span>
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredExams.map(exam => {
            const hasEssayQuestions = exam.questions?.some(
              q => q.type === 'essay' || q.type === 'short_answer'
            );
            const submissionsForExam = submissionsByExamId.get(exam.id) || [];
            const pendingReviewsCount = submissionsForExam.filter(
              s => s.gradingStatus === 'pending_review'
            ).length;

            // Find student/child specific submission if available
            const personalSubmission = targetStudentId
              ? submissionsForExam.find(s => s.studentId === targetStudentId)
              : undefined;
            const visibleResult = personalSubmission
              ? {
                  score: personalSubmission.totalScore,
                  passed: personalSubmission.passed,
                  gradingStatus: personalSubmission.gradingStatus,
                  overallFeedbackFa: personalSubmission.overallFeedbackFa
                }
              : targetStudentId === 's-1'
              ? exam.studentResult
              : undefined;

            const isOwnTeacherExam = role === 'teacher' && exam.teacherId === currentTeacherId;
            const canDeleteThisExam = role === 'admin' || isOwnTeacherExam;

            return (
              <Card
                key={exam.id}
                className="hover:border-zinc-300 transition-all flex flex-col justify-between shadow-2xs bg-white/90"
              >
                <CardContent className="p-4 flex flex-col justify-between h-full space-y-3">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex flex-wrap items-center gap-1">
                        <Badge variant="neutral" className="text-[11px]">
                          {language === 'fa' ? exam.subjectNameFa : exam.subjectName}
                        </Badge>
                        {hasEssayQuestions && (
                          <Badge
                            variant="outline"
                            className="text-[10px] border-indigo-200 bg-indigo-50/70 text-indigo-700"
                          >
                            {language === 'fa' ? 'دارای تشریحی' : 'Essay'}
                          </Badge>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <Badge
                          variant={
                            exam.status === 'completed'
                              ? 'neutral'
                              : exam.status === 'ongoing'
                              ? 'warning'
                              : 'outline'
                          }
                          className="text-[10px]"
                        >
                          {exam.status === 'completed'
                            ? 'تکمیل شده'
                            : exam.status === 'ongoing'
                            ? 'در حال اجرا'
                            : 'برنامه‌ریزی شده'}
                        </Badge>
                        {canDeleteThisExam && (
                          <button
                            onClick={() => deleteExam(exam.id)}
                            className="p-1 rounded text-zinc-300 hover:text-rose-600 transition-colors"
                            title={language === 'fa' ? 'حذف آزمون' : 'Delete Exam'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <h3 className="text-xs font-bold text-zinc-900 leading-snug">
                      {language === 'fa' ? exam.titleFa : exam.title}
                    </h3>

                    <div className="mt-3 pt-2.5 border-t border-zinc-100 space-y-1.5 text-xs text-zinc-600">
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-400 text-[11px]">
                          {language === 'fa' ? 'کلاس و مقطع' : 'Class'}
                        </span>
                        <span className="font-medium text-zinc-800">
                          {language === 'fa' ? exam.classNameFa : exam.className}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-400 text-[11px]">
                          {language === 'fa' ? 'دبیر طراح' : 'Teacher'}
                        </span>
                        <span className="text-zinc-700 flex items-center gap-1">
                          {exam.teacherName}
                          {isOwnTeacherExam && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold">
                              شما
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-400 text-[11px]">
                          {language === 'fa' ? 'مدت زمان' : 'Duration'}
                        </span>
                        <span className="font-mono text-zinc-900 font-medium">
                          {exam.durationMinutes} دقیقه
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-400 text-[11px]">
                          {language === 'fa' ? 'تعداد سوالات' : 'Questions'}
                        </span>
                        <span className="text-zinc-700 font-medium">
                          {exam.questionsCount || exam.questions?.length || 0} سوال{' '}
                          {hasEssayQuestions ? '(تستی و تشریحی)' : 'تستی'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-zinc-400 text-[11px]">
                          {language === 'fa' ? 'بارم آزمون' : 'Total Score'}
                        </span>
                        <span className="text-zinc-700">
                          {exam.passingScore} از {exam.totalScore}
                        </span>
                      </div>

                      {canCreateExam && (
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-zinc-400 text-[11px]">
                            {language === 'fa' ? 'پاسخ‌نامه‌های ارسالی' : 'Submissions'}
                          </span>
                          <span className="text-[11px] font-medium text-zinc-800">
                            {submissionsForExam.length} دانش‌آموز
                            {pendingReviewsCount > 0 && (
                              <span className="text-amber-600 font-bold ms-1">
                                ({pendingReviewsCount} در انتظار تصحیح)
                              </span>
                            )}
                          </span>
                        </div>
                      )}

                      {visibleResult && !canCreateExam && (
                        <div className="pt-1.5 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-zinc-400 text-[11px]">
                              {language === 'fa' ? 'نتیجه کارنامه' : 'Result'}
                            </span>
                            {visibleResult.gradingStatus === 'pending_review' ? (
                              <Badge variant="warning" className="text-[10px]">
                                {language === 'fa'
                                  ? `تستی: ${visibleResult.score} (در انتظار تصحیح تشریحی)`
                                  : `Pending Essay Grading (${visibleResult.score})`}
                              </Badge>
                            ) : (
                              <span
                                className={`font-bold text-xs ${
                                  visibleResult.passed ? 'text-emerald-600' : 'text-rose-600'
                                }`}
                              >
                                {visibleResult.score} از {exam.totalScore} (
                                {visibleResult.passed ? 'قبول' : 'تجدید'})
                              </span>
                            )}
                          </div>
                          {visibleResult.overallFeedbackFa && (
                            <div className="p-2 rounded-lg bg-indigo-50/70 border border-indigo-100 text-[11px] text-indigo-950 flex items-start gap-1.5">
                              <MessageSquare className="w-3 h-3 text-indigo-600 shrink-0 mt-0.5" />
                              <span className="leading-snug">{visibleResult.overallFeedbackFa}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-zinc-100 space-y-1.5">
                    {canCreateExam && (
                      <Button
                        variant={pendingReviewsCount > 0 ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setGradingExam(exam)}
                        className={`w-full text-xs h-8 gap-1.5 ${
                          pendingReviewsCount > 0
                            ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                            : 'border-indigo-200 text-indigo-700 hover:bg-indigo-50'
                        }`}
                      >
                        <ClipboardCheck className="w-3.5 h-3.5" />
                        <span>
                          {language === 'fa'
                            ? pendingReviewsCount > 0
                              ? `بررسی پاسخ‌ها و نمره‌دهی (${pendingReviewsCount})`
                              : `بررسی پاسخ‌ها و نمره‌دهی (${submissionsForExam.length})`
                            : `Review & Grade (${submissionsForExam.length})`}
                        </span>
                      </Button>
                    )}

                    {isParentRole ? (
                      <div className="w-full text-center py-2 px-3 bg-zinc-50 rounded-lg border border-zinc-100 text-[11px] text-zinc-600 font-medium">
                        {visibleResult
                          ? visibleResult.gradingStatus === 'pending_review'
                            ? language === 'fa'
                              ? 'پاسخ‌نامه فرزند ارسال شده و در انتظار تصحیح دبیر است'
                              : 'Submitted — awaiting teacher grading'
                            : language === 'fa'
                            ? `نمره ثبت‌شده فرزند: ${visibleResult.score} از ${exam.totalScore}`
                            : `Child score: ${visibleResult.score} / ${exam.totalScore}`
                          : language === 'fa'
                          ? 'مشاهده والدین (شرکت در آزمون ویژه دانش‌آموز است)'
                          : 'Parent Read-Only View'}
                      </div>
                    ) : exam.status === 'completed' ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleStartExam(exam)}
                        className="w-full text-xs h-8"
                      >
                        {language === 'fa' ? 'مشاهده سوالات و شرکت تمرینی' : 'Review Questions'}
                      </Button>
                    ) : (
                      <Button
                        variant={canCreateExam ? 'outline' : 'default'}
                        size="sm"
                        onClick={() => handleStartExam(exam)}
                        className="w-full text-xs h-8 gap-1.5"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>
                          {canCreateExam
                            ? language === 'fa'
                              ? 'پیش‌نمایش و شرکت آزمایشی'
                              : 'Preview Exam'
                            : t.takeExam}
                        </span>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* TEACHER / ADMIN CREATE EXAM MODAL */}
      {canCreateExam && (
        <CreateExamModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
        />
      )}

      {/* TEACHER / ADMIN GRADING & SUBMISSION REVIEW MODAL */}
      {canCreateExam && (
        <ExamGradingModal
          isOpen={!!gradingExam}
          onClose={() => setGradingExam(null)}
          exam={gradingExam}
        />
      )}

      {/* ACTIVE EXAM RUNNER MODAL (Never mounted for Parents) */}
      {activeTakingExam && !isParentRole && (
        <div
          id="exam-runner-backdrop"
          className="fixed inset-0 z-50 bg-zinc-950/40 backdrop-blur-xs flex items-center justify-center p-3 md:p-6 animate-in fade-in duration-100"
        >
          <div
            id="exam-runner-modal"
            className="w-full max-w-2xl bg-white rounded-xl shadow-xl border border-zinc-200 overflow-hidden max-h-[90vh] flex flex-col"
          >
            {/* Exam Runner Header */}
            <div className="p-4 border-b border-zinc-100 flex items-center justify-between shrink-0 bg-zinc-50/50">
              <div>
                <h3 className="text-sm font-semibold text-zinc-900">
                  {language === 'fa' ? activeTakingExam.titleFa : activeTakingExam.title}
                </h3>
                <p className="text-[11px] text-zinc-400">
                  {language === 'fa' ? activeTakingExam.subjectNameFa : activeTakingExam.subjectName} •{' '}
                  {activeTakingExam.questions.length} سوال
                </p>
              </div>

              <div className="flex items-center gap-2">
                {!examResult && (
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-100 text-zinc-800 font-mono font-medium text-xs border border-zinc-200">
                    <Clock className="w-3.5 h-3.5 text-zinc-500" />
                    <span>{formatTimer(secondsRemaining)}</span>
                  </div>
                )}
                <button
                  onClick={() => setActiveTakingExam(null)}
                  className="p-1 rounded-md text-zinc-400 hover:text-zinc-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Questions List or Result View */}
            <div className="p-5 overflow-y-auto flex-1 space-y-4">
              {examResult ? (
                /* Instant Exam Score Card */
                <div className="p-6 text-center bg-zinc-50 rounded-lg border border-zinc-200/80 space-y-3">
                  <div
                    className={`w-12 h-12 rounded-full mx-auto flex items-center justify-center ${
                      examResult.gradingStatus === 'pending_review'
                        ? 'bg-amber-100 text-amber-700'
                        : examResult.passed
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {examResult.gradingStatus === 'pending_review' ? (
                      <Hourglass className="w-6 h-6" />
                    ) : (
                      <Award className="w-6 h-6" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-zinc-900">
                      {examResult.gradingStatus === 'pending_review'
                        ? language === 'fa'
                          ? 'پاسخ‌نامه ثبت شد و در انتظار نمره‌دهی دبیر است'
                          : 'Submitted — Pending Teacher Grading'
                        : examResult.passed
                        ? language === 'fa'
                          ? 'آزمون با موفقیت گذرانده شد'
                          : 'Congratulations! Passed'
                        : language === 'fa'
                        ? 'آزمون به حد نصاب قبولی نرسید'
                        : 'Passing score not met'}
                    </h3>
                    {examResult.gradingStatus === 'pending_review' ? (
                      <p className="text-xs text-zinc-600 mt-1.5 leading-relaxed max-w-md mx-auto">
                        {language === 'fa'
                          ? `نمره اولیه سوالات تستی شما (${examResult.score} نمره) ثبت شد. پاسخ‌های تشریحی شما برای بررسی و نمره‌دهی نهایی در اختیار دبیر محترم قرار گرفت.`
                          : `Objective score (${examResult.score}) recorded. Essay answers were sent to your teacher for final grading.`}
                      </p>
                    ) : (
                      <p className="text-xs text-zinc-500 mt-1">
                        نمره نهایی شما: {examResult.score} از {activeTakingExam.totalScore} (حد نصاب قبولی:{' '}
                        {activeTakingExam.passingScore})
                      </p>
                    )}
                  </div>

                  <div className="pt-2">
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => setActiveTakingExam(null)}
                    >
                      {language === 'fa' ? 'ثبت و بازگشت به سامانه' : 'Close and Return'}
                    </Button>
                  </div>
                </div>
              ) : (
                /* Question Paper */
                activeTakingExam.questions.map((q, qIdx) => {
                  const isEssay = q.type === 'essay' || q.type === 'short_answer';
                  return (
                    <div
                      key={q.id}
                      className={`p-4 rounded-lg border bg-white space-y-2.5 ${
                        isEssay ? 'border-indigo-200/80' : 'border-zinc-200/80'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          {isEssay && (
                            <Badge
                              variant="outline"
                              className="text-[10px] border-indigo-200 bg-indigo-50 text-indigo-700 gap-1"
                            >
                              <FileText className="w-3 h-3" />
                              {language === 'fa' ? 'سوال تشریحی' : 'Essay'}
                            </Badge>
                          )}
                          <h4 className="text-xs font-medium text-zinc-900 leading-relaxed">
                            <span className="font-mono text-zinc-400 me-1">{qIdx + 1}.</span>{' '}
                            {language === 'fa' ? q.questionFa : q.question}
                          </h4>
                        </div>
                        <Badge variant="outline" className="text-[10px] shrink-0">
                          {q.score} نمره
                        </Badge>
                      </div>

                      {isEssay ? (
                        <div className="pt-1 space-y-1.5">
                          <Textarea
                            value={typeof userAnswers[q.id] === 'string' ? (userAnswers[q.id] as string) : ''}
                            onChange={e => handleEssayChange(q.id, e.target.value)}
                            rows={4}
                            placeholder={
                              language === 'fa'
                                ? 'پاسخ تشریحی و مراحل حل خود را با دقت در این کادر بنویسید...'
                                : 'Write your complete descriptive answer here...'
                            }
                            className="text-xs bg-zinc-50/50 focus:bg-white"
                          />
                          <p className="text-[10px] text-zinc-400">
                            {language === 'fa'
                              ? 'پاسخ این سوال توسط دبیر بررسی و نمره‌دهی خواهد شد.'
                              : 'This answer will be reviewed and graded by your teacher.'}
                          </p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                          {((language === 'fa' ? q.optionsFa : q.options) || []).map((opt, optIdx) => {
                            const isSelected = userAnswers[q.id] === optIdx;
                            return (
                              <button
                                key={optIdx}
                                type="button"
                                onClick={() => handleSelectOption(q.id, optIdx)}
                                className={`p-2.5 rounded-lg border text-start text-xs transition-colors flex items-center gap-2 ${
                                  isSelected
                                    ? 'bg-zinc-900 text-white font-medium border-zinc-900'
                                    : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50'
                                }`}
                              >
                                <span
                                  className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-mono shrink-0 ${
                                    isSelected ? 'bg-white text-zinc-900' : 'bg-zinc-100 text-zinc-600'
                                  }`}
                                >
                                  {optIdx + 1}
                                </span>
                                <span>{opt}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Exam Runner Footer */}
            {!examResult && (
              <div className="p-3.5 bg-zinc-50 border-t border-zinc-100 flex items-center justify-between shrink-0">
                <span className="text-xs text-zinc-500 font-medium">
                  {answeredCount} از {activeTakingExam.questions.length} سوال پاسخ داده شده
                </span>
                <Button
                  size="sm"
                  onClick={handleSubmitAnswers}
                  className="gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{language === 'fa' ? 'ثبت نهایی پاسخ‌ها' : 'Submit Answers'}</span>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
