import React, { useState, useEffect } from 'react';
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
  Filter,
  Users,
  CheckCircle2,
  BookOpen
} from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { CreateExamModal } from '../teacher/CreateExamModal';

export const OnlineExamsView: React.FC = () => {
  const { role, exams, submitExam, deleteExam, language, t } = useApp();

  // Create Exam Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'upcoming' | 'ongoing' | 'completed'>('all');

  // Active exam in test-taking mode
  const [activeTakingExam, setActiveTakingExam] = useState<Exam | null>(null);
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [examResult, setExamResult] = useState<{ score: number; passed: boolean } | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(30 * 60);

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

  const handleSubmitAnswers = () => {
    if (!activeTakingExam) return;
    const result = submitExam(activeTakingExam.id, userAnswers);
    setExamResult(result);
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const canCreateExam = role === 'teacher' || role === 'admin';

  // Filter exams
  const filteredExams = exams.filter(exam => {
    const matchesSearch =
      exam.titleFa.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exam.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exam.subjectNameFa.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exam.classNameFa.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'all' || exam.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div id="online-exams-view" className="space-y-5">
      {/* Exams list header with Create Exam Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1 border-b border-zinc-100">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900">
              {t.exams}
            </h2>
            <Badge variant="neutral" className="font-mono text-[11px]">
              {exams.length} {language === 'fa' ? 'آزمون' : 'Exams'}
            </Badge>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            {language === 'fa'
              ? 'سامانه هوشمند طراحی و برگزاری آزمون‌های تستی، زمان‌دار با تصحیح خودکار و صدور آنی کارنامه'
              : 'Smart online exam engine with instant auto-grading, questions builder, and timed mode.'}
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
          {filteredExams.map(exam => (
            <Card
              key={exam.id}
              className="hover:border-zinc-300 transition-all flex flex-col justify-between shadow-2xs bg-white/90"
            >
              <CardContent className="p-4 flex flex-col justify-between h-full space-y-3">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <Badge variant="neutral" className="text-[11px]">
                      {language === 'fa' ? exam.subjectNameFa : exam.subjectName}
                    </Badge>
                    <div className="flex items-center gap-1">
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
                      {canCreateExam && (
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
                      <span className="text-zinc-700">
                        {exam.teacherName}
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
                        {exam.questionsCount || exam.questions?.length || 0} سوال تستی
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
                    {exam.studentResult && (
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-zinc-400 text-[11px]">
                          {language === 'fa' ? 'نتیجه کارنامه' : 'Result'}
                        </span>
                        <span
                          className={`font-bold text-xs ${
                            exam.studentResult.passed ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {exam.studentResult.score} از {exam.totalScore} (
                          {exam.studentResult.passed ? 'قبول' : 'تجدید'})
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-zinc-100">
                  {exam.status === 'completed' ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleStartExam(exam)}
                      className="w-full text-xs h-8"
                    >
                      {language === 'fa' ? 'مشاهده سوالات و کلید آزمون' : 'Review Questions'}
                    </Button>
                  ) : (
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => handleStartExam(exam)}
                      className="w-full text-xs h-8 gap-1.5"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>{t.takeExam}</span>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* TEACHER CREATE EXAM MODAL */}
      <CreateExamModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />

      {/* ACTIVE EXAM RUNNER MODAL */}
      {activeTakingExam && (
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
                  {activeTakingExam.questionsCount} سوال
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
                      examResult.passed ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-zinc-900">
                      {examResult.passed
                        ? language === 'fa'
                          ? 'آزمون با موفقیت گذرانده شد'
                          : 'Congratulations! Passed'
                        : language === 'fa'
                        ? 'آزمون به حد نصاب قبولی نرسید'
                        : 'Passing score not met'}
                    </h3>
                    <p className="text-xs text-zinc-500 mt-1">
                      نمره نهایی شما: {examResult.score} از {activeTakingExam.totalScore} (حد نصاب قبولی:{' '}
                      {activeTakingExam.passingScore})
                    </p>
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
                activeTakingExam.questions.map((q, qIdx) => (
                  <div
                    key={q.id}
                    className="p-4 rounded-lg border border-zinc-200/80 bg-white space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="text-xs font-medium text-zinc-900 leading-relaxed">
                        <span className="font-mono text-zinc-400 me-1">{qIdx + 1}.</span>{' '}
                        {language === 'fa' ? q.questionFa : q.question}
                      </h4>
                      <Badge variant="outline" className="text-[10px] shrink-0">
                        {q.score} نمره
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {((language === 'fa' ? q.optionsFa : q.options) || []).map((opt, optIdx) => {
                        const isSelected = userAnswers[q.id] === optIdx;
                        return (
                          <button
                            key={optIdx}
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
                  </div>
                ))
              )}
            </div>

            {/* Exam Runner Footer */}
            {!examResult && (
              <div className="p-3.5 bg-zinc-50 border-t border-zinc-100 flex items-center justify-between shrink-0">
                <span className="text-xs text-zinc-500 font-medium">
                  {Object.keys(userAnswers).length} از {activeTakingExam.questionsCount} سوال پاسخ داده شده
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
