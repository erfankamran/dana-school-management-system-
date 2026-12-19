import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Clock, MapPin } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';

export const CalendarView: React.FC = () => {
  const { calendarEvents, language, t } = useApp();
  const [selectedType, setSelectedType] = useState('all');

  const filtered = calendarEvents.filter(
    e => selectedType === 'all' || e.type === selectedType
  );

  return (
    <div id="calendar-view" className="space-y-5">
      {/* 1. Header and Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900">
            {t.calendar}
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            {language === 'fa'
              ? 'تقویم رویدادها، جلسات اولیا و مربیان، آزمون‌ها و تعطیلات رسمی'
              : 'School calendar of events, exams, meetings, and holidays.'}
          </p>
        </div>

        <select
          value={selectedType}
          onChange={e => setSelectedType(e.target.value)}
          className="h-9 text-xs bg-white border border-zinc-200 rounded-lg px-2.5 text-zinc-700 focus:outline-none focus:ring-1 focus:ring-zinc-950"
        >
          <option value="all">{language === 'fa' ? 'همه رویدادها' : 'All Events'}</option>
          <option value="exam">{language === 'fa' ? 'آزمون‌ها' : 'Exams'}</option>
          <option value="meeting">{language === 'fa' ? 'جلسات اولیا' : 'Meetings'}</option>
          <option value="cultural">{language === 'fa' ? 'فرهنگی و ورزشی' : 'Cultural'}</option>
          <option value="holiday">{language === 'fa' ? 'تعطیلات' : 'Holidays'}</option>
        </select>
      </div>

      {/* 2. Events List */}
      <div className="space-y-2.5">
        {filtered.map(event => (
          <Card key={event.id} className="hover:border-zinc-300 transition-colors">
            <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
              <div className="flex items-start sm:items-center gap-3.5">
                <div className="p-2.5 rounded-lg bg-zinc-100 text-zinc-800 flex flex-col items-center justify-center shrink-0 w-14 text-center border border-zinc-200/60">
                  <span className="text-xs font-semibold">
                    {event.date.split('-')[1]} / {event.date.split('-')[2]}
                  </span>
                  <span className="text-[10px] text-zinc-500 font-mono">۱۴۰۴</span>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-xs font-semibold text-zinc-900">
                      {language === 'fa' ? event.titleFa : event.title}
                    </h3>
                    <Badge variant="outline" className="text-[10px]">
                      {event.type}
                    </Badge>
                  </div>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    {language === 'fa' ? event.descriptionFa : event.description}
                  </p>
                  <div className="flex items-center gap-4 mt-2 text-[11px] text-zinc-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{event.time}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{event.location}</span>
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
