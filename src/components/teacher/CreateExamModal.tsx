import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Exam, ExamQuestion } from '../../types';
import {
  X,
  Plus,
  Trash2,
  HelpCircle,
  Clock,
  Calendar,
  BookOpen,
  CheckCircle2,
  Sparkles,
  Info,
  FileText
} from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';

interface CreateExamModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExamCreated?: (exam: Exam) => void;
}

interface DraftQuestion {
  questionFa: string;
  type: 'multiple_choice' | 'true_false' | 'short_answer' | 'essay';
  optionsFa: string[];
  correctAnswer: number | string;
  sampleAnswerFa?: string;
  score: number;
}

export const CreateExamModal: React.FC<CreateExamModalProps> = ({
  isOpen,
  onClose,
  onExamCreated
}) => {
  const {
    language,
    classes,
    subjects,
    teachers,
    currentTeacherId,
    currentTeacher,
    getTeacherClasses,
    getTeacherSubjects,
    role,
    addExam,
    showToast
  } = useApp();

  const isTeacherRole = role === 'teacher' && !!currentTeacher;
  const teacherScopedClasses = isTeacherRole ? getTeacherClasses(currentTeacher.id) : [];
  const teacherScopedSubjects = isTeacherRole ? getTeacherSubjects(currentTeacher.id) : [];
  const availableClasses = teacherScopedClasses.length > 0 ? teacherScopedClasses : classes;
  const availableSubjects = teacherScopedSubjects.length > 0 ? teacherScopedSubjects : subjects;

  // Basic Info Form State
  const [titleFa, setTitleFa] = useState('');
  const [selectedClassId, setSelectedClassId] = useState(
    availableClasses.length > 0 ? availableClasses[0].id : ''
  );
  const [selectedSubjectId, setSelectedSubjectId] = useState(
    availableSubjects.length > 0 ? availableSubjects[0].id : ''
  );
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split('T')[0];
  });
  const [startTime, setStartTime] = useState('10:00');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [passingScore, setPassingScore] = useState(12);

  // Questions Builder State
  const [questions, setQuestions] = useState<DraftQuestion[]>([
    {
      questionFa: 'مجموع زوایای داخلی یک پنج‌ضلعی محدب چند درجه است؟',
      type: 'multiple_choice',
      optionsFa: ['۳۶۰ درجه', '۵۴۰ درجه', '۷۲۰ درجه', '۱۸۰ درجه'],
      correctAnswer: 1,
      score: 5
    },
    {
      questionFa: 'در هر مثلث قائم‌الزاویه، مربع وتر برابر با مجموع مربعات دو ضلع دیگر است.',
      type: 'true_false',
      optionsFa: ['صحیح', 'غلط'],
      correctAnswer: 0,
      score: 5
    }
  ]);

  if (!isOpen) return null;

  // Teachers allowed: if role is teacher, limit to teacher's subjects/classes or use default
  const effectiveTeacherId = role === 'teacher' ? currentTeacherId : 't-1';
  const effectiveTeacher = teachers.find(t => t.id === effectiveTeacherId) || currentTeacher || teachers[0];

  const targetClass = availableClasses.find(c => c.id === selectedClassId) || availableClasses[0] || classes[0];
  const targetSubject = availableSubjects.find(s => s.id === selectedSubjectId) || availableSubjects[0] || subjects[0];

  const totalCalculatedScore = questions.reduce((acc, q) => acc + (Number(q.score) || 0), 0);

  // Question handlers
  const handleAddQuestion = (type: 'multiple_choice' | 'true_false' | 'essay') => {
    if (type === 'multiple_choice') {
      setQuestions(prev => [
        ...prev,
        {
          questionFa: '',
          type: 'multiple_choice',
          optionsFa: ['گزینه ۱', 'گزینه ۲', 'گزینه ۳', 'گزینه ۴'],
          correctAnswer: 0,
          score: 5
        }
      ]);
    } else if (type === 'true_false') {
      setQuestions(prev => [
        ...prev,
        {
          questionFa: '',
          type: 'true_false',
          optionsFa: ['صحیح', 'غلط'],
          correctAnswer: 0,
          score: 5
        }
      ]);
    } else {
      setQuestions(prev => [
        ...prev,
        {
          questionFa: '',
          type: 'essay',
          optionsFa: [],
          correctAnswer: '',
          sampleAnswerFa: '',
          score: 5
        }
      ]);
    }
  };

  const handleRemoveQuestion = (index: number) => {
    if (questions.length <= 1) {
      showToast(
        language === 'fa' ? 'خطا در حذف سوال' : 'Cannot Delete',
        language === 'fa' ? 'آزمون باید حداقل دارای یک سوال باشد.' : 'Exam must have at least 1 question.',
        'warning'
      );
      return;
    }
    setQuestions(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpdateQuestion = (index: number, field: keyof DraftQuestion, value: any) => {
    setQuestions(prev =>
      prev.map((q, i) => (i === index ? { ...q, [field]: value } : q))
    );
  };

  const handleUpdateOption = (qIndex: number, optIndex: number, val: string) => {
    setQuestions(prev =>
      prev.map((q, i) => {
        if (i !== qIndex) return q;
        const newOpts = [...q.optionsFa];
        newOpts[optIndex] = val;
        return { ...q, optionsFa: newOpts };
      })
    );
  };

  // Quick preset loader (e.g. for fast testing/demonstration)
  const handleLoadSampleTemplate = () => {
    setTitleFa('آزمون ترکیبی (تستی و تشریحی) ریاضی و هندسه تحلیلی');
    setQuestions([
      {
        questionFa: 'ریشه‌های معادله درجه دوم ۲x² - ۸x = ۰ کدام است؟',
        type: 'multiple_choice',
        optionsFa: ['x=۰ و x=۴', 'x=۲ و x=۴', 'x=-۴ و x=۰', 'x=۲ و x=-۲'],
        correctAnswer: 0,
        score: 5
      },
      {
        questionFa: 'شیب خط گذرنده از دو نقطه (۱,۲) و (۳,۶) برابر ۲ است.',
        type: 'true_false',
        optionsFa: ['صحیح', 'غلط'],
        correctAnswer: 0,
        score: 5
      },
      {
        questionFa: 'معادله خطی را بنویسید که از نقطه (۲, ۵) بگذرد و با خط y = ۳x - ۱ موازی باشد. مراحل حل را به طور کامل شرح دهید.',
        type: 'essay',
        optionsFa: [],
        correctAnswer: '',
        sampleAnswerFa: 'به دلیل موازی بودن، شیب خط برابر m=3 است. با جایگذاری نقطه (2,5) در رابطه y - 5 = 3(x - 2)، معادله y = 3x - 1 به دست می‌آید.',
        score: 10
      }
    ]);
    showToast(
      language === 'fa' ? 'قالب نمونه بارگذاری شد' : 'Template Loaded',
      language === 'fa' ? 'نمونه سوالات تستی و تشریحی ریاضی اعمال گردید.' : 'Sample mixed exam questions added.',
      'info'
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!titleFa.trim()) {
      showToast(
        language === 'fa' ? 'عنوان آزمون الزامی است' : 'Title is required',
        language === 'fa' ? 'لطفاً عنوانی مناسب برای آزمون وارد کنید.' : 'Please enter an exam title.',
        'warning'
      );
      return;
    }

    // Validate questions
    const emptyQ = questions.findIndex(q => !q.questionFa.trim());
    if (emptyQ !== -1) {
      showToast(
        language === 'fa' ? 'متن سوال خالی است' : 'Empty question text',
        language === 'fa' ? `لطفاً متن سوال شماره ${emptyQ + 1} را تکمیل نمایید.` : `Please enter text for question #${emptyQ + 1}.`,
        'warning'
      );
      return;
    }

    const formattedQuestions: ExamQuestion[] = questions.map((q, idx) => ({
      id: `q-${Date.now()}-${idx}`,
      question: q.questionFa,
      questionFa: q.questionFa,
      type: q.type,
      options: q.type === 'essay' || q.type === 'short_answer' ? undefined : q.optionsFa,
      optionsFa: q.type === 'essay' || q.type === 'short_answer' ? undefined : q.optionsFa,
      correctAnswer: q.correctAnswer,
      sampleAnswerFa: q.sampleAnswerFa?.trim() || undefined,
      score: Number(q.score) || 1
    }));

    const created = addExam({
      title: titleFa,
      titleFa: titleFa,
      subjectId: targetSubject.id,
      subjectName: targetSubject.name,
      subjectNameFa: targetSubject.nameFa,
      classId: targetClass.id,
      className: targetClass.name,
      classNameFa: targetClass.nameFa,
      teacherId: effectiveTeacher.id,
      teacherName: effectiveTeacher.nameFa || effectiveTeacher.name,
      date,
      startTime,
      durationMinutes: Number(durationMinutes) || 30,
      passingScore: Number(passingScore) || 10,
      status: 'upcoming',
      questions: formattedQuestions
    });

    if (onExamCreated) {
      onExamCreated(created);
    }

    onClose();
  };

  return (
    <div
      id="create-exam-modal-backdrop"
      className="fixed inset-0 z-50 bg-zinc-950/40 backdrop-blur-xs flex items-center justify-center p-3 md:p-6 animate-in fade-in duration-100"
    >
      <div
        id="create-exam-modal"
        className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-zinc-200 overflow-hidden max-h-[92vh] flex flex-col"
      >
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/80 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-zinc-900 text-white flex items-center justify-center shadow-xs">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-zinc-900">
                {language === 'fa' ? 'طراحی و ساخت آزمون آنلاین جدید' : 'Create & Design New Online Exam'}
              </h3>
              <p className="text-[11px] text-zinc-500">
                {language === 'fa'
                  ? `دبیر محترم: ${effectiveTeacher.nameFa || effectiveTeacher.name} • ثبت سوالات تستی، صحیح/غلط و تشریحی`
                  : `Instructor: ${effectiveTeacher.name} • Multiple choice, true/false & essay questions`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleLoadSampleTemplate}
              className="text-xs h-8 gap-1 hidden sm:flex text-zinc-600 hover:text-zinc-900"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>{language === 'fa' ? 'بارگذاری نمونه' : 'Load Sample'}</span>
            </Button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Form Scrollable Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Section 1: Exam General Details */}
          <div className="space-y-4 bg-zinc-50/50 p-4 rounded-xl border border-zinc-200/80">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-800 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-zinc-500" />
                {language === 'fa' ? '۱. مشخصات پایه آزمون' : '1. Exam Basic Info'}
              </span>
              <span className="text-[11px] text-zinc-400">
                {language === 'fa' ? 'فیلدهای دارای ستاره الزامی هستند' : '* required'}
              </span>
            </div>

            {/* Title */}
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                {language === 'fa' ? 'عنوان آزمون *' : 'Exam Title *'}
              </label>
              <Input
                value={titleFa}
                onChange={e => setTitleFa(e.target.value)}
                placeholder={
                  language === 'fa'
                    ? 'مثال: آزمون مستمر فصل ۳ ریاضی و هندسه'
                    : 'e.g. Chapter 3 Geometry Midterm Exam'
                }
                className="h-9 text-xs"
                required
              />
            </div>

            {/* Class & Subject Select */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  {language === 'fa' ? 'کلاس هدف *' : 'Target Class *'}
                </label>
                <select
                  value={targetClass?.id || selectedClassId}
                  onChange={e => setSelectedClassId(e.target.value)}
                  className="w-full h-9 rounded-md border border-zinc-200 bg-white px-3 text-xs text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-950"
                >
                  {availableClasses.map(c => (
                    <option key={c.id} value={c.id}>
                      {language === 'fa' ? c.nameFa : c.name} (پایه {c.grade})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  {language === 'fa' ? 'درس / سرفصل *' : 'Subject *'}
                </label>
                <select
                  value={targetSubject?.id || selectedSubjectId}
                  onChange={e => setSelectedSubjectId(e.target.value)}
                  className="w-full h-9 rounded-md border border-zinc-200 bg-white px-3 text-xs text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-950"
                >
                  {availableSubjects.map(s => (
                    <option key={s.id} value={s.id}>
                      {language === 'fa' ? s.nameFa : s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Timing & Scoring */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  {language === 'fa' ? 'تاریخ برگزاری' : 'Exam Date'}
                </label>
                <Input
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  {language === 'fa' ? 'ساعت شروع' : 'Start Time'}
                </label>
                <Input
                  type="time"
                  value={startTime}
                  onChange={e => setStartTime(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  {language === 'fa' ? 'مدت زمان (دقیقه)' : 'Duration (mins)'}
                </label>
                <Input
                  type="number"
                  min="5"
                  max="180"
                  value={durationMinutes}
                  onChange={e => setDurationMinutes(Number(e.target.value))}
                  className="h-9 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  {language === 'fa' ? 'حد نصاب قبولی' : 'Passing Score'}
                </label>
                <Input
                  type="number"
                  min="1"
                  max={totalCalculatedScore || 20}
                  value={passingScore}
                  onChange={e => setPassingScore(Number(e.target.value))}
                  className="h-9 text-xs font-mono"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Questions Builder */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-100 pb-3">
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-zinc-900 flex items-center gap-1.5">
                  <span>{language === 'fa' ? '۲. سوالات و کلید پاسخ آزمون' : '2. Questions & Answer Key'}</span>
                  <Badge variant="neutral" className="text-[10px] font-mono font-bold">
                    {questions.length} سوال
                  </Badge>
                  <Badge variant="outline" className="text-[10px] font-mono text-zinc-600">
                    مجموع بارم: {totalCalculatedScore} نمره
                  </Badge>
                </h4>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  {language === 'fa'
                    ? 'سوالات تستی به صورت خودکار تصحیح می‌شوند و سوالات تشریحی برای بررسی و نمره‌دهی شما ذخیره می‌گردند.'
                    : 'Objective questions auto-grade; essay questions are saved for teacher review and grading.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-center">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleAddQuestion('multiple_choice')}
                  className="h-7 text-xs gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>{language === 'fa' ? '۴گزینه‌ای' : '+ Multiple Choice'}</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleAddQuestion('true_false')}
                  className="h-7 text-xs gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>{language === 'fa' ? 'صحیح/غلط' : '+ True/False'}</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleAddQuestion('essay')}
                  className="h-7 text-xs gap-1 border-indigo-200 bg-indigo-50/70 text-indigo-700 hover:bg-indigo-100"
                >
                  <FileText className="w-3 h-3" />
                  <span>{language === 'fa' ? 'افزودن سوال تشریحی' : '+ Essay'}</span>
                </Button>
              </div>
            </div>

            {/* Questions List */}
            <div className="space-y-4">
              {questions.map((q, qIndex) => (
                <div
                  key={qIndex}
                  className={`p-4 rounded-xl border bg-white shadow-2xs space-y-3 relative group ${
                    q.type === 'essay' || q.type === 'short_answer'
                      ? 'border-indigo-200/90'
                      : 'border-zinc-200'
                  }`}
                >
                  {/* Question Header & Score */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-6 h-6 rounded-full text-white text-xs font-mono font-bold flex items-center justify-center ${
                          q.type === 'essay' || q.type === 'short_answer'
                            ? 'bg-indigo-600'
                            : 'bg-zinc-900'
                        }`}
                      >
                        {qIndex + 1}
                      </span>
                      <Badge
                        variant="outline"
                        className={`text-[10px] ${
                          q.type === 'essay' || q.type === 'short_answer'
                            ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                            : ''
                        }`}
                      >
                        {q.type === 'multiple_choice'
                          ? 'چهارگزینه‌ای'
                          : q.type === 'true_false'
                          ? 'صحیح / غلط'
                          : 'تشریحی (نمره‌دهی توسط دبیر)'}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 text-xs text-zinc-600">
                        <span>بارم:</span>
                        <input
                          type="number"
                          min="1"
                          max="20"
                          value={q.score}
                          onChange={e =>
                            handleUpdateQuestion(qIndex, 'score', Number(e.target.value))
                          }
                          className="w-12 h-7 rounded border border-zinc-200 text-center font-mono text-xs"
                        />
                        <span className="text-zinc-400 text-[10px]">نمره</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveQuestion(qIndex)}
                        className="p-1 rounded text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title={language === 'fa' ? 'حذف سوال' : 'Delete Question'}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Question Text */}
                  <div>
                    <Input
                      value={q.questionFa}
                      onChange={e =>
                        handleUpdateQuestion(qIndex, 'questionFa', e.target.value)
                      }
                      placeholder={
                        language === 'fa'
                          ? `صورت سوال شماره ${qIndex + 1} را وارد کنید...`
                          : `Question #${qIndex + 1} text...`
                      }
                      className="h-8 text-xs font-medium"
                      required
                    />
                  </div>

                  {/* Options & Key Selection OR Essay Rubric */}
                  {q.type === 'essay' || q.type === 'short_answer' ? (
                    <div className="space-y-2 pt-1">
                      <div className="p-2.5 rounded-lg bg-indigo-50/50 border border-indigo-100 text-[11px] text-indigo-900 flex items-center gap-2">
                        <FileText className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        <span>
                          {language === 'fa'
                            ? 'این سوال به صورت تشریحی در آزمون نمایش داده می‌شود و دانش‌آموز پاسخ خود را تایپ خواهد کرد.'
                            : 'Students will receive a multi-line text area to write their descriptive answer.'}
                        </span>
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-zinc-600 mb-1">
                          {language === 'fa'
                            ? 'پاسخ نمونه / راهنمای تصحیح برای دبیر (اختیاری):'
                            : 'Sample Answer / Grading Rubric (Optional):'}
                        </label>
                        <Textarea
                          value={q.sampleAnswerFa || ''}
                          onChange={e =>
                            handleUpdateQuestion(qIndex, 'sampleAnswerFa', e.target.value)
                          }
                          rows={2}
                          placeholder={
                            language === 'fa'
                              ? 'نکات کلیدی یا مراحل حل مورد انتظار برای تصحیح سریع‌تر...'
                              : 'Key points or expected solution steps...'
                          }
                          className="text-xs"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[11px] font-medium text-zinc-500 block">
                        {language === 'fa'
                          ? 'گزینه‌ها (برای تعیین پاسخ صحیح روی دایره کنار آن کلیک کنید):'
                          : 'Options (click radio to set as correct answer):'}
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.optionsFa.map((opt, optIndex) => {
                          const isCorrect = q.correctAnswer === optIndex;
                          return (
                            <div
                              key={optIndex}
                              className={`flex items-center gap-2 p-2 rounded-lg border transition-all ${
                                isCorrect
                                  ? 'border-emerald-500 bg-emerald-50/50'
                                  : 'border-zinc-200 bg-zinc-50/60'
                              }`}
                            >
                              <input
                                type="radio"
                                name={`correct-key-${qIndex}`}
                                checked={isCorrect}
                                onChange={() =>
                                  handleUpdateQuestion(qIndex, 'correctAnswer', optIndex)
                                }
                                className="accent-emerald-600 w-4 h-4 cursor-pointer"
                                title="تعیین به عنوان پاسخ صحیح"
                              />
                              <input
                                type="text"
                                value={opt}
                                onChange={e =>
                                  handleUpdateOption(qIndex, optIndex, e.target.value)
                                }
                                className="flex-1 bg-transparent text-xs text-zinc-800 focus:outline-none border-b border-transparent focus:border-zinc-300"
                                placeholder={`گزینه ${optIndex + 1}`}
                                required
                              />
                              {isCorrect && (
                                <Badge variant="success" className="text-[9px] py-0 px-1.5 shrink-0">
                                  کلید آزمون
                                </Badge>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Quick Notice Tip */}
          <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-xl flex items-start gap-2.5 text-xs text-blue-900">
            <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed text-[11px]">
              {language === 'fa'
                ? 'پس از ایجاد، این آزمون در پیشخوان دانش‌آموزان کلاس هدف با شمارش معکوس زمان‌دار فعال خواهد شد و پس از پایان، کارنامه و نمرات به صورت خودکار به لیست نمرات و پیام‌های اولیا اضافه می‌شود.'
                : 'Once created, this exam will appear on the targeted students portal with timer countdown and automated scoring.'}
            </p>
          </div>

          {/* Modal Footer Controls */}
          <div className="pt-3 border-t border-zinc-100 flex items-center justify-between shrink-0">
            <div className="text-xs text-zinc-500">
              <span>{language === 'fa' ? 'جمع کل نمرات:' : 'Total:'} </span>
              <span className="font-bold text-zinc-900 font-mono">{totalCalculatedScore}</span>
              <span className="text-zinc-400"> / ۲۰</span>
            </div>

            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="sm" onClick={onClose}>
                {language === 'fa' ? 'انصراف' : 'Cancel'}
              </Button>
              <Button type="submit" variant="default" size="sm" className="gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{language === 'fa' ? 'ثبت و انتشار آزمون' : 'Publish Exam'}</span>
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
