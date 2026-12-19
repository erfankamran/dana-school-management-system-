import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Teacher } from '../../types';
import { Dialog, DialogClose } from '../ui/dialog';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Avatar } from '../ui/avatar';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/tabs';
import {
  Phone,
  Mail,
  BookOpen,
  Users,
  GraduationCap,
  Calendar,
  Clock,
  MapPin,
  Award,
  Edit,
  UserCheck,
  TrendingUp,
  FileCheck,
  ShieldCheck,
  Building,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface TeacherProfileModalProps {
  teacher: Teacher | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (teacher: Teacher) => void;
}

export const TeacherProfileModal: React.FC<TeacherProfileModalProps> = ({
  teacher,
  open,
  onOpenChange,
  onEdit
}) => {
  const { subjects, classes, students, timetable, toggleTeacherStatus, sendMessage, setActiveTab } = useApp();
  const [activeTabName, setActiveTabName] = useState('personal');

  if (!teacher) return null;

  // Calculate connected data
  const teacherSubjects = subjects.filter(s =>
    teacher.subjectIds?.includes(s.id) || s.teacherId === teacher.id
  );

  const teacherClasses = classes.filter(c =>
    teacher.classIds?.includes(c.id) || c.homeroomTeacherId === teacher.id
  );

  const totalStudentsTaught = teacherClasses.reduce((acc, c) => acc + (c.studentCount || 0), 0);

  // Timetable slots for this teacher
  const teacherSlots = timetable.filter(
    slot =>
      slot.teacherId === teacher.id ||
      slot.teacherNameFa === teacher.nameFa ||
      teacherSubjects.some(s => s.nameFa === slot.subjectNameFa)
  );

  const days: Array<{ key: string; label: string }> = [
    { key: 'Saturday', label: 'شنبه' },
    { key: 'Sunday', label: 'یک‌شنبه' },
    { key: 'Monday', label: 'دوشنبه' },
    { key: 'Tuesday', label: 'سه‌شنبه' },
    { key: 'Wednesday', label: 'چهارشنبه' }
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange} size="person-centric">
      <div className="relative flex flex-col h-full bg-zinc-50/40">
        <DialogClose onClose={() => onOpenChange(false)} className="z-20 top-4 end-4" />

        {/* 1. Header Banner & Profile Info */}
        <div className="bg-white border-b border-zinc-200/80 p-6 sm:p-7 shrink-0">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-start sm:items-center gap-4 sm:gap-5">
              <Avatar
                src={teacher.avatar}
                alt={teacher.nameFa}
                fallback={teacher.nameFa[0] || 'م'}
                size="lg"
                className="w-16 h-16 sm:w-20 sm:h-20 border-2 border-zinc-200/80 shadow-xs"
              />
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-lg sm:text-xl font-bold text-zinc-900 tracking-tight">
                    {teacher.nameFa}
                  </h2>
                  <Badge variant="outline" className="font-mono text-xs font-normal">
                    کد پرسنلی: {teacher.teacherCode}
                  </Badge>
                  <Badge
                    variant={teacher.status === 'active' ? 'success' : teacher.status === 'on_leave' ? 'warning' : 'neutral'}
                    className="text-[11px]"
                  >
                    {teacher.status === 'active' ? 'فعال و در حال تدریس' : teacher.status === 'on_leave' ? 'در مرخصی تحصیلی/استعلاجی' : 'پاره‌وقت / حق‌التدریس'}
                  </Badge>
                </div>

                <p className="text-xs text-zinc-600 flex items-center gap-1.5 flex-wrap">
                  <GraduationCap className="w-3.5 h-3.5 text-zinc-400" />
                  <span>{teacher.degreeFa || teacher.degree}</span>
                  <span className="text-zinc-300">•</span>
                  <span className="text-zinc-500">{teacher.specialtyFa || teacher.specialty || 'دبیر تخصصی'}</span>
                </p>

                <div className="flex items-center gap-3 text-xs text-zinc-500 pt-0.5">
                  <span className="flex items-center gap-1">
                    <Phone className="w-3 h-3 text-zinc-400" />
                    <span dir="ltr">{teacher.phone}</span>
                  </span>
                  <span className="text-zinc-300">•</span>
                  <span className="flex items-center gap-1">
                    <Mail className="w-3 h-3 text-zinc-400" />
                    <span>{teacher.email}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex items-center gap-2 self-start md:self-center shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={() => toggleTeacherStatus(teacher.id)}
                className="text-xs gap-1.5"
              >
                <UserCheck className="w-3.5 h-3.5 text-zinc-500" />
                <span>{teacher.status === 'active' ? 'تغییر به مرخصی' : 'فعال‌سازی دبیر'}</span>
              </Button>

              <Button
                variant="default"
                size="sm"
                onClick={() => {
                  onOpenChange(false);
                  onEdit(teacher);
                }}
                className="text-xs gap-1.5"
              >
                <Edit className="w-3.5 h-3.5" />
                <span>ویرایش مشخصات</span>
              </Button>
            </div>
          </div>

          {/* Key Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-zinc-100">
            <div className="bg-zinc-50/80 p-3 rounded-xl border border-zinc-200/60">
              <span className="text-[11px] text-zinc-400 block mb-1">کلاس‌های تحت تدریس</span>
              <span className="text-lg font-bold text-zinc-900">{teacherClasses.length}</span>
              <span className="text-[11px] text-zinc-500 mr-1">کلاس</span>
            </div>

            <div className="bg-zinc-50/80 p-3 rounded-xl border border-zinc-200/60">
              <span className="text-[11px] text-zinc-400 block mb-1">دانش‌آموزان تحت آموزش</span>
              <span className="text-lg font-bold text-zinc-900">{totalStudentsTaught}</span>
              <span className="text-[11px] text-zinc-500 mr-1">نفر</span>
            </div>

            <div className="bg-zinc-50/80 p-3 rounded-xl border border-zinc-200/60">
              <span className="text-[11px] text-zinc-400 block mb-1">دروس تخصصی</span>
              <span className="text-lg font-bold text-zinc-900">{teacherSubjects.length}</span>
              <span className="text-[11px] text-zinc-500 mr-1">عنوان درس</span>
            </div>

            <div className="bg-zinc-50/80 p-3 rounded-xl border border-zinc-200/60">
              <span className="text-[11px] text-zinc-400 block mb-1">ساعات موظف هفتگی</span>
              <span className="text-lg font-bold text-zinc-900">{teacher.weeklyHours}</span>
              <span className="text-[11px] text-zinc-500 mr-1">ساعت در هفته</span>
            </div>
          </div>
        </div>

        {/* 2. Main Content Tabs */}
        <div className="flex-1 overflow-y-auto p-6">
          <Tabs value={activeTabName} onValueChange={setActiveTabName} className="space-y-5">
            <TabsList className="bg-white p-1 border border-zinc-200/80 rounded-xl flex flex-wrap h-auto gap-1">
              <TabsTrigger value="personal" className="text-xs py-2 px-3">
                اطلاعات شخصی و استخدامی
              </TabsTrigger>
              <TabsTrigger value="subjects" className="text-xs py-2 px-3">
                دروس تخصصی ({teacherSubjects.length})
              </TabsTrigger>
              <TabsTrigger value="classes" className="text-xs py-2 px-3">
                کلاس‌های مرتبط ({teacherClasses.length})
              </TabsTrigger>
              <TabsTrigger value="schedule" className="text-xs py-2 px-3">
                برنامه هفتگی تدریس
              </TabsTrigger>
              <TabsTrigger value="performance" className="text-xs py-2 px-3">
                آمار عملکرد و ارزشیابی
              </TabsTrigger>
              <TabsTrigger value="records" className="text-xs py-2 px-3">
                سوابق و تقدیرنامه‌ها
              </TabsTrigger>
            </TabsList>

            {/* TAB 1: Personal & Employment */}
            <TabsContent value="personal" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-5 rounded-xl border border-zinc-200/80 space-y-3.5">
                  <h4 className="text-xs font-semibold text-zinc-900 flex items-center gap-2 border-b border-zinc-100 pb-2">
                    <Building className="w-4 h-4 text-zinc-500" />
                    <span>مشخصات استخدامی و شغلی</span>
                  </h4>
                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between py-1 border-b border-zinc-50">
                      <span className="text-zinc-400">کد پرسنلی آموزش و پرورش</span>
                      <span className="font-mono font-medium text-zinc-900">{teacher.teacherCode}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-zinc-50">
                      <span className="text-zinc-400">سابقه تدریس رسمی</span>
                      <span className="font-medium text-zinc-900">{teacher.experienceYears} سال سابقه</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-zinc-50">
                      <span className="text-zinc-400">ساعت موظف هفتگی</span>
                      <span className="font-medium text-zinc-900">{teacher.weeklyHours} ساعت</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-zinc-50">
                      <span className="text-zinc-400">وضعیت همکاری</span>
                      <span className="font-medium text-zinc-900">
                        {teacher.status === 'active' ? 'رسمی شاغل' : 'در مرخصی'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-zinc-200/80 space-y-3.5">
                  <h4 className="text-xs font-semibold text-zinc-900 flex items-center gap-2 border-b border-zinc-100 pb-2">
                    <MapPin className="w-4 h-4 text-zinc-500" />
                    <span>اطلاعات فردی و محل سکونت</span>
                  </h4>
                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between py-1 border-b border-zinc-50">
                      <span className="text-zinc-400">تاریخ تولد</span>
                      <span className="font-medium text-zinc-900">{teacher.birthDate || '۱۳۶۵/۰۴/۱۵'}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-zinc-50">
                      <span className="text-zinc-400">جنسیت</span>
                      <span className="font-medium text-zinc-900">{teacher.gender === 'female' ? 'خانم' : 'آقا'}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-zinc-50">
                      <span className="text-zinc-400">نشانی سکونت</span>
                      <span className="font-medium text-zinc-900 text-end max-w-xs">{teacher.addressFa || teacher.address || 'تهران'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bio & Intro */}
              <div className="bg-white p-5 rounded-xl border border-zinc-200/80 space-y-2">
                <h4 className="text-xs font-semibold text-zinc-900 flex items-center gap-2">
                  <Award className="w-4 h-4 text-zinc-500" />
                  <span>درباره استاد و سوابق آموزشی</span>
                </h4>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  {teacher.bioFa || teacher.bio || `${teacher.nameFa} با بیش از ${teacher.experienceYears} سال سابقه تدریس تخصصی در مدارس برتر و مراکز آموزش عالی، از اساتید برجسته دپارتمان آموزشی مجموعه می‌باشند و همواره نقش مؤثری در هدایت تحصیلی و موفقیت دانش‌آموزان در آزمون‌های نهایی ایفا نموده‌اند.`}
                </p>
              </div>
            </TabsContent>

            {/* TAB 2: Subjects */}
            <TabsContent value="subjects" className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {teacherSubjects.length === 0 ? (
                  <div className="col-span-2 p-8 text-center bg-white rounded-xl border border-zinc-200/80">
                    <p className="text-xs text-zinc-500">هنوز درسی به این دبیر اختصاص داده نشده است.</p>
                  </div>
                ) : (
                  teacherSubjects.map(sub => (
                    <div key={sub.id} className="bg-white p-4 rounded-xl border border-zinc-200/80 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-700 font-semibold">
                          {sub.code}
                        </span>
                        <Badge variant="outline" className="text-[11px]">
                          {sub.credits} واحد مصوب
                        </Badge>
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-zinc-900">{sub.nameFa}</h5>
                        <p className="text-[11px] text-zinc-500">
                          پایه {sub.grade} • دپارتمان: {sub.departmentFa}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-600">
                        <span>ساعات جلسات هفتگی:</span>
                        <span className="font-medium text-zinc-900">{sub.weeklyPeriods || 3} جلسه در هفته</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </TabsContent>

            {/* TAB 3: Classes */}
            <TabsContent value="classes" className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {teacherClasses.length === 0 ? (
                  <div className="col-span-3 p-8 text-center bg-white rounded-xl border border-zinc-200/80">
                    <p className="text-xs text-zinc-500">کلاسی برای این دبیر تعریف نشده است.</p>
                  </div>
                ) : (
                  teacherClasses.map(cls => (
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
                        <p className="text-[11px] text-zinc-500">
                          {cls.homeroomTeacherId === teacher.id ? 'دبیر راهنمای کلاس' : 'مدرس درس'}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-zinc-100 space-y-1.5 text-[11px]">
                        <div className="flex justify-between text-zinc-600">
                          <span>تعداد دانش‌آموزان:</span>
                          <span className="font-medium text-zinc-900">{cls.studentCount} از {cls.capacity}</span>
                        </div>
                        <div className="flex justify-between text-zinc-600">
                          <span>میانگین معدل کلاس:</span>
                          <span className="font-bold text-emerald-600">{cls.averageGpa}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </TabsContent>

            {/* TAB 4: Weekly Timetable */}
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
                      const slots = teacherSlots.filter(s => s.day === d.key);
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
                                    <p className="text-[10px] text-zinc-300">{current.classNameFa} (اتاق {current.room})</p>
                                  </div>
                                ) : (
                                  <span className="text-[11px] text-zinc-300 font-normal">استراحت / آماده‌سازی</span>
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

            {/* TAB 5: Performance & Evaluation */}
            <TabsContent value="performance" className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="bg-white p-4 rounded-xl border border-zinc-200/80 space-y-1">
                  <span className="text-xs text-zinc-400">میانگین نمرات ثبت شده</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-zinc-900">۱۸.۴</span>
                    <span className="text-xs text-emerald-600 font-medium">+۰.۸ نسبت به ترم قبل</span>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-zinc-200/80 space-y-1">
                  <span className="text-xs text-zinc-400">نرخ قبولی در آزمون‌ها</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-zinc-900">۹۸.۲٪</span>
                    <span className="text-xs text-emerald-600 font-medium">عالی</span>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-zinc-200/80 space-y-1">
                  <span className="text-xs text-zinc-400">رضایت اولیا و دانش‌آموزان</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-zinc-900">۹۵٪</span>
                    <span className="text-xs text-emerald-600 font-medium">امتیاز ممتاز</span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-zinc-200/80 space-y-3">
                <h4 className="text-xs font-semibold text-zinc-900">خلاصه ارزیابی دپارتمان نظارت آموزشی</h4>
                <div className="space-y-2 text-xs text-zinc-600">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>نظم مثال‌زدنی در تشکیل به موقع جلسات کلاسی و رعایت بودجه‌بندی تدریس سالانه.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>ثبت مستمر بازخورد تکالیف و نمرات در سامانه هوشمند دانش‌یار بدون تاخیر.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>تعامل موثر با مشاوران مدرسه جهت ارتقای وضعیت دانش‌آموزان نیازمند توجه ویژه.</span>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* TAB 6: Certificates & Records */}
            <TabsContent value="records" className="space-y-3">
              <div className="bg-white p-5 rounded-xl border border-zinc-200/80 space-y-3">
                <h4 className="text-xs font-semibold text-zinc-900">دوره‌های ضمن خدمت و افتخارات ثبت‌شده</h4>
                <div className="space-y-2.5">
                  <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-200/60 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-zinc-900">معلم نمونه منطقه و دبیر برگزیده در جشنواره الگوهای برتر تدریس</p>
                      <p className="text-[11px] text-zinc-400">اداره کل آموزش و پرورش • سال تحصیلی ۱۴۰۲–۱۴۰۳</p>
                    </div>
                    <Badge variant="success">تقدیر رسمی</Badge>
                  </div>
                  <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-200/60 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-zinc-900">دوره پیشرفته یادگیری ترکیبی (Blended Learning) و تولید محتوای دیجیتال</p>
                      <p className="text-[11px] text-zinc-400">مرکز آموزش‌های تخصصی دانشگاه فرهنگیان • ۴۰ ساعت</p>
                    </div>
                    <Badge variant="neutral">گواهینامه پایان دوره</Badge>
                  </div>
                  <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-200/60 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-zinc-900">کارگاه تخصصی ارزشیابی توصیفی و طراحی آزمون‌های استاندارد تحلیلی</p>
                      <p className="text-[11px] text-zinc-400">پژوهشگاه مطالعات آموزش و پرورش • ۲۴ ساعت</p>
                    </div>
                    <Badge variant="neutral">گواهی مهارت</Badge>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* 3. Footer */}
        <div className="bg-white border-t border-zinc-200/80 p-4 px-6 flex items-center justify-between shrink-0">
          <div className="text-xs text-zinc-400">
            آخرین به‌روزرسانی اطلاعات پرسنلی: امروز
          </div>
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            بستن پرونده
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
