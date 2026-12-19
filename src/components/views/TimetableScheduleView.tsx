import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Printer,
  Plus,
  Trash2
} from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { TimetableSlotDialog } from '../timetable/TimetableSlotDialog';
import { PrintExportModal } from '../common/PrintExportModal';

export const TimetableScheduleView: React.FC = () => {
  const {
    role,
    timetable,
    classes,
    students,
    currentTeacher,
    currentStudent,
    currentParent,
    selectedParentChildId,
    setSelectedParentChildId,
    getTeacherClasses,
    deleteTimetableSlot,
    language,
    t
  } = useApp();

  const isAdmin = role === 'admin';

  const parentChildren = useMemo(() => {
    if (role !== 'parent' || !currentParent) return [];
    return students.filter(s => currentParent.childrenIds.includes(s.id));
  }, [role, currentParent, students]);

  const activeParentChild = useMemo(() => {
    if (role !== 'parent') return undefined;
    return parentChildren.find(c => c.id === selectedParentChildId) || parentChildren[0];
  }, [role, parentChildren, selectedParentChildId]);

  const allowedClasses = useMemo(() => {
    if (role === 'teacher' && currentTeacher) {
      return getTeacherClasses(currentTeacher.id);
    }
    if (role === 'student' && currentStudent) {
      return classes.filter(c => c.id === currentStudent.classId);
    }
    if (role === 'parent' && activeParentChild) {
      return classes.filter(c => c.id === activeParentChild.classId);
    }
    return classes;
  }, [role, currentTeacher, getTeacherClasses, currentStudent, activeParentChild, classes]);

  const [selectedClassId, setSelectedClassId] = useState(
    allowedClasses[0]?.id || classes[0]?.id || 'c-8a'
  );
  const [selectedDayMobile, setSelectedDayMobile] = useState('Saturday');

  // Modals (Admin only for slot editing)
  const [isSlotDialogOpen, setIsSlotDialogOpen] = useState(false);
  const [slotDay, setSlotDay] = useState('Saturday');
  const [slotPeriod, setSlotPeriod] = useState(1);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  const activeClassId = allowedClasses.some(c => c.id === selectedClassId)
    ? selectedClassId
    : allowedClasses[0]?.id || classes[0]?.id || '';

  const selectedClass = allowedClasses.find(c => c.id === activeClassId) || allowedClasses[0];

  const daysOfWeek = useMemo(
    () => [
      { key: 'Saturday', label: t.sat },
      { key: 'Sunday', label: t.sun },
      { key: 'Monday', label: t.mon },
      { key: 'Tuesday', label: t.tue },
      { key: 'Wednesday', label: t.wed }
    ],
    [t]
  );

  const periods = useMemo(
    () => [
      { period: 1, time: '08:00 - 09:30', labelFa: 'زنگ اول' },
      { period: 2, time: '09:45 - 11:15', labelFa: 'زنگ دوم' },
      { period: 3, time: '11:30 - 13:00', labelFa: 'زنگ سوم' },
      { period: 4, time: '13:15 - 14:30', labelFa: 'زنگ چهارم' }
    ],
    []
  );

  const slotMap = useMemo(() => {
    const map = new Map<string, (typeof timetable)[number]>();
    for (const slot of timetable) {
      if (slot.classId === activeClassId) {
        map.set(`${slot.day}:${slot.period}`, slot);
      }
    }
    return map;
  }, [timetable, activeClassId]);

  const getSlot = (day: string, period: number) => slotMap.get(`${day}:${period}`);

  const handleOpenAddSlot = (dayKey?: string, periodNum?: number) => {
    if (!isAdmin) return;
    if (dayKey) setSlotDay(dayKey);
    if (periodNum) setSlotPeriod(periodNum);
    setIsSlotDialogOpen(true);
  };

  return (
    <div id="timetable-view" className="space-y-5">
      {/* 1. Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900">
            {t.scheduleTitle}
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            {language === 'fa'
              ? isAdmin
                ? 'تخصیص هوشمند برنامه هفتگی با سیستم پیشگیری از تداخل دبیر و فضا'
                : 'مشاهده برنامه هفتگی ساعات کلاسی مصوب'
              : isAdmin
              ? 'Smart timetable scheduling with automated collision detection'
              : 'View your approved weekly class timetable'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {role === 'parent' && parentChildren.length > 1 && (
            <select
              value={activeParentChild?.id || ''}
              onChange={e => setSelectedParentChildId(e.target.value)}
              className="h-9 text-xs bg-white border border-zinc-200 rounded-lg px-2.5 text-zinc-700 focus:outline-hidden font-medium"
            >
              {parentChildren.map(child => (
                <option key={child.id} value={child.id}>
                  {language === 'fa' ? child.nameFa : child.name}
                </option>
              ))}
            </select>
          )}

          <select
            value={activeClassId}
            onChange={e => setSelectedClassId(e.target.value)}
            disabled={allowedClasses.length <= 1}
            className="h-9 text-xs bg-white border border-zinc-200 rounded-lg px-2.5 text-zinc-700 focus:outline-hidden font-medium disabled:opacity-75"
          >
            {allowedClasses.map(c => (
              <option key={c.id} value={c.id}>
                {language === 'fa' ? c.nameFa : c.name}
              </option>
            ))}
          </select>

          {isAdmin && (
            <Button
              variant="default"
              size="sm"
              onClick={() => handleOpenAddSlot()}
              className="gap-1.5 bg-zinc-900 text-white hover:bg-zinc-800"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>تخصیص زنگ جدید</span>
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsPrintModalOpen(true)}
            className="gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">چاپ برنامه و اکسل</span>
          </Button>
        </div>
      </div>

      {/* 2. Mobile Day Switcher Tabs (visible on small screens) */}
      <div className="md:hidden flex overflow-x-auto gap-1 p-1 bg-zinc-100 rounded-xl">
        {daysOfWeek.map(d => (
          <button
            key={d.key}
            onClick={() => setSelectedDayMobile(d.key)}
            className={`flex-1 py-2 px-2.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
              selectedDayMobile === d.key
                ? 'bg-white text-zinc-950 shadow-xs'
                : 'text-zinc-600 hover:text-zinc-950'
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      {/* 3. Mobile Day Schedule Cards */}
      <div className="md:hidden space-y-2.5">
        {periods.map(p => {
          const slot = getSlot(selectedDayMobile, p.period);
          return (
            <Card key={p.period} className="border-zinc-200">
              <CardContent className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-zinc-100 text-zinc-800 flex items-center justify-center font-bold text-xs">
                    {p.period}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-zinc-900">
                      {slot ? (language === 'fa' ? slot.subjectNameFa : slot.subjectName) : 'مطالعه آزاد'}
                    </h4>
                    <p className="text-[11px] text-zinc-500 mt-0.5">
                      {slot ? (language === 'fa' ? slot.teacherNameFa : slot.teacherName) : '---'} • {p.time}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {slot ? (
                    <>
                      <Badge variant="outline" className="text-[10px] font-mono">
                        {slot.room}
                      </Badge>
                      {isAdmin && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteTimetableSlot(slot.id)}
                          className="h-7 w-7 p-0 text-zinc-400 hover:text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </>
                  ) : isAdmin ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenAddSlot(selectedDayMobile, p.period)}
                      className="h-7 text-xs text-zinc-500 hover:text-zinc-900"
                    >
                      + افزودن
                    </Button>
                  ) : (
                    <span className="text-[11px] text-zinc-400">زنگ آزاد</span>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 4. Desktop Weekly Matrix Grid */}
      <div className="hidden md:block bg-white rounded-2xl border border-zinc-200/80 shadow-xs overflow-hidden">
        <table className="w-full text-xs text-start border-collapse">
          <thead>
            <tr className="bg-zinc-50/80 text-zinc-600 border-b border-zinc-200">
              <th className="p-3.5 text-start font-bold border-e border-zinc-200 w-32 text-zinc-900">روزهای هفته</th>
              {periods.map(p => (
                <th key={p.period} className="p-3 text-center font-medium border-e border-zinc-200 last:border-e-0">
                  <div className="font-bold text-zinc-900">{p.labelFa}</div>
                  <div className="text-[11px] text-zinc-400 font-mono font-normal mt-0.5">{p.time}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200/70">
            {daysOfWeek.map(d => (
              <tr key={d.key} className="hover:bg-zinc-50/40 transition-colors">
                <td className="p-3.5 font-bold text-zinc-900 border-e border-zinc-200 bg-zinc-50/50">
                  {d.label}
                </td>
                {periods.map(p => {
                  const slot = getSlot(d.key, p.period);
                  return (
                    <td
                      key={p.period}
                      className="p-2 border-e border-zinc-200 last:border-e-0 align-top h-28"
                    >
                      {slot ? (
                        <div className="h-full p-2.5 rounded-xl border border-zinc-200 bg-zinc-50/80 flex flex-col justify-between hover:border-zinc-300 transition-colors group relative">
                          <div>
                            <div className="flex items-start justify-between gap-1">
                              <p className="font-bold text-xs text-zinc-900 leading-tight">
                                {language === 'fa' ? slot.subjectNameFa : slot.subjectName}
                              </p>
                              {isAdmin && (
                                <button
                                  onClick={() => deleteTimetableSlot(slot.id)}
                                  className="opacity-0 group-hover:opacity-100 p-1 text-zinc-400 hover:text-rose-600 transition-opacity"
                                  title="حذف این زنگ"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                            <p className="text-[11px] text-zinc-500 mt-1">
                              {language === 'fa' ? slot.teacherNameFa : slot.teacherName}
                            </p>
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1 font-mono">
                            <span>اتاق {slot.room}</span>
                          </div>
                        </div>
                      ) : isAdmin ? (
                        <button
                          type="button"
                          onClick={() => handleOpenAddSlot(d.key, p.period)}
                          className="w-full h-full rounded-xl border border-dashed border-zinc-200 hover:border-zinc-400 hover:bg-zinc-50 flex items-center justify-center text-zinc-400 hover:text-zinc-700 text-xs transition-colors"
                        >
                          + ثبت درس
                        </button>
                      ) : (
                        <div className="w-full h-full rounded-xl border border-dashed border-zinc-100 bg-zinc-50/30 flex items-center justify-center text-zinc-300 text-[11px]">
                          مطالعه آزاد
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Timetable Slot Dialog with conflict detection (Admin only) */}
      {isAdmin && selectedClass && (
        <TimetableSlotDialog
          open={isSlotDialogOpen}
          onOpenChange={setIsSlotDialogOpen}
          targetClass={selectedClass}
          defaultDay={slotDay}
          defaultPeriod={slotPeriod}
        />
      )}

      {/* Print / Export Modal */}
      <PrintExportModal
        open={isPrintModalOpen}
        onOpenChange={setIsPrintModalOpen}
        defaultClassId={activeClassId}
        defaultMode="timetable"
      />
    </div>
  );
};
