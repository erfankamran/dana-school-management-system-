import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Download, Search, FileText, Video } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

export const LearningMaterialsView: React.FC = () => {
  const { materials, subjects, language, showToast, t } = useApp();
  const [search, setSearch] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('all');

  const filtered = materials.filter(m => {
    const matchesSearch =
      m.title.toLowerCase().includes(search.toLowerCase()) ||
      m.titleFa.includes(search) ||
      m.subjectNameFa.includes(search);
    const matchesSub = selectedSubject === 'all' || m.subjectId === selectedSubject;
    return matchesSearch && matchesSub;
  });

  const handleDownload = (materialTitle: string) => {
    showToast(
      language === 'fa' ? 'دانلود منبع آموزشی' : 'File Downloaded',
      language === 'fa' ? `فایل "${materialTitle}" با موفقیت دریافت گردید.` : `"${materialTitle}" saved to device.`
    );
  };

  return (
    <div id="learning-materials-view" className="space-y-5">
      {/* 1. Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900">
          {t.materials}
        </h2>
        <p className="text-xs text-zinc-500 mt-0.5">
          {language === 'fa'
            ? 'بانک جامع جزوات درسی، خلاصه‌ها و محتواهای چندرسانه‌ای آموزشی'
            : 'Access curated textbooks, study guides, worksheets, and lecture videos.'}
        </p>
      </div>

      {/* 2. Filter Bar */}
      <div className="bg-white p-3.5 rounded-xl border border-zinc-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-zinc-400 absolute start-3 top-1/2 -translate-y-1/2" />
          <Input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={language === 'fa' ? 'جستجوی جزوه، خلاصه درس یا فیلم آموزشی...' : 'Search handouts, notes, videos...'}
            className="ps-9 h-9 text-xs"
          />
        </div>

        <select
          value={selectedSubject}
          onChange={e => setSelectedSubject(e.target.value)}
          className="h-9 text-xs bg-white border border-zinc-200 rounded-lg px-2.5 text-zinc-700 focus:outline-none focus:ring-1 focus:ring-zinc-950"
        >
          <option value="all">{language === 'fa' ? 'تمام دروس' : 'All Subjects'}</option>
          {subjects.map(s => (
            <option key={s.id} value={s.id}>
              {language === 'fa' ? s.nameFa : s.name}
            </option>
          ))}
        </select>
      </div>

      {/* 3. Materials Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filtered.map(mat => (
          <Card
            key={mat.id}
            className="hover:border-zinc-300 transition-colors flex flex-col justify-between"
          >
            <CardContent className="p-4 flex flex-col justify-between h-full space-y-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <Badge variant="neutral" className="text-[11px]">
                    {language === 'fa' ? mat.subjectNameFa : mat.subjectName}
                  </Badge>
                  <span className="text-[10px] font-mono font-medium text-zinc-500 uppercase bg-zinc-100 px-2 py-0.5 rounded">
                    {mat.format}
                  </span>
                </div>

                <h3 className="text-xs font-semibold text-zinc-900 leading-snug">
                  {language === 'fa' ? mat.titleFa : mat.title}
                </h3>

                <div className="mt-3 pt-2.5 border-t border-zinc-100 space-y-1.5 text-xs text-zinc-600">
                  <div className="flex justify-between">
                    <span className="text-zinc-400 text-[11px]">مدرس / مؤلف</span>
                    <span className="text-zinc-800 font-medium">{mat.teacherName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400 text-[11px]">حجم فایل</span>
                    <span className="font-mono text-zinc-700">{mat.fileSize || '۲.۴ MB'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400 text-[11px]">تاریخ بارگذاری</span>
                    <span className="font-mono text-zinc-600">{mat.uploadDate}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-zinc-100">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDownload(language === 'fa' ? mat.titleFa : mat.title)}
                  className="w-full text-xs h-8 gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{language === 'fa' ? 'دریافت فایل' : 'Download'}</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
