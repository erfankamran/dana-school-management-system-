import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Role } from '../../types';
import {
  Search,
  Bell,
  Globe,
  Shield,
  GraduationCap,
  Users,
  UserCheck,
  ChevronDown,
  Check,
  Menu,
  Sparkles,
  LogOut
} from 'lucide-react';
import { Badge } from '../ui/badge';
import { Avatar } from '../ui/avatar';

interface HeaderProps {
  onToggleMobileSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = React.memo(({ onToggleMobileSidebar }) => {
  const {
    authenticatedUser,
    logout,
    role,
    setRole,
    language,
    setLanguage,
    activeTab,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    setActiveTab,
    setIsSearchOpen,
    t
  } = useApp();

  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!roleDropdownOpen && !langDropdownOpen && !notifDropdownOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setRoleDropdownOpen(false);
        setLangDropdownOpen(false);
        setNotifDropdownOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setRoleDropdownOpen(false);
        setLangDropdownOpen(false);
        setNotifDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [roleDropdownOpen, langDropdownOpen, notifDropdownOpen]);

  const unreadNotifs = notifications.filter(n => !n.read);

  const roleOptions: { key: Role; label: string; icon: any; desc: string }[] = [
    {
      key: 'admin',
      label: t.admin,
      icon: Shield,
      desc: language === 'fa' ? 'مدیریت و نظارت کامل مدرسه' : 'Full school operations & management'
    },
    {
      key: 'teacher',
      label: t.teacher,
      icon: UserCheck,
      desc: language === 'fa' ? 'کلاس‌ها، حضور و غیاب و نمره‌دهی' : 'Classes, attendance & grading'
    },
    {
      key: 'student',
      label: t.student,
      icon: GraduationCap,
      desc: language === 'fa' ? 'تکالیف، کارنامه و آزمون‌ها' : 'Assignments, exams & grades'
    },
    {
      key: 'parent',
      label: t.parent,
      icon: Users,
      desc: language === 'fa' ? 'وضعیت تحصیلی فرزند و شهریه' : 'Track children & pay tuition'
    }
  ];

  const currentUser = authenticatedUser || {
    name: 'User',
    nameFa: 'کاربر',
    titleFa: '',
    titleEn: '',
    nationalCode: '',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80'
  };

  const isActualAdmin = authenticatedUser?.role === 'admin';
  const pageTitle = t[activeTab as keyof typeof t] || activeTab;

  return (
    <header
      ref={headerRef}
      id="global-header"
      className="sticky top-0 z-30 flex items-center justify-between h-15 px-4 sm:px-6 bg-white/75 backdrop-blur-2xl border-b border-white/80 shadow-[0_4px_25px_rgba(0,0,0,0.03)] transition-all"
    >
      {/* Left / Title section */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 text-zinc-600 hover:text-zinc-900 rounded-xl hover:bg-white/80 transition-colors"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2">
          <h1 className="text-sm sm:text-base font-bold text-zinc-900 tracking-tight">
            {pageTitle}
          </h1>
          <Badge variant="secondary" className="hidden sm:inline-flex text-[10px] font-medium glass-pill">
            {t[role]}
          </Badge>
        </div>
      </div>

      {/* Right / Actions section */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Pinterest School Showcase Trigger */}
        <button
          onClick={() => setActiveTab('showcase')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 select-none ${
            activeTab === 'showcase'
              ? 'bg-rose-600 text-white shadow-[0_4px_16px_rgba(225,29,72,0.35)] scale-[1.02]'
              : 'glass-pill text-rose-700 hover:bg-rose-50/90 border border-rose-200/70 hover:shadow-2xs'
          }`}
          title={language === 'fa' ? 'مشاهده ویترین و پین‌های مدرسه' : 'View School Showcase'}
        >
          <Sparkles className={`w-3.5 h-3.5 ${activeTab === 'showcase' ? 'text-white' : 'text-rose-600 animate-pulse'}`} />
          <span className="hidden sm:inline">
            {language === 'fa' ? 'ویترین مدرسه' : 'Showcase'}
          </span>
        </button>

        {/* Command Search Bar Trigger */}
        <button
          onClick={() => setIsSearchOpen(true)}
          className="flex items-center gap-2 px-2.5 py-1.5 text-xs text-zinc-500 glass-pill hover:bg-white/90 rounded-xl transition-all"
        >
          <Search className="w-3.5 h-3.5 text-zinc-400" />
          <span className="hidden md:inline text-zinc-600">{t.search}</span>
          <span className="hidden sm:inline-block text-[10px] font-mono text-zinc-400 border border-zinc-200/80 px-1 py-0.2 rounded-md bg-white">
            ⌘K
          </span>
        </button>

        {/* Role Switcher (strictly only for authenticated Admin) */}
        {isActualAdmin && (
          <div className="relative">
            <button
              onClick={() => {
                setRoleDropdownOpen(!roleDropdownOpen);
                setLangDropdownOpen(false);
                setNotifDropdownOpen(false);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-xl text-zinc-700 glass-pill hover:bg-white/90 transition-colors"
              title={t.switchRole}
            >
              <span className="text-zinc-400 text-[11px] hidden sm:inline">{language === 'fa' ? 'پیش‌نمایش:' : 'View:'}</span>
              <span className="font-semibold text-zinc-900">{t[role]}</span>
              <ChevronDown className="w-3 h-3 text-zinc-400" />
            </button>

            {roleDropdownOpen && (
              <div
                className="absolute end-0 mt-2 w-64 glass-panel rounded-2xl p-2 z-50 animate-in fade-in duration-100 bg-white/95 border border-white/90 shadow-xl"
                onClick={e => e.stopPropagation()}
              >
                <div className="px-2.5 py-1.5 border-b border-zinc-100 mb-1">
                  <p className="text-xs font-medium text-zinc-900">{t.switchRole}</p>
                  <p className="text-[10px] text-zinc-400">{t.roleNote}</p>
                </div>
                <div className="space-y-0.5">
                  {roleOptions.map(opt => {
                    const Icon = opt.icon;
                    const isCurrent = role === opt.key;
                    return (
                      <button
                        key={opt.key}
                        onClick={() => {
                          setRole(opt.key);
                          setRoleDropdownOpen(false);
                        }}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-start transition-colors ${
                          isCurrent
                            ? 'bg-zinc-900 text-white font-medium'
                            : 'hover:bg-zinc-100 text-zinc-700'
                        }`}
                      >
                        <Icon className={`w-4 h-4 shrink-0 ${isCurrent ? 'text-white' : 'text-zinc-400'}`} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-medium">{opt.label}</span>
                            {isCurrent && <Check className="w-3 h-3" />}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Language Switcher */}
        <div className="relative">
          <button
            onClick={() => {
              setLangDropdownOpen(!langDropdownOpen);
              setRoleDropdownOpen(false);
              setNotifDropdownOpen(false);
            }}
            className="p-1.5 text-zinc-500 hover:text-zinc-900 rounded-lg hover:bg-zinc-100 transition-colors border border-transparent hover:border-zinc-200/60"
            title={t.language}
          >
            <Globe className="w-4 h-4" />
          </button>

          {langDropdownOpen && (
            <div
              className="absolute end-0 mt-1.5 w-36 bg-white rounded-lg shadow-lg border border-zinc-200 p-1 z-50 animate-in fade-in duration-100"
              onClick={e => e.stopPropagation()}
            >
              <button
                onClick={() => {
                  setLanguage('fa');
                  setLangDropdownOpen(false);
                }}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 text-xs rounded-md text-start ${
                  language === 'fa'
                    ? 'bg-zinc-100 font-medium text-zinc-900'
                    : 'text-zinc-600 hover:bg-zinc-50'
                }`}
              >
                <span>فارسی (RTL)</span>
                {language === 'fa' && <Check className="w-3 h-3 text-zinc-900" />}
              </button>
              <button
                onClick={() => {
                  setLanguage('en');
                  setLangDropdownOpen(false);
                }}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 text-xs rounded-md text-start ${
                  language === 'en'
                    ? 'bg-zinc-100 font-medium text-zinc-900'
                    : 'text-zinc-600 hover:bg-zinc-50'
                }`}
              >
                <span>English (LTR)</span>
                {language === 'en' && <Check className="w-3 h-3 text-zinc-900" />}
              </button>
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setNotifDropdownOpen(!notifDropdownOpen);
              setRoleDropdownOpen(false);
              setLangDropdownOpen(false);
            }}
            className="relative p-1.5 text-zinc-500 hover:text-zinc-900 rounded-lg hover:bg-zinc-100 transition-colors border border-transparent hover:border-zinc-200/60"
            title={t.notifications}
          >
            <Bell className="w-4 h-4" />
            {unreadNotifs.length > 0 && (
              <span className="absolute top-1 end-1 w-1.5 h-1.5 rounded-full bg-zinc-900" />
            )}
          </button>

          {notifDropdownOpen && (
            <div
              className="absolute end-0 mt-1.5 w-80 bg-white rounded-xl shadow-lg border border-zinc-200 p-2.5 z-50 animate-in fade-in duration-100"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-2 mb-1.5 border-b border-zinc-100 px-1">
                <div className="flex items-center gap-1.5">
                  <h4 className="text-xs font-semibold text-zinc-900">{t.notifications}</h4>
                  {unreadNotifs.length > 0 && (
                    <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
                      {unreadNotifs.length}
                    </Badge>
                  )}
                </div>
                <button
                  onClick={markAllNotificationsRead}
                  className="text-[11px] text-zinc-500 hover:text-zinc-900 font-medium"
                >
                  {language === 'fa' ? 'علامت‌گذاری خوانده‌شده' : 'Mark all read'}
                </button>
              </div>

              <div className="max-h-64 overflow-y-auto space-y-1">
                {notifications.slice(0, 4).map(n => (
                  <div
                    key={n.id}
                    onClick={() => {
                      markNotificationRead(n.id);
                      if (n.linkTab) setActiveTab(n.linkTab);
                      setNotifDropdownOpen(false);
                    }}
                    className={`p-2 rounded-lg cursor-pointer transition-colors text-start ${
                      !n.read ? 'bg-zinc-50 border border-zinc-100' : 'hover:bg-zinc-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <p className="text-xs font-medium text-zinc-900">
                        {language === 'fa' ? n.titleFa : n.title}
                      </p>
                      <span className="text-[10px] text-zinc-400 shrink-0">{n.timestamp}</span>
                    </div>
                    <p className="text-[11px] text-zinc-500 line-clamp-2 mt-0.5">
                      {language === 'fa' ? n.descriptionFa : n.description}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-2 mt-1 border-t border-zinc-100 text-center">
                <button
                  onClick={() => {
                    setActiveTab('notifications');
                    setNotifDropdownOpen(false);
                  }}
                  className="text-xs text-zinc-600 hover:text-zinc-900 font-medium"
                >
                  {t.viewAll}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Avatar */}
        <button
          onClick={() => setActiveTab('settings')}
          className="flex items-center gap-2 p-1 rounded-xl hover:bg-white/80 transition-colors"
          title={t.profile}
        >
          <Avatar
            src={currentUser.avatar}
            alt={currentUser.name}
            fallback={currentUser.nameFa?.[0] || currentUser.name?.[0] || 'U'}
            size="sm"
            className="border border-white shadow-2xs"
          />
          <div className="hidden lg:block text-start leading-tight">
            <p className="text-xs font-semibold text-zinc-900">
              {language === 'fa' ? currentUser.nameFa : currentUser.name}
            </p>
            <p className="text-[10px] text-zinc-500 font-mono">
              {currentUser.nationalCode}
            </p>
          </div>
        </button>

        {/* Logout / Switch Account Button */}
        <button
          id="header-logout-btn"
          onClick={logout}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium text-rose-600 hover:text-rose-700 hover:bg-rose-50/90 glass-pill border-rose-200/50 transition-colors"
          title={t.logout}
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden md:inline">{t.logout}</span>
        </button>
      </div>
    </header>
  );
});
Header.displayName = 'Header';
