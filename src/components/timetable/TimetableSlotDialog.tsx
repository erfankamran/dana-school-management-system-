import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { TimetableSlot, ClassRoom } from '../../types';
import {
  CalendarDays,
  Clock,
  BookOpen,
  User,
  Building,
  AlertTriangle
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

interface TimetableSlotDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targetClass: ClassRoom;
  defaultDay?: string;
  defaultPeriod?: number;
}

export const TimetableSlotDialog: React.FC<TimetableSlotDialogProps> = ({
  open,
  onOpenChange,
  targetClass,
  defaultDay = 'Saturday',
  defaultPeriod = 1
}) => {
  const { subjects, teachers, addTimetableSlot, showToast } = useApp();

  const [day, setDay] = useState(defaultDay);
  const [period, setPeriod] = useState(defaultPeriod);
  const [selectedSubjectId, setSelectedSubjectId] = useState(subjects[0]?.id || '');
  const [selectedTeacherId, setSelectedTeacherId] = useState(teachers[0]?.id || '');
  const [room, setRoom] = useState(targetClass.roomNumber || '101');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const daysOfWeek = [
    { key: 'Saturday', labelFa: 'شنبه' },
    { key: 'Sunday', labelFa: 'یک‌شنبه' },
    { key: 'Monday', labelFa: 'دوشنبه' },
    { key: 'Tuesday', labelFa: 'سه‌شنبه' },
    { key: 'Wednesday', labelFa: 'چهارشنبه' }
  ];

  const periods = [
    { period: 1, time: '08:00 - 09:30', labelFa: 'زنگ اول' },
    { period: 2, time: '09:45 - 11:15', labelFa: 'زنگ دوم' },
    { period: 3, time: '11:30 - 13:00', labelFa: 'زنگ سوم' },
    { period: 4, time: '13:15 - 14:30', labelFa: 'زنگ چهارم' }
  ];

  // Auto-set teacher when subject changes
  const handleSubjectChange = (subId: string) => {
    setSelectedSubjectId(subId);
    const sub = subjects.find(s => s.id === subId);
    if (sub && sub.teacherId) {
      setSelectedTeacherId(sub.teacherId);
    }
  };

  useEffect(() => {
    if (open) {
      setDay(defaultDay);
      setPeriod(defaultPeriod);
      setRoom(targetClass.roomNumber || '101');
      setErrorMsg(null);
      if (subjects[0]) {
        handleSubjectChange(subjects[0].id);
      }
    }
  }, [open, defaultDay, defaultPeriod, targetClass]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const subject = subjects.find(s => s.id === selectedSubjectId);
    const teacher = teachers.find(t => t.id === selectedTeacherId);
    const dayObj = daysOfWeek.find(d => d.key === day);
    const periodObj = periods.find(p => p.period === period);

    if (!subject || !teacher || !dayObj || !periodObj) {
      setErrorMsg('اطلاعات درس یا دبیر نامعتبر است.');
      return;
    }

    const res = addTimetableSlot({
      day: day as any,
      dayFa: dayObj.labelFa,
      period,
      timeRange: periodObj.time,
      subjectId: subject.id,
      subjectName: subject.name,
      subjectNameFa: subject.nameFa,
      teacherId: teacher.id,
      teacherName: teacher.name,
      teacherNameFa: teacher.nameFa,
      classId: targetClass.id,
      className: targetClass.name,
      classNameFa: targetClass.nameFa,
      room
    });

    if (res.success) {
      onOpenChange(false);
    } else {
      setErrorMsg(res.error || 'امکان ثبت این زنگ وجود ندارد.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 overflow-hidden bg-white border-zinc-200">
        <DialogHeader className="p-5 border-b border-zinc-200 bg-zinc-50/70">
          <DialogTitle className="text-base font-bold text-zinc-900 flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-zinc-800" />
            <span>تخصیص زنگ درسی به {targetClass.nameFa}</span>
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            {/* Day */}
            <div>
              <label className="text-xs font-semibold text-zinc-700 block mb-1">روز هفته:</label>
              <select
                value={day}
                onChange={e => setDay(e.target.value)}
                className="w-full h-9 px-3 rounded-xl border border-zinc-200 bg-zinc-50/50 text-xs text-zinc-900"
              >
                {daysOfWeek.map(d => (
                  <option key={d.key} value={d.key}>
                    {d.labelFa}
                  </option>
                ))}
              </select>
            </div>

            {/* Period */}
            <div>
              <label className="text-xs font-semibold text-zinc-700 block mb-1">زنگ کلاسی:</label>
              <select
                value={period}
                onChange={e => setPeriod(Number(e.target.value))}
                className="w-full h-9 px-3 rounded-xl border border-zinc-200 bg-zinc-50/50 text-xs text-zinc-900"
              >
                {periods.map(p => (
                  <option key={p.period} value={p.period}>
                    {p.labelFa} ({p.time})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Subject */}
          <div>
            <label className="text-xs font-semibold text-zinc-700 block mb-1">عنوان درس:</label>
            <select
              value={selectedSubjectId}
              onChange={e => handleSubjectChange(e.target.value)}
              className="w-full h-9 px-3 rounded-xl border border-zinc-200 bg-zinc-50/50 text-xs text-zinc-900"
            >
              {subjects.map(s => (
                <option key={s.id} value={s.id}>
                  {s.nameFa} (کد: {s.code}) - {s.departmentFa}
                </option>
              ))}
            </select>
          </div>

          {/* Teacher */}
          <div>
            <label className="text-xs font-semibold text-zinc-700 block mb-1">دبیر مدرس:</label>
            <select
              value={selectedTeacherId}
              onChange={e => setSelectedTeacherId(e.target.value)}
              className="w-full h-9 px-3 rounded-xl border border-zinc-200 bg-zinc-50/50 text-xs text-zinc-900"
            >
              {teachers.map(t => (
                <option key={t.id} value={t.id}>
                  {t.nameFa} ({t.specialtyFa || t.specialty})
                </option>
              ))}
            </select>
          </div>

          {/* Room */}
          <div>
            <label className="text-xs font-semibold text-zinc-700 block mb-1">شماره اتاق / فضا:</label>
            <Input
              value={room}
              onChange={e => setRoom(e.target.value)}
              placeholder="مثال: 201 یا آزمایشگاه فیزیک"
              className="h-9 text-xs"
              required
            />
          </div>

          <DialogFooter className="pt-3 border-t border-zinc-100 flex items-center justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
              انصراف
            </Button>
            <Button type="submit" variant="default" size="sm" className="bg-zinc-900 text-white">
              ثبت در جدول برنامه هفتگی
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
