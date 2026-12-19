import React, { useDeferredValue, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Teacher } from '../../types';
import {
  Search,
  Plus,
  Phone,
  Mail,
  BookOpen,
  GraduationCap,
  Eye,
  Edit,
  Trash2,
  UserCheck,
  Filter,
  ArrowUpDown,
  LayoutGrid,
  List,
  SlidersHorizontal
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card, CardContent } from '../ui/card';
import { Avatar } from '../ui/avatar';
import { Input } from '../ui/input';
import { AlertDialog } from '../ui/alert-dialog';
import { TeacherFormDialog } from '../teachers/TeacherFormDialog';
import { TeacherProfileModal } from '../teachers/TeacherProfileModal';

export const TeachersView: React.FC = () => {
  const { role, teachers, deleteTeacher, toggleTeacherStatus } = useApp();
  const isAdmin = role === 'admin';

  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'on_leave' | 'part_time'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'experience' | 'hours'>('name');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Dialog states
  const [selectedTeacherForProfile, setSelectedTeacherForProfile] = useState<Teacher | null>(null);
  const [teacherToEdit, setTeacherToEdit] = useState<Teacher | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [teacherToDelete, setTeacherToDelete] = useState<Teacher | null>(null);

  // Filter & Sort
  const filtered = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();
    return teachers
      .filter(teacher => {
        const matchSearch =
          !query ||
          teacher.nameFa.toLowerCase().includes(query) ||
          teacher.name.toLowerCase().includes(query) ||
          (teacher.teacherCode && teacher.teacherCode.toLowerCase().includes(query)) ||
          (teacher.phone && teacher.phone.includes(query)) ||
          (teacher.specialtyFa && teacher.specialtyFa.toLowerCase().includes(query)) ||
          teacher.subjectNamesFa.some(s => s.toLowerCase().includes(query));

        const matchStatus = statusFilter === 'all' || teacher.status === statusFilter;

        return matchSearch && matchStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'experience') {
          return (b.experienceYears || 0) - (a.experienceYears || 0);
        }
        if (sortBy === 'hours') {
          return (b.weeklyHours || 0) - (a.weeklyHours || 0);
        }
        return (a.nameFa || a.name).localeCompare(b.nameFa || b.name, 'fa');
      });
  }, [teachers, deferredSearch, statusFilter, sortBy]);

  const handleOpenAdd = () => {
    if (!isAdmin) return;
    setTeacherToEdit(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (t: Teacher) => {
    setTeacherToEdit(t);
    setIsFormOpen(true);
  };

  const handleConfirmDelete = () => {
    if (teacherToDelete) {
      deleteTeacher(teacherToDelete.id);
      setTeacherToDelete(null);
    }
  };

  return (
    <div id="teachers-view" className="space-y-6">
      {/* 1. Header with Title & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900">
            مدیریت معلمان و کادر آموزشی
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            ساماندهی مشخصات پرسنلی دبیران، تخصیص دروس تخصصی، برنامه هفتگی و ارزشیابی آموزشی
          </p>
        </div>

        {isAdmin && (
          <Button
            variant="default"
            size="sm"
            onClick={handleOpenAdd}
            className="gap-2 shrink-0 self-start sm:self-center"
          >
            <Plus className="w-4 h-4" />
            <span>افزودن معلم جدید</span>
          </Button>
        )}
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
              placeholder="جستجوی دبیر بر اساس نام، تخصص، درس، کد پرسنلی یا تلفن..."
              className="ps-9 h-10 text-xs bg-zinc-50/50 border-zinc-200"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Status Filter */}
            <div className="flex items-center gap-1 bg-zinc-100/80 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  statusFilter === 'all'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                همه ({teachers.length})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('active')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  statusFilter === 'active'
                    ? 'bg-white text-emerald-700 shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                فعال ({teachers.filter(t => t.status === 'active').length})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('on_leave')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  statusFilter === 'on_leave'
                    ? 'bg-white text-amber-700 shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                در مرخصی ({teachers.filter(t => t.status === 'on_leave').length})
              </button>
            </div>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="h-9 px-3 rounded-xl border border-zinc-200 bg-white text-xs text-zinc-700 focus:outline-hidden"
            >
              <option value="name">مرتب‌سازی: الفبا</option>
              <option value="experience">بیشترین سابقه تدریس</option>
              <option value="hours">بیشترین ساعت هفتگی</option>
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
          <span>نمایش {filtered.length} دبیر از مجموع {teachers.length} نفر کادر هیئت علمی</span>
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
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-semibold text-zinc-900">معلمی با این مشخصات یافت نشد</h3>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            عبارت جستجو یا فیلتر انتخابی خود را بررسی نمایید، یا با کلیک روی دکمه زیر معلم جدید ثبت کنید.
          </p>
          <Button variant="outline" size="sm" onClick={handleOpenAdd}>
            افزودن معلم جدید
          </Button>
        </div>
      ) : viewMode === 'grid' ? (
        /* 4. Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(teacher => (
            <Card
              key={teacher.id}
              className="group hover:border-zinc-300 hover:shadow-xs transition-all flex flex-col justify-between"
            >
              <CardContent className="p-5 flex flex-col justify-between h-full space-y-4">
                <div>
                  {/* Top info */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={teacher.avatar}
                        alt={teacher.nameFa}
                        fallback={teacher.nameFa[0]}
                        size="lg"
                        className="border border-zinc-200"
                      />
                      <div>
                        <h4 className="text-sm font-bold text-zinc-900 group-hover:text-zinc-950">
                          {teacher.nameFa}
                        </h4>
                        <p className="text-xs text-zinc-500 font-medium">
                          {teacher.specialtyFa || teacher.specialty || 'دبیر تخصصی'}
                        </p>
                        <span className="text-[10px] font-mono text-zinc-400">
                          {teacher.teacherCode}
                        </span>
                      </div>
                    </div>

                    <Badge
                      variant={teacher.status === 'active' ? 'success' : teacher.status === 'on_leave' ? 'warning' : 'neutral'}
                      className="text-[10px]"
                    >
                      {teacher.status === 'active' ? 'فعال' : teacher.status === 'on_leave' ? 'در مرخصی' : 'پاره‌وقت'}
                    </Badge>
                  </div>

                  {/* Details row */}
                  <div className="space-y-2 py-3 border-y border-zinc-100 text-xs">
                    <div className="flex justify-between text-zinc-600">
                      <span className="text-zinc-400">دروس تخصصی:</span>
                      <span className="font-medium text-zinc-900 text-end">
                        {teacher.subjectNamesFa.length > 0
                          ? teacher.subjectNamesFa.join('، ')
                          : 'نامشخص'}
                      </span>
                    </div>

                    <div className="flex justify-between text-zinc-600">
                      <span className="text-zinc-400">سابقه و ساعات تدریس:</span>
                      <span className="font-medium text-zinc-900">
                        {teacher.experienceYears} سال • {teacher.weeklyHours} ساعت
                      </span>
                    </div>

                    <div className="flex justify-between text-zinc-600">
                      <span className="text-zinc-400">کلاس‌های تحت تدریس:</span>
                      <span className="font-medium text-zinc-900">
                        {teacher.classIds?.length || 0} کلاس
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Action Buttons */}
                <div className="pt-1 space-y-2">
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedTeacherForProfile(teacher)}
                      className="flex-1 text-xs gap-1.5 h-8"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>مشاهده پروفایل</span>
                    </Button>

                    {isAdmin && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenEdit(teacher)}
                          className="h-8 px-2.5 text-zinc-600 hover:text-zinc-900"
                          title="ویرایش مشخصات"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setTeacherToDelete(teacher)}
                          className="h-8 px-2.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50"
                          title="حذف معلم"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        /* 5. Table View */
        <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead>
                <tr className="bg-zinc-50/80 border-b border-zinc-200 text-zinc-500 font-medium">
                  <th className="py-3 px-4 text-start">دبیر</th>
                  <th className="py-3 px-4 text-start">کد پرسنلی</th>
                  <th className="py-3 px-4 text-start">تخصص / مدرک</th>
                  <th className="py-3 px-4 text-start">دروس تدریس</th>
                  <th className="py-3 px-4 text-center">سابقه</th>
                  <th className="py-3 px-4 text-center">ساعات هفتگی</th>
                  <th className="py-3 px-4 text-center">وضعیت</th>
                  <th className="py-3 px-4 text-end">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filtered.map(teacher => (
                  <tr key={teacher.id} className="hover:bg-zinc-50/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <Avatar
                          src={teacher.avatar}
                          alt={teacher.nameFa}
                          fallback={teacher.nameFa[0]}
                          size="sm"
                        />
                        <div>
                          <p className="font-bold text-zinc-900">{teacher.nameFa}</p>
                          <p className="text-[11px] text-zinc-400" dir="ltr">{teacher.phone}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-zinc-600">
                      {teacher.teacherCode}
                    </td>
                    <td className="py-3 px-4 text-zinc-700">
                      <p className="font-medium">{teacher.specialtyFa || teacher.specialty}</p>
                      <p className="text-[11px] text-zinc-400">{teacher.degreeFa || teacher.degree}</p>
                    </td>
                    <td className="py-3 px-4 text-zinc-700">
                      {teacher.subjectNamesFa.join('، ')}
                    </td>
                    <td className="py-3 px-4 text-center font-medium text-zinc-900">
                      {teacher.experienceYears} سال
                    </td>
                    <td className="py-3 px-4 text-center font-medium text-zinc-900">
                      {teacher.weeklyHours} ساعت
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Badge
                        variant={teacher.status === 'active' ? 'success' : teacher.status === 'on_leave' ? 'warning' : 'neutral'}
                        className="text-[10px]"
                      >
                        {teacher.status === 'active' ? 'فعال' : teacher.status === 'on_leave' ? 'در مرخصی' : 'پاره‌وقت'}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-end">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedTeacherForProfile(teacher)}
                          className="h-8 text-xs text-zinc-700 hover:text-zinc-900"
                        >
                          پروفایل
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenEdit(teacher)}
                          className="h-8 px-2 text-zinc-600 hover:text-zinc-900"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setTeacherToDelete(teacher)}
                          className="h-8 px-2 text-zinc-400 hover:text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. Form Dialog (Add / Edit) */}
      <TeacherFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        teacherToEdit={teacherToEdit}
      />

      {/* 7. Large Person-Centric Profile Modal */}
      <TeacherProfileModal
        open={!!selectedTeacherForProfile}
        onOpenChange={open => !open && setSelectedTeacherForProfile(null)}
        teacher={selectedTeacherForProfile}
        onEdit={t => handleOpenEdit(t)}
      />

      {/* 8. Delete Confirmation Alert Dialog */}
      <AlertDialog
        open={!!teacherToDelete}
        onOpenChange={open => !open && setTeacherToDelete(null)}
        title="آیا از حذف این معلم اطمینان دارید؟"
        description={`با حذف «${teacherToDelete?.nameFa || ''}»، اطلاعات پرسنلی و سوابق تدریس ایشان از سامانه حذف شده و کلاس‌های تحت پوشش بدون دبیر راهنما ثبت خواهند شد.`}
        confirmLabel="تأیید و حذف معلم"
        cancelLabel="انصراف"
        variant="destructive"
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};
