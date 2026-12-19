import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Subject, ClassRoom } from '../../types';
import { Dialog, DialogClose } from '../ui/dialog';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Avatar } from '../ui/avatar';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/tabs';
import {
  BookOpen,
  Users,
  GraduationCap,
  Calendar,
  Clock,
  Award,
  Edit,
  Building,
  CheckCircle2,
  FileText
} from 'lucide-react';

interface SubjectDetailsModalProps {
  subject: Subject | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (subject: Subject) => void;
}

export const SubjectDetailsModal: React.FC<SubjectDetailsModalProps> = ({
  subject,
  open,
  onOpenChange,
  onEdit
}) => {
  const { role, teachers, classes, timetable, assignments } = useApp();
  const [activeTabName, setActiveTabName] = useState('overview');
  const isAdmin = role === 'admin';
  const isStaff = role === 'admin' || role === 'teacher';

  if (!subject) return null;

  const teacher = teachers.find(t => t.id === subject.teacherId);
  const assignedClasses = classes.filter(c =>
    subject.assignedClassIds?.includes(c.id) || c.grade === subject.grade
  );

  const subjectSlots = timetable.filter(
    s => s.subjectId === subject.id || s.subjectNameFa === subject.nameFa
  );

  const subjectAssignments = assignments.filter(
    a => a.subjectId === subject.id || a.subjectNameFa === subject.nameFa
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
                <span className="px-2.5 py-1 rounded-xl bg-zinc-900 text-white font-mono font-bold text-xs">
                  {subject.code}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-zinc-900 tracking-tight">
                  {subject.nameFa}
                </h2>
                <Badge variant="outline" className="text-xs">
                  {subject.credits} واحد مصوب
                </Badge>
                <Badge
                  variant={
                    subject.courseType === 'specialized'
                      ? 'default'
                      : subject.courseType === 'general'
                      ? 'secondary'
                      : 'outline'
                  }
                  className="text-[11px]"
                >
                  {subject.courseType === 'specialized'
                    ? 'درس تخصصی'
                    : subject.courseType === 'general'
                    ? 'درس عمومی'
                    : 'مهارتی و آزمایشگاهی'}
                </Badge>
              </div>

              <p className="text-xs text-zinc-600 flex items-center gap-2 flex-wrap">
                <span>پایه {subject.grade}</span>
                <span className="text-zinc-300">•</span>
                <span>دپارتمان: {subject.departmentFa}</span>
                <span className="text-zinc-300">•</span>
                <span>رشته: {subject.majorFa || 'تمامی رشته‌ها'}</span>
              </p>
            </div>

            {/* Quick Action - Admin Only */}
            {isAdmin && (
              <Button
                variant="default"
                size="sm"
                onClick={() => {
                  onOpenChange(false);
                  onEdit(subject);
                }}
                className="text-xs gap-1.5 self-start md:self-center shrink-0"
              >
                <Edit className="w-3.5 h-3.5" />
                <span>ویرایش سرفصل درس</span>
              </Button>
            )}
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-4 border-t border-zinc-100">
            <div className="bg-zinc-50/80 p-3 rounded-xl border border-zinc-200/60">
              <span className="text-[11px] text-zinc-400 block mb-1">جلسات هفتگی</span>
              <span className="text-lg font-bold text-zinc-900">{subject.weeklyPeriods || 3}</span>
              <span className="text-[11px] text-zinc-500 mr-1">زنگ در هفته</span>
            </div>

            <div className="bg-zinc-50/80 p-3 rounded-xl border border-zinc-200/60">
              <span className="text-[11px] text-zinc-400 block mb-1">کلاس‌های تحت پوشش</span>
              <span className="text-lg font-bold text-zinc-900">{assignedClasses.length}</span>
              <span className="text-[11px] text-zinc-500 mr-1">کلاس درس</span>
            </div>

            <div className="bg-zinc-50/80 p-3 rounded-xl border border-zinc-200/60">
              <span className="text-[11px] text-zinc-400 block mb-1">دبیر مدرس</span>
              <span className="text-sm font-bold text-zinc-900 truncate block">
                {teacher ? teacher.nameFa : subject.teacherNameFa}
              </span>
              <span className="text-[10px] text-zinc-400">عضو هیئت علمی</span>
            </div>

            <div className="bg-zinc-50/80 p-3 rounded-xl border border-zinc-200/60">
              <span className="text-[11px] text-zinc-400 block mb-1">تکالیف ثبت شده</span>
              <span className="text-lg font-bold text-zinc-900">{subjectAssignments.length}</span>
              <span className="text-[11px] text-zinc-500 mr-1">پروژه و تمرین</span>
            </div>
          </div>
        </div>

        {/* 2. Main Content Tabs */}
        <div className="flex-1 overflow-y-auto p-6">
          <Tabs value={activeTabName} onValueChange={setActiveTabName} className="space-y-5">
            <TabsList className="bg-white p-1 border border-zinc-200/80 rounded-xl flex flex-wrap h-auto gap-1">
              <TabsTrigger value="overview" className="text-xs py-2 px-3">
                سرفصل و اهداف آموزشی
              </TabsTrigger>
              <TabsTrigger value="classes" className="text-xs py-2 px-3">
                کلاس‌های تحت پوشش ({assignedClasses.length})
              </TabsTrigger>
              <TabsTrigger value="teacher" className="text-xs py-2 px-3">
                مشخصات دبیر مدرس
              </TabsTrigger>
              <TabsTrigger value="schedule" className="text-xs py-2 px-3">
                جلسات هفتگی
              </TabsTrigger>
              <TabsTrigger value="assignments" className="text-xs py-2 px-3">
                تکالیف این درس ({subjectAssignments.length})
              </TabsTrigger>
            </TabsList>

            {/* TAB 1: Overview */}
            <TabsContent value="overview" className="space-y-4">
              <div className="bg-white p-5 rounded-xl border border-zinc-200/80 space-y-3">
                <h4 className="text-xs font-semibold text-zinc-900 flex items-center gap-2 border-b border-zinc-100 pb-2">
                  <BookOpen className="w-4 h-4 text-zinc-500" />
                  <span>توضیحات و بودجه‌بندی تدریس</span>
                </h4>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  {subject.descriptionFa || subject.description || 'این درس مطابق سرفصل‌های رسمی مصوب وزارت آموزش و پرورش برای این پایه تحصیلی تدریس شده و شامل مفاهیم بنیادی، آزمایش‌های کاربردی و حل مسائل پیشرفته می‌باشد.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="bg-white p-4 rounded-xl border border-zinc-200/80 space-y-1">
                  <span className="text-[11px] text-zinc-400">حداقل نمره قبولی</span>
                  <p className="text-lg font-bold text-zinc-900">۱۰ از ۲۰</p>
                  <span className="text-[10px] text-zinc-500">آزمون کتبی هماهنگ</span>
                </div>
                <div className="bg-white p-4 rounded-xl border border-zinc-200/80 space-y-1">
                  <span className="text-[11px] text-zinc-400">ضریب تأثیر در معدل</span>
                  <p className="text-lg font-bold text-zinc-900">{subject.credits} واحد</p>
                  <span className="text-[10px] text-zinc-500">محاسبه در کارنامه رسمی</span>
                </div>
                <div className="bg-white p-4 rounded-xl border border-zinc-200/80 space-y-1">
                  <span className="text-[11px] text-zinc-400">سطح دشواری محتوا</span>
                  <p className="text-lg font-bold text-emerald-600">استاندارد</p>
                  <span className="text-[10px] text-zinc-500">پایش مستمر تحصیلی</span>
                </div>
              </div>
            </TabsContent>

            {/* TAB 2: Classes */}
            <TabsContent value="classes" className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {assignedClasses.map(cls => (
                  <div key={cls.id} className="bg-white p-4 rounded-xl border border-zinc-200/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="w-7 h-7 rounded-lg bg-zinc-100 text-zinc-900 flex items-center justify-center font-bold text-xs">
                        {cls.grade}
                      </span>
                      <Badge variant="outline" className="text-[10px]">
                        اتاق {cls.roomNumber}
                      </Badge>
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-zinc-900">{cls.nameFa}</h5>
                      <p className="text-[11px] text-zinc-400">دبیر راهنما: {cls.homeroomTeacherNameFa}</p>
                    </div>
                    <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-600">
                      <span>تعداد دانش‌آموزان:</span>
                      <span className="font-bold text-zinc-900">{cls.studentCount} نفر</span>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            {/* TAB 3: Teacher */}
            <TabsContent value="teacher" className="space-y-4">
              {teacher ? (
                <div className="bg-white p-5 rounded-xl border border-zinc-200/80 space-y-4">
                  <div className="flex items-center gap-4">
                    <Avatar
                      src={teacher.avatar}
                      alt={teacher.nameFa}
                      fallback={teacher.nameFa[0]}
                      size="lg"
                    />
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-zinc-900">{teacher.nameFa}</h4>
                      <p className="text-xs text-zinc-500">{teacher.specialtyFa || teacher.specialty}</p>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        کد پرسنلی: {teacher.teacherCode}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-zinc-100 text-xs text-zinc-600">
                    {isStaff && (
                      <div>
                        <span className="text-zinc-400 block mb-0.5">شماره تماس مستقیم:</span>
                        <span className="font-medium text-zinc-900" dir="ltr">{teacher.phone}</span>
                      </div>
                    )}
                    <div>
                      <span className="text-zinc-400 block mb-0.5">پست الکترونیکی سازمانی:</span>
                      <span className="font-medium text-zinc-900">{teacher.email}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center bg-white rounded-xl border border-zinc-200/80">
                  <p className="text-xs text-zinc-500">دبیری برای این درس انتخاب نشده است.</p>
                </div>
              )}
            </TabsContent>

            {/* TAB 4: Timetable */}
            <TabsContent value="schedule" className="space-y-3">
              <div className="bg-white p-4 rounded-xl border border-zinc-200/80">
                {subjectSlots.length === 0 ? (
                  <p className="text-xs text-zinc-500 text-center py-6">
                    این درس هنوز در جدول برنامه هفتگی کلاس‌ها جانمایی نشده است.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {subjectSlots.map(slot => (
                      <div
                        key={slot.id}
                        className="p-3 bg-zinc-50 rounded-xl border border-zinc-100 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-zinc-900">{slot.dayFa}</span>
                          <span className="text-zinc-300">•</span>
                          <span className="text-zinc-600">{slot.timeRange} (زنگ {slot.period})</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-zinc-900">{slot.classNameFa}</span>
                          <Badge variant="outline" className="text-[10px]">اتاق {slot.room}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>

            {/* TAB 5: Assignments */}
            <TabsContent value="assignments" className="space-y-3">
              {subjectAssignments.length === 0 ? (
                <div className="p-8 text-center bg-white rounded-xl border border-zinc-200/80">
                  <p className="text-xs text-zinc-500">تکلیفی برای این درس ثبت نشده است.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {subjectAssignments.map(asg => (
                    <div key={asg.id} className="bg-white p-4 rounded-xl border border-zinc-200/80 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-zinc-900">{asg.titleFa}</span>
                        <Badge variant="outline" className="text-[10px]">مهلت: {asg.dueDate}</Badge>
                      </div>
                      <p className="text-[11px] text-zinc-500">{asg.descriptionFa}</p>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* 3. Footer */}
        <div className="bg-white border-t border-zinc-200/80 p-4 px-6 flex items-center justify-between shrink-0">
          <span className="text-xs text-zinc-400">
            کد سیستمی درس: {subject.id}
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
    </Dialog>
  );
};
