import React from 'react';
import { useApp } from '../../context/AppContext';
import { Download, Printer } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';

export const ReportsView: React.FC = () => {
  const { classes, language, showToast, t } = useApp();

  const handleExport = (type: string) => {
    showToast(
      language === 'fa' ? 'خروجی گزارش دریافت شد' : 'Report Exported',
      language === 'fa' ? `فایل گزارش تحصیلی (${type}) تولید شد.` : `${type} file generated successfully.`
    );
  };

  return (
    <div id="reports-view" className="space-y-5">
      {/* 1. Header and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900">
            {t.reports}
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            {language === 'fa'
              ? 'گزارش‌های آماری جامع، تحلیل معدل دانش‌آموزان و نرخ حضور هفتگی'
              : 'Academic intelligence, performance distributions, and attendance indices.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleExport('Excel')}
            className="gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>خروجی اکسل</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>چاپ گزارش</span>
          </Button>
        </div>
      </div>

      {/* 2. Analytics Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* GPA Distribution Breakdown */}
        <Card>
          <CardContent className="p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <h3 className="text-xs font-semibold text-zinc-900">توزیع نمرات و معدل دانش‌آموزان</h3>
              <span className="text-xs text-zinc-900 font-semibold">میانگین کل: ۱۸.۲</span>
            </div>

            <div className="space-y-3">
              {[
                { range: 'معدل خیلی خوب (۱۸ تا ۲۰)', count: 68, percentage: 65, color: 'bg-emerald-600' },
                { range: 'معدل خوب (۱۵ تا ۱۸)', count: 26, percentage: 25, color: 'bg-zinc-800' },
                { range: 'معدل متوسط (۱۲ تا ۱۵)', count: 8, percentage: 8, color: 'bg-amber-500' },
                { range: 'نیازمند پیگیری (زیر ۱۲)', count: 2, percentage: 2, color: 'bg-rose-500' }
              ].map((item, idx) => (
                <div key={idx} className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-zinc-600">{item.range}</span>
                    <span className="font-medium text-zinc-900">
                      {item.count} نفر ({item.percentage}٪)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-zinc-100 rounded-full overflow-hidden">
                    <div className={`h-full ${item.color} rounded-full`} style={{ width: `${item.percentage}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Grade-by-grade attendance comparison */}
        <Card>
          <CardContent className="p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <h3 className="text-xs font-semibold text-zinc-900">شاخص انضباطی و نرخ حضور کلاسی</h3>
              <span className="text-xs text-emerald-600 font-semibold">حضور میانگین: ۹۶.۵٪</span>
            </div>

            <div className="space-y-2">
              {classes.slice(0, 5).map(c => (
                <div key={c.id} className="p-3 bg-zinc-50 rounded-lg border border-zinc-200/60 flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-semibold text-zinc-900">{c.nameFa}</h4>
                    <p className="text-[11px] text-zinc-400">راهنما: {c.homeroomTeacherNameFa}</p>
                  </div>
                  <div className="text-end">
                    <span className="font-semibold text-emerald-600">{c.attendanceRate}٪ حضور</span>
                    <p className="text-[11px] text-zinc-400">معدل: {c.averageGpa}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
