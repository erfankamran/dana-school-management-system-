import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  BookOpen,
  FileCheck2,
  Bell,
  MoreHorizontal,
  X,
  GraduationCap,
  Users2,
  Users,
  Library,
  CalendarDays,
  UserCheck,
  Award,
  HelpCircle,
  FileText,
  MessageSquare,
  Calendar,
  CreditCard,
  BarChart3,
  Settings,
  Sparkles
} from 'lucide-react';

export const MobileNav: React.FC = React.memo(() => {
  const { role, activeTab, setActiveTab, notifications, language, t } = useApp();
  const [moreDrawerOpen, setMoreDrawerOpen] = useState(false);

  const unreadCount = useMemo(
    () => notifications.reduce((acc, n) => acc + (n.read ? 0 : 1), 0),
    [notifications]
  );

  const handleSelect = (tab: string) => {
    setActiveTab(tab);
    setMoreDrawerOpen(false);
  };

  const moreItems = useMemo(
    () =>
      [
        { id: 'showcase', label: language === 'fa' ? 'ویترین و پین‌ها' : 'School Showcase', icon: Sparkles, roles: ['admin', 'teacher', 'student', 'parent'] },
        { id: 'teachers', label: t.teachers, icon: Users2, roles: ['admin'] },
        { id: 'parents', label: t.parents, icon: Users, roles: ['admin'] },
        { id: 'students', label: t.students, icon: GraduationCap, roles: ['admin', 'teacher'] },
        { id: 'classes', label: t.classes, icon: BookOpen, roles: ['admin', 'teacher', 'student'] },
        { id: 'subjects', label: t.subjects, icon: Library, roles: ['admin'] },
        { id: 'schedule', label: t.schedule, icon: CalendarDays, roles: ['admin', 'teacher', 'student', 'parent'] },
        { id: 'attendance', label: t.attendance, icon: UserCheck, roles: ['admin', 'teacher', 'student', 'parent'] },
        { id: 'grades', label: t.grades, icon: Award, roles: ['admin', 'teacher', 'student', 'parent'] },
        { id: 'assignments', label: t.assignments, icon: FileCheck2, roles: ['admin', 'teacher', 'student', 'parent'] },
        { id: 'exams', label: t.exams, icon: HelpCircle, roles: ['admin', 'teacher', 'student', 'parent'] },
        { id: 'materials', label: t.materials, icon: FileText, roles: ['admin', 'teacher', 'student'] },
        { id: 'messages', label: t.messages, icon: MessageSquare, roles: ['admin', 'teacher', 'student', 'parent'] },
        { id: 'calendar', label: t.calendar, icon: Calendar, roles: ['admin', 'teacher', 'student', 'parent'] },
        { id: 'finance', label: t.finance, icon: CreditCard, roles: ['admin', 'parent'] },
        { id: 'reports', label: t.reports, icon: BarChart3, roles: ['admin'] },
        { id: 'settings', label: t.settings, icon: Settings, roles: ['admin', 'teacher', 'student', 'parent'] }
      ].filter(item => item.roles.includes(role)),
    [role, language, t]
  );

  return (
    <>
      {/* Sleek Mobile Bottom Bar */}
      <div
        id="mobile-bottom-nav"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/80 backdrop-blur-2xl border-t border-white/80 px-2 py-1 flex items-center justify-around shadow-[0_-4px_25px_rgba(0,0,0,0.04)]"
      >
        <button
          onClick={() => handleSelect('dashboard')}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors select-none ${
            activeTab === 'dashboard' ? 'text-zinc-950 font-bold' : 'text-zinc-400 hover:text-zinc-700'
          }`}
        >
          <LayoutDashboard className="w-4 h-4 mb-0.5" />
          <span className="text-[10px]">{t.home}</span>
        </button>

        {/* Highlighted Pinterest Showcase Button */}
        <button
          onClick={() => handleSelect('showcase')}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors select-none ${
            activeTab === 'showcase' ? 'text-rose-600 font-bold' : 'text-zinc-400 hover:text-zinc-700'
          }`}
        >
          <Sparkles className={`w-4 h-4 mb-0.5 ${activeTab === 'showcase' ? 'text-rose-600' : 'text-rose-500'}`} />
          <span className="text-[10px]">{language === 'fa' ? 'ویترین' : 'Showcase'}</span>
        </button>

        <button
          onClick={() => handleSelect(role === 'parent' ? 'attendance' : role === 'student' ? 'schedule' : 'students')}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors select-none ${
            ['students', 'classes', 'schedule', 'attendance'].includes(activeTab)
              ? 'text-zinc-950 font-bold'
              : 'text-zinc-400 hover:text-zinc-700'
          }`}
        >
          <BookOpen className="w-4 h-4 mb-0.5" />
          <span className="text-[10px]">{role === 'parent' ? t.attendance : role === 'student' ? t.schedule : t.students}</span>
        </button>

        <button
          onClick={() => handleSelect('assignments')}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors select-none ${
            activeTab === 'assignments' ? 'text-zinc-950 font-bold' : 'text-zinc-400 hover:text-zinc-700'
          }`}
        >
          <FileCheck2 className="w-4 h-4 mb-0.5" />
          <span className="text-[10px]">{t.tasks}</span>
        </button>

        <button
          onClick={() => handleSelect('notifications')}
          className={`relative flex flex-col items-center justify-center flex-1 py-1 transition-colors select-none ${
            activeTab === 'notifications' ? 'text-zinc-950 font-bold' : 'text-zinc-400 hover:text-zinc-700'
          }`}
        >
          <div className="relative">
            <Bell className="w-4 h-4 mb-0.5" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-rose-600 shadow-2xs" />
            )}
          </div>
          <span className="text-[10px]">{t.notifications}</span>
        </button>

        <button
          onClick={() => setMoreDrawerOpen(true)}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors select-none ${
            moreDrawerOpen ? 'text-zinc-950 font-bold' : 'text-zinc-400 hover:text-zinc-700'
          }`}
        >
          <MoreHorizontal className="w-4 h-4 mb-0.5" />
          <span className="text-[10px]">{t.more}</span>
        </button>
      </div>

      {/* "More" Slide-up Drawer */}
      {moreDrawerOpen && (
        <div
          id="mobile-more-backdrop"
          className="fixed inset-0 z-50 bg-zinc-950/40 backdrop-blur-xs flex flex-col justify-end animate-in fade-in duration-100"
          onClick={() => setMoreDrawerOpen(false)}
        >
          <div
            id="mobile-more-drawer"
            className="w-full bg-white rounded-t-2xl p-5 shadow-xl border-t border-zinc-200/80 max-h-[75vh] overflow-y-auto animate-in slide-in-from-bottom duration-200"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-zinc-100">
              <h3 className="text-xs font-semibold text-zinc-900">
                {language === 'fa' ? 'امکانات و بخش‌های سامانه' : 'All Modules & Tools'}
              </h3>
              <button
                onClick={() => setMoreDrawerOpen(false)}
                className="p-1 rounded-md text-zinc-400 hover:text-zinc-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {moreItems.map(item => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelect(item.id)}
                    className={`flex flex-col items-center justify-center p-2.5 rounded-lg border text-center transition-colors ${
                      isActive
                        ? 'bg-zinc-100 border-zinc-300 text-zinc-950 font-medium'
                        : 'bg-zinc-50/50 border-zinc-200/70 text-zinc-700 hover:bg-zinc-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 mb-1 text-zinc-500" />
                    <span className="text-[11px] leading-tight line-clamp-1">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
});

MobileNav.displayName = 'MobileNav';
