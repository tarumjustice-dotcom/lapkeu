import React, { useMemo, useState } from 'react';
import {
  Download,
  Search,
  Printer,
  ArrowUpDown,
  RotateCcw,
  Check,
  Inbox,
  HandCoins,
} from 'lucide-react';
import {
  LoanRecord,
  formatRupiah,
  formatShortDateIndo,
} from '../types';

interface LoanReportPageProps {
  loans: LoanRecord[];
}

type SortField = 'date' | 'amount' | 'type' | 'status';
type SortDirection = 'asc' | 'desc';

export const LoanReportPage: React.FC<LoanReportPageProps> = ({ loans }) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterType, setFilterType] = useState<'all' | 'lent' | 'borrowed'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'unpaid' | 'paid'>('all');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [csvDownloaded, setCsvDownloaded] = useState<boolean>(false);

  const summary = useMemo(() => {
    let unpaidLent = 0;
    let unpaidLentCount = 0;
    let unpaidBorrowed = 0;
    let unpaidBorrowedCount = 0;
    let paidTotal = 0;
    let paidCount = 0;

    loans.forEach((loan) => {
      if (loan.status === 'paid') {
        paidTotal += loan.amount;
        paidCount += 1;
      } else if (loan.type === 'lent') {
        unpaidLent += loan.amount;
        unpaidLentCount += 1;
      } else {
        unpaidBorrowed += loan.amount;
        unpaidBorrowedCount += 1;
      }
    });

    return {
      unpaidLent,
      unpaidLentCount,
      unpaidBorrowed,
      unpaidBorrowedCount,
      paidTotal,
      paidCount,
      netBalance: unpaidLent - unpaidBorrowed,
    };
  }, [loans]);

  const filteredLoans = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return loans
      .filter((loan) => {
        if (filterType !== 'all' && loan.type !== filterType) return false;
        if (filterStatus !== 'all' && loan.status !== filterStatus) return false;
        if (q) {
          const matchesPerson = loan.personName.toLowerCase().includes(q);
          const matchesNote = (loan.note || '').toLowerCase().includes(q);
          if (!matchesPerson && !matchesNote) return false;
        }
        return true;
      })
      .sort((a, b) => {
        let comparison = 0;
        if (sortField === 'date') {
          comparison = a.date.localeCompare(b.date) || a.createdAt - b.createdAt;
        } else if (sortField === 'amount') {
          comparison = a.amount - b.amount;
        } else if (sortField === 'type') {
          comparison = a.type.localeCompare(b.type);
        } else if (sortField === 'status') {
          comparison = a.status.localeCompare(b.status);
        }
        return sortDirection === 'asc' ? comparison : -comparison;
      });
  }, [loans, searchQuery, filterType, filterStatus, sortField, sortDirection]);

  const filteredTotals = useMemo(() => {
    let lent = 0;
    let borrowed = 0;
    filteredLoans.forEach((l) => {
      if (l.type === 'lent') lent += l.amount;
      else borrowed += l.amount;
    });
    return {
      count: filteredLoans.length,
      lent,
      borrowed,
      net: lent - borrowed,
    };
  }, [filteredLoans]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setFilterType('all');
    setFilterStatus('all');
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' || filterType !== 'all' || filterStatus !== 'all';

  const handleExportCSV = () => {
    const escapeCsv = (val: string) => `"${(val || '').replace(/"/g, '""')}"`;
    const headers = ['No', 'Tanggal', 'Nama', 'Jenis', 'Keterangan', 'Status', 'Nominal (IDR)'];
    const rows = filteredLoans.map((l, idx) => [
      idx + 1,
      l.date,
      escapeCsv(l.personName),
      l.type === 'lent' ? 'Uang Dipinjam (Piutang)' : 'Hutang',
      escapeCsv(l.note || '-'),
      l.status === 'paid' ? 'Lunas' : 'Belum Lunas',
      l.amount,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `laporan-hutang-piutang-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setCsvDownloaded(true);
    setTimeout(() => setCsvDownloaded(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Page Heading + Print & CSV actions */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <HandCoins size={22} className="text-orange-500 shrink-0" />
            <span>Laporan Hutang Piutang</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Rekap lengkap catatan uang dipinjam (piutang) dan hutang dalam format tabel siap cetak & ekspor
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto print:hidden">
          <button
            type="button"
            onClick={handleExportCSV}
            className="neu-btn-primary px-4 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            {csvDownloaded ? (
              <>
                <Check size={14} />
                <span>CSV Tersimpan</span>
              </>
            ) : (
              <>
                <Download size={14} />
                <span>Unduh CSV</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="neu-btn px-4 py-2 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-orange-600 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Printer size={14} className="text-orange-500" />
            <span>Cetak Laporan</span>
          </button>
        </div>
      </div>

      {/* 4-column Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="neu-flat p-4 rounded-2xl">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Uang Dipinjam (Belum Lunas)
          </div>
          <div className="text-xl font-extrabold font-mono text-amber-600 dark:text-amber-400 mt-1 tabular-nums">
            {formatRupiah(summary.unpaidLent)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {summary.unpaidLentCount} catatan piutang aktif
          </div>
        </div>

        <div className="neu-flat p-4 rounded-2xl">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Hutang (Belum Lunas)
          </div>
          <div className="text-xl font-extrabold font-mono text-rose-600 dark:text-rose-400 mt-1 tabular-nums">
            {formatRupiah(summary.unpaidBorrowed)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {summary.unpaidBorrowedCount} catatan hutang aktif
          </div>
        </div>

        <div className="neu-flat p-4 rounded-2xl">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Sudah Lunas
          </div>
          <div className="text-xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
            {formatRupiah(summary.paidTotal)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {summary.paidCount} catatan selesai
          </div>
        </div>

        <div className="neu-flat p-4 rounded-2xl">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Selisih Piutang - Hutang
          </div>
          <div
            className={`text-xl font-extrabold font-mono mt-1 tabular-nums ${
              summary.netBalance >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {formatRupiah(summary.netBalance)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Total {loans.length} catatan tercatat
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="neu-flat p-4 rounded-3xl space-y-3 print:hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative sm:col-span-2">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama atau keterangan..."
              className="w-full neu-sunken pl-9 pr-3 py-2 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/40"
            />
          </div>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as 'all' | 'lent' | 'borrowed')}
            className="neu-sunken px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/40 cursor-pointer"
          >
            <option value="all">Semua Jenis</option>
            <option value="lent">Uang Dipinjam (Piutang)</option>
            <option value="borrowed">Hutang</option>
          </select>

          <div className="flex items-center gap-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as 'all' | 'unpaid' | 'paid')}
              className="flex-1 neu-sunken px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/40 cursor-pointer"
            >
              <option value="all">Semua Status</option>
              <option value="unpaid">Belum Lunas</option>
              <option value="paid">Lunas</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="neu-btn px-3 py-2 rounded-xl text-xs font-semibold text-orange-600 dark:text-orange-400 flex items-center gap-1 cursor-pointer shrink-0"
                title="Reset filter"
              >
                <RotateCcw size={13} />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="neu-flat rounded-3xl overflow-hidden">
        {filteredLoans.length === 0 ? (
          <div className="py-16 px-4 text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl neu-convex flex items-center justify-center text-slate-400 mx-auto">
              <Inbox size={22} />
            </div>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
              Tidak ada catatan hutang piutang yang cocok
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Coba ubah kata kunci pencarian atau reset filter di atas.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-black/[0.06] dark:border-white/[0.06] text-slate-500 dark:text-slate-400 bg-black/[0.015] dark:bg-white/[0.02]">
                  <th className="py-3.5 px-4 font-bold whitespace-nowrap w-12">No</th>
                  <th className="py-3.5 px-4 font-bold whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSort('date')}
                      className="inline-flex items-center gap-1 hover:text-orange-600 cursor-pointer"
                    >
                      <span>Tanggal</span>
                      <ArrowUpDown size={12} />
                    </button>
                  </th>
                  <th className="py-3.5 px-4 font-bold whitespace-nowrap">Nama</th>
                  <th className="py-3.5 px-4 font-bold whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSort('type')}
                      className="inline-flex items-center gap-1 hover:text-orange-600 cursor-pointer"
                    >
                      <span>Jenis</span>
                      <ArrowUpDown size={12} />
                    </button>
                  </th>
                  <th className="py-3.5 px-4 font-bold">Keterangan</th>
                  <th className="py-3.5 px-4 font-bold whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSort('status')}
                      className="inline-flex items-center gap-1 hover:text-orange-600 cursor-pointer"
                    >
                      <span>Status</span>
                      <ArrowUpDown size={12} />
                    </button>
                  </th>
                  <th className="py-3.5 px-4 font-bold text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSort('amount')}
                      className="inline-flex items-center gap-1 hover:text-orange-600 cursor-pointer ml-auto"
                    >
                      <span>Nominal</span>
                      <ArrowUpDown size={12} />
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.04] dark:divide-white/[0.04]">
                {filteredLoans.map((loan, index) => {
                  const isLent = loan.type === 'lent';
                  const isUnpaid = loan.status === 'unpaid';
                  return (
                    <tr
                      key={loan.id}
                      className={`hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors ${
                        !isUnpaid ? 'opacity-70' : ''
                      }`}
                    >
                      <td className="py-3 px-4 font-mono text-slate-400 tabular-nums">
                        {index + 1}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {formatShortDateIndo(loan.date)}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap">
                        {loan.personName}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${
                            isLent
                              ? 'bg-amber-500/12 text-amber-700 dark:text-amber-300'
                              : 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {isLent ? 'Uang Dipinjam (Piutang)' : 'Hutang'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                        {loan.note || '-'}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${
                            isUnpaid
                              ? 'bg-orange-500/12 text-orange-700 dark:text-orange-300'
                              : 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                          }`}
                        >
                          {isUnpaid ? 'Belum Lunas' : 'Lunas'}
                        </span>
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-mono font-bold whitespace-nowrap tabular-nums ${
                          isLent
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {formatRupiah(loan.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-black/[0.06] dark:border-white/[0.06] bg-black/[0.02] dark:bg-white/[0.03]">
                  <td
                    colSpan={6}
                    className="py-3.5 px-4 font-bold text-slate-700 dark:text-slate-200 text-right"
                  >
                    Total Selisih Piutang - Hutang ({filteredTotals.count} catatan)
                  </td>
                  <td
                    className={`py-3.5 px-4 text-right font-mono font-extrabold whitespace-nowrap tabular-nums ${
                      filteredTotals.net >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {formatRupiah(filteredTotals.net)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
