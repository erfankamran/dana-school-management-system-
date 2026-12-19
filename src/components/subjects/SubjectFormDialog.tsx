import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Subject } from '../../types';
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { BookOpen, Users, GraduationCap, Award, Layers } from 'lucide-react';

interface SubjectFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subjectToEdit?: Subject | null;
}

export const SubjectFormDialog: React.FC<SubjectFormDialogProps> = ({
  open,
  onOpenChange,
  subjectToEdit
}) => {
  const { teachers, classes, addSubject, updateSubject } = useApp();

  const [nameFa, setNameFa] = useState('');
  const [code, setCode] = useState('');
  const [grade, setGrade] = useState(10);
  const [departmentFa, setDepartmentFa] = useState('ریاضیات');
  const [majorFa, setMajorFa] = useState('ریاضی و فیزیک');
  const [courseType, setCourseType] = useState<'specialized' | 'general' | 'skill'>('specialized');
  const [teacherId, setTeacherId] = useState('');
  const [credits, setCredits] = useState(3);
  const [weeklyPeriods, setWeeklyPeriods] = useState(3);
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [assignedClassIds, setAssignedClassIds] = useState<string[]>([]);
  const [descriptionFa, setDescriptionFa] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (subjectToEdit) {
      setNameFa(subjectToEdit.nameFa || '');
      setCode(subjectToEdit.code || '');
      setGrade(subjectToEdit.grade || 10);
      setDepartmentFa(subjectToEdit.departmentFa || 'ریاضیات');
      setMajorFa(subjectToEdit.majorFa || 'ریاضی و فیزیک');
      setCourseType(subjectToEdit.courseType || 'specialized');
      setTeacherId(subjectToEdit.teacherId || '');
      setCredits(subjectToEdit.credits || 3);
      setWeeklyPeriods(subjectToEdit.weeklyPeriods || 3);
      setStatus(subjectToEdit.status || 'active');
      setAssignedClassIds(subjectToEdit.assignedClassIds || []);
      setDescriptionFa(subjectToEdit.descriptionFa || '');
    } else {
      setNameFa('');
      setCode(`CRS-${Math.floor(100 + Math.random() * 900)}`);
      setGrade(10);
      setDepartmentFa('ریاضیات');
      setMajorFa('ریاضی و فیزیک');
      setCourseType('specialized');
      setTeacherId(teachers.length > 0 ? teachers[0].id : '');
      setCredits(3);
      setWeeklyPeriods(3);
      setStatus('active');
      setAssignedClassIds(classes.length > 0 ? [classes[0].id] : []);
      setDescriptionFa('');
    }
    setErrors({});
  }, [subjectToEdit, open, teachers, classes]);

  const toggleClass = (classId: string) => {
    setAssignedClassIds(prev =>
      prev.includes(classId) ? prev.filter(id => id !== classId) : [...prev, classId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!nameFa.trim()) newErrors.nameFa = 'نام درس الزامی است';
    if (!code.trim()) newErrors.code = 'کد درس الزامی است';
    if (!credits || credits < 1) newErrors.credits = 'ضریب واحد باید حداقل ۱ باشد';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const selectedTeacher = teachers.find(t => t.id === teacherId);
    const teacherNameFa = selectedTeacher ? selectedTeacher.nameFa : 'تعیین نشده';
    const teacherNameEn = selectedTeacher ? selectedTeacher.name : 'Unassigned';

    const payload = {
      name: nameFa,
      nameFa,
      code,
      grade: Number(grade),
      major: majorFa,
      majorFa,
      department: departmentFa,
      departmentFa,
      courseType,
      teacherId,
      teacherName: teacherNameEn,
      teacherNameFa,
      credits: Number(credits),
      weeklyPeriods: Number(weeklyPeriods),
      status,
      assignedClassIds,
      description: descriptionFa,
      descriptionFa
    };

    if (subjectToEdit) {
      updateSubject(subjectToEdit.id, payload);
    } else {
      addSubject(payload);
    }

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange} size="lg">
      <div className="relative">
        <DialogClose onClose={() => onOpenChange(false)} />
        <DialogHeader>
          <DialogTitle>
            {subjectToEdit ? 'ویرایش سرفصل و مشخصات درس' : 'تعریف درس و سرفصل آموزشی جدید'}
          </DialogTitle>
          <DialogDescription>
            مشخصات ضریب، دپارتمان آموزشی، دبیر مربوطه و کلاس‌های هدف را وارد کنید.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Section 1: Subject details */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-semibold text-zinc-900 flex items-center gap-2 border-b border-zinc-100 pb-2">
              <BookOpen className="w-4 h-4 text-zinc-500" />
              <span>مشخصات عنوان درسی</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  نام درس <span className="text-rose-500">*</span>
                </label>
                <Input
                  value={nameFa}
                  onChange={e => setNameFa(e.target.value)}
                  placeholder="مثال: هندسه تحلیلی و جبر خطی"
                  className={errors.nameFa ? 'border-rose-500' : ''}
                />
                {errors.nameFa && <p className="text-[11px] text-rose-500 mt-1">{errors.nameFa}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  کد شناسایی درس <span className="text-rose-500">*</span>
                </label>
                <Input
                  value={code}
                  onChange={e => setCode(e.target.value)}
                  placeholder="مثال: MTH-102"
                  className={errors.code ? 'border-rose-500' : ''}
                  dir="ltr"
                />
                {errors.code && <p className="text-[11px] text-rose-500 mt-1">{errors.code}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  دپارتمان آموزشی
                </label>
                <select
                  value={departmentFa}
                  onChange={e => setDepartmentFa(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-zinc-200/80 bg-white text-xs text-zinc-900 focus:outline-hidden focus:ring-2 focus:ring-zinc-900/10"
                >
                  <option value="ریاضیات">ریاضیات و آمار</option>
                  <option value="علوم تجربی">علوم تجربی و آزمایشگاهی</option>
                  <option value="ادبیات و علوم انسانی">ادبیات و علوم انسانی</option>
                  <option value="زبان‌های خارجه">زبان‌های خارجی (انگلیسی/عربی)</option>
                  <option value="فناوری اطلاعات">کامپیوتر و فناوری اطلاعات</option>
                  <option value="معارف اسلامی">دین و زندگی و قرآن</option>
                  <option value="تربیت بدنی">تربیت بدنی و سلامت</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  پایه تحصیلی
                </label>
                <select
                  value={grade}
                  onChange={e => setGrade(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-xl border border-zinc-200/80 bg-white text-xs text-zinc-900 focus:outline-hidden focus:ring-2 focus:ring-zinc-900/10"
                >
                  <option value={7}>پایه هفتم</option>
                  <option value={8}>پایه هشتم</option>
                  <option value={9}>پایه نهم</option>
                  <option value={10}>پایه دهم</option>
                  <option value={11}>پایه یازدهم</option>
                  <option value={12}>پایه دوازدهم</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  نوع درس
                </label>
                <select
                  value={courseType}
                  onChange={e => setCourseType(e.target.value as any)}
                  className="w-full h-10 px-3 rounded-xl border border-zinc-200/80 bg-white text-xs text-zinc-900 focus:outline-hidden focus:ring-2 focus:ring-zinc-900/10"
                >
                  <option value="specialized">تخصصی رشته</option>
                  <option value="general">عمومی</option>
                  <option value="skill">مهارتی / آزمایشگاهی</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  ضریب واحد درسی (Credits)
                </label>
                <Input
                  type="number"
                  min="1"
                  max="6"
                  value={credits}
                  onChange={e => setCredits(Number(e.target.value))}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  تعداد جلسات هفتگی (ساعت در هفته)
                </label>
                <Input
                  type="number"
                  min="1"
                  max="10"
                  value={weeklyPeriods}
                  onChange={e => setWeeklyPeriods(Number(e.target.value))}
                />
              </div>
            </div>
          </div>

          {/* Section 2: Teacher & Target Classes */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-semibold text-zinc-900 flex items-center gap-2 border-b border-zinc-100 pb-2">
              <Users className="w-4 h-4 text-zinc-500" />
              <span>دبیر مدرس و کلاس‌های هدف</span>
            </h4>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                دبیر مدرس درس
              </label>
              <select
                value={teacherId}
                onChange={e => setTeacherId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-zinc-200/80 bg-white text-xs text-zinc-900 focus:outline-hidden focus:ring-2 focus:ring-zinc-900/10"
              >
                <option value="">-- بدون دبیر --</option>
                {teachers.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.nameFa} ({t.specialtyFa || t.degreeFa})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                تخصیص به کلاس‌ها:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 p-3 bg-zinc-50 rounded-xl border border-zinc-200/60 max-h-36 overflow-y-auto">
                {classes.map(cls => (
                  <label
                    key={cls.id}
                    className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer select-none hover:text-zinc-900"
                  >
                    <input
                      type="checkbox"
                      checked={assignedClassIds.includes(cls.id)}
                      onChange={() => toggleClass(cls.id)}
                      className="rounded-md border-zinc-300 accent-zinc-900"
                    />
                    <span>{cls.nameFa}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                سرفصل‌ها و توضیحات تکمیلی
              </label>
              <Textarea
                rows={3}
                value={descriptionFa}
                onChange={e => setDescriptionFa(e.target.value)}
                placeholder="خلاصه سرفصل‌های تدریس، منابع آموزشی معرفی شده، سرفصل‌های امتحانی..."
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              انصراف
            </Button>
            <Button type="submit" variant="default" size="sm">
              {subjectToEdit ? 'ذخیره تغییرات درس' : 'ثبت و تعریف درس'}
            </Button>
          </DialogFooter>
        </form>
      </div>
    </Dialog>
  );
};
