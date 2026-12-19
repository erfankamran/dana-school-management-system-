import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Exam, ExamSubmission } from '../../types';
import {
  X,
  CheckCircle2,
  XCircle,
  Clock,
  Award,
  FileText,
  UserCheck,
  MessageSquare,
  Sparkles,
  Users
} from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';

interface ExamGradingModalProps {
  isOpen: boolean;
  onClose: () => void;
  exam: Exam | null;
}

export const ExamGradingModal: React.FC<ExamGradingModalProps> = ({
  isOpen,
  onClose,
  exam
}) => {
  const { examSubmissions, gradeExamSubmission, language } = useApp();

  const submissions = exam
    ? examSubmissions.filter(s => s.examId === exam.id)
    : [];

  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string>('');
  const [questionScores, setQuestionScores] = useState<Record<string, number>>({});
  const [teacherFeedbacks, setTeacherFeedbacks] = useState<Record<string, string>>({});
  const [overallFeedbackFa, setOverallFeedbackFa] = useState<string>('');

  // Pick initial submission whenever exam or submissions list changes
  useEffect(() => {
    if (!isOpen || !exam) return;
    const stillExists = submissions.some(s => s.id === selectedSubmissionId);
    if (!stillExists) {
      const firstPending = submissions.find(s => s.gradingStatus === 'pending_review');
      setSelectedSubmissionId(firstPending?.id || submissions[0]?.id || '');
    }
  }, [isOpen, exam?.id, submissions.length]);

  const selectedSubmission: ExamSubmission | undefined =
    submissions.find(s => s.id === selectedSubmissionId) || submissions[0];

  // Hydrate editable score fields when selected submission changes
  useEffect(() => {
    if (!exam || !selectedSubmission) return;
    const initialScores: Record<string, number> = {};
    exam.questions.forEach(q => {
      if (selectedSubmission.questionScores && selectedSubmission.questionScores[q.id] !== undefined) {
        initialScores[q.id] = selectedSubmission.questionScores[q.id];
      } else if (q.type === 'essay' || q.type === 'short_answer') {
        initialScores[q.id] = 0;
      } else {
        const ans = selectedSubmission.answers[q.id];
        initialScores[q.id] = ans !== undefined && ans === q.correctAnswer ? q.score : 0;
      }
    });
    setQuestionScores(initialScores);
    setTeacherFeedbacks(selectedSubmission.teacherFeedbacks || {});
    setOverallFeedbackFa(selectedSubmission.overallFeedbackFa || '');
  }, [selectedSubmission?.id, exam?.id]);

  if (!isOpen || !exam) return null;

  const pendingCount = submissions.filter(s => s.gradingStatus === 'pending_review').length;

  const handleScoreChange = (qId: string, maxScore: number, rawVal: string) => {
    const parsed = Number(rawVal);
    if (Number.isNaN(parsed)) {
      setQuestionScores(prev => ({ ...prev, [qId]: 0 }));
      return;
    }
    const clamped = Math.max(0, Math.min(maxScore, parsed));
    setQuestionScores(prev => ({ ...prev, [qId]: clamped }));
  };

  // Live totals for selected submission
  let liveAutoScore = 0;
  let liveManualScore = 0;
  exam.questions.forEach(q => {
    const val = Number(questionScores[q.id] ?? 0);
    if (q.type === 'essay' || q.type === 'short_answer') {
      liveManualScore += val;
    } else {
      liveAutoScore += val;
    }
  });
  const liveTotalScore = +(liveAutoScore + liveManualScore).toFixed(2);
  const livePassed = liveTotalScore >= exam.passingScore;

  const handleSaveGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubmission) return;
    gradeExamSubmission(
      selectedSubmission.id,
      questionScores,
      overallFeedbackFa.trim() ||
        (livePassed
          ? 'پاسخ‌های تشریحی بررسی و با موفقیت تایید شد.'
          : 'پاسخ‌های تشریحی بررسی شد؛ نیازمند مرور بیشتر مباحث.'),
      teacherFeedbacks
    );
  };

  return (
    <div
      id="exam-grading-modal-backdrop"
      className="fixed inset-0 z-50 bg-zinc-950/45 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-5 animate-in fade-in duration-100"
    >
      <div
        id="exam-grading-modal"
        className="w-full max-w-5xl bg-white rounded-2xl shadow-2xl border border-zinc-200 overflow-hidden max-h-[92vh] flex flex-col"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/90 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-zinc-900">
                  {language === 'fa' ? 'بررسی پاسخ‌نامه‌ها و نمره‌دهی دبیر' : 'Review Submissions & Grading'}
                </h3>
                {pendingCount > 0 && (
                  <Badge variant="warning" className="text-[10px] font-semibold">
                    {pendingCount} {language === 'fa' ? 'در انتظار تصحیح' : 'Pending Review'}
                  </Badge>
                )}
              </div>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                {language === 'fa' ? exam.titleFa : exam.title} •{' '}
                {language === 'fa' ? exam.classNameFa : exam.className} •{' '}
                {language === 'fa' ? `حد نصاب قبولی: ${exam.passingScore} از ${exam.totalScore}` : `Pass: ${exam.passingScore}/${exam.totalScore}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {submissions.length === 0 ? (
          <div className="p-12 text-center space-y-3 flex-1 flex flex-col items-center justify-center">
            <div className="w-14 h-14 rounded-2xl bg-zinc-100 text-zinc-400 flex items-center justify-center">
              <Users className="w-7 h-7" />
            </div>
            <h4 className="text-sm font-bold text-zinc-800">
              {language === 'fa' ? 'هنوز پاسخ‌نامه‌ای ثبت نشده است' : 'No Submissions Yet'}
            </h4>
            <p className="text-xs text-zinc-500 max-w-md leading-relaxed">
              {language === 'fa'
                ? 'پس از شرکت دانش‌آموزان در این آزمون، پاسخ‌های تستی و تشریحی آن‌ها در این بخش برای بررسی و نمره‌دهی شما نمایش داده می‌شود.'
                : 'Student submissions and essay responses will appear here once students complete the exam.'}
            </p>
            <Button variant="outline" size="sm" onClick={onClose}>
              {language === 'fa' ? 'بستن' : 'Close'}
            </Button>
          </div>
        ) : (
          <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
            {/* Sidebar: Student Submissions */}
            <div className="w-full md:w-72 border-b md:border-b-0 md:border-e border-zinc-100 bg-zinc-50/50 p-3 overflow-y-auto max-h-48 md:max-h-none shrink-0 space-y-2">
              <div className="flex items-center justify-between px-1 pb-1">
                <span className="text-[11px] font-bold text-zinc-600">
                  {language === 'fa' ? `پاسخ‌نامه‌های ارسالی (${submissions.length})` : `Submissions (${submissions.length})`}
                </span>
              </div>

              {submissions.map(sub => {
                const isSelected = sub.id === selectedSubmission?.id;
                const isPending = sub.gradingStatus === 'pending_review';
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setSelectedSubmissionId(sub.id)}
                    className={`w-full text-start p-3 rounded-xl border transition-all space-y-1.5 ${
                      isSelected
                        ? 'bg-white border-indigo-500 ring-1 ring-indigo-500/30 shadow-xs'
                        : 'bg-white/70 border-zinc-200/80 hover:border-zinc-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-zinc-900 truncate">
                        {language === 'fa' ? sub.studentNameFa : sub.studentName}
                      </span>
                      <Badge
                        variant={isPending ? 'warning' : 'success'}
                        className="text-[9px] px-1.5 py-0 shrink-0"
                      >
                        {isPending
                          ? language === 'fa'
                            ? 'در انتظار'
                            : 'Pending'
                          : language === 'fa'
                          ? 'تصحیح‌شده'
                          : 'Graded'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-zinc-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {sub.submittedAt}
                      </span>
                      <span className="font-mono font-bold text-zinc-800">
                        {sub.totalScore} / {exam.totalScore}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Main Pane: Answer Sheet Inspection & Scoring */}
            {selectedSubmission && (
              <form onSubmit={handleSaveGrade} className="flex-1 flex flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
                  {/* Student Score Summary Strip */}
                  <div className="p-3.5 rounded-xl bg-gradient-to-l from-indigo-50/80 to-zinc-50 border border-indigo-100 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-white border border-indigo-100 text-indigo-700 flex items-center justify-center">
                        <UserCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-zinc-900">
                          {language === 'fa'
                            ? selectedSubmission.studentNameFa
                            : selectedSubmission.studentName}
                        </h4>
                        <p className="text-[11px] text-zinc-500">
                          {selectedSubmission.classNameFa} • {language === 'fa' ? 'زمان ثبت:' : 'Submitted:'}{' '}
                          {selectedSubmission.submittedAt}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <div className="px-2.5 py-1 rounded-lg bg-white border border-zinc-200/80">
                        <span className="text-zinc-500">{language === 'fa' ? 'تستی:' : 'Auto:'} </span>
                        <span className="font-mono font-bold text-zinc-900">{liveAutoScore}</span>
                      </div>
                      <div className="px-2.5 py-1 rounded-lg bg-white border border-zinc-200/80">
                        <span className="text-zinc-500">{language === 'fa' ? 'تشریحی:' : 'Essay:'} </span>
                        <span className="font-mono font-bold text-indigo-700">{liveManualScore}</span>
                      </div>
                      <div
                        className={`px-3 py-1 rounded-lg border font-bold flex items-center gap-1.5 ${
                          livePassed
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            : 'bg-rose-50 border-rose-200 text-rose-700'
                        }`}
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span className="font-mono">
                          {liveTotalScore} / {exam.totalScore}
                        </span>
                        <span className="text-[10px]">
                          ({livePassed ? (language === 'fa' ? 'قبول' : 'Pass') : language === 'fa' ? 'مردود' : 'Fail'})
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Individual Questions Review */}
                  <div className="space-y-3.5">
                    {exam.questions.map((q, idx) => {
                      const isEssay = q.type === 'essay' || q.type === 'short_answer';
                      const studentAns = selectedSubmission.answers[q.id];
                      const currentQScore = questionScores[q.id] ?? 0;

                      if (!isEssay) {
                        const opts = (language === 'fa' ? q.optionsFa : q.options) || [];
                        const selectedIdx = typeof studentAns === 'number' ? studentAns : -1;
                        const isCorrect = selectedIdx === q.correctAnswer;
                        const correctIdx = typeof q.correctAnswer === 'number' ? q.correctAnswer : -1;

                        return (
                          <div
                            key={q.id}
                            className="p-3.5 rounded-xl border border-zinc-200/80 bg-zinc-50/40 space-y-2"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-start gap-2">
                                <span className="w-5 h-5 rounded-full bg-zinc-200 text-zinc-700 text-[11px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                                  {idx + 1}
                                </span>
                                <p className="text-xs font-medium text-zinc-800 leading-relaxed">
                                  {language === 'fa' ? q.questionFa : q.question}
                                </p>
                              </div>
                              <Badge
                                variant={isCorrect ? 'success' : 'destructive'}
                                className="text-[10px] font-mono shrink-0 gap-1"
                              >
                                {isCorrect ? (
                                  <CheckCircle2 className="w-3 h-3" />
                                ) : (
                                  <XCircle className="w-3 h-3" />
                                )}
                                {currentQScore} / {q.score}
                              </Badge>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 ps-7 text-[11px]">
                              <div
                                className={`p-2 rounded-lg border ${
                                  isCorrect
                                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                                    : 'bg-rose-50/70 border-rose-200 text-rose-900'
                                }`}
                              >
                                <span className="text-zinc-500 block text-[10px]">
                                  {language === 'fa' ? 'پاسخ دانش‌آموز:' : 'Student Answer:'}
                                </span>
                                <span className="font-medium">
                                  {selectedIdx >= 0 && opts[selectedIdx]
                                    ? opts[selectedIdx]
                                    : language === 'fa'
                                    ? 'بدون پاسخ'
                                    : 'No answer'}
                                </span>
                              </div>
                              {!isCorrect && correctIdx >= 0 && opts[correctIdx] && (
                                <div className="p-2 rounded-lg border bg-emerald-50/50 border-emerald-200/80 text-emerald-900">
                                  <span className="text-emerald-700 block text-[10px]">
                                    {language === 'fa' ? 'پاسخ صحیح کلید:' : 'Correct Answer:'}
                                  </span>
                                  <span className="font-medium">{opts[correctIdx]}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      }

                      // Essay / Descriptive question block
                      const studentText =
                        typeof studentAns === 'string' ? studentAns.trim() : '';

                      return (
                        <div
                          key={q.id}
                          className="p-4 rounded-xl border-2 border-indigo-200/80 bg-white shadow-2xs space-y-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2">
                              <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                                {idx + 1}
                              </span>
                              <div>
                                <Badge variant="outline" className="text-[10px] border-indigo-200 text-indigo-700 bg-indigo-50/60 mb-1">
                                  {language === 'fa' ? 'سوال تشریحی • نیازمند نمره‌دهی دبیر' : 'Essay Question'}
                                </Badge>
                                <p className="text-xs sm:text-[13px] font-bold text-zinc-900 leading-relaxed">
                                  {language === 'fa' ? q.questionFa : q.question}
                                </p>
                              </div>
                            </div>

                            <Badge variant="neutral" className="text-[10px] font-mono shrink-0">
                              {language === 'fa' ? `بارم: ${q.score}` : `Max: ${q.score}`}
                            </Badge>
                          </div>

                          {/* Student's written answer */}
                          <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200/90 space-y-1">
                            <span className="text-[10px] font-semibold text-zinc-500 block">
                              {language === 'fa' ? 'پاسخ تشریحی نوشته شده توسط دانش‌آموز:' : "Student's Written Answer:"}
                            </span>
                            {studentText ? (
                              <p className="text-xs text-zinc-800 leading-relaxed whitespace-pre-wrap">
                                {studentText}
                              </p>
                            ) : (
                              <p className="text-xs text-rose-500 italic">
                                {language === 'fa' ? 'دانش‌آموز پاسخی برای این سوال ثبت نکرده است.' : 'No written answer submitted.'}
                              </p>
                            )}
                          </div>

                          {/* Optional sample answer key for teacher reference */}
                          {q.sampleAnswerFa && (
                            <div className="p-2.5 rounded-lg bg-amber-50/60 border border-amber-200/70 text-[11px] text-amber-950 flex items-start gap-2">
                              <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                              <div>
                                <span className="font-bold block text-[10px] text-amber-800">
                                  {language === 'fa' ? 'راهنمای تصحیح / پاسخ نمونه دبیر:' : 'Scoring Rubric / Sample Key:'}
                                </span>
                                <p className="leading-relaxed mt-0.5">{q.sampleAnswerFa}</p>
                              </div>
                            </div>
                          )}

                          {/* Score & Per-Question Feedback */}
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1 items-end">
                            <div className="sm:col-span-5 space-y-1.5">
                              <label className="text-[11px] font-bold text-zinc-700 block">
                                {language === 'fa' ? `نمره این سوال (۰ تا ${q.score}):` : `Score (0 - ${q.score}):`}
                              </label>
                              <div className="flex items-center gap-1.5">
                                <Input
                                  type="number"
                                  min={0}
                                  max={q.score}
                                  step={0.25}
                                  value={currentQScore}
                                  onChange={e => handleScoreChange(q.id, q.score, e.target.value)}
                                  className="h-8 w-20 text-xs font-mono font-bold text-center"
                                />
                                <button
                                  type="button"
                                  onClick={() => setQuestionScores(prev => ({ ...prev, [q.id]: 0 }))}
                                  className="px-2 h-8 rounded-md border border-zinc-200 text-[10px] text-zinc-600 hover:bg-zinc-100"
                                >
                                  ۰
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setQuestionScores(prev => ({
                                      ...prev,
                                      [q.id]: +(q.score / 2).toFixed(2)
                                    }))
                                  }
                                  className="px-2 h-8 rounded-md border border-zinc-200 text-[10px] text-zinc-600 hover:bg-zinc-100"
                                >
                                  {language === 'fa' ? 'نصف' : 'Half'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setQuestionScores(prev => ({ ...prev, [q.id]: q.score }))
                                  }
                                  className="px-2 h-8 rounded-md border border-emerald-200 bg-emerald-50 text-[10px] font-semibold text-emerald-700 hover:bg-emerald-100"
                                >
                                  {language === 'fa' ? 'بارم کامل' : 'Full'}
                                </button>
                              </div>
                            </div>

                            <div className="sm:col-span-7 space-y-1.5">
                              <label className="text-[11px] font-medium text-zinc-600 block">
                                {language === 'fa' ? 'توضیح یا اصلاحیه دبیر برای این سوال (اختیاری):' : 'Question Feedback (Optional):'}
                              </label>
                              <Input
                                value={teacherFeedbacks[q.id] || ''}
                                onChange={e =>
                                  setTeacherFeedbacks(prev => ({
                                    ...prev,
                                    [q.id]: e.target.value
                                  }))
                                }
                                placeholder={
                                  language === 'fa'
                                    ? 'مثال: فرمول شیب صحیح بود، جمع‌بندی نهایی عالی...'
                                    : 'Optional comment on this answer...'
                                }
                                className="h-8 text-xs"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Overall Teacher Feedback */}
                  <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/80 space-y-2">
                    <label className="text-xs font-bold text-zinc-800 flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
                      <span>
                        {language === 'fa'
                          ? 'بازخورد کلی دبیر (قابل مشاهده در کارنامه دانش‌آموز و ولی)'
                          : 'Overall Teacher Feedback'}
                      </span>
                    </label>
                    <Textarea
                      value={overallFeedbackFa}
                      onChange={e => setOverallFeedbackFa(e.target.value)}
                      rows={2}
                      placeholder={
                        language === 'fa'
                          ? 'نظر نهایی خود درباره تسلط دانش‌آموز بر مباحث و نکات اصلاحی را بنویسید...'
                          : 'Write overall feedback for the student...'
                      }
                      className="text-xs bg-white"
                    />
                  </div>
                </div>

                {/* Sticky Footer */}
                <div className="p-3.5 sm:p-4 border-t border-zinc-100 bg-zinc-50/90 flex flex-wrap items-center justify-between gap-3 shrink-0">
                  <div className="text-xs text-zinc-600">
                    <span>{language === 'fa' ? 'جمع نمره نهایی:' : 'Final Score:'} </span>
                    <span className="font-mono font-bold text-sm text-zinc-900">
                      {liveTotalScore}
                    </span>
                    <span className="text-zinc-400"> / {exam.totalScore}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={onClose}>
                      {language === 'fa' ? 'بستن' : 'Close'}
                    </Button>
                    <Button
                      type="submit"
                      size="sm"
                      className="gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        {language === 'fa'
                          ? 'ثبت نهایی نمره و ارسال به کارنامه'
                          : 'Finalize Score & Publish'}
                      </span>
                    </Button>
                  </div>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
