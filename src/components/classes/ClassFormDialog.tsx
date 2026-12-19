import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { ClassRoom } from '../../types';
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Building, Users, GraduationCap, Calendar, MapPin, UserCheck, Award } from 'lucide-react';

interface ClassFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classToEdit?: ClassRoom | null;
}

export const ClassFormDialog: React.FC<ClassFormDialogProps> = ({
  open,
  onOpenChange,
  classToEdit
}) => {
  const { teachers, addClass, updateClass } = useApp();

  const [nameFa, setNameFa] = useState('');
  const [grade, setGrade] = useState(10);
  const [section, setSection] = useState('الف');
  const [majorFa, setMajorFa] = useState('ریاضی و فیزیک');
  const [academicYear, setAcademicYear] = useState('۱۴۰۴–۱۴۰۵');
  const [homeroomTeacherId, setHomeroomTeacherId] = useState('');
  const [capacity, setCapacity] = useState(30);
  const [roomNumber, setRoomNumber] = useState('۲۰۴');
  const [status, setStatus] = useState<'active' | 'archived'>('active');
  const [descriptionFa, setDescriptionFa] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (classToEdit) {
      setNameFa(classToEdit.nameFa || '');
      setGrade(classToEdit.grade || 10);
      setSection(classToEdit.section || 'الف');
      setMajorFa(classToEdit.majorFa || 'ریاضی و فیزیک');
      setAcademicYear(classToEdit.academicYear || '۱۴۰۴–۱۴۰۵');
      setHomeroomTeacherId(classToEdit.homeroomTeacherId || '');
      setCapacity(classToEdit.capacity || 30);
      setRoomNumber(classToEdit.roomNumber || '۱۰۱');
      setStatus(classToEdit.status || 'active');
      setDescriptionFa(classToEdit.descriptionFa || '');
    } else {
      setNameFa('کلاس ۱۰۱ - ریاضی و فیزیک');
      setGrade(10);
      setSection('الف');
      setMajorFa('ریاضی و فیزیک');
      setAcademicYear('۱۴۰۴–۱۴۰۵');
      setHomeroomTeacherId(teachers.length > 0 ? teachers[0].id : '');
      setCapacity(30);
      setRoomNumber('۲۰۱');
      setStatus('active');
      setDescriptionFa('مجهز به پروژکتور هوشمند و دسترسی به شبکه داخلی آموزشگاه');
    }
    setErrors({});
  }, [classToEdit, open, teachers]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!nameFa.trim()) newErrors.nameFa = 'نام کلاس الزامی است';
    if (!roomNumber.trim()) newErrors.roomNumber = 'شماره اتاق الزامی است';
    if (!capacity || capacity < 5) newErrors.capacity = 'ظرفیت باید حداقل ۵ نفر باشد';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const selectedTeacher = teachers.find(t => t.id === homeroomTeacherId);
    const teacherNameFa = selectedTeacher ? selectedTeacher.nameFa : 'بدون دبیر راهنما';
    const teacherNameEn = selectedTeacher ? selectedTeacher.name : 'Unassigned';

    const payload = {
      name: nameFa,
      nameFa,
      grade: Number(grade),
      section,
      major: majorFa,
      majorFa,
      homeroomTeacherId,
      homeroomTeacherName: teacherNameEn,
      homeroomTeacherNameFa: teacherNameFa,
      capacity: Number(capacity),
      roomNumber,
      academicYear,
      status,
      description: descriptionFa,
      descriptionFa
    };

    if (classToEdit) {
      updateClass(classToEdit.id, payload);
    } else {
      addClass(payload);
    }

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange} size="lg">
      <div className="relative">
        <DialogClose onClose={() => onOpenChange(false)} />
        <DialogHeader>
          <DialogTitle>
            {classToEdit ? 'ویرایش اطلاعات کلاس / دوره' : 'ایجاد کلاس / دوره آموزشی جدید'}
          </DialogTitle>
          <DialogDescription>
            مشخصات پایه تحصیلی، ظرفیت صندلی‌ها، سال تحصیلی و دبیر راهنمای کلاس را مشخص کنید.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Section 1: Basic Class Information */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-semibold text-zinc-900 flex items-center gap-2 border-b border-zinc-100 pb-2">
              <Building className="w-4 h-4 text-zinc-500" />
              <span>مشخصات و عنوان کلاس</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  نام و عنوان کلاس <span className="text-rose-500">*</span>
                </label>
                <Input
                  value={nameFa}
                  onChange={e => setNameFa(e.target.value)}
                  placeholder="مثال: کلاس ۱۰۱ - تجربی الف"
                  className={errors.nameFa ? 'border-rose-500' : ''}
                />
                {errors.nameFa && <p className="text-[11px] text-rose-500 mt-1">{errors.nameFa}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  رشته تحصیلی
                </label>
                <select
                  value={majorFa}
                  onChange={e => setMajorFa(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-zinc-200/80 bg-white text-xs text-zinc-900 focus:outline-hidden focus:ring-2 focus:ring-zinc-900/10"
                >
                  <option value="ریاضی و فیزیک">ریاضی و فیزیک</option>
                  <option value="علوم تجربی">علوم تجربی</option>
                  <option value="ادبیات و علوم انسانی">ادبیات و علوم انسانی</option>
                  <option value="علوم و معارف اسلامی">علوم و معارف اسلامی</option>
                  <option value="دوره اول متوسطه (عمومی)">دوره اول متوسطه (عمومی)</option>
                  <option value="فنی و حرفه‌ای">فنی و حرفه‌ای</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  پایه تحصیلی
                </label>
                <select
                  value={grade}
                  onChange={e => setGrade(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-xl border border-zinc-200/80 bg-white text-xs text-zinc-900 focus:outline-hidden focus:ring-2 focus:ring-zinc-900/10"
                >
                  <option value={7}>پایه هفتم (متوسطه اول)</option>
                  <option value={8}>پایه هشتم (متوسطه اول)</option>
                  <option value={9}>پایه نهم (متوسطه اول)</option>
                  <option value={10}>پایه دهم (متوسطه دوم)</option>
                  <option value={11}>پایه یازدهم (متوسطه دوم)</option>
                  <option value={12}>پایه دوازدهم (متوسطه دوم)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  شعبه / بخش
                </label>
                <Input
                  value={section}
                  onChange={e => setSection(e.target.value)}
                  placeholder="الف، ب، یا ۱، ۲"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  سال تحصیلی
                </label>
                <Input
                  value={academicYear}
                  onChange={e => setAcademicYear(e.target.value)}
                  placeholder="۱۴۰۴–۱۴۰۵"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Management & Capacity */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-semibold text-zinc-900 flex items-center gap-2 border-b border-zinc-100 pb-2">
              <Users className="w-4 h-4 text-zinc-500" />
              <span>دبیر راهنما، ظرفیت و مکان کلاس</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-1">
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  دبیر راهنمای کلاس
                </label>
                <select
                  value={homeroomTeacherId}
                  onChange={e => setHomeroomTeacherId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-zinc-200/80 bg-white text-xs text-zinc-900 focus:outline-hidden focus:ring-2 focus:ring-zinc-900/10"
                >
                  <option value="">-- بدون دبیر راهنما --</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.nameFa} ({t.specialtyFa || t.degreeFa})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  ظرفیت مجاز دانش‌آموزان <span className="text-rose-500">*</span>
                </label>
                <Input
                  type="number"
                  min="5"
                  max="60"
                  value={capacity}
                  onChange={e => setCapacity(Number(e.target.value))}
                  className={errors.capacity ? 'border-rose-500' : ''}
                />
                {errors.capacity && <p className="text-[11px] text-rose-500 mt-1">{errors.capacity}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  شماره اتاق / فضا <span className="text-rose-500">*</span>
                </label>
                <Input
                  value={roomNumber}
                  onChange={e => setRoomNumber(e.target.value)}
                  placeholder="مثال: ۱۰۴ یا آزمایشگاه ۲"
                  className={errors.roomNumber ? 'border-rose-500' : ''}
                />
                {errors.roomNumber && <p className="text-[11px] text-rose-500 mt-1">{errors.roomNumber}</p>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                وضعیت برگزاری دوره
              </label>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
                  <input
                    type="radio"
                    name="class_status"
                    checked={status === 'active'}
                    onChange={() => setStatus('active')}
                    className="accent-zinc-900"
                  />
                  <span>دایر و فعال در سال جاری</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
                  <input
                    type="radio"
                    name="class_status"
                    checked={status === 'archived'}
                    onChange={() => setStatus('archived')}
                    className="accent-zinc-900"
                  />
                  <span>آرشیو شده / دوره‌های گذشته</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                توضیحات و امکانات آموزشی کلاس
              </label>
              <Textarea
                rows={3}
                value={descriptionFa}
                onChange={e => setDescriptionFa(e.target.value)}
                placeholder="توضیحات درباره امکانات سمعی و بصری، موقعیت مکانی در مدرسه یا اهداف آموزشی کلاس..."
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
              {classToEdit ? 'ذخیره تغییرات کلاس' : 'ثبت و ایجاد کلاس'}
            </Button>
          </DialogFooter>
        </form>
      </div>
    </Dialog>
  );
};
