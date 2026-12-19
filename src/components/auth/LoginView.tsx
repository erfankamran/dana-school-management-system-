import React, { Suspense, lazy, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  School,
  KeyRound,
  CreditCard,
  Eye,
  EyeOff,
  LogIn,
  Shield,
  UserCheck,
  GraduationCap,
  Users,
  Sparkles,
  AlertCircle,
  Globe,
  ArrowRight,
  Info
} from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { DEFAULT_INITIAL_PASSWORD, schoolAdminAccount } from '../../data/mockData';

const SchoolShowcasePinboard = lazy(() =>
  import('../showcase/SchoolShowcasePinboard').then(m => ({
    default: m.SchoolShowcasePinboard
  }))
);

export const LoginView: React.FC = () => {
  const {
    loginWithNationalCode,
    language,
    setLanguage,
    students,
    teachers,
    parents
  } = useApp();

  const [nationalCode, setNationalCode] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPublicShowcase, setIsPublicShowcase] = useState(false);
  const [showSampleAccounts, setShowSampleAccounts] = useState(true);

  const sampleAccounts = [
    {
      role: 'student' as const,
      roleLabelFa: 'دانش‌آموز',
      roleLabelEn: 'Student',
      nameFa: students[0]?.nameFa || 'محمد رضایی',
      nameEn: students[0]?.name || 'Mohammad Rezaei',
      subFa: students[0]?.classNameFa || 'پایه هشتم - کلاس ۸۰۱',
      nationalCode: students[0]?.nationalCode || '0020010001',
      password: DEFAULT_INITIAL_PASSWORD,
      icon: GraduationCap,
      colorClass: 'bg-sky-50 text-sky-700 border-sky-200/80'
    },
    {
      role: 'teacher' as const,
      roleLabelFa: 'دبیر / معلم',
      roleLabelEn: 'Teacher',
      nameFa: teachers[0]?.nameFa || 'دکتر علیرضا تهرانی',
      nameEn: teachers[0]?.name || 'Dr. Alireza Tehrani',
      subFa: teachers[0]?.subjectNamesFa?.join('، ') || 'دبیر ریاضیات و حسابان',
      nationalCode: teachers[0]?.nationalCode || '0010010001',
      password: DEFAULT_INITIAL_PASSWORD,
      icon: UserCheck,
      colorClass: 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
    },
    {
      role: 'parent' as const,
      roleLabelFa: 'ولی / سرپرست',
      roleLabelEn: 'Parent',
      nameFa: parents[0]?.nameFa || 'مهندس احمد رضایی',
      nameEn: parents[0]?.name || 'Eng. Ahmad Rezaei',
      subFa: 'سرپرست محمد و سارا رضایی',
      nationalCode: parents[0]?.nationalCode || '0030010001',
      password: DEFAULT_INITIAL_PASSWORD,
      icon: Users,
      colorClass: 'bg-amber-50 text-amber-800 border-amber-200/80'
    },
    {
      role: 'admin' as const,
      roleLabelFa: 'مدیریت مدرسه',
      roleLabelEn: 'Admin',
      nameFa: schoolAdminAccount.nameFa,
      nameEn: schoolAdminAccount.name,
      subFa: schoolAdminAccount.titleFa,
      nationalCode: schoolAdminAccount.nationalCode,
      password: DEFAULT_INITIAL_PASSWORD,
      icon: Shield,
      colorClass: 'bg-rose-50 text-rose-700 border-rose-200/80'
    }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      const result = await loginWithNationalCode(nationalCode, password);
      if (!result.success && result.error) {
        setErrorMsg(result.error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFillSample = (code: string, pw: string) => {
    setNationalCode(code);
    setPassword(pw);
    setErrorMsg('');
  };

  if (isPublicShowcase) {
    return (
      <div className="min-h-screen relative overflow-x-hidden bg-gradient-to-br from-rose-50/40 via-amber-50/30 to-indigo-50/40 text-zinc-900 flex flex-col antialiased">
        <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 sm:px-8 bg-white/75 backdrop-blur-2xl border-b border-white/80 shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-600 via-pink-600 to-amber-600 flex items-center justify-center text-white shadow-md">
              <School className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-900">
                {language === 'fa' ? 'مجتمع آموزشی هوشمند دانا' : 'Dana Smart Academy'}
              </h2>
              <p className="text-[11px] text-zinc-500">
                {language === 'fa' ? 'ویترین عمومی معرفی و دستاوردها' : 'Public Campus Showcase'}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="pinterest"
            size="sm"
            onClick={() => setIsPublicShowcase(false)}
            className="gap-1.5"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>{language === 'fa' ? 'ورود به پرتال کاربری (کد ملی)' : 'Sign In to Portal'}</span>
          </Button>
        </header>

        <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Suspense fallback={<div className="h-64 rounded-3xl bg-white/60 animate-pulse" />}>
            <SchoolShowcasePinboard />
          </Suspense>
        </main>
      </div>
    );
  }

  return (
    <div
      id="login-screen"
      className="min-h-screen relative overflow-hidden bg-gradient-to-br from-rose-50/60 via-amber-50/35 to-indigo-50/55 text-zinc-900 flex flex-col justify-between p-4 sm:p-6 lg:p-10 antialiased selection:bg-rose-100 selection:text-rose-900"
    >
      {/* Ambient Glassmorphic Orbs */}
      <div
        className="fixed -top-36 -end-36 w-[28rem] h-[28rem] rounded-full bg-gradient-to-br from-rose-400/25 via-pink-300/20 to-amber-200/20 blur-3xl pointer-events-none -z-10 animate-pulse"
        style={{ animationDuration: '7s' }}
      />
      <div className="fixed top-1/3 -start-36 w-[26rem] h-[26rem] rounded-full bg-gradient-to-tr from-sky-400/20 via-indigo-300/20 to-purple-200/20 blur-3xl pointer-events-none -z-10" />
      <div className="fixed -bottom-28 end-1/4 w-96 h-96 rounded-full bg-gradient-to-tl from-emerald-300/20 via-teal-200/15 to-amber-200/20 blur-3xl pointer-events-none -z-10" />

      {/* Top Mini Bar */}
      <div className="max-w-6xl w-full mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-600 via-pink-600 to-amber-600 flex items-center justify-center text-white shadow-md">
            <School className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-zinc-900">
              {language === 'fa' ? 'سامانه هوشمند دانش‌یار' : 'Daneshyar Smart Portal'}
            </h1>
            <p className="text-[11px] text-zinc-500">
              {language === 'fa' ? 'مجتمع آموزشی بین‌المللی دانا' : 'Dana International Academy'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="glass"
            size="sm"
            onClick={() => setIsPublicShowcase(true)}
            className="gap-1.5 text-rose-700 border-rose-200/70"
          >
            <Sparkles className="w-3.5 h-3.5 text-rose-600" />
            <span className="hidden sm:inline">
              {language === 'fa' ? 'ویترین عمومی مدرسه' : 'Campus Showcase'}
            </span>
          </Button>

          <button
            type="button"
            onClick={() => setLanguage(language === 'fa' ? 'en' : 'fa')}
            className="glass-pill px-3 py-1.5 rounded-xl text-xs font-medium text-zinc-700 hover:bg-white flex items-center gap-1.5 transition-colors"
          >
            <Globe className="w-3.5 h-3.5 text-zinc-500" />
            <span>{language === 'fa' ? 'English' : 'فارسی'}</span>
          </button>
        </div>
      </div>

      {/* Center Content Grid */}
      <div className="max-w-5xl w-full mx-auto my-auto py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Login Form Card */}
        <div className="lg:col-span-6 glass-panel rounded-3xl p-6 sm:p-8 border border-white/90 shadow-[0_20px_50px_rgba(0,0,0,0.06)] bg-white/80">
          <div className="space-y-1.5 mb-6">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200/80 mb-1">
              <KeyRound className="w-3 h-3" />
              <span>{language === 'fa' ? 'ورود احراز هویت شده' : 'Authenticated Access'}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-zinc-900 tracking-tight">
              {language === 'fa' ? 'ورود به پرتال اختصاصی شما' : 'Sign in with your National ID'}
            </h2>
            <p className="text-xs text-zinc-500 leading-relaxed">
              {language === 'fa'
                ? 'برای ورود، کد ملی ۱۰ رقمی و رمز عبور خود را وارد نمایید تا متناسب با نقش کاربری به میز کار خود هدایت شوید.'
                : 'Enter your 10-digit National ID and password to access your personalized school portal.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <div className="p-3 rounded-2xl bg-rose-50/90 border border-rose-200 text-rose-800 text-xs flex items-center gap-2 animate-in fade-in duration-150">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-zinc-700">
                {language === 'fa' ? 'کد ملی (۱۰ رقمی)' : 'National ID (10 digits)'}
              </label>
              <div className="relative">
                <CreditCard className="w-4 h-4 text-zinc-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  id="login-national-code"
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  value={nationalCode}
                  onChange={e => setNationalCode(e.target.value)}
                  placeholder="0020010001"
                  className="h-11 ps-10 pe-4 text-sm font-mono tracking-wider bg-white/90 border-zinc-200/80 rounded-2xl text-left"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-zinc-700">
                  {language === 'fa' ? 'رمز عبور اولیه / شخصی' : 'Initial / Personal Password'}
                </label>
                <span className="text-[10px] text-zinc-400">
                  {language === 'fa' ? 'رمز پیش‌فرض: ۱۲۳۴۵۶' : 'Default: 123456'}
                </span>
              </div>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-zinc-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••"
                  className="h-11 ps-10 pe-10 text-sm font-mono bg-white/90 border-zinc-200/80 rounded-2xl text-left"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute end-3 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              id="login-submit-btn"
              type="submit"
              variant="pinterest"
              size="lg"
              disabled={isSubmitting}
              className="w-full h-11 rounded-2xl text-sm gap-2 mt-2"
            >
              <LogIn className="w-4 h-4" />
              <span>
                {isSubmitting
                  ? language === 'fa'
                    ? 'در حال بررسی...'
                    : 'Signing in...'
                  : language === 'fa'
                  ? 'ورود به سامانه'
                  : 'Sign In'}
              </span>
            </Button>
          </form>

          <div className="mt-5 pt-4 border-t border-zinc-200/60 flex items-start gap-2 text-[11px] text-zinc-500">
            <Info className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {language === 'fa'
                ? 'تمامی دانش‌آموزان، دبیران و اولیای ثبت‌شده می‌توانند با کد ملی خود و رمز عبور اولیه (123456) وارد شده و سپس از بخش تنظیمات رمز خود را تغییر دهند.'
                : 'All registered students, teachers, and parents can sign in with their National ID and default password (123456), then update it in Settings.'}
            </p>
          </div>
        </div>

        {/* Right Side: Visual School Welcome & Quick Sample Accounts */}
        <div className="lg:col-span-6 space-y-4">
          <div className="glass-panel rounded-3xl p-5 sm:p-6 border border-white/90 bg-white/70 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-zinc-900">
                  {language === 'fa' ? 'حساب‌های نمونه جهت بررسی نقش‌ها' : 'Sample Accounts for Quick Testing'}
                </h3>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  {language === 'fa'
                    ? 'برای پر شدن خودکار کد ملی و رمز اولیه، روی یکی از کارت‌ها کلیک کنید:'
                    : 'Click any profile below to auto-fill its National ID & initial password:'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSampleAccounts(!showSampleAccounts)}
                className="text-[11px] font-medium text-rose-600 hover:underline"
              >
                {showSampleAccounts
                  ? (language === 'fa' ? 'پنهان کردن' : 'Hide')
                  : (language === 'fa' ? 'نمایش' : 'Show')}
              </button>
            </div>

            {showSampleAccounts && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {sampleAccounts.map(acc => {
                  const Icon = acc.icon;
                  const isSelected = nationalCode === acc.nationalCode;
                  return (
                    <button
                      key={acc.role}
                      type="button"
                      onClick={() => handleFillSample(acc.nationalCode, acc.password)}
                      className={`p-3.5 rounded-2xl border text-start transition-all duration-200 group ${
                        isSelected
                          ? 'bg-zinc-900 text-white border-zinc-900 shadow-md scale-[1.01]'
                          : 'bg-white/80 hover:bg-white border-white/90 hover:border-rose-200 shadow-2xs'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            isSelected ? 'bg-white/15 text-white border-white/20' : acc.colorClass
                          }`}
                        >
                          <Icon className="w-3 h-3" />
                          <span>{language === 'fa' ? acc.roleLabelFa : acc.roleLabelEn}</span>
                        </span>
                        <ArrowRight
                          className={`w-3.5 h-3.5 transition-transform ${
                            isSelected
                              ? 'text-rose-400'
                              : 'text-zinc-300 group-hover:text-rose-500'
                          }`}
                        />
                      </div>

                      <p className={`text-xs font-bold truncate ${isSelected ? 'text-white' : 'text-zinc-900'}`}>
                        {language === 'fa' ? acc.nameFa : acc.nameEn}
                      </p>
                      <p className={`text-[10px] truncate mt-0.5 ${isSelected ? 'text-zinc-300' : 'text-zinc-500'}`}>
                        {acc.subFa}
                      </p>

                      <div
                        className={`mt-2.5 pt-2 border-t flex items-center justify-between text-[10px] font-mono ${
                          isSelected ? 'border-white/15 text-zinc-200' : 'border-zinc-100 text-zinc-600'
                        }`}
                      >
                        <span>کد ملی: {acc.nationalCode}</span>
                        <span>رمز: {acc.password}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Extra tip about other users */}
            <div className="p-3 rounded-2xl bg-zinc-50/80 border border-zinc-200/60 text-[11px] text-zinc-600 space-y-1">
              <p className="font-semibold text-zinc-800">
                {language === 'fa' ? 'سایر کدهای ملی فعال در سامانه:' : 'Other Active National IDs:'}
              </p>
              <p className="font-mono text-[10px] text-zinc-500 leading-relaxed">
                دبیران: <span className="text-zinc-800">0010010001</span> تا <span className="text-zinc-800">0010010020</span> •
                دانش‌آموزان: <span className="text-zinc-800">0020010001</span> تا <span className="text-zinc-800">0020010104</span> •
                اولیا: <span className="text-zinc-800">0030010001</span> تا <span className="text-zinc-800">0030010030</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="max-w-6xl w-full mx-auto text-center text-[11px] text-zinc-400 py-2">
        {language === 'fa'
          ? 'مجتمع آموزشی هوشمند دانا • دسترسی بر اساس کد ملی و سطح دسترسی نقش‌محور'
          : 'Dana Smart Academy • Role-based Access via National ID Authentication'}
      </div>
    </div>
  );
};
