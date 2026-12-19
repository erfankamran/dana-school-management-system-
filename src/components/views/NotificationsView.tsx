import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Bell,
  AlertTriangle,
  CreditCard,
  FileCheck2,
  Calendar,
  CheckCheck
} from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

export const NotificationsView: React.FC = () => {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    setActiveTab,
    language,
    t
  } = useApp();

  const [filterType, setFilterType] = useState('all');

  const filtered = notifications.filter(
    n => filterType === 'all' || (filterType === 'unread' ? !n.read : n.type === filterType)
  );

  const getIcon = (type: string) => {
    switch (type) {
      case 'absence':
        return <AlertTriangle className="w-4 h-4 text-rose-600" />;
      case 'exam':
        return <FileCheck2 className="w-4 h-4 text-zinc-800" />;
      case 'tuition':
        return <CreditCard className="w-4 h-4 text-amber-600" />;
      case 'event':
        return <Calendar className="w-4 h-4 text-zinc-700" />;
      default:
        return <Bell className="w-4 h-4 text-zinc-600" />;
    }
  };

  return (
    <div id="notifications-view" className="space-y-5">
      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900">
            {t.notifications}
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            {language === 'fa'
              ? 'اطلاعیه‌های سیستمی، هشدارهای انضباطی و یادآوری‌های امور آموزشی'
              : 'System alerts, disciplinary notifications, and academic reminders.'}
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={markAllNotificationsRead}
          className="gap-1.5"
        >
          <CheckCheck className="w-3.5 h-3.5" />
          <span>{language === 'fa' ? 'علامت‌گذاری همه به عنوان خوانده‌شده' : 'Mark all read'}</span>
        </Button>
      </div>

      {/* Notifications List */}
      <div className="space-y-2.5">
        {filtered.map(item => (
          <Card
            key={item.id}
            onClick={() => {
              markNotificationRead(item.id);
              if (item.linkTab) setActiveTab(item.linkTab);
            }}
            className={`cursor-pointer transition-colors ${
              !item.read
                ? 'border-zinc-300 bg-zinc-50/50'
                : 'hover:border-zinc-300'
            }`}
          >
            <CardContent className="p-4 flex items-start gap-3.5">
              <div className="p-2 bg-white rounded-lg border border-zinc-200/80 shrink-0 mt-0.5">
                {getIcon(item.type)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-semibold text-zinc-900">
                      {language === 'fa' ? item.titleFa : item.title}
                    </h4>
                    {!item.read && (
                      <span className="w-1.5 h-1.5 rounded-full bg-zinc-900 shrink-0" />
                    )}
                  </div>
                  <span className="text-[11px] text-zinc-400 font-mono shrink-0">
                    {item.timestamp}
                  </span>
                </div>
                <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                  {language === 'fa' ? item.descriptionFa : item.description}
                </p>
                {item.urgent && (
                  <Badge variant="destructive" className="mt-2 text-[10px]">
                    فوری و نیازمند توجه
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
