import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { User, Globe, Save, KeyRound, ShieldCheck } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';

export const SettingsView: React.FC = () => {
  const { authenticatedUser, changePassword, role, language, setLanguage, showToast, t } = useApp();

  const [name, setName] = useState(authenticatedUser?.nameFa || 'کاربر سامانه');
  const [phone, setPhone] = useState(authenticatedUser?.phone || '0912-345-6780');
  const [email, setEmail] = useState(authenticatedUser?.email || 'user@daneshyar.ir');
  const [smsNotification, setSmsNotification] = useState(true);
  const [academicAlerts, setAcademicAlerts] = useState(true);

  // Change password state
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwError, setPwError] = useState('');
  const [isSavingPw, setIsSavingPw] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    showToast(
      language === 'fa' ? 'تنظیمات ذخیره شد' : 'Settings Saved',
      language === 'fa' ? 'مشخصات حساب کاربری با موفقیت ذخیره گردید.' : 'Profile settings updated.'
    );
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingPw) return;
    setPwError('');
    if (newPw !== confirmPw) {
      setPwError(language === 'fa' ? 'تکرار رمز عبور جدید مطابقت ندارد.' : 'New passwords do not match.');
      return;
    }
    setIsSavingPw(true);
    try {
      const res = await changePassword(currentPw, newPw);
      if (!res.success && res.error) {
        setPwError(res.error);
      } else {
        setCurrentPw('');
        setNewPw('');
        setConfirmPw('');
      }
    } finally {
      setIsSavingPw(false);
    }
  };

  return (
    <div id="settings-view" className="space-y-5 max-w-3xl">
      {/* 1. Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900">
          {t.settings}
        </h2>
        <p className="text-xs text-zinc-500 mt-0.5">
          {language === 'fa'
            ? 'مدیریت مشخصات حساب کاربری، تغییر رمز عبور اولیه و تنظیمات زبان سامانه'
            : 'Account preferences, password security, language localization, and notification channels.'}
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        {/* Profile Card */}
        <Card>
          <CardContent className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-zinc-900 flex items-center gap-2">
                <User className="w-4 h-4 text-zinc-600" />
                <span>مشخصات کاربر و اطلاعات هویتی</span>
              </h3>
              {authenticatedUser?.nationalCode && (
                <Badge variant="outline" className="text-[11px] font-mono">
                  کد ملی: {authenticatedUser.nationalCode}
                </Badge>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div>
                <label className="block font-medium text-zinc-700 mb-1">نام و نام خانوادگی</label>
                <Input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
              <div>
                <label className="block font-medium text-zinc-700 mb-1">شماره تماس</label>
                <Input
                  type="text"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="h-9 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block font-medium text-zinc-700 mb-1">پست الکترونیکی</label>
                <Input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="h-9 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block font-medium text-zinc-700 mb-1">نقش دسترسی فعال</label>
                <Input
                  type="text"
                  disabled
                  value={`${t[role]} (${role.toUpperCase()})`}
                  className="h-9 text-xs bg-zinc-50 text-zinc-500 font-medium"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notifications & Language Card */}
        <Card>
          <CardContent className="p-5 space-y-4">
            <h3 className="text-xs font-semibold text-zinc-900 flex items-center gap-2">
              <Globe className="w-4 h-4 text-zinc-600" />
              <span>زبان و کانال‌های اطلاع‌رسانی</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between py-2 border-b border-zinc-100">
                <div>
                  <h4 className="font-medium text-zinc-800">زبان سامانه (RTL / LTR)</h4>
                  <p className="text-[11px] text-zinc-400">تغییر زبان به فارسی یا انگلیسی</p>
                </div>
                <div className="flex items-center gap-1.5 p-1 bg-zinc-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setLanguage('fa')}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                      language === 'fa' ? 'bg-white text-zinc-950 shadow-xs' : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    فارسی
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage('en')}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                      language === 'en' ? 'bg-white text-zinc-950 shadow-xs' : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-zinc-100">
                <div>
                  <h4 className="font-medium text-zinc-800">ارسال خودکار پیامک غیبت و تاخیر</h4>
                  <p className="text-[11px] text-zinc-400">ارسال لحظه‌ای پیامک به شماره اولیا</p>
                </div>
                <input
                  type="checkbox"
                  checked={smsNotification}
                  onChange={e => setSmsNotification(e.target.checked)}
                  className="w-4 h-4 rounded text-zinc-900 focus:ring-zinc-950 border-zinc-300"
                />
              </div>

              <div className="flex items-center justify-between py-2">
                <div>
                  <h4 className="font-medium text-zinc-800">اعلان کارنامه و نمرات جدید</h4>
                  <p className="text-[11px] text-zinc-400">ارسال اعلان سیستمی به محض ثبت نمره دبیر</p>
                </div>
                <input
                  type="checkbox"
                  checked={academicAlerts}
                  onChange={e => setAcademicAlerts(e.target.checked)}
                  className="w-4 h-4 rounded text-zinc-900 focus:ring-zinc-950 border-zinc-300"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Save button */}
        <div className="flex justify-end">
          <Button type="submit" size="sm" className="gap-1.5">
            <Save className="w-3.5 h-3.5" />
            <span>{t.save}</span>
          </Button>
        </div>
      </form>

      {/* Change Password Card */}
      <form onSubmit={handleChangePassword}>
        <Card>
          <CardContent className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-zinc-900 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-rose-600" />
                <span>تغییر رمز عبور حساب کاربری</span>
              </h3>
              {authenticatedUser?.isInitialPassword && (
                <Badge variant="warning" className="text-[10px]">
                  در حال استفاده از رمز اولیه
                </Badge>
              )}
            </div>

            {pwError && (
              <p className="text-xs text-rose-600 bg-rose-50 px-3 py-2 rounded-xl border border-rose-200">
                {pwError}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-medium text-zinc-700 mb-1">رمز عبور فعلی</label>
                <Input
                  type="password"
                  dir="ltr"
                  value={currentPw}
                  onChange={e => setCurrentPw(e.target.value)}
                  placeholder="123456"
                  className="h-9 text-xs font-mono text-left"
                  required
                />
              </div>
              <div>
                <label className="block font-medium text-zinc-700 mb-1">رمز عبور جدید</label>
                <Input
                  type="password"
                  dir="ltr"
                  value={newPw}
                  onChange={e => setNewPw(e.target.value)}
                  placeholder="حداقل ۴ کاراکتر"
                  className="h-9 text-xs font-mono text-left"
                  required
                />
              </div>
              <div>
                <label className="block font-medium text-zinc-700 mb-1">تکرار رمز جدید</label>
                <Input
                  type="password"
                  dir="ltr"
                  value={confirmPw}
                  onChange={e => setConfirmPw(e.target.value)}
                  placeholder="تکرار رمز جدید"
                  className="h-9 text-xs font-mono text-left"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" variant="outline" size="sm" disabled={isSavingPw} className="gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>{isSavingPw ? 'در حال ثبت...' : 'به‌روزرسانی رمز عبور'}</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
};
