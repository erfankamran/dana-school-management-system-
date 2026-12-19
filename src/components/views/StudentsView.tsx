import React, { useDeferredValue, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Student } from '../../types';
import {
  Search,
  Filter,
  Plus,
  User,
  Phone,
  Mail,
  Calendar,
  Award,
  BookOpen,
  UserCheck,
  FileCheck2,
  AlertCircle,
  CreditCard,
  X,
  Printer,
  LayoutGrid,
  List,
  CheckCircle2,
  ExternalLink,
  FileText
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card, CardContent } from '../ui/card';
import { Avatar } from '../ui/avatar';
import { Input } from '../ui/input';
import { StudentCvModal } from '../students/StudentCvModal';
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell
} from '../ui/table';

export const StudentsView: React.FC = () => {
  const {
    role,
    currentTeacherId,
    getTeacherClasses,
    students,
    classes,
    addStudent,
    language,
    t
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearch = useDeferredValue(searchQuery);
  const [selectedClassFilter, setSelectedClassFilter] = useState('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  // Active student for the Profile Modal
  const [activeProfileStudent, setActiveProfileStudent] = useState<Student | null>(null);

  // Add student modal (Admin only)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentClass, setNewStudentClass] = useState(classes[0]?.id || 'c-8a');

  const isAdmin = role === 'admin';
  const availableClasses = useMemo(
    () => (role === 'teacher' ? getTeacherClasses(currentTeacherId) : classes),
    [role, currentTeacherId, getTeacherClasses, classes]
  );

  const scopedStudents = useMemo(() => {
    if (role === 'teacher') {
      const allowedIds = new Set(availableClasses.map(c => c.id));
      return students.filter(s => allowedIds.has(s.classId));
    }
    return students;
  }, [role, availableClasses, students]);

  // Filter logic
  const filteredStudents = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return scopedStudents.filter(student => {
      const matchesSearch =
        !q ||
        student.name.toLowerCase().includes(q) ||
        student.nameFa.includes(q) ||
        student.studentCode.toLowerCase().includes(q);

      const matchesClass = selectedClassFilter === 'all' || student.classId === selectedClassFilter;
      const matchesStatus = selectedStatusFilter === 'all' || student.status === selectedStatusFilter;

      return matchesSearch && matchesClass && matchesStatus;
    });
  }, [scopedStudents, deferredSearch, selectedClassFilter, selectedStatusFilter]);

  const handleOpenProfile = (student: Student) => {
    setActiveProfileStudent(student);
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !newStudentName.trim()) return;
    const targetCls = classes.find(c => c.id === newStudentClass) || classes[0];
    const nextCodeNum = 1100 + students.length + 1;
    addStudent({
      name: newStudentName.trim(),
      nameFa: newStudentName.trim(),
      studentCode: `ST-1403-${nextCodeNum}`,
      nationalCode: `002001${String(students.length + 1).padStart(4, '0')}`,
      avatar: '',
      grade: targetCls?.grade || 8,
      classId: targetCls?.id || '',
      className: targetCls?.name || '',
      classNameFa: targetCls?.nameFa || '',
      parentId: 'p-1',
      parentName: 'School Guardian',
      parentNameFa: 'ولی ثبت‌شده',
      parentPhone: '0912-000-0000',
      emergencyContact: '0912-000-0000',
      birthDate: '2010-01-01',
      address: 'Tehran',
      addressFa: 'تهران',
      status: 'active',
      financialStatus: 'pending',
      pendingTuition: 22500000,
      totalTuition: 22500000
    });
    setIsAddModalOpen(false);
    setNewStudentName('');
  };

  return (
    <div id="students-view" className="space-y-5">
      {/* Top Filter & Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-zinc-200/80">
        {/* Search input */}
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-zinc-400 absolute start-3 top-1/2 -translate-y-1/2" />
          <Input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder={
              language === 'fa'
                ? 'جستجو بر اساس نام، کدملی یا شماره پرونده دانش‌آموز...'
                : 'Search by student name, national ID, or code...'
            }
            className="ps-9 h-9 text-xs"
          />
        </div>

        {/* Filters and View Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Class filter */}
          <select
            value={selectedClassFilter}
            onChange={e => setSelectedClassFilter(e.target.value)}
            className="h-9 text-xs bg-white border border-zinc-200 rounded-lg px-2.5 text-zinc-700 focus:outline-none focus:ring-1 focus:ring-zinc-950"
          >
            <option value="all">{language === 'fa' ? 'همه کلاس‌ها' : 'All Classes'}</option>
            {availableClasses.map(c => (
              <option key={c.id} value={c.id}>
                {language === 'fa' ? c.nameFa : c.name}
              </option>
            ))}
          </select>

          {/* Status filter */}
          <select
            value={selectedStatusFilter}
            onChange={e => setSelectedStatusFilter(e.target.value)}
            className="h-9 text-xs bg-white border border-zinc-200 rounded-lg px-2.5 text-zinc-700 focus:outline-none focus:ring-1 focus:ring-zinc-950"
          >
            <option value="all">{language === 'fa' ? 'تمام وضعیت‌ها' : 'All Statuses'}</option>
            <option value="active">{t.active}</option>
            <option value="probation">{t.probation}</option>
          </select>

          {/* View Mode Toggle */}
          <div className="flex items-center p-0.5 bg-zinc-100 rounded-lg border border-zinc-200/60">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'table' ? 'bg-white text-zinc-950 shadow-xs' : 'text-zinc-500 hover:text-zinc-900'
              }`}
              title="Table view"
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'cards' ? 'bg-white text-zinc-950 shadow-xs' : 'text-zinc-500 hover:text-zinc-900'
              }`}
              title="Cards view"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Add Student button (Admin only) */}
          {isAdmin && (
            <Button
              size="sm"
              onClick={() => setIsAddModalOpen(true)}
              className="gap-1.5 h-9"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.addStudent}</span>
            </Button>
          )}
        </div>
      </div>

      {/* Counter summary */}
      <div className="flex items-center justify-between px-1 text-xs text-zinc-400">
        <span>
          {language === 'fa'
            ? `نمایش ${filteredStudents.length} از مجموع ${scopedStudents.length} دانش‌آموز`
            : `Showing ${filteredStudents.length} of ${scopedStudents.length} students`}
        </span>
      </div>

      {/* 1. Mobile-friendly card list (always on small screens or when cards mode selected) */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 ${viewMode === 'table' ? 'md:hidden' : ''}`}>
        {filteredStudents.map(student => (
          <Card key={student.id} className="hover:border-zinc-300 transition-colors">
            <CardContent className="p-4 flex flex-col justify-between h-full space-y-3">
              <div>
                <div className="flex items-start justify-between gap-3 mb-2.5">
                  <div className="flex items-center gap-2.5">
                    <Avatar src={student.avatar} alt={student.name} fallback={student.name[0]} size="default" />
                    <div>
                      <h4 className="text-xs font-semibold text-zinc-900">
                        {language === 'fa' ? student.nameFa : student.name}
                      </h4>
                      <p className="text-[11px] text-zinc-400 font-mono">
                        {student.studentCode}
                      </p>
                    </div>
                  </div>
                  <Badge variant={student.status === 'active' ? 'success' : 'warning'} className="text-[10px]">
                    {student.status === 'active' ? t.active : t.probation}
                  </Badge>
                </div>

                <div className="space-y-1.5 py-2 border-y border-zinc-100 text-xs">
                  <div className="flex justify-between text-zinc-600">
                    <span className="text-zinc-400">{t.classes}</span>
                    <span className="font-medium text-zinc-900">
                      {language === 'fa' ? student.classNameFa : student.className}
                    </span>
                  </div>
                  <div className="flex justify-between text-zinc-600">
                    <span className="text-zinc-400">{language === 'fa' ? 'معدل' : 'GPA'}</span>
                    <span className="font-semibold text-zinc-900">{student.averageGrade} / 20</span>
                  </div>
                  <div className="flex justify-between text-zinc-600">
                    <span className="text-zinc-400">{t.attendance}</span>
                    <span className="font-medium text-zinc-900">{student.attendanceRate}%</span>
                  </div>
                  <div className="flex justify-between text-zinc-600">
                    <span className="text-zinc-400">{t.parent}</span>
                    <span className="text-zinc-700">
                      {language === 'fa' ? student.parentNameFa : student.parentName}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-1 flex items-center gap-2">
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => handleOpenProfile(student)}
                  className="flex-1 text-xs h-8 gap-1.5 bg-zinc-900 text-white hover:bg-zinc-800 font-medium"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{language === 'fa' ? 'مشاهده رزومه و پرونده (CV)' : 'View Academic CV'}</span>
                </Button>
                <a
                  href={`tel:${student.parentPhone}`}
                  className="p-2 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-colors border border-zinc-200"
                  title={student.parentPhone}
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-600" />
                </a>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 2. Desktop High-Density Table View */}
      {viewMode === 'table' && (
        <div className="hidden md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t.students}</TableHead>
                <TableHead>{language === 'fa' ? 'کد دانش‌آموزی' : 'Student Code'}</TableHead>
                <TableHead>{t.classes}</TableHead>
                <TableHead>{language === 'fa' ? 'معدل' : 'GPA'}</TableHead>
                <TableHead>{t.attendance}</TableHead>
                <TableHead>{t.parent}</TableHead>
                <TableHead>{language === 'fa' ? 'وضعیت' : 'Status'}</TableHead>
                <TableHead className="text-end">{language === 'fa' ? 'عملیات' : 'Action'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStudents.map(student => (
                <TableRow key={student.id}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <Avatar src={student.avatar} alt={student.name} fallback={student.name[0]} size="sm" />
                      <div>
                        <p className="font-medium text-zinc-900">
                          {language === 'fa' ? student.nameFa : student.name}
                        </p>
                        <p className="text-[11px] text-zinc-400">{student.studentCode}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-zinc-500 text-xs">
                    {student.studentCode}
                  </TableCell>
                  <TableCell className="text-zinc-700">
                    {language === 'fa' ? student.classNameFa : student.className}
                  </TableCell>
                  <TableCell className="font-semibold text-zinc-900">
                    {student.averageGrade}
                  </TableCell>
                  <TableCell className="text-zinc-700">
                    {student.attendanceRate}%
                  </TableCell>
                  <TableCell className="text-zinc-600">
                    {language === 'fa' ? student.parentNameFa : student.parentName}
                  </TableCell>
                  <TableCell>
                    <Badge variant={student.status === 'active' ? 'success' : 'warning'}>
                      {student.status === 'active' ? t.active : t.probation}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenProfile(student)}
                      className="text-xs h-7 px-2.5 text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100 gap-1.5 font-medium"
                    >
                      <FileText className="w-3 h-3 text-zinc-500" />
                      <span>{language === 'fa' ? 'رزومه و پرونده (CV)' : 'Academic CV'}</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* 3. Comprehensive Academic CV & Portfolio Modal (Large Executive View) */}
      <StudentCvModal
        open={!!activeProfileStudent}
        onOpenChange={open => {
          if (!open) setActiveProfileStudent(null);
        }}
        student={activeProfileStudent}
      />

      {/* Add Student Modal (Admin only) */}
      {isAdmin && isAddModalOpen && (
        <div
          id="add-student-modal-backdrop"
          className="fixed inset-0 z-50 bg-zinc-950/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-100"
          onClick={() => setIsAddModalOpen(false)}
        >
          <div
            id="add-student-modal"
            className="w-full max-w-md bg-white rounded-xl p-5 shadow-xl border border-zinc-200 space-y-4"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <h3 className="text-sm font-semibold text-zinc-900">{t.addStudent}</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddStudent} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-zinc-700 mb-1">
                  نام و نام خانوادگی دانش‌آموز
                </label>
                <Input
                  type="text"
                  required
                  value={newStudentName}
                  onChange={e => setNewStudentName(e.target.value)}
                  placeholder="مثال: پارسا کمالی"
                  className="h-9 text-xs"
                />
              </div>

              <div>
                <label className="block font-medium text-zinc-700 mb-1">انتخاب کلاس</label>
                <select
                  value={newStudentClass}
                  onChange={e => setNewStudentClass(e.target.value)}
                  className="w-full h-9 px-3 border border-zinc-200 rounded-lg text-xs bg-white text-zinc-800 focus:outline-none focus:ring-1 focus:ring-zinc-950"
                >
                  {classes.map(c => (
                    <option key={c.id} value={c.id}>
                      {language === 'fa' ? c.nameFa : c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsAddModalOpen(false)}
                >
                  {t.cancel}
                </Button>
                <Button type="submit" size="sm">
                  {t.save}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
