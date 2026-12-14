import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDownRight,
  ArrowUpRight,
  HandCoins,
  Wallet,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import { Transaction, CategoryItem, formatRupiah, formatDateIndo } from '../types';
import { CategoryIcon } from './CategoryIcon';
import { ExpenseAnalytics } from './ExpenseAnalytics';

interface HomeDashboardProps {
  totalIncome: number;
  totalExpense: number;
  totalBorrowed: number; // Dipinjam
  netBalance: number; // Sisa Saldo
  incomeCount: number;
  expenseCount: number;
  unpaidLoansCount: number;
  recentTransactions: Transaction[];
  categories?: CategoryItem[];
  onOpenLoanModal: () => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  totalIncome,
  totalExpense,
  totalBorrowed,
  netBalance,
  incomeCount,
  expenseCount,
  unpaidLoansCount,
  recentTransactions,
  categories = [],
  onOpenLoanModal,
}) => {
  const [previewProofTx, setPreviewProofTx] = useState<Transaction | null>(null);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 4 Core Financial Cards: Pemasukan, Pengeluaran, Dipinjam, Sisa Saldo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Kartu Pemasukan */}
        <motion.div
          initial={{ opacity: 0, y: 14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28, delay: 0 }}
          whileHover={{ y: -4, scale: 1.012 }}
          className="neu-flat p-5 rounded-3xl relative overflow-hidden transition-shadow group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
              Total Pemasukan
            </span>
            <div className="w-10 h-10 rounded-2xl neu-convex flex items-center justify-center text-emerald-500 group-hover:scale-105 transition-transform">
              <ArrowUpRight size={20} className="stroke-[2.5]" />
            </div>
          </div>
          <div className="text-2xl font-extrabold font-mono tracking-tight text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatRupiah(totalIncome)}
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span>{incomeCount} transaksi masuk</span>
            <span aria-hidden="true">·</span>
            <span>Arus Kas Masuk</span>
          </div>
        </motion.div>

        {/* Card 2: Kartu Pengeluaran */}
        <motion.div
          initial={{ opacity: 0, y: 14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28, delay: 0.05 }}
          whileHover={{ y: -4, scale: 1.012 }}
          className="neu-flat p-5 rounded-3xl relative overflow-hidden transition-shadow group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
              Total Pengeluaran
            </span>
            <div className="w-10 h-10 rounded-2xl neu-convex flex items-center justify-center text-rose-500 group-hover:scale-105 transition-transform">
              <ArrowDownRight size={20} className="stroke-[2.5]" />
            </div>
          </div>
          <div className="text-2xl font-extrabold font-mono tracking-tight text-rose-600 dark:text-rose-400 tabular-nums">
            {formatRupiah(totalExpense)}
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span>{expenseCount} transaksi belanja</span>
            <span aria-hidden="true">·</span>
            <span>Arus Kas Keluar</span>
          </div>
        </motion.div>

        {/* Card 3: Kartu Dipinjam */}
        <motion.div
          initial={{ opacity: 0, y: 14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28, delay: 0.1 }}
          whileHover={{ y: -4, scale: 1.012 }}
          whileTap={{ scale: 0.985 }}
          onClick={onOpenLoanModal}
          className="neu-flat p-5 rounded-3xl relative overflow-hidden transition-shadow group cursor-pointer"
          title="Klik untuk melihat dan kelola rincian pinjaman"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
              Dipinjam
            </span>
            <div className="w-10 h-10 rounded-2xl neu-convex flex items-center justify-center text-orange-500 group-hover:scale-105 transition-transform">
              <HandCoins size={20} className="stroke-[2.5]" />
            </div>
          </div>
          <div className="text-2xl font-extrabold font-mono tracking-tight text-orange-600 dark:text-orange-400 tabular-nums">
            {formatRupiah(totalBorrowed)}
          </div>
          <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{unpaidLoansCount} belum lunas</span>
            <span className="text-[11px] font-semibold text-orange-600 dark:text-orange-400 group-hover:underline">
              Kelola →
            </span>
          </div>
        </motion.div>

        {/* Card 4: Kartu Sisa Saldo */}
        <motion.div
          initial={{ opacity: 0, y: 14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28, delay: 0.15 }}
          whileHover={{ y: -4, scale: 1.012 }}
          className="neu-flat p-5 rounded-3xl relative overflow-hidden transition-shadow group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
              Sisa Saldo
            </span>
            <div className="w-10 h-10 rounded-2xl neu-convex flex items-center justify-center text-orange-500 dark:text-orange-400 group-hover:scale-105 transition-transform">
              <Wallet size={20} className="stroke-[2.5]" />
            </div>
          </div>
          <div
            className={`text-2xl font-extrabold font-mono tracking-tight tabular-nums ${
              netBalance >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {formatRupiah(netBalance)}
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span>{netBalance >= 0 ? 'Saldo Positif' : 'Defisit Saldo'}</span>
            <span aria-hidden="true">·</span>
            <span>Kas Tersedia</span>
          </div>
        </motion.div>
      </div>

      {/* Chart Analitik Keuangan pada Beranda */}
      <ExpenseAnalytics transactions={recentTransactions} categories={categories} />

      {/* Recent Transactions Preview Section on Starting Page */}
      <div className="neu-flat p-5 md:p-6 rounded-3xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              Aktivitas Transaksi Terkini
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Transaksi terakhir yang baru dicatat
            </p>
          </div>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            Belum ada transaksi. Buka menu burger di kanan atas dan pilih Transaksi untuk mulai mencatat!
          </div>
        ) : (
          <div className="space-y-2.5">
            {recentTransactions.slice(0, 5).map((tx, idx) => {
              const isExpense = tx.type === 'expense';
              return (
                <motion.div
                  key={tx.id}
                  initial={{ opacity: 0, y: 10, scale: 0.99 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 28, delay: idx * 0.04 }}
                  whileHover={{ y: -2, scale: 1.008 }}
                  className="neu-flat p-3 rounded-2xl flex items-center justify-between gap-3 group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl neu-convex flex items-center justify-center shrink-0 ${
                        isExpense ? 'text-rose-500' : 'text-emerald-500'
                      }`}
                    >
                      <CategoryIcon
                        name={tx.category}
                        iconName={categories.find((c) => c.name === tx.category && c.type === tx.type)?.icon}
                        size={16}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs md:text-sm font-bold text-slate-800 dark:text-slate-100 truncate">
                        {tx.note}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                        <span>{formatDateIndo(tx.date)}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {tx.category === 'Lainnya' && tx.customCategory
                            ? `Lainnya (${tx.customCategory})`
                            : tx.category}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    {tx.proofImage && (
                      <button
                        type="button"
                        onClick={() => setPreviewProofTx(tx)}
                        className="neu-btn w-8 h-8 rounded-xl overflow-hidden flex items-center justify-center border border-orange-500/30 cursor-pointer shrink-0"
                        title="Lihat Foto Bukti Transaksi"
                      >
                        <img
                          src={tx.proofImage}
                          alt="Bukti"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    )}

                    <div className="text-right shrink-0">
                      <div
                        className={`text-xs md:text-sm font-bold font-mono tracking-tight tabular-nums ${
                          isExpense ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {isExpense ? '-' : '+'} {formatRupiah(tx.amount)}
                      </div>
                      {(tx.squadName || tx.memberName) && (
                        <div className="text-[10px] text-slate-400">
                          {[tx.squadName, tx.memberName].filter(Boolean).join(' · ')}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox Preview Modal for Foto Bukti */}
      {previewProofTx && previewProofTx.proofImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-xs animate-fade-in"
          onClick={() => setPreviewProofTx(null)}
        >
          <div
            className="neu-flat p-5 rounded-3xl max-w-lg w-full space-y-4 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <ImageIcon size={15} className="text-orange-500 shrink-0" />
                  <span className="truncate">Bukti: {previewProofTx.note}</span>
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {formatDateIndo(previewProofTx.date)} · {formatRupiah(previewProofTx.amount)}
                  {previewProofTx.squadName ? ` · ${previewProofTx.squadName}` : ''}
                  {previewProofTx.memberName ? ` (${previewProofTx.memberName})` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewProofTx(null)}
                className="neu-btn w-8 h-8 rounded-xl flex items-center justify-center text-slate-500 hover:text-orange-500 cursor-pointer shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            <div className="neu-sunken p-2 rounded-2xl overflow-hidden flex items-center justify-center bg-black/5 dark:bg-black/20">
              <img
                src={previewProofTx.proofImage}
                alt={`Bukti ${previewProofTx.note}`}
                className="max-h-[65vh] w-auto rounded-xl object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
