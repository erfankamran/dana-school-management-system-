import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  GraduationCap,
  Users2,
  Users,
  BookOpen,
  Library,
  CalendarDays,
  UserCheck,
  Award,
  FileCheck2,
  HelpCircle,
  FileText,
  MessageSquare,
  Bell,
  Calendar,
  CreditCard,
  BarChart3,
  Settings,
  Sparkles,
  School,
  LogOut
} from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  section?: string;
}

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const NOOP = () => {};

export const Sidebar: React.FC<SidebarProps> = React.memo(({
  mobileOpen = false,
  onCloseMobile = NOOP
}) => {
  const { role, activeTab, setActiveTab, language, direction, notifications, authenticatedUser, logout, t } = useApp();

  const unreadNotifsCount = useMemo(
    () => notifications.reduce((acc, n) => acc + (n.read ? 0 : 1), 0),
    [notifications]
  );

  const navGroups = useMemo<{ section: string; items: NavItem[] }[]>(() => {
    const adminNavItems: { section: string; items: NavItem[] }[] = [
    {
      section: language === 'fa' ? 'پیشخوان' : 'General',
      items: [
        { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard }
      ]
    },
    {
      section: language === 'fa' ? 'مدیریت آموزشی' : 'Academic',
      items: [
        { id: 'students', label: t.students, icon: GraduationCap },
        { id: 'teachers', label: t.teachers, icon: Users2 },
        { id: 'parents', label: t.parents, icon: Users },
        { id: 'classes', label: t.classes, icon: BookOpen },
        { id: 'subjects', label: t.subjects, icon: Library },
        { id: 'schedule', label: t.schedule, icon: CalendarDays }
      ]
    },
    {
      section: language === 'fa' ? 'آموزش و آزمون' : 'Teaching & Eval',
      items: [
        { id: 'attendance', label: t.attendance, icon: UserCheck },
        { id: 'grades', label: t.grades, icon: Award },
        { id: 'assignments', label: t.assignments, icon: FileCheck2 },
        { id: 'exams', label: t.exams, icon: HelpCircle },
        { id: 'materials', label: t.materials, icon: FileText }
      ]
    },
    {
      section: language === 'fa' ? 'امور اجرایی' : 'Operations',
      items: [
        { id: 'messages', label: t.messages, icon: MessageSquare },
        { id: 'notifications', label: t.notifications, icon: Bell, badge: unreadNotifsCount },
        { id: 'calendar', label: t.calendar, icon: Calendar },
        { id: 'finance', label: t.finance, icon: CreditCard },
        { id: 'reports', label: t.reports, icon: BarChart3 },
        { id: 'settings', label: t.settings, icon: Settings }
      ]
    }
  ];

  const teacherNavItems: { section: string; items: NavItem[] }[] = [
    {
      section: language === 'fa' ? 'پیشخوان' : 'General',
      items: [
        { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard }
      ]
    },
    {
      section: language === 'fa' ? 'تدریس و کلاس' : 'Classroom',
      items: [
        { id: 'classes', label: language === 'fa' ? 'کلاس‌های من' : 'My Classes', icon: BookOpen },
        { id: 'students', label: t.students, icon: GraduationCap },
        { id: 'attendance', label: t.attendance, icon: UserCheck },
        { id: 'assignments', label: t.assignments, icon: FileCheck2 },
        { id: 'exams', label: t.exams, icon: HelpCircle },
        { id: 'grades', label: t.grades, icon: Award },
        { id: 'materials', label: t.materials, icon: FileText },
        { id: 'schedule', label: t.schedule, icon: CalendarDays }
      ]
    },
    {
      section: language === 'fa' ? 'ارتباطات' : 'Communication',
      items: [
        { id: 'messages', label: t.messages, icon: MessageSquare },
        { id: 'calendar', label: t.calendar, icon: Calendar },
        { id: 'settings', label: t.settings, icon: Settings }
      ]
    }
  ];

  const studentNavItems: { section: string; items: NavItem[] }[] = [
    {
      section: language === 'fa' ? 'پیشخوان' : 'General',
      items: [
        { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard }
      ]
    },
    {
      section: language === 'fa' ? 'برنامه و یادگیری' : 'Learning',
      items: [
        { id: 'classes', label: t.classes, icon: BookOpen },
        { id: 'schedule', label: t.schedule, icon: CalendarDays },
        { id: 'assignments', label: t.assignments, icon: FileCheck2 },
        { id: 'exams', label: t.exams, icon: HelpCircle },
        { id: 'grades', label: t.grades, icon: Award },
        { id: 'attendance', label: t.attendance, icon: UserCheck },
        { id: 'materials', label: t.materials, icon: FileText }
      ]
    },
    {
      section: language === 'fa' ? 'اطلاعات من' : 'Account',
      items: [
        { id: 'messages', label: t.messages, icon: MessageSquare },
        { id: 'notifications', label: t.notifications, icon: Bell, badge: unreadNotifsCount },
        { id: 'settings', label: t.settings, icon: Settings }
      ]
    }
  ];

  const parentNavItems: { section: string; items: NavItem[] }[] = [
    {
      section: language === 'fa' ? 'پیشخوان' : 'General',
      items: [
        { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard }
      ]
    },
    {
      section: language === 'fa' ? 'وضعیت دانش‌آموز' : 'Student Progress',
      items: [
        { id: 'attendance', label: t.attendance, icon: UserCheck },
        { id: 'grades', label: t.grades, icon: Award },
        { id: 'assignments', label: t.assignments, icon: FileCheck2 },
        { id: 'schedule', label: t.schedule, icon: CalendarDays },
        { id: 'exams', label: t.exams, icon: HelpCircle }
      ]
    },
    {
      section: language === 'fa' ? 'مالی و ارتباط' : 'Finance & Info',
      items: [
        { id: 'finance', label: t.finance, icon: CreditCard },
        { id: 'messages', label: t.messages, icon: MessageSquare },
        { id: 'calendar', label: t.calendar, icon: Calendar },
        { id: 'notifications', label: t.notifications, icon: Bell, badge: unreadNotifsCount },
        { id: 'settings', label: t.settings, icon: Settings }
      ]
    }
  ];

    return role === 'teacher'
      ? teacherNavItems
      : role === 'student'
      ? studentNavItems
      : role === 'parent'
      ? parentNavItems
      : adminNavItems;
  }, [role, language, t, unreadNotifsCount]);

  const handleItemClick = (id: string) => {
    setActiveTab(id);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          id="sidebar-backdrop"
          className="fixed inset-0 z-40 bg-zinc-950/30 backdrop-blur-xs lg:hidden animate-in fade-in duration-100"
          onClick={onCloseMobile}
        />
      )}

      {/* Main Sidebar */}
      <aside
        id="main-sidebar"
        className={`fixed top-0 bottom-0 z-40 w-64 glass-panel border-e border-white/80 flex flex-col transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${
          direction === 'rtl' ? 'right-0' : 'left-0'
        } ${
          mobileOpen
            ? 'translate-x-0'
            : direction === 'rtl'
            ? 'translate-x-full lg:translate-x-0'
            : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between h-15 px-4 border-b border-white/60 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-600 via-pink-600 to-amber-600 flex items-center justify-center text-white shrink-0 shadow-md">
              <School className="w-4 h-4" />
            </div>
            <div className="leading-tight">
              <h2 className="text-xs font-bold tracking-tight text-zinc-900 flex items-center gap-1">
                <span>{t.appName}</span>
              </h2>
              <p className="text-[10px] text-zinc-500 font-normal">
                {language === 'fa' ? 'مجتمع آموزشی بین‌المللی دانا' : 'Dana Academic Complex'}
              </p>
            </div>
          </div>
        </div>

        {/* Featured Pinterest Showcase Trigger Button */}
        <div className="p-3 pb-0 shrink-0">
          <button
            onClick={() => handleItemClick('showcase')}
            className={`w-full flex items-center justify-between p-2.5 rounded-2xl transition-all duration-300 group select-none text-start border ${
              activeTab === 'showcase'
                ? 'bg-rose-600 text-white border-rose-500 shadow-[0_4px_16px_rgba(225,29,72,0.3)]'
                : 'glass-pill hover:bg-white text-zinc-800 border-white/80 hover:shadow-xs'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                activeTab === 'showcase' ? 'bg-white/20 text-white' : 'bg-rose-50 text-rose-600'
              }`}>
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <div className="truncate">
                <p className="text-xs font-bold truncate">
                  {language === 'fa' ? 'ویترین و پین‌های مدرسه' : 'School Showcase'}
                </p>
                <p className={`text-[10px] truncate ${activeTab === 'showcase' ? 'text-white/80' : 'text-zinc-500'}`}>
                  {language === 'fa' ? 'گالری، افتخارات و کمپس' : 'Campus Pins & Gallery'}
                </p>
              </div>
            </div>

            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
              activeTab === 'showcase' ? 'bg-white text-rose-600' : 'bg-rose-100 text-rose-700'
            }`}>
              {language === 'fa' ? 'پین‌ترست' : 'Pins'}
            </span>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-3 overflow-y-auto space-y-4">
          {navGroups.map((group, gIdx) => (
            <div key={gIdx} className="space-y-1">
              <div className="px-2 pb-1 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                {group.section}
              </div>
              {group.items.map(item => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleItemClick(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all text-start group select-none ${
                      isActive
                        ? 'bg-zinc-900 text-white font-semibold shadow-xs'
                        : 'text-zinc-700 hover:text-zinc-950 hover:bg-white/80'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          isActive
                            ? 'text-white'
                            : 'text-zinc-400 group-hover:text-zinc-700'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </div>

                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-600 text-white shrink-0 shadow-2xs">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Sidebar Footer: Active User & Logout */}
        <div className="p-3 border-t border-white/60 shrink-0 space-y-2">
          {authenticatedUser && (
            <div className="p-2.5 rounded-xl glass-pill flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-zinc-900 truncate">
                  {language === 'fa' ? authenticatedUser.nameFa : authenticatedUser.name}
                </p>
                <p className="text-[10px] text-zinc-500 font-mono">
                  {authenticatedUser.nationalCode}
                </p>
              </div>
              <button
                type="button"
                onClick={logout}
                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
                title={t.logout}
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          <div className="p-2 rounded-xl glass-pill text-center">
            <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold text-zinc-700">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>{language === 'fa' ? 'پذیرش فعال ۱۴۰۴–۱۴۰۵' : 'Open Enrollment 2025–26'}</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
});

Sidebar.displayName = 'Sidebar';
