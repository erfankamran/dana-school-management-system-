import React, { useDeferredValue, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Subject } from '../../types';
import {
  Search,
  Plus,
  BookOpen,
  Eye,
  Edit,
  Trash2,
  LayoutGrid,
  List
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card, CardContent } from '../ui/card';
import { Input } from '../ui/input';
import { AlertDialog } from '../ui/alert-dialog';
import { SubjectFormDialog } from '../subjects/SubjectFormDialog';
import { SubjectDetailsModal } from '../subjects/SubjectDetailsModal';

export const SubjectsView: React.FC = () => {
  const { role, subjects, deleteSubject } = useApp();
  const isAdmin = role === 'admin';

  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [gradeFilter, setGradeFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Modal states
  const [selectedSubjectForDetails, setSelectedSubjectForDetails] = useState<Subject | null>(null);
  const [subjectToEdit, setSubjectToEdit] = useState<Subject | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [subjectToDelete, setSubjectToDelete] = useState<Subject | null>(null);

  // Departments list for filter
  const departments = useMemo(
    () => Array.from(new Set(subjects.map(s => s.departmentFa))),
    [subjects]
  );

  // Filter
  const filtered = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();
    return subjects.filter(s => {
      const matchSearch =
        !query ||
        s.nameFa.toLowerCase().includes(query) ||
        s.code.toLowerCase().includes(query) ||
        s.teacherNameFa.toLowerCase().includes(query) ||
        s.departmentFa.toLowerCase().includes(query);

      const matchDept = departmentFilter === 'all' || s.departmentFa === departmentFilter;
      const matchGrade = gradeFilter === 'all' || String(s.grade) === gradeFilter;

      return matchSearch && matchDept && matchGrade;
    });
  }, [subjects, deferredSearch, departmentFilter, gradeFilter]);

  const handleOpenAdd = () => {
    if (!isAdmin) return;
    setSubjectToEdit(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (sub: Subject) => {
    if (!isAdmin) return;
    setSubjectToEdit(sub);
    setIsFormOpen(true);
  };

  const handleConfirmDelete = () => {
    if (isAdmin && subjectToDelete) {
      deleteSubject(subjectToDelete.id);
      setSubjectToDelete(null);
    }
  };

  return (
    <div id="subjects-view" className="space-y-6">
      {/* 1. Header with Title & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900">
            مدیریت دروس، دوره‌ها و سرفصل‌های آموزشی
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            تعریف سرفصل‌های مصوب درسی، تخصیص ضرایب، دپارتمان‌های علمی و کادر آموزشی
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
            <span>تعریف درس / دوره جدید</span>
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
              placeholder="جستجوی درس با نام، کد درسی، دپارتمان یا دبیر مدرس..."
              className="ps-9 h-10 text-xs bg-zinc-50/50 border-zinc-200"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Department Filter */}
            <select
              value={departmentFilter}
              onChange={e => setDepartmentFilter(e.target.value)}
              className="h-9 px-3 rounded-xl border border-zinc-200 bg-white text-xs text-zinc-700 focus:outline-hidden"
            >
              <option value="all">همه دپارتمان‌ها</option>
              {departments.map(d => (
                <option key={d} value={d}>
                  دپارتمان {d}
                </option>
              ))}
            </select>

            {/* Grade Filter */}
            <select
              value={gradeFilter}
              onChange={e => setGradeFilter(e.target.value)}
              className="h-9 px-3 rounded-xl border border-zinc-200 bg-white text-xs text-zinc-700 focus:outline-hidden"
            >
              <option value="all">همه پایه‌ها</option>
              {[7, 8, 9, 10, 11, 12].map(g => (
                <option key={g} value={String(g)}>
                  پایه {g}
                </option>
              ))}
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
          <span>نمایش {filtered.length} درس از مجموع {subjects.length} عنوان مصوب</span>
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
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-semibold text-zinc-900">درسی با این مشخصات یافت نشد</h3>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            می‌توانید عبارت جستجو را ویرایش نمایید یا درس جدیدی تعریف کنید.
          </p>
          <Button variant="outline" size="sm" onClick={handleOpenAdd}>
            تعریف درس جدید
          </Button>
        </div>
      ) : viewMode === 'grid' ? (
        /* 4. Grid View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(sub => (
            <Card
              key={sub.id}
              className="group hover:border-zinc-300 hover:shadow-xs transition-all flex flex-col justify-between"
            >
              <CardContent className="p-4 flex flex-col justify-between h-full space-y-3.5">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-zinc-100 text-zinc-900 font-semibold border border-zinc-200/60">
                      {sub.code}
                    </span>
                    <Badge variant="outline" className="text-[10px]">
                      {sub.credits} واحد
                    </Badge>
                  </div>

                  <h4 className="text-xs font-bold text-zinc-900 group-hover:text-zinc-950">
                    {sub.nameFa}
                  </h4>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    پایه {sub.grade} • دپارتمان {sub.departmentFa}
                  </p>

                  <div className="pt-2.5 mt-2.5 border-t border-zinc-100 space-y-1.5 text-xs text-zinc-600">
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-400">مدرس درس:</span>
                      <span className="font-semibold text-zinc-900">{sub.teacherNameFa}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-400">ساعات هفتگی:</span>
                      <span className="font-medium text-zinc-700">{sub.weeklyPeriods || 3} جلسه</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-2 border-t border-zinc-100 flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedSubjectForDetails(sub)}
                    className="flex-1 text-xs gap-1.5 h-8"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>جزئیات سرفصل</span>
                  </Button>

                  {isAdmin && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenEdit(sub)}
                        className="h-8 px-2.5 text-zinc-600 hover:text-zinc-900"
                        title="ویرایش درس"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Button>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSubjectToDelete(sub)}
                        className="h-8 px-2.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50"
                        title="حذف درس"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </>
                  )}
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
                  <th className="py-3 px-4 text-start">کد درس</th>
                  <th className="py-3 px-4 text-start">عنوان درس</th>
                  <th className="py-3 px-4 text-start">دپارتمان</th>
                  <th className="py-3 px-4 text-start">دبیر مدرس</th>
                  <th className="py-3 px-4 text-center">پایه</th>
                  <th className="py-3 px-4 text-center">ضریب واحد</th>
                  <th className="py-3 px-4 text-center">جلسات هفتگی</th>
                  <th className="py-3 px-4 text-end">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filtered.map(sub => (
                  <tr key={sub.id} className="hover:bg-zinc-50/50 transition-colors">
                    <td className="py-3 px-4 font-mono font-semibold text-zinc-900">
                      {sub.code}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-zinc-900">{sub.nameFa}</p>
                      <p className="text-[11px] text-zinc-400">{sub.majorFa || 'عمومی'}</p>
                    </td>
                    <td className="py-3 px-4 text-zinc-700">
                      {sub.departmentFa}
                    </td>
                    <td className="py-3 px-4 font-medium text-zinc-900">
                      {sub.teacherNameFa}
                    </td>
                    <td className="py-3 px-4 text-center font-medium text-zinc-900">
                      پایه {sub.grade}
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-zinc-900">
                      {sub.credits}
                    </td>
                    <td className="py-3 px-4 text-center text-zinc-700">
                      {sub.weeklyPeriods || 3} جلسه
                    </td>
                    <td className="py-3 px-4 text-end">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedSubjectForDetails(sub)}
                          className="h-8 text-xs text-zinc-700 hover:text-zinc-900"
                        >
                          مشاهده
                        </Button>
                        {isAdmin && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleOpenEdit(sub)}
                              className="h-8 px-2 text-zinc-600 hover:text-zinc-900"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSubjectToDelete(sub)}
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
        <SubjectFormDialog
          open={isFormOpen}
          onOpenChange={setIsFormOpen}
          subjectToEdit={subjectToEdit}
        />
      )}

      {/* 7. Large Details Modal */}
      <SubjectDetailsModal
        open={!!selectedSubjectForDetails}
        onOpenChange={open => !open && setSelectedSubjectForDetails(null)}
        subject={selectedSubjectForDetails}
        onEdit={s => handleOpenEdit(s)}
      />

      {/* 8. Delete Confirmation Alert Dialog (Admin only) */}
      {isAdmin && (
        <AlertDialog
          open={!!subjectToDelete}
          onOpenChange={open => !open && setSubjectToDelete(null)}
          title="آیا از حذف این درس اطمینان دارید؟"
          description={`با حذف «${subjectToDelete?.nameFa || ''}»، برنامه کلاسی و ضرایب مربوط به این درس از کارنامه‌ها لغو خواهد شد.`}
          confirmLabel="تأیید و حذف درس"
          cancelLabel="انصراف"
          variant="destructive"
          onConfirm={handleConfirmDelete}
        />
      )}
    </div>
  );
};
