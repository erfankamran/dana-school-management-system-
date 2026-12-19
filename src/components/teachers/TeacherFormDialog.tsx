import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Teacher } from '../../types';
import { Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { User, Phone, Mail, BookOpen, GraduationCap, Clock, Award, MapPin, Check, Image as ImageIcon } from 'lucide-react';

interface TeacherFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teacherToEdit?: Teacher | null;
}

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=150&auto=format&fit=crop&q=80'
];

export const TeacherFormDialog: React.FC<TeacherFormDialogProps> = ({
  open,
  onOpenChange,
  teacherToEdit
}) => {
  const { subjects, classes, addTeacher, updateTeacher, language } = useApp();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [teacherCode, setTeacherCode] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [birthDate, setBirthDate] = useState('۱۳۶۵/۰۴/۱۵');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [specialtyFa, setSpecialtyFa] = useState('');
  const [degreeFa, setDegreeFa] = useState('کارشناسی ارشد');
  const [experienceYears, setExperienceYears] = useState(8);
  const [weeklyHours, setWeeklyHours] = useState(24);
  const [status, setStatus] = useState<'active' | 'on_leave' | 'part_time'>('active');
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<string[]>([]);
  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([]);
  const [addressFa, setAddressFa] = useState('');
  const [bioFa, setBioFa] = useState('');
  const [avatar, setAvatar] = useState(AVATAR_PRESETS[0]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (teacherToEdit) {
      const parts = (teacherToEdit.nameFa || '').split(' ');
      setFirstName(parts[0] || '');
      setLastName(parts.slice(1).join(' ') || '');
      setTeacherCode(teacherToEdit.teacherCode || '');
      setPhone(teacherToEdit.phone || '');
      setEmail(teacherToEdit.email || '');
      setBirthDate(teacherToEdit.birthDate || '۱۳۶۵/۰۴/۱۵');
      setGender(teacherToEdit.gender || 'male');
      setSpecialtyFa(teacherToEdit.specialtyFa || teacherToEdit.specialty || '');
      setDegreeFa(teacherToEdit.degreeFa || 'کارشناسی ارشد');
      setExperienceYears(teacherToEdit.experienceYears || 5);
      setWeeklyHours(teacherToEdit.weeklyHours || 24);
      setStatus(teacherToEdit.status || 'active');
      setSelectedSubjectIds(teacherToEdit.subjectIds || []);
      setSelectedClassIds(teacherToEdit.classIds || []);
      setAddressFa(teacherToEdit.addressFa || teacherToEdit.address || '');
      setBioFa(teacherToEdit.bioFa || teacherToEdit.bio || '');
      setAvatar(teacherToEdit.avatar || AVATAR_PRESETS[0]);
    } else {
      // Reset for new teacher
      setFirstName('');
      setLastName('');
      setTeacherCode(`T-${Math.floor(1000 + Math.random() * 9000)}`);
      setPhone('0912');
      setEmail('');
      setBirthDate('۱۳۶۸/۰۲/۲۰');
      setGender('male');
      setSpecialtyFa('ریاضیات و حسابان');
      setDegreeFa('کارشناسی ارشد');
      setExperienceYears(6);
      setWeeklyHours(24);
      setStatus('active');
      setSelectedSubjectIds(subjects.length > 0 ? [subjects[0].id] : []);
      setSelectedClassIds(classes.length > 0 ? [classes[0].id] : []);
      setAddressFa('تهران، منطقه ۲');
      setBioFa('عضو باسابقه کادر آموزشی و مدرس دوره‌های تقویتی');
      setAvatar(AVATAR_PRESETS[Math.floor(Math.random() * AVATAR_PRESETS.length)]);
    }
    setErrors({});
  }, [teacherToEdit, open, subjects, classes]);

  const toggleSubject = (subId: string) => {
    setSelectedSubjectIds(prev =>
      prev.includes(subId) ? prev.filter(id => id !== subId) : [...prev, subId]
    );
  };

  const toggleClass = (clsId: string) => {
    setSelectedClassIds(prev =>
      prev.includes(clsId) ? prev.filter(id => id !== clsId) : [...prev, clsId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!firstName.trim()) newErrors.firstName = 'نام دبیر الزامی است';
    if (!lastName.trim()) newErrors.lastName = 'نام خانوادگی الزامی است';
    if (!teacherCode.trim()) newErrors.teacherCode = 'کد پرسنلی الزامی است';
    if (!phone.trim() || phone.length < 10) newErrors.phone = 'شماره تماس معتبر وارد کنید';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const fullNameFa = `${firstName.trim()} ${lastName.trim()}`;
    const fullNameEn = `${firstName.trim()} ${lastName.trim()}`;

    // Get subject names
    const subjectNamesFa = subjects
      .filter(s => selectedSubjectIds.includes(s.id))
      .map(s => s.nameFa);
    const subjectNamesEn = subjects
      .filter(s => selectedSubjectIds.includes(s.id))
      .map(s => s.name);

    // Get class names
    const classNamesFa = classes
      .filter(c => selectedClassIds.includes(c.id))
      .map(c => c.nameFa);
    const classNamesEn = classes
      .filter(c => selectedClassIds.includes(c.id))
      .map(c => c.name);

    const teacherPayload = {
      name: fullNameEn,
      nameFa: fullNameFa,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      teacherCode: teacherCode.trim(),
      avatar: avatar || AVATAR_PRESETS[0],
      phone: phone.trim(),
      email: email.trim() || `${firstName.trim().toLowerCase()}@school.edu`,
      birthDate,
      gender,
      address: addressFa,
      addressFa,
      specialty: specialtyFa,
      specialtyFa,
      degree: degreeFa,
      degreeFa,
      subjectIds: selectedSubjectIds,
      subjectNames: subjectNamesEn,
      subjectNamesFa,
      classIds: selectedClassIds,
      classNames: classNamesEn,
      classNamesFa,
      experienceYears: Number(experienceYears) || 1,
      weeklyHours: Number(weeklyHours) || 20,
      status,
      bio: bioFa,
      bioFa
    };

    if (teacherToEdit) {
      updateTeacher(teacherToEdit.id, teacherPayload);
    } else {
      addTeacher(teacherPayload);
    }

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange} size="xl">
      <div className="relative">
        <DialogClose onClose={() => onOpenChange(false)} />
        <DialogHeader>
          <DialogTitle>
            {teacherToEdit ? 'ویرایش مشخصات دبیر' : 'ثبت و تعریف معلم جدید'}
          </DialogTitle>
          <DialogDescription>
            اطلاعات پرسنلی، تحصیلی، دروس تخصصی و کلاس‌های مربوطه را تکمیل نمایید.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Section 1: Personal Info */}
          <div className="space-y-4">
            <h4 className="text-xs font-semibold text-zinc-900 flex items-center gap-2 border-b border-zinc-100 pb-2">
              <User className="w-4 h-4 text-zinc-500" />
              <span>مشخصات فردی و هویتی</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  نام <span className="text-rose-500">*</span>
                </label>
                <Input
                  value={firstName}
                  onChange={e => setFirstName(e.target.value)}
                  placeholder="مثال: علیرضا"
                  className={errors.firstName ? 'border-rose-500' : ''}
                />
                {errors.firstName && <p className="text-[11px] text-rose-500 mt-1">{errors.firstName}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  نام خانوادگی <span className="text-rose-500">*</span>
                </label>
                <Input
                  value={lastName}
                  onChange={e => setLastName(e.target.value)}
                  placeholder="مثال: تهرانی"
                  className={errors.lastName ? 'border-rose-500' : ''}
                />
                {errors.lastName && <p className="text-[11px] text-rose-500 mt-1">{errors.lastName}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  کد پرسنلی <span className="text-rose-500">*</span>
                </label>
                <Input
                  value={teacherCode}
                  onChange={e => setTeacherCode(e.target.value)}
                  placeholder="مثال: T-1042"
                  className={errors.teacherCode ? 'border-rose-500' : ''}
                />
                {errors.teacherCode && <p className="text-[11px] text-rose-500 mt-1">{errors.teacherCode}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">جنسیت</label>
                <div className="flex items-center gap-3 h-10">
                  <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
                    <input
                      type="radio"
                      name="gender"
                      checked={gender === 'male'}
                      onChange={() => setGender('male')}
                      className="accent-zinc-900"
                    />
                    <span>آقا</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
                    <input
                      type="radio"
                      name="gender"
                      checked={gender === 'female'}
                      onChange={() => setGender('female')}
                      className="accent-zinc-900"
                    />
                    <span>خانم</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">تاریخ تولد</label>
                <Input
                  value={birthDate}
                  onChange={e => setBirthDate(e.target.value)}
                  placeholder="۱۳۶۵/۰۵/۲۰"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">وضعیت همکاری</label>
                <select
                  value={status}
                  onChange={e => setStatus(e.target.value as any)}
                  className="w-full h-10 px-3 rounded-xl border border-zinc-200/80 bg-white text-xs text-zinc-900 focus:outline-hidden focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900"
                >
                  <option value="active">فعال و در حال تدریس</option>
                  <option value="on_leave">در مرخصی</option>
                  <option value="part_time">پاره‌وقت / حق‌التدریس</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Contact Information */}
          <div className="space-y-4">
            <h4 className="text-xs font-semibold text-zinc-900 flex items-center gap-2 border-b border-zinc-100 pb-2">
              <Phone className="w-4 h-4 text-zinc-500" />
              <span>اطلاعات تماس و نشانی</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  شماره موبایل همراه <span className="text-rose-500">*</span>
                </label>
                <Input
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="09123456789"
                  dir="ltr"
                  className={errors.phone ? 'border-rose-500 text-end' : 'text-end'}
                />
                {errors.phone && <p className="text-[11px] text-rose-500 mt-1">{errors.phone}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">رایانامه سازمانی</label>
                <Input
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="teacher@school.ir"
                  dir="ltr"
                  className="text-end"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">نشانی محل سکونت</label>
              <Input
                value={addressFa}
                onChange={e => setAddressFa(e.target.value)}
                placeholder="تهران، خیابان ولیعصر..."
              />
            </div>
          </div>

          {/* Section 3: Educational & Professional */}
          <div className="space-y-4">
            <h4 className="text-xs font-semibold text-zinc-900 flex items-center gap-2 border-b border-zinc-100 pb-2">
              <GraduationCap className="w-4 h-4 text-zinc-500" />
              <span>سوابق تحصیلی و تخصصی</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">رشته و تخصص</label>
                <Input
                  value={specialtyFa}
                  onChange={e => setSpecialtyFa(e.target.value)}
                  placeholder="مثال: فیزیک کوانتوم، ادبیات فارسی"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">مدرک تحصیلی</label>
                <select
                  value={degreeFa}
                  onChange={e => setDegreeFa(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-zinc-200/80 bg-white text-xs text-zinc-900 focus:outline-hidden focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-900"
                >
                  <option value="دکترای تخصصی">دکترای تخصصی (PhD)</option>
                  <option value="کارشناسی ارشد">کارشناسی ارشد (فوق لیسانس)</option>
                  <option value="کارشناسی">کارشناسی (لیسانس)</option>
                  <option value="سایر مدارک رسمی">سایر مدارک رسمی</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">سابقه تدریس (سال)</label>
                <Input
                  type="number"
                  min="0"
                  max="45"
                  value={experienceYears}
                  onChange={e => setExperienceYears(Number(e.target.value))}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">ساعات تدریس هفتگی</label>
                <Input
                  type="number"
                  min="1"
                  max="48"
                  value={weeklyHours}
                  onChange={e => setWeeklyHours(Number(e.target.value))}
                />
              </div>
            </div>
          </div>

          {/* Section 4: Subjects & Classes assignment */}
          <div className="space-y-4">
            <h4 className="text-xs font-semibold text-zinc-900 flex items-center gap-2 border-b border-zinc-100 pb-2">
              <BookOpen className="w-4 h-4 text-zinc-500" />
              <span>تخصیص دروس و کلاس‌های آموزشی</span>
            </h4>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-2">
                دروس قابل تدریس توسط این دبیر:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {subjects.map(sub => {
                  const isChecked = selectedSubjectIds.includes(sub.id);
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => toggleSubject(sub.id)}
                      className={`p-2.5 rounded-xl border text-start flex items-center justify-between text-xs transition-colors ${
                        isChecked
                          ? 'border-zinc-900 bg-zinc-900 text-white shadow-xs'
                          : 'border-zinc-200 hover:border-zinc-300 bg-zinc-50/50 text-zinc-800'
                      }`}
                    >
                      <div>
                        <p className="font-medium">{sub.nameFa}</p>
                        <p className={`text-[10px] ${isChecked ? 'text-zinc-300' : 'text-zinc-400'}`}>
                          پایه {sub.grade} • {sub.credits} واحد
                        </p>
                      </div>
                      {isChecked && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-2">
                کلاس‌های تحت تدریس این دبیر:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {classes.map(cls => {
                  const isChecked = selectedClassIds.includes(cls.id);
                  return (
                    <button
                      key={cls.id}
                      type="button"
                      onClick={() => toggleClass(cls.id)}
                      className={`p-2.5 rounded-xl border text-start flex items-center justify-between text-xs transition-colors ${
                        isChecked
                          ? 'border-zinc-900 bg-zinc-900 text-white shadow-xs'
                          : 'border-zinc-200 hover:border-zinc-300 bg-zinc-50/50 text-zinc-800'
                      }`}
                    >
                      <div>
                        <p className="font-medium">{cls.nameFa}</p>
                        <p className={`text-[10px] ${isChecked ? 'text-zinc-300' : 'text-zinc-400'}`}>
                          اتاق {cls.roomNumber} • {cls.studentCount} دانش‌آموز
                        </p>
                      </div>
                      {isChecked && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Section 5: Avatar & Bio */}
          <div className="space-y-4">
            <h4 className="text-xs font-semibold text-zinc-900 flex items-center gap-2 border-b border-zinc-100 pb-2">
              <ImageIcon className="w-4 h-4 text-zinc-500" />
              <span>تصویر پرسنلی و توضیحات تکمیلی</span>
            </h4>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-2">
                انتخاب سریع چهره پرسنلی:
              </label>
              <div className="flex items-center gap-2.5 overflow-x-auto pb-2">
                {AVATAR_PRESETS.map((url, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setAvatar(url)}
                    className={`relative rounded-full p-0.5 border-2 transition-transform hover:scale-105 shrink-0 ${
                      avatar === url ? 'border-zinc-900 ring-2 ring-zinc-900/20' : 'border-transparent'
                    }`}
                  >
                    <img
                      src={url}
                      alt="Avatar Preset"
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    {avatar === url && (
                      <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-zinc-900 text-white rounded-full flex items-center justify-center">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                توضیحات و خلاصه بیوگرافی
              </label>
              <Textarea
                rows={3}
                value={bioFa}
                onChange={e => setBioFa(e.target.value)}
                placeholder="توضیح مختصری پیرامون افتخارات آموزشی، پژوهش‌ها یا مسئولیت‌ها..."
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
              {teacherToEdit ? 'ذخیره تغییرات' : 'ثبت و افزودن معلم'}
            </Button>
          </DialogFooter>
        </form>
      </div>
    </Dialog>
  );
};
