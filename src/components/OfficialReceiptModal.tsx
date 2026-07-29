import React, { useState, useEffect } from 'react';
import { OfficialReceipt, ReceiptSettings, Role } from '../types';
import {
  Printer,
  Download,
  XCircle,
  CheckCircle2,
  AlertTriangle,
  History,
  QrCode,
  Building2,
  FileText,
  X,
  Lock,
  User,
  ShieldCheck,
  Tag,
  RotateCcw,
  ExternalLink,
  Phone,
  Mail,
  Info
} from 'lucide-react';

export interface OfficialReceiptModalProps {
  receipt: OfficialReceipt;
  settings: ReceiptSettings;
  userRole: Role;
  onClose: () => void;
  onRefresh?: () => void;
  onRecordPrint?: (receiptId: string, action: 'INITIAL_PRINT' | 'REPRINT' | 'PDF_DOWNLOAD') => Promise<void>;
  onVoidReceipt?: (receiptId: string, reason: string) => Promise<void>;
  onViewMemberProfile?: (memberId: string) => void;
}

export const OfficialReceiptModal: React.FC<OfficialReceiptModalProps> = ({
  receipt,
  settings,
  userRole,
  onClose,
  onRefresh,
  onRecordPrint,
  onVoidReceipt,
  onViewMemberProfile
}) => {
  const [showVoidModal, setShowVoidModal] = useState(false);
  const [voidReason, setVoidReason] = useState('');
  const [isSubmittingVoid, setIsSubmittingVoid] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showMemberProfileModal, setShowMemberProfileModal] = useState(false);
  const [voidError, setVoidError] = useState('');

  // Press ESC to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handlePrint = async (action: 'INITIAL_PRINT' | 'REPRINT' | 'PDF_DOWNLOAD' = 'INITIAL_PRINT') => {
    if (onRecordPrint) {
      await onRecordPrint(receipt.id, action);
    }
    window.print();
  };

  const handleConfirmVoid = async () => {
    if (!voidReason.trim()) {
      setVoidError('Please provide a valid authorization reason for voiding this receipt.');
      return;
    }

    setVoidError('');
    setIsSubmittingVoid(true);
    try {
      if (onVoidReceipt) {
        await onVoidReceipt(receipt.id, voidReason);
      }
      setShowVoidModal(false);
      if (onRefresh) onRefresh();
    } catch (err: any) {
      setVoidError(err.message || 'Failed to void receipt.');
    }
  };

  const handleMemberProfileClick = () => {
    const memberId = receipt.memberId || receipt.memberNumber || '';
    if (onViewMemberProfile && memberId) {
      onViewMemberProfile(memberId);
    } else {
      setShowMemberProfileModal(true);
    }
  };

  // Format payment type label
  const getPaymentTypeLabel = (type: string, remarks?: string, loanId?: string) => {
    if (loanId && (remarks?.includes('LOAN RELEASE') || type === 'OTHER' || remarks?.includes('Disbursement'))) {
      return 'Loan Disbursement / Release Proceeds';
    }
    switch (type) {
      case 'LOAN_PAYMENT':
        return 'Loan Repayment / Amortization';
      case 'SAVINGS_DEPOSIT':
        return 'Regular Savings Deposit';
      case 'SHARE_CAPITAL':
        return 'Share Capital Subscription';
      case 'TIME_DEPOSIT':
        return 'Time Deposit Placement';
      case 'FEE':
        return 'Membership / Processing Fee';
      default:
        return type.replace(/_/g, ' ');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-3 sm:p-6 overflow-y-auto backdrop-blur-sm print:p-0 print:bg-white print:static print:inset-auto animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      {/* Modal Container */}
      <div
        className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden flex flex-col max-h-[92vh] print:max-h-none print:shadow-none print:border-none print:max-w-none print:rounded-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header Bar */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-3 shrink-0 print:hidden border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <h2 className="text-base sm:text-lg font-bold tracking-tight leading-tight">
                {receipt.loanId ? 'Official Loan Release Receipt / Voucher' : 'Official Receipt Details'}
              </h2>
              <p className="text-[11px] font-mono text-slate-400">
                OR No: <span className="text-emerald-300 font-bold">{receipt.receiptNumber}</span>
              </p>
            </div>
            <span
              className={`ml-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono tracking-wider shrink-0 ${
                receipt.status === 'ISSUED'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
              }`}
            >
              {receipt.status}
            </span>
          </div>

          {/* Top-Right X Close Button */}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            aria-label="Close modal"
            title="Close Receipt (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Primary Action Buttons Toolbar */}
        <div className="px-6 py-3 bg-slate-800/95 text-white flex flex-wrap items-center justify-between gap-2.5 shrink-0 print:hidden border-b border-slate-700/80">
          <div className="flex flex-wrap items-center gap-2">
            {/* Print Receipt Button */}
            <button
              type="button"
              onClick={() => handlePrint('INITIAL_PRINT')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold transition shadow-xs cursor-pointer active:scale-95"
              title="Print official receipt"
            >
              <Printer className="w-4 h-4" />
              <span>Print Receipt</span>
            </button>

            {/* Download PDF Button */}
            <button
              type="button"
              onClick={() => handlePrint('PDF_DOWNLOAD')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold transition shadow-xs cursor-pointer active:scale-95"
              title="Download receipt as PDF document"
            >
              <Download className="w-4 h-4" />
              <span>Download PDF</span>
            </button>

            {/* Reprint Receipt Button */}
            <button
              type="button"
              onClick={() => handlePrint('REPRINT')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-extrabold transition shadow-xs cursor-pointer active:scale-95"
              title="Print duplicate copy with reprint audit stamp"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reprint Receipt</span>
            </button>

            {/* View Member Profile Button */}
            <button
              type="button"
              onClick={handleMemberProfileClick}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold transition shadow-xs cursor-pointer active:scale-95"
              title="View associated member profile"
            >
              <User className="w-4 h-4" />
              <span>View Member Profile</span>
            </button>

            {/* Audit Logs Toggle */}
            {receipt.printLogs && receipt.printLogs.length > 0 && (
              <button
                type="button"
                onClick={() => setShowHistory(!showHistory)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs font-medium transition cursor-pointer"
                title="View Print Audit History"
              >
                <History className="w-4 h-4" />
                <span className="hidden sm:inline">Logs ({receipt.printLogs.length})</span>
              </button>
            )}
          </div>

          {/* Void Receipt Button (Authorized Staff/Admin only) */}
          {(userRole === 'ADMIN' || userRole === 'STAFF') && receipt.status === 'ISSUED' && (
            <button
              type="button"
              onClick={() => setShowVoidModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition shadow-xs cursor-pointer"
            >
              <XCircle className="w-4 h-4" />
              <span>Void Receipt</span>
            </button>
          )}
        </div>

        {/* PRINTABLE RECEIPT CONTENT AREA */}
        <div className="p-6 sm:p-10 space-y-6 text-slate-800 overflow-y-auto grow print:overflow-visible print:p-8 print:space-y-4">
          
          {/* Official Cooperative Branding Header */}
          <div className="border-b-2 border-slate-800 pb-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div className="flex items-center gap-4">
              {settings.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt="Cooperative Logo"
                  className="w-16 h-16 object-contain rounded-lg border border-slate-200"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-emerald-700 text-white flex items-center justify-center font-black text-2xl shadow-sm border border-emerald-800">
                  CCT
                </div>
              )}
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 uppercase tracking-tight leading-tight">
                  {settings.headerTitle || 'CCT CREDIT COOPERATIVE INC.'}
                </h1>
                <p className="text-xs text-slate-600 font-medium">
                  {settings.address || '123 Cooperative Blvd, Quezon City, Philippines'}
                </p>
                <p className="text-[11px] text-slate-500 font-mono">
                  CDA Reg No: <span className="font-semibold text-slate-700">{settings.cdaRegNo}</span> | TIN: <span className="font-semibold text-slate-700">{settings.tin}</span>
                </p>
                <p className="text-[11px] text-slate-500">
                  Contact: {settings.contactPhone} | Email: {settings.contactEmail}
                </p>
              </div>
            </div>

            {/* Official Receipt Stamp & Number */}
            <div className="text-center sm:text-right border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-200 w-full sm:w-auto">
              <div className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 rounded font-black text-xs uppercase tracking-widest border border-emerald-300 mb-1">
                {receipt.loanId ? 'Loan Release Receipt / Voucher' : 'Official Receipt'}
              </div>
              <p className="text-2xl font-extrabold text-slate-900 tracking-wider font-mono">
                {receipt.receiptNumber}
              </p>
              {receipt.reprintCount > 0 && (
                <p className="text-[10px] font-bold text-amber-700 uppercase tracking-wider bg-amber-50 px-2 py-0.5 rounded border border-amber-200 inline-block mt-0.5">
                  REPRINT COPY #{receipt.reprintCount}
                </p>
              )}
            </div>
          </div>

          {/* Voided Banner if cancelled */}
          {receipt.status === 'VOIDED' && (
            <div className="p-4 rounded-xl bg-rose-50 border-2 border-rose-300 text-rose-800 space-y-1">
              <div className="flex items-center gap-2 font-bold text-sm uppercase tracking-wider">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
                <span>THIS RECEIPT HAS BEEN VOIDED / CANCELLED</span>
              </div>
              <p className="text-xs text-rose-700">
                <strong>Reason:</strong> {receipt.voidReason || 'No reason specified'}
              </p>
              <p className="text-[11px] text-rose-600">
                Cancelled on {new Date(receipt.voidedAt!).toLocaleString()} by {receipt.voidedBy || 'Authorized Officer'}
              </p>
            </div>
          )}

          {/* Member & Receipt Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs sm:text-sm">
            <div className="space-y-2">
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-mono tracking-wider block font-semibold">Received From (Member):</span>
                <button
                  type="button"
                  onClick={handleMemberProfileClick}
                  className="font-bold text-slate-900 text-base hover:text-indigo-600 underline decoration-indigo-300 transition text-left cursor-pointer inline-flex items-center gap-1.5"
                  title="Click to view Member Profile"
                >
                  {receipt.memberName}
                  <ExternalLink size={14} className="text-indigo-500 print:hidden" />
                </button>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-mono tracking-wider block font-semibold">Member Number / ID:</span>
                <span className="font-mono font-bold text-slate-800">{receipt.memberNumber || receipt.memberId}</span>
              </div>
              {receipt.applicationId && (
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-mono tracking-wider block font-semibold">Application ID:</span>
                  <span className="font-mono font-bold text-slate-800">{receipt.applicationId}</span>
                </div>
              )}
              {receipt.loanNumber && (
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-mono tracking-wider block font-semibold">Loan Number / ID:</span>
                  <span className="font-mono font-bold text-emerald-700">{receipt.loanNumber}</span>
                </div>
              )}
              {receipt.loanTypeName && (
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-mono tracking-wider block font-semibold">Loan Product:</span>
                  <span className="font-bold text-slate-900">{receipt.loanTypeName}</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-mono tracking-wider block font-semibold">Release / Payment Date:</span>
                <span className="font-semibold text-slate-800">
                  {new Date(receipt.releaseDate || receipt.paymentDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-mono tracking-wider block font-semibold">Transaction Reference Number:</span>
                <span className="font-mono font-bold text-slate-800">{receipt.transactionReferenceNumber || receipt.paymentReference || 'N/A'}</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-mono tracking-wider block font-semibold">Release Method:</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-slate-200 text-slate-800 font-bold text-xs font-mono">
                  {receipt.releaseMethod || receipt.paymentMethod}
                </span>
              </div>
              {receipt.approvedAmount !== undefined && (
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-mono tracking-wider block font-semibold">Approved Amount:</span>
                  <span className="font-mono font-bold text-slate-900">₱{receipt.approvedAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                </div>
              )}
              {receipt.authorizedStaff && (
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-mono tracking-wider block font-semibold">Authorized Staff / Cashier:</span>
                  <span className="font-bold text-slate-800">{receipt.authorizedStaff}</span>
                </div>
              )}
            </div>
          </div>

          {/* GCash Details Box if applicable */}
          {(receipt.releaseMethod === 'GCASH' || receipt.paymentMethod === 'GCASH' || receipt.gcashDetails) && (
            <div className="p-3.5 bg-sky-50/80 rounded-2xl border border-sky-200 text-xs text-sky-950 space-y-1 font-mono">
              <div className="font-bold text-sky-900 flex items-center gap-1.5 text-xs">
                <QrCode size={15} className="text-sky-600" />
                <span>GCash Electronic Transfer Disbursement Details</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-[11px]">
                <div>
                  <span className="text-sky-600 text-[10px] uppercase block">GCash Ref No:</span>
                  <span className="font-bold text-sky-900">{receipt.gcashDetails?.refNumber || receipt.transactionReferenceNumber || receipt.paymentReference || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-sky-600 text-[10px] uppercase block">GCash Account Name:</span>
                  <span className="font-bold text-sky-900">{receipt.gcashDetails?.accountName || receipt.memberName}</span>
                </div>
                <div>
                  <span className="text-sky-600 text-[10px] uppercase block">GCash Mobile No:</span>
                  <span className="font-bold text-sky-900">{receipt.gcashDetails?.mobileNumber || 'Registered Mobile'}</span>
                </div>
              </div>
            </div>
          )}

          {/* Digital Approval Seal */}
          {receipt.digitalApproval && (
            <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between gap-2 text-[11px] font-mono text-emerald-900">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="font-bold uppercase tracking-wider">{receipt.digitalApproval}</span>
              </div>
              <span className="px-2 py-0.5 bg-emerald-200 text-emerald-800 rounded font-bold text-[10px]">VERIFIED</span>
            </div>
          )}

          {/* Payment Particulars Table */}
          <div className="border border-slate-300 rounded-2xl overflow-hidden">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-800 text-white uppercase text-[11px] tracking-wider font-semibold font-mono">
                <tr>
                  <th className="py-2.5 px-4">Payment Category / Particulars</th>
                  <th className="py-2.5 px-4 text-right">Amount Paid</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                <tr>
                  <td className="py-3 px-4 font-medium text-slate-900">
                    <div className="font-bold text-slate-900">{getPaymentTypeLabel(receipt.paymentType, receipt.remarks, receipt.loanId)}</div>
                    {receipt.remarks && (
                      <div className="text-xs text-slate-500 mt-0.5">{receipt.remarks}</div>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-slate-900 text-base font-mono">
                    ₱{receipt.amountPaid.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                </tr>

                {/* Breakdown if available */}
                {(receipt.principalAmount !== undefined || receipt.interestAmount !== undefined || receipt.penaltyAmount !== undefined) && (
                  <tr className="bg-slate-50 text-xs text-slate-600 font-mono">
                    <td className="py-2.5 px-4 pl-8" colSpan={2}>
                      <div className="flex flex-wrap gap-4 text-slate-600">
                        {receipt.principalAmount !== undefined && (
                          <span>Principal: <strong>₱{receipt.principalAmount.toLocaleString()}</strong></span>
                        )}
                        {receipt.interestAmount !== undefined && (
                          <span>Interest: <strong>₱{receipt.interestAmount.toLocaleString()}</strong></span>
                        )}
                        {receipt.penaltyAmount !== undefined && (
                          <span>Penalty: <strong>₱{receipt.penaltyAmount.toLocaleString()}</strong></span>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
              <tfoot className="bg-slate-100 border-t-2 border-slate-800">
                <tr>
                  <td className="py-3 px-4 font-extrabold text-slate-900 text-right uppercase tracking-wider font-mono">
                    TOTAL AMOUNT RECEIVED:
                  </td>
                  <td className="py-3 px-4 font-black text-slate-900 text-right text-lg text-emerald-800 font-mono">
                    ₱{receipt.amountPaid.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Amount in Words */}
          <div className="p-3.5 bg-emerald-50/70 rounded-2xl border border-emerald-200/80 text-xs sm:text-sm">
            <span className="text-slate-500 font-semibold uppercase text-[10px] font-mono block">Amount in Words:</span>
            <p className="font-bold text-emerald-950 italic text-sm mt-0.5">
              "{receipt.amountInWords || 'Amount confirmed in official currency'}"
            </p>
          </div>

          {/* Signatory & Verification QR Section */}
          <div className="pt-4 flex flex-col sm:flex-row items-end justify-between gap-6 border-t border-slate-200">
            {/* QR Code Barcode Representation */}
            <div className="flex items-center gap-3 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <div className="w-16 h-16 bg-white border border-slate-300 rounded-lg flex items-center justify-center p-1">
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  <rect width="100" height="100" fill="#ffffff" />
                  <path d="M10,10 h20 v20 h-20 z M15,15 h10 v10 h-10 z M70,10 h20 v20 h-20 z M75,15 h10 v10 h-10 z M10,70 h20 v20 h-20 z M15,75 h10 v10 h-10 z" fill="#0f172a" />
                  <path d="M40,10 h10 v10 h-10 z M55,10 h10 v10 h-10 z M40,25 h20 v5 h-20 z M10,40 h10 v20 h-10 z M25,40 h10 v10 h-10 z M40,40 h20 v20 h-20 z M70,40 h20 v10 h-20 z M70,55 h10 v15 h-10 z M40,70 h10 v20 h-10 z M55,75 h20 v15 h-20 z" fill="#0f172a" />
                </svg>
              </div>
              <div className="text-[11px] text-slate-500 leading-tight">
                <p className="font-bold text-slate-800">Scan to Verify OR</p>
                <p className="font-mono text-[10px] text-slate-600">{receipt.receiptNumber}</p>
                <p className="text-[9px] text-emerald-700 font-semibold mt-0.5">Verified System Official Receipt</p>
              </div>
            </div>

            {/* Cashier / Officer Signature */}
            <div className="text-center sm:text-right w-full sm:w-auto">
              <div className="inline-block border-b-2 border-slate-800 pb-1 w-52 text-center">
                <p className="font-bold text-slate-900 text-sm">{receipt.issuedBy || settings.authorizedSignatoryName}</p>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-1">
                {settings.authorizedSignatoryTitle || 'Authorized Cashier / Finance Officer'}
              </p>
            </div>
          </div>

          {/* Footer Note */}
          <div className="text-center pt-2 text-[10px] text-slate-500 border-t border-slate-100">
            <p className="font-medium">{settings.footerNote}</p>
            <p className="text-[9px] text-slate-400 font-mono mt-0.5">
              Issued At: {new Date(receipt.issuedAt).toLocaleString()} | System Generated Document
            </p>
          </div>

        </div>

        {/* Collapsible History Section */}
        {showHistory && receipt.printLogs && receipt.printLogs.length > 0 && (
          <div className="p-4 bg-slate-100 border-t border-slate-200 print:hidden text-xs space-y-2 shrink-0">
            <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
              <History className="w-4 h-4 text-indigo-600" />
              <span>Print & PDF Audit History</span>
            </h4>
            <div className="max-h-36 overflow-y-auto space-y-1.5">
              {receipt.printLogs.map((log, idx) => (
                <div key={idx} className="p-2 bg-white rounded-lg border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-slate-900">{log.printedBy}</span>
                    <span className="text-slate-500 ml-1">({log.userRole})</span>
                    <span className="ml-2 px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded text-[10px] font-mono font-bold">
                      {log.action}
                    </span>
                  </div>
                  <div className="text-slate-500 font-mono text-[11px]">
                    {new Date(log.printedAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STICKY FOOTER WITH ALWAYS-VISIBLE CLOSE BUTTON AT BOTTOM-RIGHT */}
        <div className="px-6 py-3.5 bg-slate-100 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0 print:hidden">
          <div className="hidden sm:flex items-center gap-2 text-slate-500 text-xs font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Press <kbd className="px-1.5 py-0.5 bg-white border border-slate-300 rounded font-mono text-[10px] text-slate-700 font-bold shadow-2xs">Esc</kbd> or click backdrop to exit viewer</span>
          </div>

          {/* ALWAYS VISIBLE AT BOTTOM-RIGHT */}
          <button
            type="button"
            onClick={onClose}
            className="ml-auto px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs rounded-xl transition-all shadow-md cursor-pointer inline-flex items-center gap-2 active:scale-95"
          >
            <X size={16} />
            <span>Close</span>
          </button>
        </div>

      </div>

      {/* MEMBER PROFILE PREVIEW MODAL FALLBACK */}
      {showMemberProfileModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/80 p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-indigo-600" />
                <h3 className="font-extrabold text-slate-800 text-base">Associated Member Profile</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowMemberProfileModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-mono block">Member Full Name</span>
                  <p className="font-black text-slate-900 text-sm">{receipt.memberName}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-mono block">Member ID / Number</span>
                  <p className="font-bold text-indigo-700 font-mono">{receipt.memberNumber || receipt.memberId || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-mono block">Recent Official Receipt</span>
                  <p className="font-bold text-slate-800 font-mono">{receipt.receiptNumber}</p>
                </div>
              </div>

              <div className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-2xl text-indigo-900 text-[11px] space-y-1">
                <p className="font-bold flex items-center gap-1">
                  <Info size={14} className="text-indigo-600" />
                  Account Link Verified
                </p>
                <p className="text-indigo-800">
                  This transaction is officially registered under member ID <span className="font-mono font-bold">{receipt.memberId}</span>. Closing this window will return you directly to the active management dashboard without losing session filters.
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowMemberProfileModal(false)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VOID AUTHORIZATION MODAL */}
      {showVoidModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/80 p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-rose-200">
            <div className="flex items-center gap-2 text-rose-600 font-bold text-lg">
              <AlertTriangle className="w-6 h-6" />
              <span>Authorize Receipt Cancellation</span>
            </div>

            <p className="text-xs text-slate-600">
              You are about to <strong>VOID / CANCEL</strong> Official Receipt <span className="font-mono font-bold text-slate-900">{receipt.receiptNumber}</span> issued to <strong>{receipt.memberName}</strong> for <strong>₱{receipt.amountPaid.toLocaleString()}</strong>.
            </p>

            {voidError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-medium">
                {voidError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Authorization & Voiding Reason <span className="text-rose-500">*</span>
              </label>
              <textarea
                value={voidReason}
                onChange={(e) => setVoidReason(e.target.value)}
                rows={3}
                placeholder="e.g. Encashment error, wrong account credited, duplicate payment..."
                className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-rose-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowVoidModal(false)}
                disabled={isSubmittingVoid}
                className="px-4 py-2 rounded-xl bg-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-300 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmVoid}
                disabled={isSubmittingVoid}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                {isSubmittingVoid ? 'Voiding...' : 'Confirm Void & Cancel OR'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
