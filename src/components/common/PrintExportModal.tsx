import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Printer,
  Download,
  FileSpreadsheet,
  FileText,
  CalendarDays
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/tabs';

interface PrintExportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultClassId?: string;
  defaultStudentId?: string;
  defaultMode?: 'roster' | 'reportCard' | 'timetable';
}

const escapeCsvCell = (value: string | number | undefined): string => {
  const raw = String(value ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
};

export const PrintExportModal: React.FC<PrintExportModalProps> = ({
  open,
  onOpenChange,
  defaultClassId,
  defaultStudentId,
  defaultMode = 'roster'
}) => {
  const {
    classes,
    students,
    subjects,
    timetable,
    grades,
    role,
    currentTeacher,
    currentStudent,
    currentParent,
    selectedParentChildId,
    getTeacherClasses,
    showToast
  } = useApp();

  const canAccessRoster = role === 'admin' || role === 'teacher';
  const initialMode =
    !canAccessRoster && defaultMode === 'roster' ? 'reportCard' : defaultMode;

  const [activeTab, setActiveTab] = useState<'roster' | 'reportCard' | 'timetable'>(initialMode);

  const allowedClasses = useMemo(() => {
    if (role === 'teacher' && currentTeacher) {
      return getTeacherClasses(currentTeacher.id);
    }
    if (role === 'student' && currentStudent) {
      return classes.filter(c => c.id === currentStudent.classId);
    }
    if (role === 'parent' && currentParent) {
      const childClassIds = new Set(
        students.filter(s => currentParent.childrenIds.includes(s.id)).map(s => s.classId)
      );
      return classes.filter(c => childClassIds.has(c.id));
    }
    return classes;
  }, [role, currentTeacher, getTeacherClasses, currentStudent, currentParent, students, classes]);

  const [selectedClassId, setSelectedClassId] = useState<string>(
    defaultClassId || allowedClasses[0]?.id || classes[0]?.id || ''
  );

  const activeClassId = allowedClasses.some(c => c.id === selectedClassId)
    ? selectedClassId
    : allowedClasses[0]?.id || classes[0]?.id || '';

  const scopedStudents = useMemo(() => {
    if (role === 'student') {
      return currentStudent ? [currentStudent] : [];
    }
    if (role === 'parent' && currentParent) {
      const childIdSet = new Set(currentParent.childrenIds);
      return students.filter(s => childIdSet.has(s.id));
    }
    return students.filter(s => s.classId === activeClassId);
  }, [role, currentStudent, currentParent, students, activeClassId]);

  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    defaultStudentId || selectedParentChildId || scopedStudents[0]?.id || ''
  );

  const currentClass = allowedClasses.find(c => c.id === activeClassId) || allowedClasses[0] || classes[0];
  const classStudents = scopedStudents;
  const selectedStudent =
    scopedStudents.find(s => s.id === (defaultStudentId || selectedStudentId)) ||
    scopedStudents[0];

  const studentGrades = useMemo(
    () => grades.filter(g => g.studentId === selectedStudent?.id),
    [grades, selectedStudent]
  );

  // Print action
  const handlePrint = () => {
    window.print();
  };

  // Export CSV Action
  const handleExportCSV = () => {
    let csvContent = '';
    let filename = '';

    if (activeTab === 'roster' && canAccessRoster) {
      filename = `لیست_کلاسی_${currentClass?.nameFa || 'class'}.csv`;
      csvContent = 'ردیف,کد دانش‌آموزی,نام و نام خانوادگی,پایه,معدل,درصد حضور,تماس ولی,وضعیت\n';
      classStudents.forEach((st, idx) => {
        csvContent += [
          idx + 1,
          escapeCsvCell(st.studentCode),
          escapeCsvCell(st.nameFa),
          escapeCsvCell(`پایه ${st.grade}`),
          st.averageGrade,
          `${st.attendanceRate}%`,
          escapeCsvCell(st.parentPhone || st.emergencyContact),
          escapeCsvCell(st.status === 'active' ? 'فعال' : 'مشروط')
        ].join(',') + '\n';
      });
    } else if (activeTab === 'reportCard' || !canAccessRoster) {
      filename = `کارنامه_${selectedStudent?.nameFa || 'دانش_آموز'}.csv`;
      csvContent = 'ردیف,کد درس,عنوان درس,دپارتمان,ضریب واحد,نمره پایانی,وضعیت\n';
      subjects.forEach((sub, idx) => {
        const subGrades = studentGrades.filter(g => g.subjectId === sub.id);
        const latestGrade = subGrades[0]?.score ?? selectedStudent?.averageGrade ?? 18;
        csvContent += [
          idx + 1,
          escapeCsvCell(sub.code),
          escapeCsvCell(sub.nameFa),
          escapeCsvCell(sub.departmentFa),
          sub.credits,
          latestGrade,
          escapeCsvCell(latestGrade >= 10 ? 'قبول' : 'مردود')
        ].join(',') + '\n';
      });
    } else {
      filename = `برنامه_هفتگی_${currentClass?.nameFa || 'class'}.csv`;
      csvContent = 'روز,زنگ,ساعت,عنوان درس,دبیر مدرس,اتاق\n';
      const classSlots = timetable.filter(s => s.classId === activeClassId);
      classSlots.forEach(slot => {
        csvContent += [
          escapeCsvCell(slot.dayFa),
          escapeCsvCell(`زنگ ${slot.period}`),
          escapeCsvCell(slot.timeRange || ''),
          escapeCsvCell(slot.subjectNameFa),
          escapeCsvCell(slot.teacherNameFa),
          escapeCsvCell(`اتاق ${slot.room}`)
        ].join(',') + '\n';
      });
    }

    // Add BOM for proper UTF-8 Persian in Excel
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast('خروجی اکسل ذخیره شد', `فایل ${filename} با موفقیت بارگیری گردید.`);
  };

  const daysOfWeek = [
    { key: 'Saturday', label: 'شنبه' },
    { key: 'Sunday', label: 'یک‌شنبه' },
    { key: 'Monday', label: 'دوشنبه' },
    { key: 'Tuesday', label: 'سه‌شنبه' },
    { key: 'Wednesday', label: 'چهارشنبه' }
  ];

  const periods = [
    { period: 1, time: '۰۸:۰۰ - ۰۹:۳۰', label: 'زنگ اول' },
    { period: 2, time: '۰۹:۴۵ - ۱۱:۱۵', label: 'زنگ دوم' },
    { period: 3, time: '۱۱:۳۰ - ۱۳:۰۰', label: 'زنگ سوم' },
    { period: 4, time: '۱۳:۱۵ - ۱۴:۳۰', label: 'زنگ چهارم' }
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col p-0 overflow-hidden bg-zinc-50 border-zinc-200">
        <DialogHeader className="p-4 sm:p-5 bg-white border-b border-zinc-200 flex flex-row items-center justify-between">
          <div>
            <DialogTitle className="text-base sm:text-lg font-bold text-zinc-900 flex items-center gap-2">
              <Printer className="w-5 h-5 text-zinc-700" />
              <span>مرکز چاپ اسناد رسمی و دریافت خروجی اکسل</span>
            </DialogTitle>
            <p className="text-xs text-zinc-500 mt-0.5">
              تهیه نسخه‌های استاندارد A4 قابل چاپ و فایل‌های گزارش CSV سازگار با Excel
            </p>
          </div>
        </DialogHeader>

        <div className="p-4 sm:p-5 flex-1 overflow-y-auto space-y-4">
          {/* Controls Bar */}
          <div className="bg-white p-3.5 rounded-xl border border-zinc-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-zinc-700">انتخاب کلاس:</span>
              <select
                value={activeClassId}
                onChange={e => setSelectedClassId(e.target.value)}
                disabled={allowedClasses.length <= 1}
                className="h-9 px-3 rounded-lg border border-zinc-200 text-xs bg-zinc-50 font-medium text-zinc-900 disabled:opacity-70"
              >
                {allowedClasses.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.nameFa} {canAccessRoster ? `(${c.studentCount} دانش‌آموز)` : ''}
                  </option>
                ))}
              </select>

              {activeTab === 'reportCard' && (
                <>
                  <span className="text-xs font-semibold text-zinc-700 mr-2">دانش‌آموز:</span>
                  <select
                    value={selectedStudent?.id || ''}
                    onChange={e => setSelectedStudentId(e.target.value)}
                    disabled={classStudents.length <= 1}
                    className="h-9 px-3 rounded-lg border border-zinc-200 text-xs bg-zinc-50 font-medium text-zinc-900 disabled:opacity-70"
                  >
                    {classStudents.map(st => (
                      <option key={st.id} value={st.id}>
                        {st.nameFa} (کد: {st.studentCode})
                      </option>
                    ))}
                  </select>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportCSV}
                className="text-xs gap-1.5 h-9"
              >
                <Download className="w-4 h-4 text-emerald-600" />
                <span>خروجی اکسل (CSV)</span>
              </Button>
              <Button
                variant="default"
                size="sm"
                onClick={handlePrint}
                className="text-xs gap-1.5 h-9 bg-zinc-900 hover:bg-zinc-800 text-white"
              >
                <Printer className="w-4 h-4" />
                <span>چاپ مستقیم (A4)</span>
              </Button>
            </div>
          </div>

          {/* Template Selector Tabs */}
          <Tabs
            value={activeTab}
            onValueChange={v => {
              if (v === 'roster' && !canAccessRoster) return;
              setActiveTab(v as 'roster' | 'reportCard' | 'timetable');
            }}
            className="w-full"
          >
            <TabsList className="bg-white border border-zinc-200 p-1 w-full flex justify-start rounded-xl">
              {canAccessRoster && (
                <TabsTrigger value="roster" className="text-xs gap-1.5 flex-1">
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>لیست کلاسی و حضور و غیاب دستی</span>
                </TabsTrigger>
              )}
              <TabsTrigger value="reportCard" className="text-xs gap-1.5 flex-1">
                <FileText className="w-4 h-4" />
                <span>کارنامه رسمی و ریز نمرات تحصیلی</span>
              </TabsTrigger>
              <TabsTrigger value="timetable" className="text-xs gap-1.5 flex-1">
                <CalendarDays className="w-4 h-4" />
                <span>برنامه هفتگی ساعات کلاسی</span>
              </TabsTrigger>
            </TabsList>

            {/* PREVIEW CONTAINER (Styled like an A4 paper) */}
            <div className="mt-4 bg-white p-6 sm:p-8 rounded-2xl border border-zinc-300 shadow-sm print:p-0 print:border-none print:shadow-none min-h-[500px]">
              
              {/* TAB 1: Class Roster Sheet */}
              {canAccessRoster && <TabsContent value="roster" className="m-0 space-y-4">
                {/* Official School Header */}
                <div className="border-b-2 border-zinc-900 pb-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-zinc-900 text-white flex items-center justify-center font-bold text-lg">
                      د
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-zinc-950">دبیرستان هوشمند و پیشرفته دانا</h3>
                      <p className="text-xs text-zinc-600">لیست رسمی حضور و غیاب و نمرات مستمر کلاسی</p>
                    </div>
                  </div>
                  <div className="text-left text-xs text-zinc-600 space-y-0.5">
                    <p>کلاس: <strong className="text-zinc-900">{currentClass?.nameFa}</strong></p>
                    <p>دبیر راهنما: <strong className="text-zinc-900">{currentClass?.homeroomTeacherNameFa}</strong></p>
                    <p>سال تحصیلی: {currentClass?.academicYear}</p>
                  </div>
                </div>

                {/* Table */}
                <table className="w-full text-xs text-start border-collapse border border-zinc-300">
                  <thead>
                    <tr className="bg-zinc-100 text-zinc-800 font-bold border-b border-zinc-300">
                      <th className="p-2 border border-zinc-300 w-10 text-center">ردیف</th>
                      <th className="p-2 border border-zinc-300 w-24 text-center">کد تحصیلی</th>
                      <th className="p-2 border border-zinc-300 text-start">نام و نام خانوادگی</th>
                      <th className="p-2 border border-zinc-300 w-16 text-center">معدل</th>
                      <th className="p-2 border border-zinc-300 w-16 text-center">جلسه ۱</th>
                      <th className="p-2 border border-zinc-300 w-16 text-center">جلسه ۲</th>
                      <th className="p-2 border border-zinc-300 w-16 text-center">جلسه ۳</th>
                      <th className="p-2 border border-zinc-300 w-20 text-center">نمره مستمر</th>
                      <th className="p-2 border border-zinc-300 text-start">ملاحظات و امضای ولی</th>
                    </tr>
                  </thead>
                  <tbody>
                    {classStudents.map((st, i) => (
                      <tr key={st.id} className="border-b border-zinc-200">
                        <td className="p-2 border border-zinc-300 text-center font-mono">{i + 1}</td>
                        <td className="p-2 border border-zinc-300 text-center font-mono">{st.studentCode}</td>
                        <td className="p-2 border border-zinc-300 font-bold text-zinc-900">{st.nameFa}</td>
                        <td className="p-2 border border-zinc-300 text-center font-semibold">{st.averageGrade}</td>
                        <td className="p-2 border border-zinc-300 text-center"></td>
                        <td className="p-2 border border-zinc-300 text-center"></td>
                        <td className="p-2 border border-zinc-300 text-center"></td>
                        <td className="p-2 border border-zinc-300 text-center"></td>
                        <td className="p-2 border border-zinc-300 text-zinc-400 text-[10px]">
                          {st.parentPhone ? `تماس: ${st.parentPhone}` : ''}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Footer Signatures */}
                <div className="pt-8 flex items-center justify-between text-xs text-zinc-700">
                  <div className="text-center space-y-4">
                    <p className="font-semibold">امضای دبیر درس مربوطه</p>
                    <div className="w-32 border-b border-zinc-400"></div>
                  </div>
                  <div className="text-center space-y-4">
                    <p className="font-semibold">امضای معاونت آموزشی</p>
                    <div className="w-32 border-b border-zinc-400"></div>
                  </div>
                  <div className="text-center space-y-4">
                    <p className="font-semibold">مهر و امضای مدیریت دبیرستان</p>
                    <div className="w-32 border-b border-zinc-400"></div>
                  </div>
                </div>
              </TabsContent>}

              {/* TAB 2: Official Student Report Card */}
              <TabsContent value="reportCard" className="m-0 space-y-4">
                <div className="border-b-2 border-zinc-900 pb-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-zinc-900 text-white flex items-center justify-center font-bold text-lg">
                      د
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-zinc-950">وزارت آموزش و پرورش - دبیرستان دانا</h3>
                      <p className="text-xs text-zinc-600">کارنامه رسمی ارزشیابی نوبت اول سال تحصیلی ۱۴۰۳-۱۴۰۴</p>
                    </div>
                  </div>
                  <div className="text-left text-xs text-zinc-600 space-y-0.5">
                    <p>تاریخ صدور: <strong>۱۴۰۳/۱۱/۰۱</strong></p>
                    <p>کد ملی / تحصیلی: <strong className="font-mono">{selectedStudent?.studentCode}</strong></p>
                  </div>
                </div>

                {/* Student Info Bar */}
                <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-zinc-500">نام دانش‌آموز:</span>{' '}
                    <strong className="text-zinc-900">{selectedStudent?.nameFa}</strong>
                  </div>
                  <div>
                    <span className="text-zinc-500">پایه و کلاس:</span>{' '}
                    <strong className="text-zinc-900">{currentClass?.nameFa}</strong>
                  </div>
                  <div>
                    <span className="text-zinc-500">نام پدر / ولی:</span>{' '}
                    <strong className="text-zinc-900">{selectedStudent?.parentNameFa}</strong>
                  </div>
                  <div>
                    <span className="text-zinc-500">معدل کل:</span>{' '}
                    <strong className="text-emerald-700 font-bold">{selectedStudent?.averageGrade} از ۲۰</strong>
                  </div>
                </div>

                {/* Subject Grades Table */}
                <table className="w-full text-xs text-start border-collapse border border-zinc-300">
                  <thead>
                    <tr className="bg-zinc-100 text-zinc-800 font-bold border-b border-zinc-300">
                      <th className="p-2 border border-zinc-300 text-center w-10">ردیف</th>
                      <th className="p-2 border border-zinc-300 text-start">عنوان درس</th>
                      <th className="p-2 border border-zinc-300 text-center w-24">ضریب واحد</th>
                      <th className="p-2 border border-zinc-300 text-center w-24">نمره مستمر</th>
                      <th className="p-2 border border-zinc-300 text-center w-24">نمره پایانی</th>
                      <th className="p-2 border border-zinc-300 text-center w-24">نمره کل</th>
                      <th className="p-2 border border-zinc-300 text-center w-24">نتیجه</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjects.slice(0, 8).map((sub, idx) => {
                      const gradeRecord = studentGrades.find(g => g.subjectId === sub.id);
                      const score = gradeRecord?.score || (selectedStudent?.averageGrade ? +(selectedStudent.averageGrade + (idx % 2 === 0 ? 0.5 : -0.5)).toFixed(1) : 18);
                      return (
                        <tr key={sub.id} className="border-b border-zinc-200">
                          <td className="p-2 border border-zinc-300 text-center font-mono">{idx + 1}</td>
                          <td className="p-2 border border-zinc-300 font-semibold">{sub.nameFa}</td>
                          <td className="p-2 border border-zinc-300 text-center">{sub.credits}</td>
                          <td className="p-2 border border-zinc-300 text-center">{score}</td>
                          <td className="p-2 border border-zinc-300 text-center">{score}</td>
                          <td className="p-2 border border-zinc-300 text-center font-bold text-zinc-950">{score}</td>
                          <td className="p-2 border border-zinc-300 text-center font-medium text-emerald-700">قبول</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {/* Conduct & Remarks */}
                <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-200 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-zinc-500">نمره انضباط:</span>{' '}
                    <strong className="text-zinc-900 font-bold">۲۰ (عالی)</strong>
                  </div>
                  <div>
                    <span className="text-zinc-500">وضعیت تحصیلی نهایی:</span>{' '}
                    <strong className="text-emerald-700 font-bold">احراز رتبه ممتاز پایه</strong>
                  </div>
                  <div>
                    <span className="text-zinc-500">تعداد غیبت موجه:</span>{' '}
                    <strong className="text-zinc-900">۰ جلسه</strong>
                  </div>
                </div>

                <div className="pt-6 flex items-center justify-between text-xs text-zinc-700">
                  <div className="text-center space-y-4">
                    <p className="font-semibold">دبیر راهنمای کلاس</p>
                    <div className="w-32 border-b border-zinc-400"></div>
                  </div>
                  <div className="text-center space-y-4">
                    <p className="font-semibold">مدیر دبیرستان</p>
                    <div className="w-32 border-b border-zinc-400"></div>
                  </div>
                </div>
              </TabsContent>

              {/* TAB 3: Timetable Schedule */}
              <TabsContent value="timetable" className="m-0 space-y-4">
                <div className="border-b-2 border-zinc-900 pb-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-zinc-900 text-white flex items-center justify-center font-bold text-lg">
                      د
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-zinc-950">دبیرستان هوشمند دانا</h3>
                      <p className="text-xs text-zinc-600">برنامه هفتگی ساعات کلاسی و تقویم درسی ترم جاری</p>
                    </div>
                  </div>
                  <div className="text-left text-xs text-zinc-600 space-y-0.5">
                    <p>کلاس: <strong className="text-zinc-900">{currentClass?.nameFa}</strong></p>
                    <p>اتاق: <strong className="text-zinc-900">{currentClass?.roomNumber}</strong></p>
                  </div>
                </div>

                {/* Timetable Grid */}
                <table className="w-full text-xs text-start border-collapse border border-zinc-300">
                  <thead>
                    <tr className="bg-zinc-100 text-zinc-800 font-bold">
                      <th className="p-2 border border-zinc-300 text-center w-24">روز هفته</th>
                      {periods.map(p => (
                        <th key={p.period} className="p-2 border border-zinc-300 text-center">
                          <p className="font-bold">{p.label}</p>
                          <p className="text-[10px] text-zinc-500 font-mono font-normal">{p.time}</p>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {daysOfWeek.map(day => (
                      <tr key={day.key} className="border-b border-zinc-300">
                        <td className="p-2.5 border border-zinc-300 font-bold bg-zinc-50 text-center text-zinc-900">
                          {day.label}
                        </td>
                        {periods.map(p => {
                          const slot = timetable.find(
                            s => s.classId === activeClassId && s.day === day.key && s.period === p.period
                          );
                          return (
                            <td key={p.period} className="p-2.5 border border-zinc-300 text-center">
                              {slot ? (
                                <div>
                                  <p className="font-bold text-zinc-900">{slot.subjectNameFa}</p>
                                  <p className="text-[10px] text-zinc-500 mt-0.5">{slot.teacherNameFa}</p>
                                  <p className="text-[10px] text-zinc-400 font-mono">اتاق {slot.room}</p>
                                </div>
                              ) : (
                                <span className="text-zinc-300 text-[11px]">-</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TabsContent>

            </div>
          </Tabs>
        </div>

        <DialogFooter className="p-4 bg-white border-t border-zinc-200 flex items-center justify-between">
          <p className="text-xs text-zinc-500">
            * برای چاپ بدون حاشیه مرورگر، در پنجره چاپ گزینه "Background graphics" را فعال فرمایید.
          </p>
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            بستن
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
