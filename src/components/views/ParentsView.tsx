import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Parent } from '../../types';
import { Search, Phone, MessageSquare } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

export const ParentsView: React.FC = () => {
  const { parents, students, language, setActiveTab, t } = useApp();
  const [search, setSearch] = useState('');

  const getParentChildren = (parent: typeof parents[0]) => {
    return students.filter(s => parent.childrenIds?.includes(s.id));
  };

  const filtered = parents.filter(p => {
    const children = getParentChildren(p);
    return (
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.nameFa.includes(search) ||
      p.phone.includes(search) ||
      children.some(c => c.nameFa.includes(search) || c.name.toLowerCase().includes(search.toLowerCase()))
    );
  });

  return (
    <div id="parents-view" className="space-y-5">
      {/* 1. Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900">
          {t.parents}
        </h2>
        <p className="text-xs text-zinc-500 mt-0.5">
          {language === 'fa'
            ? 'فهرست مشخصات اولیا، شماره‌های تماس اضطراری و ارتباط با انجمن اولیا'
            : 'Parent directory, emergency contacts, and family communication records.'}
        </p>
      </div>

      {/* 2. Search Bar */}
      <div className="bg-white p-3.5 rounded-xl border border-zinc-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-zinc-400 absolute start-3 top-1/2 -translate-y-1/2" />
          <Input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={language === 'fa' ? 'جستجوی ولی یا نام دانش‌آموز...' : 'Search parent or student name...'}
            className="ps-9 h-9 text-xs"
          />
        </div>
        <span className="text-xs text-zinc-400 font-medium">
          {filtered.length} {language === 'fa' ? 'ولی ثبت شده' : 'Registered guardians'}
        </span>
      </div>

      {/* 3. Parents Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        {filtered.map(parent => (
          <Card
            key={parent.id}
            className="hover:border-zinc-300 transition-colors flex flex-col justify-between"
          >
            <CardContent className="p-4 flex flex-col justify-between h-full space-y-3">
              <div>
                <div className="flex items-center gap-3 mb-2.5">
                  <img
                    src={parent.avatar}
                    alt={parent.name}
                    className="w-10 h-10 rounded-full object-cover border border-zinc-200"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h4 className="text-xs font-semibold text-zinc-900">
                      {language === 'fa' ? parent.nameFa : parent.name}
                    </h4>
                    <p className="text-[11px] text-zinc-500 mt-0.5">
                      {language === 'fa' ? 'ولی دانش‌آموز' : 'Guardian'}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 py-2.5 border-y border-zinc-100 text-xs text-zinc-600">
                  <div className="flex justify-between">
                    <span className="text-zinc-400 text-[11px]">فرزندان</span>
                    <span className="font-medium text-zinc-900">
                      {language === 'fa'
                        ? getParentChildren(parent).map(c => c.nameFa).join('، ')
                        : getParentChildren(parent).map(c => c.name).join(', ')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400 text-[11px]">شغل</span>
                    <span className="text-zinc-700">
                      {language === 'fa' ? parent.jobFa : parent.job}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-2">
                <a
                  href={`tel:${parent.phone}`}
                  className="flex-1 py-1.5 px-2.5 bg-zinc-50 hover:bg-zinc-100 text-zinc-800 text-xs font-medium rounded-lg border border-zinc-200 text-center flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-zinc-500" />
                  <span className="font-mono text-[11px]">{parent.phone}</span>
                </a>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveTab('messages')}
                  className="h-8 w-8 p-0"
                  title="Send message"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-zinc-600" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
