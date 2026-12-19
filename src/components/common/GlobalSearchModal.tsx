import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Search,
  User,
  BookOpen,
  GraduationCap,
  ClipboardList,
  FileCheck,
  X,
  ArrowLeft,
  ArrowRight,
  Settings,
  MessageSquare,
  Calendar,
  CreditCard,
  UserCheck,
  Users
} from 'lucide-react';
import { Badge } from '../ui/badge';

export const GlobalSearchModal: React.FC = () => {
  const {
    isSearchOpen,
    setIsSearchOpen,
    language,
    students,
    teachers,
    classes,
    assignments,
    exams,
    parents,
    setActiveTab,
    direction
  } = useApp();

  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
      if (e.key === 'Escape' && isSearchOpen) {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, setIsSearchOpen]);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isSearchOpen]);

  if (!isSearchOpen) return null;

  const q = query.trim().toLowerCase();

  const quickNav = [
    { id: 'students', label: language === 'fa' ? 'دانش‌آموزان' : 'Students', icon: GraduationCap },
    { id: 'attendance', label: language === 'fa' ? 'حضور و غیاب' : 'Attendance', icon: UserCheck },
    { id: 'schedule', label: language === 'fa' ? 'برنامه هفتگی' : 'Timetable', icon: Calendar },
    { id: 'assignments', label: language === 'fa' ? 'تکالیف درسی' : 'Assignments', icon: ClipboardList },
    { id: 'exams', label: language === 'fa' ? 'آزمون‌های آنلاین' : 'Online Exams', icon: FileCheck },
    { id: 'messages', label: language === 'fa' ? 'پیام‌رسان داخلی' : 'Messages', icon: MessageSquare },
    { id: 'finance', label: language === 'fa' ? 'امور مالی و شهریه' : 'Tuition & Finance', icon: CreditCard },
    { id: 'settings', label: language === 'fa' ? 'تنظیمات سامانه' : 'Settings', icon: Settings }
  ].filter(item => !q || item.label.toLowerCase().includes(q));

  const filteredStudents = q
    ? students
        .filter(
          s =>
            s.name.toLowerCase().includes(q) ||
            s.nameFa.includes(q) ||
            s.studentCode.toLowerCase().includes(q)
        )
        .slice(0, 4)
    : [];

  const filteredTeachers = q
    ? teachers
        .filter(
          t =>
            t.name.toLowerCase().includes(q) ||
            t.nameFa.includes(q) ||
            t.subjectNames.some(s => s.toLowerCase().includes(q)) ||
            t.subjectNamesFa.some(s => s.includes(q))
        )
        .slice(0, 3)
    : [];

  const filteredClasses = q
    ? classes
        .filter(
          c =>
            c.name.toLowerCase().includes(q) ||
            c.nameFa.includes(q) ||
            c.roomNumber.includes(q)
        )
        .slice(0, 3)
    : [];

  const filteredAssignments = q
    ? assignments
        .filter(
          a =>
            a.title.toLowerCase().includes(q) ||
            a.titleFa.includes(q) ||
            a.subjectName.toLowerCase().includes(q)
        )
        .slice(0, 3)
    : [];

  const filteredExams = q
    ? exams
        .filter(
          e =>
            e.title.toLowerCase().includes(q) ||
            e.titleFa.includes(q) ||
            e.subjectName.toLowerCase().includes(q)
        )
        .slice(0, 3)
    : [];

  const handleSelect = (tab: string) => {
    setActiveTab(tab);
    setIsSearchOpen(false);
  };

  const hasResults =
    filteredStudents.length > 0 ||
    filteredTeachers.length > 0 ||
    filteredClasses.length > 0 ||
    filteredAssignments.length > 0 ||
    filteredExams.length > 0 ||
    (q && quickNav.length > 0);

  return (
    <div
      id="global-search-backdrop"
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-zinc-950/40 backdrop-blur-xs transition-all animate-in fade-in duration-100"
      onClick={() => setIsSearchOpen(false)}
    >
      <div
        id="global-search-modal"
        className="w-full max-w-xl bg-white rounded-xl shadow-xl border border-zinc-200/80 overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Command Search Input Bar */}
        <div className="flex items-center px-4 py-3 border-b border-zinc-100 gap-3">
          <Search className="w-4 h-4 text-zinc-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={
              language === 'fa'
                ? 'جستجوی سریع دانش‌آموز، درس، کلاس، تکلیف، رویداد...'
                : 'Search students, faculty, classes, exams, settings...'
            }
            className="flex-1 bg-transparent border-none text-zinc-900 placeholder:text-zinc-400 focus:outline-none text-xs sm:text-sm font-normal"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <span className="text-[10px] font-mono text-zinc-400 border border-zinc-200 px-1.5 py-0.5 rounded bg-zinc-50">
            ESC
          </span>
        </div>

        {/* Command Content */}
        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-3">
          {!q && (
            <div>
              <p className="text-[11px] font-medium text-zinc-400 px-3 py-1.5 select-none">
                {language === 'fa' ? 'دسترسی‌های سریع' : 'Quick Navigation'}
              </p>
              <div className="grid grid-cols-2 gap-1 px-1">
                {quickNav.map(item => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelect(item.id)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-zinc-700 hover:bg-zinc-100 transition-colors text-start"
                    >
                      <Icon className="w-4 h-4 text-zinc-400 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {q && !hasResults && (
            <div className="py-12 text-center text-zinc-400 text-xs">
              {language === 'fa' ? 'هیچ موردی پیدا نشد.' : 'No results found.'}
            </div>
          )}

          {/* Students */}
          {filteredStudents.length > 0 && (
            <div>
              <p className="text-[11px] font-medium text-zinc-400 px-3 py-1 flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5" />
                <span>{language === 'fa' ? 'دانش‌آموزان' : 'Students'}</span>
              </p>
              <div className="space-y-0.5 mt-1">
                {filteredStudents.map(student => (
                  <button
                    key={student.id}
                    onClick={() => handleSelect('students')}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-zinc-100 transition-colors text-start group"
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={student.avatar}
                        alt={student.name}
                        className="w-6 h-6 rounded-md object-cover border border-zinc-200"
                      />
                      <div>
                        <p className="text-xs font-medium text-zinc-900 group-hover:text-zinc-950">
                          {language === 'fa' ? student.nameFa : student.name}
                        </p>
                        <p className="text-[11px] text-zinc-400">
                          {language === 'fa' ? student.classNameFa : student.className} •{' '}
                          {student.studentCode}
                        </p>
                      </div>
                    </div>
                    {direction === 'rtl' ? (
                      <ArrowLeft className="w-3.5 h-3.5 text-zinc-300 group-hover:text-zinc-600" />
                    ) : (
                      <ArrowRight className="w-3.5 h-3.5 text-zinc-300 group-hover:text-zinc-600" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Teachers */}
          {filteredTeachers.length > 0 && (
            <div>
              <p className="text-[11px] font-medium text-zinc-400 px-3 py-1 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                <span>{language === 'fa' ? 'دبیران' : 'Faculty'}</span>
              </p>
              <div className="space-y-0.5 mt-1">
                {filteredTeachers.map(teacher => (
                  <button
                    key={teacher.id}
                    onClick={() => handleSelect('teachers')}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-zinc-100 transition-colors text-start group"
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={teacher.avatar}
                        alt={teacher.name}
                        className="w-6 h-6 rounded-md object-cover border border-zinc-200"
                      />
                      <div>
                        <p className="text-xs font-medium text-zinc-900 group-hover:text-zinc-950">
                          {language === 'fa' ? teacher.nameFa : teacher.name}
                        </p>
                        <p className="text-[11px] text-zinc-400">
                          {language === 'fa'
                            ? teacher.subjectNamesFa.join('، ')
                            : teacher.subjectNames.join(', ')}
                        </p>
                      </div>
                    </div>
                    {direction === 'rtl' ? (
                      <ArrowLeft className="w-3.5 h-3.5 text-zinc-300 group-hover:text-zinc-600" />
                    ) : (
                      <ArrowRight className="w-3.5 h-3.5 text-zinc-300 group-hover:text-zinc-600" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Classes */}
          {filteredClasses.length > 0 && (
            <div>
              <p className="text-[11px] font-medium text-zinc-400 px-3 py-1 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                <span>{language === 'fa' ? 'کلاس‌ها' : 'Classes'}</span>
              </p>
              <div className="space-y-0.5 mt-1">
                {filteredClasses.map(cls => (
                  <button
                    key={cls.id}
                    onClick={() => handleSelect('classes')}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-zinc-100 transition-colors text-start group"
                  >
                    <div>
                      <p className="text-xs font-medium text-zinc-900 group-hover:text-zinc-950">
                        {language === 'fa' ? cls.nameFa : cls.name}
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        اتاق {cls.roomNumber} • {cls.studentCount} دانش‌آموز
                      </p>
                    </div>
                    {direction === 'rtl' ? (
                      <ArrowLeft className="w-3.5 h-3.5 text-zinc-300 group-hover:text-zinc-600" />
                    ) : (
                      <ArrowRight className="w-3.5 h-3.5 text-zinc-300 group-hover:text-zinc-600" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Assignments */}
          {filteredAssignments.length > 0 && (
            <div>
              <p className="text-[11px] font-medium text-zinc-400 px-3 py-1 flex items-center gap-1.5">
                <ClipboardList className="w-3.5 h-3.5" />
                <span>{language === 'fa' ? 'تکالیف' : 'Assignments'}</span>
              </p>
              <div className="space-y-0.5 mt-1">
                {filteredAssignments.map(asg => (
                  <button
                    key={asg.id}
                    onClick={() => handleSelect('assignments')}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-zinc-100 transition-colors text-start group"
                  >
                    <div>
                      <p className="text-xs font-medium text-zinc-900 group-hover:text-zinc-950">
                        {language === 'fa' ? asg.titleFa : asg.title}
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        {language === 'fa' ? asg.subjectNameFa : asg.subjectName} • مهلت:{' '}
                        {asg.dueDate}
                      </p>
                    </div>
                    {direction === 'rtl' ? (
                      <ArrowLeft className="w-3.5 h-3.5 text-zinc-300 group-hover:text-zinc-600" />
                    ) : (
                      <ArrowRight className="w-3.5 h-3.5 text-zinc-300 group-hover:text-zinc-600" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Command Footer */}
        <div className="px-4 py-2 border-t border-zinc-100 bg-zinc-50/70 flex items-center justify-between text-[11px] text-zinc-400">
          <span>{language === 'fa' ? 'برای پیمایش از کلیدها استفاده کنید' : 'Use ↑ ↓ to navigate, ESC to close'}</span>
          <span className="font-mono">Ctrl + K</span>
        </div>
      </div>
    </div>
  );
};
