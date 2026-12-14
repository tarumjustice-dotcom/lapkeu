import React, { useState, useEffect } from 'react';
import {
  FileSpreadsheet,
  Mail,
  Send,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Paperclip,
  Users,
  Calendar,
  Tag,
  ExternalLink,
} from 'lucide-react';
import { Transaction, formatRupiah, formatShortDateIndo } from '../types';
import { GMAIL_RECIPIENT } from '../services/gmail';
import {
  TARGET_SPREADSHEET_TITLE,
  TARGET_DRIVE_FOLDER_URL,
} from '../services/sheets';
import { GoogleSignInButton } from './GoogleSignInButton';

interface WorkspaceSyncModalProps {
  isOpen: boolean;
  transaction: Transaction | null;
  googleConnected: boolean;
  googleUserEmail: string | null;
  isAuthenticating: boolean;
  isSyncing: boolean;
  syncStatus: 'idle' | 'success' | 'error';
  syncError: string;
  syncedSheetUrl: string | null;
  syncedGmailSent: boolean;
  onGoogleSignIn: () => void;
  onConfirmSync: (options: { syncToSheet: boolean; sendToGmail: boolean }) => void;
  onClose: () => void;
}

export const WorkspaceSyncModal: React.FC<WorkspaceSyncModalProps> = ({
  isOpen,
  transaction,
  googleConnected,
  googleUserEmail,
  isAuthenticating,
  isSyncing,
  syncStatus,
  syncError,
  syncedSheetUrl,
  syncedGmailSent,
  onGoogleSignIn,
  onConfirmSync,
  onClose,
}) => {
  const isExpense = transaction?.type === 'expense';
  const [syncToSheet, setSyncToSheet] = useState<boolean>(true);
  const [sendToGmail, setSendToGmail] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen && transaction) {
      setSyncToSheet(true);
      setSendToGmail(transaction.type === 'expense');
    }
  }, [isOpen, transaction]);

  if (!isOpen || !transaction) return null;

  const categoryLabel =
    transaction.category === 'Lainnya' && transaction.customCategory
      ? `Lainnya (${transaction.customCategory})`
      : transaction.category;

  const nothingSelected = !syncToSheet && !(isExpense && sendToGmail);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs animate-fade-in"
      onClick={isSyncing ? undefined : onClose}
    >
      <div
        className="neu-flat p-5 md:p-6 rounded-3xl max-w-md w-full space-y-4 relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-2 border-b border-black/[0.04] dark:border-white/[0.05]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl neu-convex flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <FileSpreadsheet size={18} />
            </div>
            <div>
              <h3 className="text-sm md:text-base font-bold text-slate-800 dark:text-slate-100">
                Konfirmasi Simpan ke Google Sheets
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Masukkan baris transaksi ke spreadsheet{' '}
                <strong className="font-mono text-orange-600 dark:text-orange-400">
                  {TARGET_SPREADSHEET_TITLE}
                </strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSyncing}
            onClick={onClose}
            className="neu-btn w-8 h-8 rounded-xl flex items-center justify-center text-slate-500 hover:text-orange-500 cursor-pointer shrink-0 disabled:opacity-50"
            title="Tutup"
          >
            <X size={16} />
          </button>
        </div>

        {/* Status Banner */}
        {syncStatus === 'success' ? (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 space-y-2.5 text-center">
            <CheckCircle2 size={28} className="text-emerald-500 mx-auto" />
            <div className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
              Data Berhasil Dimasukkan!
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Transaksi telah ditambahkan ke spreadsheet{' '}
              <strong className="font-mono">{TARGET_SPREADSHEET_TITLE}</strong>
              {syncedGmailSent && (
                <>
                  {' '}
                  dan salinan email telah dikirim ke{' '}
                  <strong className="font-mono">{GMAIL_RECIPIENT}</strong>
                </>
              )}
              .
            </p>
            {syncedSheetUrl && (
              <a
                href={syncedSheetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="neu-btn w-full py-2 px-3 rounded-xl text-xs font-bold text-emerald-700 dark:text-emerald-300 inline-flex items-center justify-center gap-1.5"
              >
                <FileSpreadsheet size={14} />
                <span>Buka {TARGET_SPREADSHEET_TITLE}</span>
                <ExternalLink size={12} />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="neu-btn-primary w-full py-2.5 rounded-xl text-xs font-bold mt-1 cursor-pointer"
            >
              Selesai
            </button>
          </div>
        ) : (
          <>
            {/* Target Spreadsheet & Transaction Summary */}
            <div className="neu-sunken-sm p-3.5 rounded-2xl space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-black/[0.04] dark:border-white/[0.05]">
                <span className="text-slate-500 dark:text-slate-400">Spreadsheet:</span>
                <a
                  href={TARGET_DRIVE_FOLDER_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono font-bold text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
                  title="Buka folder Google Drive tujuan"
                >
                  <span>{TARGET_SPREADSHEET_TITLE}</span>
                  <ExternalLink size={11} />
                </a>
              </div>

              {googleUserEmail && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">Akun Google:</span>
                  <span className="font-mono font-semibold text-slate-700 dark:text-slate-200 truncate">
                    {googleUserEmail}
                  </span>
                </div>
              )}

              <div className="pt-1 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Jenis:</span>
                  <span
                    className={`font-bold ${
                      isExpense
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {isExpense ? 'Pengeluaran' : 'Pemasukan'}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Nominal:</span>
                  <span
                    className={`font-mono font-extrabold ${
                      isExpense
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {formatRupiah(transaction.amount)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">Keterangan:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-100 text-right truncate max-w-[65%]">
                    {transaction.note}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Tag size={12} /> Kategori:
                  </span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {categoryLabel}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Calendar size={12} /> Tanggal:
                  </span>
                  <span className="font-mono text-slate-700 dark:text-slate-200">
                    {formatShortDateIndo(transaction.date)}
                  </span>
                </div>

                {(transaction.squadName || transaction.memberName) && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Users size={12} /> Penanggung Jawab:
                    </span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {[transaction.squadName, transaction.memberName].filter(Boolean).join(' · ')}
                    </span>
                  </div>
                )}

                {transaction.proofImage && (
                  <div className="flex items-center justify-between text-orange-600 dark:text-orange-400 font-semibold">
                    <span className="flex items-center gap-1">
                      <Paperclip size={12} /> Lampiran:
                    </span>
                    <span>Foto Bukti Transaksi</span>
                  </div>
                )}
              </div>
            </div>

            {/* Destination Options */}
            {googleConnected && (
              <div className="space-y-2 text-xs">
                <label className="neu-sunken-sm px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 cursor-pointer">
                  <span className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
                    <FileSpreadsheet size={15} className="text-emerald-500 shrink-0" />
                    <span>Simpan ke Google Sheets ({TARGET_SPREADSHEET_TITLE})</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={syncToSheet}
                    onChange={(e) => setSyncToSheet(e.target.checked)}
                    className="accent-orange-500 w-4 h-4 cursor-pointer"
                  />
                </label>

                {isExpense && (
                  <label className="neu-sunken-sm px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 cursor-pointer">
                    <span className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200 min-w-0">
                      <Mail size={15} className="text-orange-500 shrink-0" />
                      <span className="truncate">Kirim juga ke Gmail ({GMAIL_RECIPIENT})</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={sendToGmail}
                      onChange={(e) => setSendToGmail(e.target.checked)}
                      className="accent-orange-500 w-4 h-4 cursor-pointer shrink-0"
                    />
                  </label>
                )}
              </div>
            )}

            {syncError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-medium flex items-start gap-2">
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                <span>{syncError}</span>
              </div>
            )}

            {!googleConnected ? (
              <div className="space-y-3 pt-1">
                <p className="text-xs text-slate-600 dark:text-slate-300 text-center">
                  Transaksi sudah tersimpan di aplikasi. Hubungkan akun Google Anda untuk menambahkan data ini ke spreadsheet{' '}
                  <strong className="text-emerald-600 dark:text-emerald-400 font-mono">
                    {TARGET_SPREADSHEET_TITLE}
                  </strong>
                  {isExpense ? ` dan mengirim catatan ke ${GMAIL_RECIPIENT}` : ''}.
                </p>

                <div className="flex justify-center">
                  <GoogleSignInButton
                    onClick={onGoogleSignIn}
                    disabled={isAuthenticating}
                    label={isAuthenticating ? 'Menghubungkan Google...' : 'Sign in with Google'}
                    className="w-full"
                  />
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="neu-btn w-full py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Simpan Lokal Saja
                </button>
              </div>
            ) : (
              <div className="space-y-2.5 pt-1">
                <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
                  Konfirmasi untuk menambahkan baris transaksi ini ke spreadsheet{' '}
                  <strong className="text-slate-700 dark:text-slate-200 font-mono">
                    {TARGET_SPREADSHEET_TITLE}
                  </strong>
                  {isExpense && sendToGmail ? ` dan mengirim email ke ${GMAIL_RECIPIENT}` : ''}.
                </p>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={isSyncing}
                    onClick={onClose}
                    className="neu-btn flex-1 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer disabled:opacity-50"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={isSyncing || nothingSelected}
                    onClick={() =>
                      onConfirmSync({
                        syncToSheet,
                        sendToGmail: Boolean(isExpense && sendToGmail),
                      })
                    }
                    className="neu-btn-primary flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-70"
                  >
                    {isSyncing ? (
                      <>
                        <Loader2 size={15} className="animate-spin" />
                        <span>Menyimpan...</span>
                      </>
                    ) : (
                      <>
                        <Send size={14} />
                        <span>Kirim ke Sheet</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
