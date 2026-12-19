import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { User, Globe, Save } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

export const SettingsView: React.FC = () => {
  const { role, language, setLanguage, showToast, t } = useApp();

  const [name, setName] = useState('دکتر علیرضا محمدی');
  const [phone, setPhone] = useState('0912-345-6780');
  const [email, setEmail] = useState('admin@daneshyar.ir');
  const [smsNotification, setSmsNotification] = useState(true);
  const [academicAlerts, setAcademicAlerts] = useState(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    showToast(
      language === 'fa' ? 'تنظیمات ذخیره شد' : 'Settings Saved',
      language === 'fa' ? 'مشخصات حساب کاربری با موفقیت ذخیره گردید.' : 'Profile settings updated.'
    );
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
            ? 'مدیریت مشخصات حساب کاربری، کانال‌های اطلاع‌رسانی پیامکی و انتخاب زبان سامانه'
            : 'Account preferences, language localization, and notification channels.'}
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        {/* Profile Card */}
        <Card>
          <CardContent className="p-5 space-y-4">
            <h3 className="text-xs font-semibold text-zinc-900 flex items-center gap-2">
              <User className="w-4 h-4 text-zinc-600" />
              <span>مشخصات کاربر و اطلاعات تماس</span>
            </h3>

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
                  value={role.toUpperCase()}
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
    </div>
  );
};
