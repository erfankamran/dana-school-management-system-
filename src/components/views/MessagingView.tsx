import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Message } from '../../types';
import {
  Send,
  Plus,
  X
} from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Avatar } from '../ui/avatar';

export const MessagingView: React.FC = () => {
  const { messages, sendMessage, teachers, language, t } = useApp();

  const [activeMessageId, setActiveMessageId] = useState<string>(messages[0]?.id || '');
  const [replyText, setReplyText] = useState('');
  const [isComposeModalOpen, setIsComposeModalOpen] = useState(false);

  // New message form state
  const [selectedRecipientId, setSelectedRecipientId] = useState('t-1');
  const [newSubject, setNewSubject] = useState('');
  const [newContent, setNewContent] = useState('');

  const activeMessage = messages.find(m => m.id === activeMessageId) || messages[0];

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activeMessage) return;

    sendMessage(
      activeMessage.senderId,
      activeMessage.senderName,
      activeMessage.senderNameFa,
      `پاسخ: ${activeMessage.subjectFa}`,
      `Re: ${activeMessage.subject}`,
      replyText,
      replyText
    );
    setReplyText('');
  };

  const handleCompose = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject || !newContent) return;

    const teacher = teachers.find(t => t.id === selectedRecipientId);
    sendMessage(
      selectedRecipientId,
      teacher?.name || 'Faculty Member',
      teacher?.nameFa || 'دبیر محترم',
      newSubject,
      newSubject,
      newContent,
      newContent
    );

    setIsComposeModalOpen(false);
    setNewSubject('');
    setNewContent('');
  };

  return (
    <div id="messaging-view" className="space-y-4">
      {/* 1. Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900">
            {t.messages}
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            {language === 'fa'
              ? 'سامانه ارتباط مستقیم اولیا، دبیران و مدیریت مدرسه'
              : 'Direct messaging between parents, teachers, and school administration.'}
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => setIsComposeModalOpen(true)}
          className="gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{language === 'fa' ? 'پیام جدید' : 'New Message'}</span>
        </Button>
      </div>

      {/* 2. Messages Interface */}
      <div className="bg-white rounded-xl border border-zinc-200/80 overflow-hidden grid grid-cols-1 md:grid-cols-3 min-h-[560px]">
        {/* Messages List */}
        <div className="border-e border-zinc-200/80 flex flex-col">
          <div className="p-3.5 border-b border-zinc-100 flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-900">صندوق پیام‌ها</span>
            <span className="text-[11px] text-zinc-400 font-mono">{messages.length} پیام</span>
          </div>

          <div className="divide-y divide-zinc-100 overflow-y-auto flex-1">
            {messages.map(msg => {
              const isSelected = msg.id === activeMessageId;
              return (
                <div
                  key={msg.id}
                  onClick={() => setActiveMessageId(msg.id)}
                  className={`p-3.5 cursor-pointer transition-colors text-start ${
                    isSelected ? 'bg-zinc-100/80' : 'hover:bg-zinc-50/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-semibold text-zinc-900">
                      {language === 'fa' ? msg.senderNameFa : msg.senderName}
                    </span>
                    <span className="text-[10px] text-zinc-400 font-mono">{msg.timestamp}</span>
                  </div>
                  <h4 className="text-xs font-medium text-zinc-700 truncate">
                    {language === 'fa' ? msg.subjectFa : msg.subject}
                  </h4>
                  <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                    {language === 'fa' ? msg.contentFa : msg.content}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Thread & Reply */}
        <div className="md:col-span-2 flex flex-col justify-between bg-zinc-50/30">
          {activeMessage ? (
            <>
              {/* Message Header */}
              <div className="p-4 bg-white border-b border-zinc-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar
                    src={activeMessage.senderAvatar}
                    alt={activeMessage.senderName}
                    fallback={activeMessage.senderNameFa[0] || '؟'}
                    size="default"
                  />
                  <div>
                    <h4 className="text-xs font-semibold text-zinc-900">
                      {language === 'fa' ? activeMessage.senderNameFa : activeMessage.senderName}
                    </h4>
                    <p className="text-[11px] text-zinc-500">
                      {language === 'fa' ? activeMessage.subjectFa : activeMessage.subject}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-zinc-400 font-mono">{activeMessage.timestamp}</span>
              </div>

              {/* Message Content */}
              <div className="p-5 overflow-y-auto flex-1 space-y-4">
                <div className="p-4 bg-white rounded-lg border border-zinc-200/80 text-xs text-zinc-800 leading-relaxed">
                  {language === 'fa' ? activeMessage.contentFa : activeMessage.content}
                </div>
              </div>

              {/* Reply Box */}
              <form onSubmit={handleSendReply} className="p-3 bg-white border-t border-zinc-100 flex gap-2">
                <Input
                  type="text"
                  value={replyText}
                  onChange={e => setReplyText(e.target.value)}
                  placeholder={language === 'fa' ? 'پاسخ خود را بنویسید...' : 'Type a reply...'}
                  className="h-9 text-xs flex-1"
                />
                <Button type="submit" size="sm" className="gap-1.5 h-9">
                  <Send className="w-3.5 h-3.5" />
                  <span>{t.sendMessage}</span>
                </Button>
              </form>
            </>
          ) : (
            <div className="p-12 text-center text-zinc-400 text-xs">
              پیامی انتخاب نشده است.
            </div>
          )}
        </div>
      </div>

      {/* Compose Message Modal */}
      {isComposeModalOpen && (
        <div
          id="compose-modal-backdrop"
          className="fixed inset-0 z-50 bg-zinc-950/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-100"
          onClick={() => setIsComposeModalOpen(false)}
        >
          <div
            id="compose-modal"
            className="w-full max-w-md bg-white rounded-xl p-5 shadow-xl border border-zinc-200 space-y-4"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <h3 className="text-sm font-semibold text-zinc-900">{language === 'fa' ? 'ارسال پیام جدید' : 'Send New Message'}</h3>
              <button
                onClick={() => setIsComposeModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCompose} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-zinc-700 mb-1">گیرنده پیام</label>
                <select
                  value={selectedRecipientId}
                  onChange={e => setSelectedRecipientId(e.target.value)}
                  className="w-full h-9 px-2.5 border border-zinc-200 rounded-lg text-xs bg-white text-zinc-800 focus:outline-none focus:ring-1 focus:ring-zinc-950"
                >
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.nameFa} (دبیر {t.subjectNamesFa.join('، ')})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-zinc-700 mb-1">موضوع پیام</label>
                <Input
                  type="text"
                  required
                  value={newSubject}
                  onChange={e => setNewSubject(e.target.value)}
                  placeholder="مثال: پیگیری وضعیت تکالیف و غیبت فرزند"
                  className="h-9 text-xs"
                />
              </div>

              <div>
                <label className="block font-medium text-zinc-700 mb-1">متن پیام</label>
                <Textarea
                  rows={4}
                  required
                  value={newContent}
                  onChange={e => setNewContent(e.target.value)}
                  placeholder="با سلام و احترام، خدمت استاد گرامی..."
                  className="text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsComposeModalOpen(false)}
                >
                  {t.cancel}
                </Button>
                <Button type="submit" size="sm">
                  {t.sendMessage}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
