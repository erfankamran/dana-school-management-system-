import React, { useDeferredValue, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Invoice } from '../../types';
import {
  CreditCard,
  Search,
  Printer,
  CheckCircle2,
  X,
  FileText,
  Building,
  ShieldCheck,
  Receipt
} from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell
} from '../ui/table';

export const FinanceView: React.FC = () => {
  const { role, currentParent, invoices, payInvoice, language, t } = useApp();
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Receipt Modal
  const [activeReceiptInvoice, setActiveReceiptInvoice] = useState<Invoice | null>(null);

  const scopedInvoices = useMemo(() => {
    if (role === 'admin') return invoices;
    if (role === 'parent' && currentParent) {
      const childSet = new Set(currentParent.childrenIds || []);
      return invoices.filter(
        inv => inv.parentId === currentParent.id || childSet.has(inv.studentId)
      );
    }
    return [];
  }, [role, currentParent, invoices]);

  const filtered = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return scopedInvoices.filter(inv => {
      const matchesSearch =
        !q ||
        inv.studentName.toLowerCase().includes(q) ||
        inv.studentNameFa.includes(q) ||
        inv.descriptionFa.includes(q);
      const matchesStatus = selectedStatus === 'all' || inv.status === selectedStatus;
      return matchesSearch && matchesStatus;
    });
  }, [scopedInvoices, deferredSearch, selectedStatus]);

  const { totalBilled, totalCollected, totalPending } = useMemo(() => {
    const billed = scopedInvoices.reduce((acc, i) => acc + i.amount, 0);
    const collected = scopedInvoices.reduce((acc, i) => acc + i.paidAmount, 0);
    return {
      totalBilled: billed,
      totalCollected: collected,
      totalPending: billed - collected
    };
  }, [scopedInvoices]);

  const formatToman = (num: number) => {
    return (num / 1000000).toLocaleString() + ' ' + (language === 'fa' ? 'میلیون تومان' : 'M Tomans');
  };

  const handlePay = (invoiceId: string) => {
    payInvoice(invoiceId);
  };

  return (
    <div id="finance-view" className="space-y-5">
      {/* 1. Header & Summary */}
      <div>
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900">
          {t.finance}
        </h2>
        <p className="text-xs text-zinc-500 mt-0.5">
          {language === 'fa'
            ? 'مدیریت وصول شهریه‌ها، اقساط سررسید و صدور آنی رسیدهای مالی'
            : 'Tuition fees, payment plans, billing records, and automated receipt issuance.'}
        </p>
      </div>

      {/* 2. Financial Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-zinc-500 font-medium">کل شهریه مصوب</span>
              <h3 className="text-xl font-semibold text-zinc-900 mt-1">{formatToman(totalBilled)}</h3>
              <p className="text-[11px] text-zinc-400 mt-0.5">سال تحصیلی ۱۴۰۴–۱۴۰۵</p>
            </div>
            <div className="p-2.5 bg-zinc-100 text-zinc-700 rounded-lg">
              <Building className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-zinc-500 font-medium">کل وصولی موفق</span>
              <h3 className="text-xl font-semibold text-emerald-600 mt-1">
                {formatToman(totalCollected)}
              </h3>
              <p className="text-[11px] text-emerald-700 font-medium mt-0.5">
                {totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 100) : 0}٪ تحقق پرداخت
              </p>
            </div>
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-zinc-500 font-medium">مانده مطالبات</span>
              <h3 className="text-xl font-semibold text-amber-600 mt-1">{formatToman(totalPending)}</h3>
              <p className="text-[11px] text-zinc-400 mt-0.5">اقساط سررسید دی و اسفند</p>
            </div>
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-lg">
              <CreditCard className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 3. Filter Bar */}
      <div className="bg-white p-3.5 rounded-xl border border-zinc-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-zinc-400 absolute start-3 top-1/2 -translate-y-1/2" />
          <Input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={language === 'fa' ? 'جستجوی دانش‌آموز یا شرح قسط...' : 'Search student or invoice title...'}
            className="ps-9 h-9 text-xs"
          />
        </div>

        <select
          value={selectedStatus}
          onChange={e => setSelectedStatus(e.target.value)}
          className="h-9 text-xs bg-white border border-zinc-200 rounded-lg px-2.5 text-zinc-700 focus:outline-none focus:ring-1 focus:ring-zinc-950"
        >
          <option value="all">{language === 'fa' ? 'تمام وضعیت‌ها' : 'All Statuses'}</option>
          <option value="paid">{t.paid}</option>
          <option value="pending">{t.pending}</option>
          <option value="overdue">{t.overdue}</option>
        </select>
      </div>

      {/* 4. Mobile List Cards (visible on small screens) */}
      <div className="space-y-2.5 md:hidden">
        {filtered.map(inv => (
          <Card key={inv.id}>
            <CardContent className="p-3.5 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-xs font-semibold text-zinc-900">
                    {language === 'fa' ? inv.studentNameFa : inv.studentName}
                  </h4>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    {language === 'fa' ? inv.descriptionFa : inv.description}
                  </p>
                </div>
                <Badge variant={inv.status === 'paid' ? 'success' : inv.status === 'overdue' ? 'destructive' : 'warning'} className="text-[10px]">
                  {inv.status === 'paid' ? t.paid : inv.status === 'overdue' ? t.overdue : t.pending}
                </Badge>
              </div>

              <div className="flex items-center justify-between text-xs py-2 border-y border-zinc-100">
                <span className="text-zinc-500">مبلغ مصوب / واریزی:</span>
                <div className="text-end">
                  <span className="font-semibold text-zinc-900">{formatToman(inv.amount)}</span>
                  {inv.paidAmount > 0 && (
                    <span className="text-emerald-600 block text-[11px]">واریز: {formatToman(inv.paidAmount)}</span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400 font-mono text-[11px]">سررسید: {inv.dueDate}</span>
                {inv.status === 'paid' ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveReceiptInvoice(inv)}
                    className="h-7 text-xs gap-1"
                  >
                    <Printer className="w-3 h-3" />
                    <span>رسید</span>
                  </Button>
                ) : (
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => handlePay(inv.id)}
                    className="h-7 text-xs"
                  >
                    {t.payNow}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 5. Desktop Table View */}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t.students}</TableHead>
              <TableHead>شرح صورت‌حساب</TableHead>
              <TableHead>مبلغ مصوب</TableHead>
              <TableHead>مبلغ واریزی</TableHead>
              <TableHead>سررسید</TableHead>
              <TableHead>{language === 'fa' ? 'وضعیت' : 'Status'}</TableHead>
              <TableHead className="text-end">{language === 'fa' ? 'عملیات' : 'Action'}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(inv => (
              <TableRow key={inv.id}>
                <TableCell className="font-medium text-zinc-900">
                  {language === 'fa' ? inv.studentNameFa : inv.studentName}
                </TableCell>
                <TableCell className="text-zinc-600">
                  {language === 'fa' ? inv.descriptionFa : inv.description}
                </TableCell>
                <TableCell className="font-mono font-medium text-zinc-900">
                  {formatToman(inv.amount)}
                </TableCell>
                <TableCell className="font-mono text-emerald-600 font-medium">
                  {formatToman(inv.paidAmount)}
                </TableCell>
                <TableCell className="font-mono text-zinc-500 text-xs">
                  {inv.dueDate}
                </TableCell>
                <TableCell>
                  <Badge variant={inv.status === 'paid' ? 'success' : inv.status === 'overdue' ? 'destructive' : 'warning'}>
                    {inv.status === 'paid' ? t.paid : inv.status === 'overdue' ? t.overdue : t.pending}
                  </Badge>
                </TableCell>
                <TableCell className="text-end">
                  {inv.status === 'paid' ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setActiveReceiptInvoice(inv)}
                      className="h-7 text-xs gap-1.5"
                    >
                      <Receipt className="w-3 h-3 text-zinc-400" />
                      <span>رسید</span>
                    </Button>
                  ) : (
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => handlePay(inv.id)}
                      className="h-7 text-xs"
                    >
                      {t.payNow}
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Official Receipt Modal */}
      {activeReceiptInvoice && (
        <div
          id="receipt-modal-backdrop"
          className="fixed inset-0 z-50 bg-zinc-950/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-100"
          onClick={() => setActiveReceiptInvoice(null)}
        >
          <div
            id="receipt-modal"
            className="w-full max-w-md bg-white rounded-xl p-5 shadow-xl border border-zinc-200 space-y-4"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div>
                <h3 className="text-sm font-semibold text-zinc-900">رسید الکترونیکی دریافت وجه شهریه</h3>
                <p className="text-[11px] text-zinc-400">امور مالی مجتمع آموزشی البرز</p>
              </div>
              <button
                onClick={() => setActiveReceiptInvoice(null)}
                className="text-zinc-400 hover:text-zinc-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1.5 border-b border-zinc-100">
                <span className="text-zinc-400">شناسه تراکنش</span>
                <span className="font-mono font-medium text-zinc-800">
                  REF-{activeReceiptInvoice.id}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-zinc-100">
                <span className="text-zinc-400">نام دانش‌آموز</span>
                <span className="font-medium text-zinc-900">
                  {activeReceiptInvoice.studentNameFa}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-zinc-100">
                <span className="text-zinc-400">بابت</span>
                <span className="text-zinc-700">
                  {activeReceiptInvoice.descriptionFa}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-zinc-100">
                <span className="text-zinc-400">مبلغ پرداخت شده</span>
                <span className="font-semibold text-emerald-600">
                  {formatToman(activeReceiptInvoice.paidAmount)}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-zinc-100">
                <span className="text-zinc-400">روش پرداخت</span>
                <span className="text-zinc-700">{activeReceiptInvoice.paymentMethodFa}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-zinc-100">
                <span className="text-zinc-400">تاریخ تراکنش</span>
                <span className="font-mono text-zinc-700">
                  {activeReceiptInvoice.paymentDate || '۱۴۰۴/۰۶/۲۵'}
                </span>
              </div>
            </div>

            <div className="pt-2 flex justify-between items-center text-xs">
              <span className="text-zinc-400 text-[11px]">ممهور به مهر دیجیتال مالی</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.print()}
                className="gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>چاپ رسید</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
