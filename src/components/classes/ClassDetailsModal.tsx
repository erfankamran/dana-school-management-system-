import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ClassRoom, Student } from '../../types';
import { Dialog, DialogClose } from '../ui/dialog';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Avatar } from '../ui/avatar';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/tabs';
import { Input } from '../ui/input';
import {
  Users,
  BookOpen,
  GraduationCap,
  Calendar,
  Clock,
  MapPin,
  Award,
  Edit,
  UserPlus,
  Trash2,
  CheckCircle2,
  TrendingUp,
  FileText,
  DoorOpen,
  UserCheck,
  Zap,
  Printer
} from 'lucide-react';
import { QuickAttendanceModal } from './QuickAttendanceModal';
import { QuickGradingModal } from './QuickGradingModal';
import { PrintExportModal } from '../common/PrintExportModal';
import { StudentCvModal } from '../students/StudentCvModal';

interface ClassDetailsModalProps {
  classItem: ClassRoom | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (classItem: ClassRoom) => void;
}

export const ClassDetailsModal: React.FC<ClassDetailsModalProps> = ({
  classItem,
  open,
  onOpenChange,
  onEdit
}) => {
  const {
    role,
    students,
    teachers,
    subjects,
    timetable,
    assignments,
    addStudentToClass,
    removeStudentFromClass
  } = useApp();

  const isAdmin = role === 'admin';
  const canStaffAct = role === 'admin' || role === 'teacher';

  const [activeTabName, setActiveTabName] = useState(canStaffAct ? 'students' : 'subjects');
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [selectedStudentToAdd, setSelectedStudentToAdd] = useState('');
  const [studentSearch, setStudentSearch] = useState('');

  // Modals
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [isGradingModalOpen, setIsGradingModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [selectedStudentForCv, setSelectedStudentForCv] = useState<Student | null>(null);

  if (!classItem) return null;

  // Filter students in this class
  const classStudents = students.filter(s => s.classId === classItem.id);

  // Filter students NOT in this class (for adding)
  const availableStudentsToAdd = students.filter(s => s.classId !== classItem.id);

  // Find homeroom teacher
  const homeroomTeacher = teachers.find(t => t.id === classItem.homeroomTeacherId);

  // Find subjects for this class
  const classSubjects = subjects.filter(
    s => s.grade === classItem.grade || s.assignedClassIds?.includes(classItem.id)
  );

  // Find timetable slots for this class
  const classSlots = timetable.filter(
    s => s.classId === classItem.id || s.classNameFa === classItem.nameFa
  );

  // Find assignments for this class
  const classAssignments = assignments.filter(
    a => a.classId === classItem.id || a.classNameFa === classItem.nameFa
  );

  const days: Array<{ key: string; label: string }> = [
    { key: 'Saturday', label: 'شنبه' },
    { key: 'Sunday', label: 'یک‌شنبه' },
    { key: 'Monday', label: 'دوشنبه' },
    { key: 'Tuesday', label: 'سه‌شنبه' },
    { key: 'Wednesday', label: 'چهارشنبه' }
  ];

  const handleAddStudent = () => {
    if (!selectedStudentToAdd) return;
    addStudentToClass(classItem.id, selectedStudentToAdd);
    setSelectedStudentToAdd('');
    setIsAddStudentOpen(false);
  };

  const capacityPercent = Math.min(
    100,
    Math.round((classStudents.length / (classItem.capacity || 30)) * 100)
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange} size="person-centric">
      <div className="relative flex flex-col h-full bg-zinc-50/40">
        <DialogClose onClose={() => onOpenChange(false)} className="z-20 top-4 end-4" />

        {/* 1. Header Banner */}
        <div className="bg-white border-b border-zinc-200/80 p-6 sm:p-7 shrink-0">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-zinc-900 text-white flex items-center justify-center font-bold text-sm">
                  {classItem.grade}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-zinc-900 tracking-tight">
                  {classItem.nameFa}
                </h2>
                <Badge variant="outline" className="text-xs font-mono">
                  اتاق {classItem.roomNumber}
                </Badge>
                <Badge
                  variant={classItem.status === 'active' ? 'success' : 'neutral'}
                  className="text-[11px]"
                >
                  {classItem.status === 'active' ? 'کلاس فعال سال تحصیلی جاری' : 'آرشیو شده'}
                </Badge>
              </div>

              <p className="text-xs text-zinc-600 flex items-center gap-2 flex-wrap">
                <span className="font-medium text-zinc-800">
                  رشته: {classItem.majorFa || classItem.major || 'عمومی'}
                </span>
                <span className="text-zinc-300">•</span>
                <span>سال تحصیلی: {classItem.academicYear || '۱۴۰۴–۱۴۰۵'}</span>
                <span className="text-zinc-300">•</span>
                <span className="flex items-center gap-1.5 text-zinc-700">
                  <UserCheck className="w-3.5 h-3.5 text-zinc-400" />
                  <span>دبیر راهنما: </span>
                  <span className="font-semibold text-zinc-900">
                    {homeroomTeacher ? homeroomTeacher.nameFa : classItem.homeroomTeacherNameFa || 'نامشخص'}
                  </span>
                </span>
              </p>
            </div>

            {/* Quick Actions (Scoped by Role) */}
            {canStaffAct && (
              <div className="flex flex-wrap items-center gap-2 self-start md:self-center shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsAttendanceModalOpen(true)}
                  className="text-xs gap-1.5 bg-zinc-50 border-zinc-200 hover:bg-zinc-100 text-zinc-900"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  <span>حضور و غیاب</span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsGradingModalOpen(true)}
                  className="text-xs gap-1.5 bg-zinc-50 border-zinc-200 hover:bg-zinc-100 text-zinc-900"
                >
                  <Award className="w-3.5 h-3.5 text-emerald-600" />
                  <span>نمره‌دهی</span>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsPrintModalOpen(true)}
                  className="text-xs gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>چاپ و اکسل</span>
                </Button>

                {isAdmin && (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsAddStudentOpen(true)}
                      className="text-xs gap-1.5"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>افزودن دانش‌آموز</span>
                    </Button>

                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => {
                        onOpenChange(false);
                        onEdit(classItem);
                      }}
                      className="text-xs gap-1.5 bg-zinc-900 text-white"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>ویرایش کلاس</span>
                    </Button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-4 border-t border-zinc-100">
            <div className="bg-zinc-50/80 p-3 rounded-xl border border-zinc-200/60">
              <span className="text-[11px] text-zinc-400 block mb-1">ظرفیت تکمیل‌شده</span>
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-bold text-zinc-900">{classStudents.length}</span>
                <span className="text-xs text-zinc-400">از {classItem.capacity} صندلی</span>
                <span className="text-[10px] text-emerald-600 font-bold mr-auto">({capacityPercent}٪)</span>
              </div>
              <div className="w-full h-1.5 bg-zinc-200 rounded-full mt-2 overflow-hidden">
                <div
                  className="h-full bg-zinc-900 rounded-full transition-all"
                  style={{ width: `${capacityPercent}%` }}
                />
              </div>
            </div>

            <div className="bg-zinc-50/80 p-3 rounded-xl border border-zinc-200/60">
              <span className="text-[11px] text-zinc-400 block mb-1">میانگین معدل کلاس</span>
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-bold text-emerald-600">{classItem.averageGpa || 17.8}</span>
                <span className="text-xs text-zinc-400">از ۲۰</span>
              </div>
              <span className="text-[10px] text-zinc-500">وضعیت تحصیلی مطلوب</span>
            </div>

            <div className="bg-zinc-50/80 p-3 rounded-xl border border-zinc-200/60">
              <span className="text-[11px] text-zinc-400 block mb-1">درصد حضور و غیاب</span>
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-bold text-zinc-900">{classItem.attendanceRate || 96}٪</span>
              </div>
              <span className="text-[10px] text-zinc-500">نظم کلاسی عالی</span>
            </div>

            <div className="bg-zinc-50/80 p-3 rounded-xl border border-zinc-200/60">
              <span className="text-[11px] text-zinc-400 block mb-1">تعداد دروس مصوب</span>
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-bold text-zinc-900">{classSubjects.length}</span>
                <span className="text-xs text-zinc-400">عنوان درسی</span>
              </div>
              <span className="text-[10px] text-zinc-500">برنامه آموزشی مصوب</span>
            </div>
          </div>
        </div>

        {/* 2. Main Content Tabs */}
        <div className="flex-1 overflow-y-auto p-6">
          <Tabs value={activeTabName} onValueChange={setActiveTabName} className="space-y-5">
            <TabsList className="bg-white p-1 border border-zinc-200/80 rounded-xl flex flex-wrap h-auto gap-1">
              {canStaffAct && (
                <TabsTrigger value="students" className="text-xs py-2 px-3">
                  دانش‌آموزان کلاس ({classStudents.length})
                </TabsTrigger>
              )}
              <TabsTrigger value="teachers" className="text-xs py-2 px-3">
                دبیران و کادر آموزشی
              </TabsTrigger>
              <TabsTrigger value="subjects" className="text-xs py-2 px-3">
                دروس و سرفصل‌ها ({classSubjects.length})
              </TabsTrigger>
              <TabsTrigger value="schedule" className="text-xs py-2 px-3">
                برنامه هفتگی کلاس
              </TabsTrigger>
              <TabsTrigger value="assignments" className="text-xs py-2 px-3">
                تکالیف و آزمون‌ها ({classAssignments.length})
              </TabsTrigger>
              <TabsTrigger value="details" className="text-xs py-2 px-3">
                امکانات و توضیحات
              </TabsTrigger>
            </TabsList>

            {/* TAB 1: Students in this class (Staff only) */}
            {canStaffAct && <TabsContent value="students" className="space-y-4">
              {/* Add Student Bar (Admin only) */}
              {isAdmin && isAddStudentOpen && (
                <div className="bg-white p-4 rounded-xl border border-zinc-900/20 shadow-sm space-y-3 animate-in fade-in duration-150">
                  <div className="flex items-center justify-between">
                    <h5 className="text-xs font-bold text-zinc-900">
                      افزودن یا انتقال دانش‌آموز به کلاس «{classItem.nameFa}»
                    </h5>
                    <button
                      type="button"
                      onClick={() => setIsAddStudentOpen(false)}
                      className="text-xs text-zinc-400 hover:text-zinc-700"
                    >
                      بستن
                    </button>
                  </div>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <select
                      value={selectedStudentToAdd}
                      onChange={e => setSelectedStudentToAdd(e.target.value)}
                      className="flex-1 h-10 px-3 rounded-xl border border-zinc-200 bg-white text-xs text-zinc-900 focus:outline-hidden"
                    >
                      <option value="">-- انتخاب دانش‌آموز از لیست کل مدرسه --</option>
                      {availableStudentsToAdd.map(st => (
                        <option key={st.id} value={st.id}>
                          {st.nameFa} • کد دانش‌آموزی: {st.studentCode} • کلاس فعلی: {st.classNameFa || 'بدون کلاس'}
                        </option>
                      ))}
                    </select>
                    <Button
                      type="button"
                      variant="default"
                      size="sm"
                      onClick={handleAddStudent}
                      disabled={!selectedStudentToAdd}
                    >
                      ثبت در کلاس
                    </Button>
                  </div>
                </div>
              )}

              {/* Student List Table */}
              <div className="bg-white rounded-xl border border-zinc-200/80 overflow-hidden">
                <div className="p-3 border-b border-zinc-100 flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-900">
                    اسامی دانش‌آموزان ثبت‌نامی در این کلاس
                  </span>
                  <span className="text-xs text-zinc-400">
                    {classStudents.length} دانش‌آموز
                  </span>
                </div>

                {classStudents.length === 0 ? (
                  <div className="p-8 text-center space-y-2">
                    <p className="text-xs text-zinc-500">دانش‌آموزی هنوز به این کلاس تخصیص نیافته است.</p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsAddStudentOpen(true)}
                      className="text-xs"
                    >
                      + افزودن اولین دانش‌آموز
                    </Button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-start">
                      <thead>
                        <tr className="bg-zinc-50 border-b border-zinc-200 text-zinc-400">
                          <th className="py-2.5 px-4 text-start">دانش‌آموز</th>
                          <th className="py-2.5 px-4 text-start">کد دانش‌آموزی</th>
                          <th className="py-2.5 px-4 text-center">معدل کل</th>
                          <th className="py-2.5 px-4 text-center">درصد حضور</th>
                          <th className="py-2.5 px-4 text-center">وضعیت انضباطی</th>
                          <th className="py-2.5 px-4 text-end">عملیات</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100">
                        {classStudents.map(st => (
                          <tr key={st.id} className="hover:bg-zinc-50/50 transition-colors">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2.5">
                                <Avatar
                                  src={st.avatar}
                                  alt={st.nameFa}
                                  fallback={st.nameFa[0]}
                                  size="sm"
                                />
                                <div>
                                  <p className="font-bold text-zinc-900">{st.nameFa}</p>
                                  <p className="text-[11px] text-zinc-400" dir="ltr">{st.parentPhone || st.emergencyContact}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4 font-mono text-zinc-600">
                              {st.studentCode}
                            </td>
                            <td className="py-3 px-4 text-center font-bold text-emerald-600">
                              {st.averageGrade}
                            </td>
                            <td className="py-3 px-4 text-center text-zinc-700">
                              {st.attendanceRate}٪
                            </td>
                            <td className="py-3 px-4 text-center">
                              <Badge
                                variant={st.status === 'active' ? 'success' : 'warning'}
                                className="text-[10px]"
                              >
                                {st.status === 'active' ? 'عادی' : 'مشروط'}
                              </Badge>
                            </td>
                            <td className="py-3 px-4 text-end">
                              <div className="flex items-center justify-end gap-1.5">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setSelectedStudentForCv(st)}
                                  className="h-7 text-xs text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100 gap-1"
                                  title="مشاهده رزومه و پرونده تحصیلی دانش‌آموز"
                                >
                                  <FileText className="w-3 h-3 text-zinc-500" />
                                  <span>رزومه (CV)</span>
                                </Button>
                                {isAdmin && (
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => removeStudentFromClass(classItem.id, st.id)}
                                    className="h-7 text-xs text-zinc-400 hover:text-rose-600 hover:bg-rose-50"
                                    title="خروج از این کلاس"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 mr-1" />
                                    <span>خروج</span>
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </TabsContent>}

            {/* TAB 2: Teachers of this class */}
            <TabsContent value="teachers" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {/* Homeroom teacher card */}
                {homeroomTeacher && (
                  <div className="bg-white p-4 rounded-xl border-2 border-zinc-900/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="default" className="text-[10px]">
                        دبیر راهنمای رسمی کلاس
                      </Badge>
                      <span className="text-[11px] text-zinc-400 font-mono">
                        {homeroomTeacher.teacherCode}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={homeroomTeacher.avatar}
                        alt={homeroomTeacher.nameFa}
                        fallback={homeroomTeacher.nameFa[0]}
                        size="default"
                      />
                      <div>
                        <h4 className="text-xs font-bold text-zinc-900">{homeroomTeacher.nameFa}</h4>
                        <p className="text-[11px] text-zinc-500">{homeroomTeacher.degreeFa || homeroomTeacher.degree}</p>
                        <p className="text-[11px] text-zinc-400 mt-0.5" dir="ltr">{homeroomTeacher.phone}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Other teachers teaching subjects in this class */}
                {teachers
                  .filter(
                    t =>
                      t.id !== classItem.homeroomTeacherId &&
                      (t.classIds?.includes(classItem.id) ||
                        classSubjects.some(s => s.teacherId === t.id))
                  )
                  .map(t => (
                    <div key={t.id} className="bg-white p-4 rounded-xl border border-zinc-200/80 space-y-3">
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className="text-[10px]">
                          مدرس درس تخصصی
                        </Badge>
                        <span className="text-[11px] text-zinc-400 font-mono">{t.teacherCode}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Avatar
                          src={t.avatar}
                          alt={t.nameFa}
                          fallback={t.nameFa[0]}
                          size="default"
                        />
                        <div>
                          <h4 className="text-xs font-bold text-zinc-900">{t.nameFa}</h4>
                          <p className="text-[11px] text-zinc-500">{t.specialtyFa || t.specialty}</p>
                          <p className="text-[11px] text-zinc-400 mt-0.5" dir="ltr">{t.phone}</p>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </TabsContent>

            {/* TAB 3: Subjects */}
            <TabsContent value="subjects" className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {classSubjects.map(sub => (
                  <div key={sub.id} className="bg-white p-4 rounded-xl border border-zinc-200/80 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-700 font-semibold">
                        {sub.code}
                      </span>
                      <Badge variant="outline" className="text-[11px]">
                        {sub.credits} واحد
                      </Badge>
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-zinc-900">{sub.nameFa}</h5>
                      <p className="text-[11px] text-zinc-500">دپارتمان: {sub.departmentFa}</p>
                    </div>
                    <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-600">
                      <span>مدرس:</span>
                      <span className="font-semibold text-zinc-900">{sub.teacherNameFa}</span>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            {/* TAB 4: Timetable */}
            <TabsContent value="schedule" className="space-y-3">
              <div className="bg-white p-4 rounded-xl border border-zinc-200/80 overflow-x-auto">
                <table className="w-full text-xs text-start">
                  <thead>
                    <tr className="border-b border-zinc-200 text-zinc-400 font-medium">
                      <th className="py-2.5 px-3 text-start">روز هفته</th>
                      <th className="py-2.5 px-3 text-center">زنگ اول (۸:۰۰ - ۹:۳۰)</th>
                      <th className="py-2.5 px-3 text-center">زنگ دوم (۹:۴۵ - ۱۱:۱۵)</th>
                      <th className="py-2.5 px-3 text-center">زنگ سوم (۱۱:۳۰ - ۱۳:۰۰)</th>
                      <th className="py-2.5 px-3 text-center">زنگ چهارم (۱۳:۳۰ - ۱۵:۰۰)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {days.map(d => {
                      const slots = classSlots.filter(s => s.day === d.key);
                      return (
                        <tr key={d.key} className="hover:bg-zinc-50/50 transition-colors">
                          <td className="py-3 px-3 font-medium text-zinc-900 whitespace-nowrap">
                            {d.label}
                          </td>
                          {[1, 2, 3, 4].map(p => {
                            const current = slots.find(s => s.period === p);
                            return (
                              <td key={p} className="py-2 px-2 text-center">
                                {current ? (
                                  <div className="p-2 rounded-lg bg-zinc-900 text-white text-[11px] space-y-0.5 shadow-xs">
                                    <p className="font-bold">{current.subjectNameFa}</p>
                                    <p className="text-[10px] text-zinc-300">{current.teacherNameFa}</p>
                                  </div>
                                ) : (
                                  <span className="text-[11px] text-zinc-300 font-normal">استراحت / مطالعه آزاد</span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            {/* TAB 5: Assignments */}
            <TabsContent value="assignments" className="space-y-3">
              {classAssignments.length === 0 ? (
                <div className="p-8 text-center bg-white rounded-xl border border-zinc-200/80">
                  <p className="text-xs text-zinc-500">تکلیف فعالی برای این کلاس ثبت نشده است.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {classAssignments.map(asg => (
                    <div key={asg.id} className="bg-white p-4 rounded-xl border border-zinc-200/80 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-zinc-900">{asg.titleFa}</span>
                        <Badge variant="outline" className="text-[10px]">
                          مهلت: {asg.dueDate}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-zinc-500">{asg.descriptionFa}</p>
                      <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-600">
                        <span>ارسال شده‌ها:</span>
                        <span className="font-medium text-zinc-900">
                          {asg.totalSubmissions} از {classStudents.length} دانش‌آموز
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* TAB 6: Details & Facilities */}
            <TabsContent value="details" className="space-y-3">
              <div className="bg-white p-5 rounded-xl border border-zinc-200/80 space-y-3">
                <h4 className="text-xs font-semibold text-zinc-900 flex items-center gap-2 border-b border-zinc-100 pb-2">
                  <DoorOpen className="w-4 h-4 text-zinc-500" />
                  <span>امکانات و تجهیزات کلاس درس</span>
                </h4>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  {classItem.descriptionFa || classItem.description || 'این کلاس مجهز به پروژکتور هوشمند، سیستم صوتی، تخته هوشمند تعاملی و تهویه مطبوع استاندارد می‌باشد.'}
                </p>
                <div className="pt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-zinc-600">
                  <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-100">
                    <span className="text-zinc-400 block mb-1">شماره اتاق / فضا:</span>
                    <span className="font-bold text-zinc-900">{classItem.roomNumber}</span>
                  </div>
                  <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-100">
                    <span className="text-zinc-400 block mb-1">ظرفیت مصوب:</span>
                    <span className="font-bold text-zinc-900">{classItem.capacity} صندلی</span>
                  </div>
                  <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-100">
                    <span className="text-zinc-400 block mb-1">سال تحصیلی جاری:</span>
                    <span className="font-bold text-zinc-900">{classItem.academicYear || '۱۴۰۴–۱۴۰۵'}</span>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* 3. Footer */}
        <div className="bg-white border-t border-zinc-200/80 p-4 px-6 flex items-center justify-between shrink-0">
          <span className="text-xs text-zinc-400">
            شناسه سیستمی کلاس: {classItem.id}
          </span>
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            بستن پنجره
          </Button>
        </div>
      </div>

      {/* Staff-only Modals */}
      {canStaffAct && (
        <>
          <QuickAttendanceModal
            open={isAttendanceModalOpen}
            onOpenChange={setIsAttendanceModalOpen}
            defaultClassId={classItem.id}
          />
          <QuickGradingModal
            open={isGradingModalOpen}
            onOpenChange={setIsGradingModalOpen}
            defaultClassId={classItem.id}
          />
          <PrintExportModal
            open={isPrintModalOpen}
            onOpenChange={setIsPrintModalOpen}
            defaultClassId={classItem.id}
            defaultMode="roster"
          />
          <StudentCvModal
            open={!!selectedStudentForCv}
            onOpenChange={open => {
              if (!open) setSelectedStudentForCv(null);
            }}
            student={selectedStudentForCv}
          />
        </>
      )}
    </Dialog>
  );
};
