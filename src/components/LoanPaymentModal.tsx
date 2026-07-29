import React, { useState, useEffect } from 'react';
import { 
  X, 
  QrCode, 
  CreditCard, 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  Calendar, 
  Building2, 
  Download, 
  FileText, 
  ShieldCheck, 
  Info, 
  Sparkles,
  RefreshCw,
  Wallet
} from 'lucide-react';

interface LoanPaymentModalProps {
  loan: any;
  token: string;
  cooperativeName?: string;
  onClose: () => void;
  onSuccess: (msg: string) => void;
}

export function LoanPaymentModal({
  loan,
  token,
  cooperativeName = 'CCT CREDIT COOPERATIVE INC.',
  onClose,
  onSuccess
}: LoanPaymentModalProps) {
  const [config, setConfig] = useState<any>(null);
  const [isLoadingConfig, setIsLoadingConfig] = useState(true);
  
  // Form State
  const [amountPaid, setAmountPaid] = useState<string>('');
  const [gcashRefNumber, setGcashRefNumber] = useState<string>('');
  const [paymentDate, setPaymentDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [remarks, setRemarks] = useState<string>('');
  const [proofFileUrl, setProofFileUrl] = useState<string | null>(null);
  const [proofFileName, setProofFileName] = useState<string>('');
  const [proofFileType, setProofFileType] = useState<string>('');
  
  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  // Fetch GCash Config
  useEffect(() => {
    async function fetchGcashConfig() {
      setIsLoadingConfig(true);
      try {
        const res = await fetch('/api/gcash/config', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setConfig(data);
        }
      } catch (err) {
        console.error('Failed to load GCash configuration:', err);
      } finally {
        setIsLoadingConfig(false);
      }
    }
    fetchGcashConfig();
  }, [token]);

  // Set default amount paid based on loan
  useEffect(() => {
    if (loan) {
      const defaultAmount = Math.min(
        loan.monthlyAmortization || loan.balance || 0,
        loan.balance || 0
      );
      setAmountPaid(defaultAmount > 0 ? String(defaultAmount) : '');
    }
  }, [loan]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setError('File size exceeds the 10MB limit. Please upload a smaller screenshot.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setProofFileUrl(reader.result as string);
      setProofFileName(file.name);
      setProofFileType(file.type);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadQr = () => {
    if (!config?.qrCodeUrl) return;
    const link = document.createElement('a');
    link.href = config.qrCodeUrl;
    link.download = `coop_gcash_qr_${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loan) return;

    const numericAmount = parseFloat(amountPaid);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid payment amount greater than ₱0.00.');
      return;
    }

    if (!gcashRefNumber || gcashRefNumber.trim().length < 6) {
      setError('Please enter a valid GCash Reference Number (usually 13 digits).');
      return;
    }

    if (!proofFileUrl) {
      setError('Please attach a screenshot or image of your GCash transaction receipt.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/gcash/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          paymentType: 'LOAN_PAYMENT',
          selectedLoanId: loan.id,
          targetReferenceId: loan.id,
          gcashRefNumber: gcashRefNumber.trim(),
          amountPaid: numericAmount,
          paymentDate,
          proofAttachmentUrl: proofFileUrl,
          proofFileName: proofFileName || 'gcash_payment_receipt.png',
          proofFileType: proofFileType || 'image/png',
          remarks: remarks ? remarks.trim() : `Repayment for Loan #${loan.id.substring(0, 8).toUpperCase()} (${loan.loanTypeName || 'Loan'})`
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit GCash payment proof.');
      }

      setSubmittedSuccess(true);
      setTimeout(() => {
        onSuccess(
          `GCash loan repayment of ₱${numericAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })} (Ref: ${gcashRefNumber}) submitted successfully! Status set to Pending Verification.`
        );
        onClose();
      }, 1800);

    } catch (err: any) {
      setError(err.message || 'An error occurred while submitting payment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!loan) return null;

  const nextSchedule = loan.amortizationSchedule?.find((s: any) => s.status === 'PENDING' || s.status === 'OVERDUE');
  const dueDateDisplay = nextSchedule?.dueDate || loan.nextDueDate || loan.dueDate || 'N/A';
  const monthlyAmortization = loan.monthlyAmortization || 0;
  const remainingBalance = loan.balance || 0;
  const amountDueDisplay = Math.min(monthlyAmortization || remainingBalance, remainingBalance);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto animate-fade-in">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-4xl w-full p-6 sm:p-8 space-y-6 relative max-h-[92vh] overflow-y-auto">
        
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-2 rounded-full hover:bg-slate-100 transition-all cursor-pointer z-10"
        >
          <X size={20} />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4 pr-10">
          <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-sm shrink-0">
            <QrCode size={24} />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold tracking-widest text-blue-600 uppercase flex items-center gap-1">
              <ShieldCheck size={12} /> Secure GCash Payment Gateway
            </span>
            <h3 className="text-xl font-extrabold text-slate-900">
              Pay Loan via GCash QR Code
            </h3>
            <p className="text-xs text-slate-500">
              Direct electronic repayment for {cooperativeName}
            </p>
          </div>
        </div>

        {/* Loan Target Details Summary Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 text-white p-5 rounded-2xl shadow-inner space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-700/80 pb-3">
            <div>
              <span className="text-[10px] font-mono uppercase text-blue-400 font-bold tracking-wider">Active Borrowing Line</span>
              <h4 className="text-base font-black text-white flex items-center gap-2">
                <Wallet className="w-4 h-4 text-emerald-400" />
                {loan.loanTypeName || 'Loan Account'}
              </h4>
            </div>
            <div className="text-left sm:text-right font-mono">
              <span className="text-[10px] uppercase text-slate-400 block font-semibold">Loan Account Number</span>
              <span className="text-xs font-bold text-amber-300">#{loan.id.substring(0, 8).toUpperCase()}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-[10px] font-mono text-slate-400 uppercase block">Remaining Balance</span>
              <span className="text-sm font-extrabold text-rose-300 font-mono">
                ₱{remainingBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>

            <div>
              <span className="text-[10px] font-mono text-slate-400 uppercase block">Monthly Amortization</span>
              <span className="text-sm font-bold text-emerald-400 font-mono">
                ₱{monthlyAmortization.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>

            <div>
              <span className="text-[10px] font-mono text-slate-400 uppercase block">Recommended Amount Due</span>
              <span className="text-sm font-bold text-sky-300 font-mono">
                ₱{amountDueDisplay.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>

            <div>
              <span className="text-[10px] font-mono text-slate-400 uppercase block">Due Date</span>
              <span className="text-xs font-bold text-amber-300 font-mono flex items-center gap-1 mt-0.5">
                <Calendar size={13} />
                {dueDateDisplay}
              </span>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-xs flex items-start gap-2 animate-shake">
            <AlertCircle size={18} className="shrink-0 mt-0.5 text-rose-600" />
            <span className="font-semibold">{error}</span>
          </div>
        )}

        {/* Submitted Success Notice */}
        {submittedSuccess ? (
          <div className="p-8 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-3xl text-center space-y-4 animate-scale-up">
            <div className="w-16 h-16 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto shadow-lg">
              <CheckCircle2 size={36} />
            </div>
            <div>
              <h4 className="text-lg font-extrabold text-emerald-950">GCash Payment Submitted!</h4>
              <p className="text-xs text-emerald-700 mt-1 max-w-md mx-auto">
                Your payment proof for Loan #{loan.id.substring(0, 8).toUpperCase()} has been saved in the production database with status <strong className="font-bold uppercase font-mono">Pending Verification</strong>.
              </p>
            </div>
            <p className="text-[11px] text-emerald-600 font-mono">
              Cashier & Staff have been notified for instant review. Updating active loan accounts...
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Column: Official Cooperative GCash QR & Receiver Details (5 cols) */}
            <div className="lg:col-span-5 bg-slate-50 border border-slate-200/80 rounded-2xl p-5 space-y-4 text-center">
              <div className="flex items-center justify-center gap-2 text-xs font-bold text-blue-900 uppercase tracking-wider">
                <Building2 size={16} className="text-blue-600" />
                Cooperative Official GCash QR
              </div>

              {isLoadingConfig ? (
                <div className="py-12 text-slate-400 text-xs flex items-center justify-center gap-2">
                  <RefreshCw size={16} className="animate-spin text-blue-600" /> Loading QR Code...
                </div>
              ) : config?.enabled === false ? (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs text-center">
                  GCash QR payments are temporarily disabled by the administration.
                </div>
              ) : (
                <>
                  <div className="bg-white p-4 rounded-2xl shadow-md border border-slate-200 inline-block max-w-[220px]">
                    <img 
                      src={config?.qrCodeUrl || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="%230052cc"/><text x="100" y="105" fill="white" font-size="14" text-anchor="middle">GCash QR Code</text></svg>'} 
                      alt="Official GCash QR Code" 
                      className="w-full h-auto rounded-lg object-contain mx-auto"
                    />
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 font-mono uppercase block">Account Name</span>
                      <span className="font-extrabold text-slate-900 text-sm block">{config?.accountName || 'CCT COOPERATIVE INC.'}</span>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-slate-400 font-mono uppercase block">GCash Number</span>
                      <span className="font-extrabold text-blue-700 font-mono text-sm bg-blue-50 border border-blue-200 px-3 py-1 rounded-xl inline-block mt-0.5">
                        {config?.mobileNumber || '0917-888-2288'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleDownloadQr}
                    className="w-full py-2 px-3 bg-white hover:bg-slate-100 text-blue-700 border border-blue-200 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                  >
                    <Download size={14} /> Download QR Image
                  </button>
                </>
              )}

              <div className="p-3 bg-blue-50/80 rounded-xl border border-blue-100 text-left text-[11px] text-blue-900 space-y-1">
                <span className="font-bold block flex items-center gap-1 text-[10px] font-mono uppercase text-blue-800">
                  <Info size={12} /> Payment Instructions
                </span>
                <p className="text-[10.5px] leading-relaxed text-slate-600">
                  1. Scan QR with GCash App or Send to {config?.mobileNumber || '0917-888-2288'}.<br/>
                  2. Enter exact repayment amount.<br/>
                  3. Take a screenshot of the receipt.<br/>
                  4. Attach image & enter the 13-digit Reference Number.
                </p>
              </div>
            </div>

            {/* Right Column: Submission Form (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              <form onSubmit={handleSubmit} className="space-y-4">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Payment Amount */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Payment Amount (₱) *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">₱</span>
                      <input
                        type="number"
                        required
                        min="1"
                        max={remainingBalance}
                        step="0.01"
                        placeholder="0.00"
                        value={amountPaid}
                        onChange={(e) => setAmountPaid(e.target.value)}
                        className="w-full pl-8 pr-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 font-mono font-bold text-slate-900"
                      />
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">Recommended Amount Due: ₱{amountDueDisplay.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                  </div>

                  {/* Payment Date */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Payment Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={paymentDate}
                      onChange={(e) => setPaymentDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 font-mono text-slate-800"
                    />
                  </div>
                </div>

                {/* GCash Reference Number */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    GCash Transaction Reference Number *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={20}
                    placeholder="e.g. 1002345678901"
                    value={gcashRefNumber}
                    onChange={(e) => setGcashRefNumber(e.target.value.replace(/[^0-9]/g, ''))}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 font-mono font-bold text-slate-900 text-sm tracking-wide"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Exact 13-digit Reference Number from your GCash receipt screen.
                  </p>
                </div>

                {/* Remarks / Notes */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Remarks / Note to Cashier (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Partial repayment for installment #3"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 font-medium text-slate-800"
                  />
                </div>

                {/* File Upload Receipt Screenshot */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Upload GCash Payment Receipt Attachment *
                  </label>

                  {proofFileUrl ? (
                    <div className="p-3 bg-blue-50/80 border border-blue-200 rounded-2xl flex items-center justify-between">
                      <div className="flex items-center gap-3 overflow-hidden pr-2">
                        {proofFileType.startsWith('image/') ? (
                          <img src={proofFileUrl} alt="Receipt Screenshot" className="w-12 h-12 rounded-lg object-cover border border-blue-200 shrink-0" />
                        ) : (
                          <div className="w-12 h-12 bg-blue-100 text-blue-700 rounded-lg flex items-center justify-center shrink-0">
                            <FileText size={20} />
                          </div>
                        )}
                        <div className="truncate">
                          <p className="text-xs font-bold text-slate-800 truncate">{proofFileName}</p>
                          <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded-full inline-block mt-0.5">
                            Attachment Ready
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setProofFileUrl(null);
                          setProofFileName('');
                          setProofFileType('');
                        }}
                        className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-full transition-all cursor-pointer shrink-0"
                        title="Remove attachment"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <label className="border-2 border-dashed border-slate-300 hover:border-blue-500 bg-slate-50 hover:bg-blue-50/40 p-4 rounded-2xl transition-all cursor-pointer flex flex-col items-center justify-center text-center space-y-1 group">
                      <Upload size={22} className="text-slate-400 group-hover:text-blue-600 transition-colors" />
                      <span className="text-xs font-bold text-slate-700 group-hover:text-blue-700">Click to Browse or Drag & Drop GCash Receipt</span>
                      <span className="text-[10px] text-slate-400">PNG, JPG, WEBP, or PDF up to 10MB</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/jpg,image/webp,application/pdf"
                        className="hidden"
                        onChange={handleFileUpload}
                      />
                    </label>
                  )}
                </div>

                {/* Submit Action Buttons */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !proofFileUrl || !gcashRefNumber}
                    className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw size={14} className="animate-spin" />
                        Saving Payment...
                      </>
                    ) : (
                      <>
                        <CreditCard size={14} />
                        Submit Payment Proof
                      </>
                    )}
                  </button>
                </div>

              </form>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
