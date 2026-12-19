import {
  ClassRoom,
  Exam,
  ExamSubmission,
  GradeItem,
  Student,
  Subject,
  Teacher
} from '../types';

export const computeStudentAverage = (
  studentId: string,
  allGrades: GradeItem[],
  fallbackAverage = 0
): number => {
  let sum = 0;
  let count = 0;
  for (let i = 0; i < allGrades.length; i++) {
    if (allGrades[i].studentId === studentId) {
      sum += allGrades[i].score;
      count++;
    }
  }
  return count > 0 ? +(sum / count).toFixed(2) : fallbackAverage;
};

export interface TeacherScopeMaps {
  subjectsByTeacher: Map<string, Subject[]>;
  classesByTeacher: Map<string, ClassRoom[]>;
}

export const buildTeacherScopeMaps = (
  teachers: Teacher[],
  subjects: Subject[],
  classes: ClassRoom[]
): TeacherScopeMaps => {
  const subjectsByTeacher = new Map<string, Subject[]>();
  const classesByTeacher = new Map<string, ClassRoom[]>();

  for (const teacher of teachers) {
    const tId = teacher.id;
    const tSubjectIds = new Set(teacher.subjectIds || []);
    const tSubjects = subjects.filter(
      s =>
        s.teacherId === tId ||
        (teacher.nameFa && s.teacherNameFa === teacher.nameFa) ||
        tSubjectIds.has(s.id)
    );
    subjectsByTeacher.set(tId, tSubjects);

    const tClassIds = new Set(teacher.classIds || []);
    const subjectClassIds = new Set<string>();
    const subjectGrades = new Set<number>();

    for (const sub of tSubjects) {
      subjectGrades.add(sub.grade);
      if (sub.assignedClassIds) {
        for (const cid of sub.assignedClassIds) {
          subjectClassIds.add(cid);
        }
      }
    }

    const tClasses = classes.filter(
      c =>
        c.homeroomTeacherId === tId ||
        tClassIds.has(c.id) ||
        subjectClassIds.has(c.id) ||
        subjectGrades.has(c.grade)
    );
    classesByTeacher.set(tId, tClasses);
  }

  return { subjectsByTeacher, classesByTeacher };
};

export const evaluateExamSubmission = (
  exam: Exam,
  userAnswers: Record<string, number | string>,
  student: Student,
  submittedAt: string
): {
  submission: ExamSubmission;
  autoScore: number;
  passed: boolean;
  gradingStatus: 'auto_graded' | 'pending_review';
  hasEssayQuestions: boolean;
} => {
  let autoScore = 0;
  const questionScores: Record<string, number> = {};
  let hasEssayQuestions = false;

  for (const q of exam.questions) {
    const userAns = userAnswers[q.id];
    if (q.type === 'essay' || q.type === 'short_answer') {
      hasEssayQuestions = true;
      questionScores[q.id] = 0;
    } else if (userAns !== undefined && userAns === q.correctAnswer) {
      autoScore += q.score;
      questionScores[q.id] = q.score;
    } else {
      questionScores[q.id] = 0;
    }
  }

  const gradingStatus: 'auto_graded' | 'pending_review' = hasEssayQuestions
    ? 'pending_review'
    : 'auto_graded';
  const passed = !hasEssayQuestions && autoScore >= exam.passingScore;

  const submission: ExamSubmission = {
    id: `subm-${Date.now()}`,
    examId: exam.id,
    studentId: student.id,
    studentName: student.name,
    studentNameFa: student.nameFa,
    classNameFa: student.classNameFa,
    submittedAt,
    answers: { ...userAnswers },
    questionScores,
    autoScore,
    manualScore: 0,
    totalScore: autoScore,
    passed,
    gradingStatus
  };

  return { submission, autoScore, passed, gradingStatus, hasEssayQuestions };
};

export const calculateGradedSubmission = (
  submission: ExamSubmission,
  exam: Exam,
  questionScores: Record<string, number>,
  overallFeedbackFa: string,
  teacherFeedbacks?: Record<string, string>
): {
  updatedSubmission: ExamSubmission;
  totalScore: number;
  passed: boolean;
  gradeItem: Omit<GradeItem, 'id'>;
} => {
  let autoScore = 0;
  let manualScore = 0;

  for (const q of exam.questions) {
    const rawScore = Number(questionScores[q.id] ?? 0);
    const boundedScore = Math.max(0, Math.min(q.score, Number.isFinite(rawScore) ? rawScore : 0));
    if (q.type === 'essay' || q.type === 'short_answer') {
      manualScore += boundedScore;
    } else {
      autoScore += boundedScore;
    }
  }

  const totalScore = +(autoScore + manualScore).toFixed(2);
  const passed = totalScore >= exam.passingScore;

  const updatedSubmission: ExamSubmission = {
    ...submission,
    questionScores,
    teacherFeedbacks,
    overallFeedbackFa,
    autoScore,
    manualScore,
    totalScore,
    passed,
    gradingStatus: 'graded'
  };

  const normalizedScore =
    exam.totalScore > 0 ? +((totalScore / exam.totalScore) * 20).toFixed(2) : totalScore;

  const gradeItem: Omit<GradeItem, 'id'> = {
    studentId: submission.studentId,
    studentName: submission.studentName,
    studentNameFa: submission.studentNameFa,
    subjectId: exam.subjectId,
    subjectName: exam.subjectName,
    subjectNameFa: exam.subjectNameFa,
    classId: exam.classId,
    type: 'quiz',
    score: normalizedScore,
    maxScore: 20,
    date: new Date().toISOString().split('T')[0],
    teacherId: exam.teacherId,
    teacherName: exam.teacherName,
    feedback: overallFeedbackFa || 'تصحیح آزمون تشریحی و تستی توسط دبیر',
    feedbackFa: overallFeedbackFa || 'تصحیح آزمون تشریحی و تستی توسط دبیر'
  };

  return { updatedSubmission, totalScore, passed, gradeItem };
};
