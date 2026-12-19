import React, { useState, useMemo, useDeferredValue } from 'react';
import { useApp } from '../../context/AppContext';
import { ClassRoom } from '../../types';
import {
  Search,
  Plus,
  Building,
  Eye,
  Edit,
  Trash2,
  LayoutGrid,
  List,
  Printer
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card, CardContent } from '../ui/card';
import { Input } from '../ui/input';
import { AlertDialog } from '../ui/alert-dialog';
import { ClassFormDialog } from '../classes/ClassFormDialog';
import { ClassDetailsModal } from '../classes/ClassDetailsModal';
import { PrintExportModal } from '../common/PrintExportModal';

export const ClassesView: React.FC = () => {
  const {
    role,
    classes,
    currentTeacher,
    currentStudent,
    getTeacherClasses,
    deleteClass
  } = useApp();

  const isAdmin = role === 'admin';

  const scopedClasses = useMemo(() => {
    if (role === 'teacher' && currentTeacher) {
      return getTeacherClasses(currentTeacher.id);
    }
    if (role === 'student' && currentStudent) {
      return classes.filter(c => c.id === currentStudent.classId);
    }
    return classes;
  }, [role, currentTeacher, getTeacherClasses, currentStudent, classes]);

  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [gradeFilter, setGradeFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'grade' | 'name' | 'students' | 'gpa'>('grade');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Modal states
  const [selectedClassForDetails, setSelectedClassForDetails] = useState<ClassRoom | null>(null);
  const [classToEdit, setClassToEdit] = useState<ClassRoom | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [classToDelete, setClassToDelete] = useState<ClassRoom | null>(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  // Filter & Sort
  const filtered = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();
    return scopedClasses
      .filter(c => {
        const matchSearch =
          !query ||
          c.nameFa.toLowerCase().includes(query) ||
          c.name.toLowerCase().includes(query) ||
          c.homeroomTeacherNameFa.toLowerCase().includes(query) ||
          (c.majorFa && c.majorFa.toLowerCase().includes(query)) ||
          (c.roomNumber && c.roomNumber.includes(query));

        const matchGrade = gradeFilter === 'all' || String(c.grade) === gradeFilter;

        return matchSearch && matchGrade;
      })
      .sort((a, b) => {
        if (sortBy === 'students') {
          return (b.studentCount || 0) - (a.studentCount || 0);
        }
        if (sortBy === 'gpa') {
          return (b.averageGpa || 0) - (a.averageGpa || 0);
        }
        if (sortBy === 'name') {
          return a.nameFa.localeCompare(b.nameFa, 'fa');
        }
        return a.grade - b.grade;
      });
  }, [scopedClasses, deferredSearch, gradeFilter, sortBy]);

  const handleOpenAdd = () => {
    if (!isAdmin) return;
    setClassToEdit(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (c: ClassRoom) => {
    if (!isAdmin) return;
    setClassToEdit(c);
    setIsFormOpen(true);
  };

  const handleConfirmDelete = () => {
    if (isAdmin && classToDelete) {
      deleteClass(classToDelete.id);
      setClassToDelete(null);
    }
  };

  return (
    <div id="classes-view" className="space-y-6">
      {/* 1. Header with Title & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900">
            {role === 'teacher' ? 'کلاس‌های تحت تدریس من' : role === 'student' ? 'اطلاعات کلاس من' : 'مدیریت کلاس‌ها و دوره‌های آموزشی'}
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            {isAdmin
              ? 'تعریف کلاس‌های درسی، تخصیص دبیران راهنما، ظرفیت اتاق‌ها و مدیریت دانش‌آموزان هر دوره'
              : 'مشاهده جزئیات کلاس، دبیر راهنما و برنامه درسی دوره'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-center">
          {(isAdmin || role === 'teacher') && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsPrintModalOpen(true)}
              className="gap-2"
            >
              <Printer className="w-4 h-4 text-zinc-600" />
              <span>چاپ لیست و خروجی اکسل</span>
            </Button>
          )}

          {isAdmin && (
            <Button
              variant="default"
              size="sm"
              onClick={handleOpenAdd}
              className="gap-2 bg-zinc-900 text-white"
            >
              <Plus className="w-4 h-4" />
              <span>ایجاد کلاس / دوره جدید</span>
            </Button>
          )}
        </div>
      </div>

      {/* 2. Search and Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-zinc-200/80 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 justify-between">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-zinc-400 absolute start-3 top-1/2 -translate-y-1/2" />
            <Input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="جستجوی کلاس بر اساس نام، پایه، رشته، اتاق یا دبیر راهنما..."
              className="ps-9 h-10 text-xs bg-zinc-50/50 border-zinc-200"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Grade Filter */}
            <div className="flex items-center gap-1 bg-zinc-100/80 p-1 rounded-xl overflow-x-auto">
              <button
                type="button"
                onClick={() => setGradeFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  gradeFilter === 'all'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                همه پایه‌ها
              </button>
              {[7, 8, 9, 10, 11, 12].map(g => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGradeFilter(String(g))}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    gradeFilter === String(g)
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  پایه {g}
                </button>
              ))}
            </div>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="h-9 px-3 rounded-xl border border-zinc-200 bg-white text-xs text-zinc-700 focus:outline-hidden"
            >
              <option value="grade">مرتب‌سازی: پایه تحصیلی</option>
              <option value="name">مرتب‌سازی: نام کلاس</option>
              <option value="students">بیشترین تعداد دانش‌آموز</option>
              <option value="gpa">بالاترین معدل کلاس</option>
            </select>

            {/* View Mode */}
            <div className="flex items-center border border-zinc-200 rounded-xl p-0.5 bg-white">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg text-xs transition-colors ${
                  viewMode === 'grid' ? 'bg-zinc-900 text-white' : 'text-zinc-400 hover:text-zinc-700'
                }`}
                title="نمایش کارتی"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg text-xs transition-colors ${
                  viewMode === 'table' ? 'bg-zinc-900 text-white' : 'text-zinc-400 hover:text-zinc-700'
                }`}
                title="نمایش جدولی"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-zinc-500 px-1 pt-1 border-t border-zinc-100">
          <span>نمایش {filtered.length} کلاس از مجموع {scopedClasses.length} کلاس فعال</span>
          {search && (
            <button
              onClick={() => setSearch('')}
              className="text-xs text-zinc-900 hover:underline"
            >
              پاک‌سازی جستجو
            </button>
          )}
        </div>
      </div>

      {/* 3. Empty State */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-zinc-200/80 p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-zinc-100 text-zinc-400 flex items-center justify-center mx-auto">
            <Building className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-semibold text-zinc-900">کلاسی با این مشخصات یافت نشد</h3>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            {isAdmin
              ? 'می‌توانید فیلتر جستجو را تغییر دهید یا با کلیک بر روی دکمه زیر کلاس جدیدی ایجاد کنید.'
              : 'می‌توانید فیلتر جستجو را تغییر دهید.'}
          </p>
          {isAdmin && (
            <Button variant="outline" size="sm" onClick={handleOpenAdd}>
              ایجاد کلاس جدید
            </Button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        /* 4. Grid View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(cls => {
            const fillRatio = Math.min(
              100,
              Math.round(((cls.studentCount || 0) / (cls.capacity || 30)) * 100)
            );

            return (
              <Card
                key={cls.id}
                className="group hover:border-zinc-300 hover:shadow-xs transition-all flex flex-col justify-between"
              >
                <CardContent className="p-4 flex flex-col justify-between h-full space-y-3.5">
                  <div>
                    {/* Top Row */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="w-8 h-8 rounded-lg bg-zinc-900 text-white flex items-center justify-center font-bold text-xs">
                          {cls.grade}
                        </span>
                        <div>
                          <h4 className="text-xs font-bold text-zinc-900 group-hover:text-zinc-950">
                            {cls.nameFa}
                          </h4>
                          <p className="text-[11px] text-zinc-400">
                            {cls.majorFa || 'عمومی'}
                          </p>
                        </div>
                      </div>

                      <Badge variant="outline" className="font-mono text-[10px]">
                        اتاق {cls.roomNumber}
                      </Badge>
                    </div>

                    {/* Teacher & Year */}
                    <div className="text-xs text-zinc-500 py-2 border-y border-zinc-100 space-y-1">
                      <div className="flex justify-between">
                        <span className="text-zinc-400">دبیر راهنما:</span>
                        <span className="font-medium text-zinc-800">
                          {cls.homeroomTeacherNameFa || 'تعیین نشده'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-400">سال تحصیلی:</span>
                        <span className="text-zinc-700">{cls.academicYear || '۱۴۰۴–۱۴۰۵'}</span>
                      </div>
                    </div>

                    {/* Capacity & GPA */}
                    <div className="pt-2 space-y-1.5 text-xs">
                      <div className="flex justify-between text-zinc-600">
                        <span className="text-zinc-400">دانش‌آموزان:</span>
                        <span className="font-medium text-zinc-900">
                          {cls.studentCount} از {cls.capacity} ({fillRatio}٪)
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-zinc-900 rounded-full"
                          style={{ width: `${fillRatio}%` }}
                        />
                      </div>

                      <div className="flex justify-between pt-1 text-[11px]">
                        <span className="text-zinc-400">میانگین معدل:</span>
                        <span className="font-bold text-emerald-600">{cls.averageGpa || 17.5}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-2 border-t border-zinc-100 flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedClassForDetails(cls)}
                      className="flex-1 text-xs gap-1.5 h-8"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{isAdmin || role === 'teacher' ? 'جزئیات و اعضا' : 'مشاهده جزئیات'}</span>
                    </Button>

                    {isAdmin && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenEdit(cls)}
                          className="h-8 px-2.5 text-zinc-600 hover:text-zinc-900"
                          title="ویرایش مشخصات"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setClassToDelete(cls)}
                          className="h-8 px-2.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50"
                          title="حذف کلاس"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        /* 5. Table View */
        <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead>
                <tr className="bg-zinc-50/80 border-b border-zinc-200 text-zinc-500 font-medium">
                  <th className="py-3 px-4 text-start">کلاس درس</th>
                  <th className="py-3 px-4 text-start">پایه و رشته</th>
                  <th className="py-3 px-4 text-start">دبیر راهنما</th>
                  <th className="py-3 px-4 text-center">شماره اتاق</th>
                  <th className="py-3 px-4 text-center">تعداد دانش‌آموز</th>
                  <th className="py-3 px-4 text-center">میانگین معدل</th>
                  <th className="py-3 px-4 text-center">وضعیت</th>
                  <th className="py-3 px-4 text-end">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filtered.map(cls => (
                  <tr key={cls.id} className="hover:bg-zinc-50/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-lg bg-zinc-100 text-zinc-900 flex items-center justify-center font-bold text-xs">
                          {cls.grade}
                        </span>
                        <div>
                          <p className="font-bold text-zinc-900">{cls.nameFa}</p>
                          <p className="text-[11px] text-zinc-400">{cls.academicYear}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-zinc-700">
                      <p className="font-medium">پایه {cls.grade}</p>
                      <p className="text-[11px] text-zinc-400">{cls.majorFa || 'عمومی'}</p>
                    </td>
                    <td className="py-3 px-4 text-zinc-800 font-medium">
                      {cls.homeroomTeacherNameFa || 'تعیین نشده'}
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-zinc-600">
                      {cls.roomNumber}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="font-bold text-zinc-900">{cls.studentCount}</span>
                      <span className="text-zinc-400 text-[11px]"> / {cls.capacity}</span>
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-emerald-600">
                      {cls.averageGpa || 17.5}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Badge
                        variant={cls.status === 'active' ? 'success' : 'neutral'}
                        className="text-[10px]"
                      >
                        {cls.status === 'active' ? 'فعال' : 'آرشیو'}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-end">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedClassForDetails(cls)}
                          className="h-8 text-xs text-zinc-700 hover:text-zinc-900"
                        >
                          مشاهده
                        </Button>
                        {isAdmin && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleOpenEdit(cls)}
                              className="h-8 px-2 text-zinc-600 hover:text-zinc-900"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setClassToDelete(cls)}
                              className="h-8 px-2 text-zinc-400 hover:text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. Form Dialog (Add / Edit - Admin only) */}
      {isAdmin && (
        <ClassFormDialog
          open={isFormOpen}
          onOpenChange={setIsFormOpen}
          classToEdit={classToEdit}
        />
      )}

      {/* 7. Large Details Modal */}
      <ClassDetailsModal
        open={!!selectedClassForDetails}
        onOpenChange={open => !open && setSelectedClassForDetails(null)}
        classItem={selectedClassForDetails}
        onEdit={c => handleOpenEdit(c)}
      />

      {/* 8. Delete Confirmation Alert Dialog (Admin only) */}
      {isAdmin && (
        <AlertDialog
          open={!!classToDelete}
          onOpenChange={open => !open && setClassToDelete(null)}
          title="آیا از حذف این کلاس اطمینان دارید؟"
          description={`با حذف «${classToDelete?.nameFa || ''}»، برنامه کلاسی و تخصیص دانش‌آموزان به این دوره لغو خواهد شد.`}
          confirmLabel="تأیید و حذف کلاس"
          cancelLabel="انصراف"
          variant="destructive"
          onConfirm={handleConfirmDelete}
        />
      )}

      {/* 9. Print / Export Modal */}
      {(isAdmin || role === 'teacher') && (
        <PrintExportModal
          open={isPrintModalOpen}
          onOpenChange={setIsPrintModalOpen}
          defaultClassId={scopedClasses[0]?.id}
          defaultMode="roster"
        />
      )}
    </div>
  );
};
