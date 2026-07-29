/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  QrCode, 
  Smartphone, 
  Upload, 
  Download, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  FileText, 
  Eye, 
  Printer, 
  ShieldCheck, 
  AlertCircle, 
  RefreshCw, 
  Building2, 
  Check, 
  X, 
  Search, 
  Filter, 
  DollarSign, 
  Wallet, 
  CreditCard,
  MessageSquare,
  HelpCircle,
  ArrowRight,
  Info,
  Calendar
} from 'lucide-react';
import { GcashConfig, GcashPayment, GcashPaymentType, GcashPaymentStatus } from '../types.js';
import { LoanPaymentModal } from './LoanPaymentModal.js';

interface GcashModuleProps {
  token: string;
  role: 'MEMBER' | 'STAFF' | 'ADMIN';
  activeLoans?: any[];
  onRefreshStats?: () => void;
}

export function GcashModule({ token, role, activeLoans = [], onRefreshStats }: GcashModuleProps) {
  const [config, setConfig] = useState<GcashConfig | null>(null);
  const [payments, setPayments] = useState<GcashPayment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Member GCash Profile Info State
  const [memberGcashNum, setMemberGcashNum] = useState('');
  const [memberGcashName, setMemberGcashName] = useState('');
  const [memberGcashQr, setMemberGcashQr] = useState('');
  const [isSavingMemberGcash, setIsSavingMemberGcash] = useState(false);
  const [qrZoomModal, setQrZoomModal] = useState<string | null>(null);
  const [selectedLoanForModal, setSelectedLoanForModal] = useState<any>(null);

  // Member Form State
  const [paymentType, setPaymentType] = useState<GcashPaymentType>('SAVINGS_DEPOSIT');
  const [selectedLoanId, setSelectedLoanId] = useState<string>('');
  const [gcashRefNumber, setGcashRefNumber] = useState<string>('');
  const [amountPaid, setAmountPaid] = useState<string>('');
  const [paymentDate, setPaymentDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [remarks, setRemarks] = useState<string>('');
  const [proofFileUrl, setProofFileUrl] = useState<string | null>(null);
  const [proofFileName, setProofFileName] = useState<string>('');
  const [proofFileType, setProofFileType] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Admin Config Form State
  const [adminEnabled, setAdminEnabled] = useState(true);
  const [adminAccountName, setAdminAccountName] = useState('');
  const [adminMobileNumber, setAdminMobileNumber] = useState('');
  const [adminInstructions, setAdminInstructions] = useState('');
  const [adminQrUrl, setAdminQrUrl] = useState('');
  const [isSavingConfig, setIsSavingConfig] = useState(false);

  // Staff Verification Modal State
  const [selectedPayment, setSelectedPayment] = useState<GcashPayment | null>(null);
  const [verificationRemarks, setVerificationRemarks] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyMode, setVerifyMode] = useState<'APPROVE' | 'REJECT' | null>(null);

  // Official Receipt Modal State
  const [receiptPayment, setReceiptPayment] = useState<GcashPayment | null>(null);

  // Proof Viewer Modal State
  const [previewProofUrl, setPreviewProofUrl] = useState<{ url: string; name: string; type: string } | null>(null);

  // Filter & Search
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const triggerSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setError(null);
    setTimeout(() => setSuccessMsg(null), 6000);
  };

  const triggerError = (msg: string) => {
    setError(msg);
    setSuccessMsg(null);
    setTimeout(() => setError(null), 6000);
  };

  // Fetch Config and Payments
  const fetchGcashData = async () => {
    setIsLoading(true);
    try {
      const headers = { 'Authorization': `Bearer ${token}` };

      // Config
      const configRes = await fetch('/api/gcash/config', { headers });
      if (configRes.ok) {
        const cfg: GcashConfig = await configRes.json();
        setConfig(cfg);
        setAdminEnabled(cfg.enabled);
        setAdminAccountName(cfg.accountName);
        setAdminMobileNumber(cfg.mobileNumber);
        setAdminInstructions(cfg.instructions);
        setAdminQrUrl(cfg.qrCodeUrl);
      }

      // Payments
      const payRes = await fetch('/api/gcash/payments', { headers });
      if (payRes.ok) {
        const payList: GcashPayment[] = await payRes.json();
        setPayments(payList);
      }

      // Member Profile & GCash Payout Info
      if (role === 'MEMBER') {
        const profileRes = await fetch('/api/members/me/profile', { headers });
        if (profileRes.ok) {
          const m = await profileRes.json();
          setMemberGcashNum(m.gcashNumber || '');
          setMemberGcashName(m.gcashAccountName || '');
          setMemberGcashQr(m.gcashQrCodeUrl || '');
        }
      }
    } catch (err: any) {
      console.error('Failed to load GCash data:', err);
      triggerError('Failed to load GCash data. Please refresh.');
    } finally {
      setIsLoading(false);
    }
  };

  // Member Save Personal GCash Payout Information
  const handleSaveMemberGcash = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingMemberGcash(true);
    try {
      const res = await fetch('/api/members/me/gcash-info', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          gcashNumber: memberGcashNum,
          gcashAccountName: memberGcashName,
          gcashQrCodeUrl: memberGcashQr
        })
      });

      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Failed to save GCash payout details.');

      if (d.member) {
        setMemberGcashNum(d.member.gcashNumber || memberGcashNum);
        setMemberGcashName(d.member.gcashAccountName || memberGcashName);
        setMemberGcashQr(d.member.gcashQrCodeUrl !== undefined ? d.member.gcashQrCodeUrl : memberGcashQr);
      }

      triggerSuccess('Personal GCash payout details saved successfully!');
      if (onRefreshStats) {
        onRefreshStats();
      }
    } catch (err: any) {
      triggerError(err.message);
    } finally {
      setIsSavingMemberGcash(false);
    }
  };

  // Member QR Code File Upload with Canvas Compression
  const handleMemberQrFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      triggerError('Invalid file format. Please select a PNG, JPG, JPEG, or WebP image.');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      triggerError('File size exceeds 15 MB. Please select a smaller image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const rawResult = reader.result as string;
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const maxDim = 1000;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', 0.85);
          setMemberGcashQr(compressed);
        } else {
          setMemberGcashQr(rawResult);
        }
      };
      img.onerror = () => {
        setMemberGcashQr(rawResult);
      };
      img.src = rawResult;
    };
    reader.readAsDataURL(file);
  };

  // Member Remove QR Code
  const handleRemoveMemberQr = async () => {
    setMemberGcashQr('');
    try {
      const res = await fetch('/api/members/me/gcash-qr', {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        triggerSuccess('Uploaded GCash QR Code removed successfully.');
        if (onRefreshStats) {
          onRefreshStats();
        }
      }
    } catch (err) {
      console.error('Failed to delete member QR:', err);
    }
  };

  useEffect(() => {
    fetchGcashData();
  }, [token]);

  // Handle Proof File Upload
  const handleProofFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      triggerError('File size exceeds 8MB limit. Please choose a smaller image or PDF file.');
      return;
    }

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 1200;
          const MAX_HEIGHT = 1200;
          let width = img.width;
          let height = img.height;
          if (width > height) {
            if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
          } else {
            if (height > MAX_HEIGHT) { width *= MAX_HEIGHT / height; height = MAX_HEIGHT; }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            setProofFileUrl(canvas.toDataURL('image/jpeg', 0.8));
          } else {
            setProofFileUrl(event.target?.result as string);
          }
          setProofFileName(file.name);
          setProofFileType('image/jpeg');
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        setProofFileUrl(reader.result as string);
        setProofFileName(file.name);
        setProofFileType(file.type);
      };
      reader.readAsDataURL(file);
    }
  };

  // Member Submit Payment
  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gcashRefNumber.trim()) {
      triggerError('Please enter your 13-digit GCash Reference Number.');
      return;
    }

    if (!amountPaid || Number(amountPaid) <= 0) {
      triggerError('Please enter a valid amount paid.');
      return;
    }

    if (!proofFileUrl) {
      triggerError('Please upload a screenshot or document proof of payment.');
      return;
    }

    // Determine target loan ref or amount due
    let targetRefId: string | undefined = undefined;
    let amountDueVal = Number(amountPaid);
    let dueDateVal: string | undefined = undefined;

    if (paymentType === 'LOAN_PAYMENT' && selectedLoanId) {
      const foundLoan = activeLoans.find(l => l.id === selectedLoanId);
      if (foundLoan) {
        targetRefId = foundLoan.id;
        amountDueVal = foundLoan.monthlyAmortization || foundLoan.balance;
        dueDateVal = foundLoan.nextDueDate || new Date().toISOString().split('T')[0];
      }
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/gcash/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          paymentType,
          targetReferenceId: targetRefId,
          paymentReference: `REF-GCASH-${Date.now().toString().slice(-6)}`,
          amountDue: amountDueVal,
          dueDate: dueDateVal,
          gcashRefNumber: gcashRefNumber.trim(),
          amountPaid: Number(amountPaid),
          paymentDate,
          remarks,
          proofAttachmentUrl: proofFileUrl,
          proofFileName,
          proofFileType
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit GCash payment.');
      }

      triggerSuccess('Payment proof submitted successfully! Your submission is now Pending Verification by the Cashier.');
      // Reset form
      setGcashRefNumber('');
      setAmountPaid('');
      setRemarks('');
      setProofFileUrl(null);
      setProofFileName('');
      setProofFileType('');

      fetchGcashData();
      if (onRefreshStats) onRefreshStats();
    } catch (err: any) {
      triggerError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Admin Save Config
  const handleSaveAdminConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingConfig(true);
    try {
      const res = await fetch('/api/gcash/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          enabled: adminEnabled,
          accountName: adminAccountName,
          mobileNumber: adminMobileNumber,
          instructions: adminInstructions,
          qrCodeUrl: adminQrUrl
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update GCash settings.');

      triggerSuccess('GCash account configuration saved successfully!');
      setConfig(data.config);
    } catch (err: any) {
      triggerError(err.message);
    } finally {
      setIsSavingConfig(false);
    }
  };

  // Staff Verify Payment (Approve or Reject)
  const handleVerifySubmit = async (action: 'APPROVE' | 'REJECT') => {
    if (!selectedPayment) return;

    if (action === 'REJECT' && !rejectionReason.trim()) {
      triggerError('Please state the rejection reason so the member is informed.');
      return;
    }

    setIsVerifying(true);
    try {
      const res = await fetch(`/api/gcash/payments/${selectedPayment.id}/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          action,
          verificationRemarks,
          rejectionReason
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to process payment verification.');

      triggerSuccess(
        action === 'APPROVE'
          ? `GCash payment APPROVED! Official Receipt #${data.officialReceiptNo} generated and member balances updated.`
          : 'GCash payment REJECTED and member notified.'
      );

      setSelectedPayment(null);
      setVerificationRemarks('');
      setRejectionReason('');
      setVerifyMode(null);

      fetchGcashData();
      if (onRefreshStats) onRefreshStats();
    } catch (err: any) {
      triggerError(err.message);
    } finally {
      setIsVerifying(false);
    }
  };

  // Admin / Member QR Code Download Helper
  const handleDownloadQr = () => {
    if (!config?.qrCodeUrl) return;
    const link = document.createElement('a');
    link.href = config.qrCodeUrl;
    link.download = `GCash_QR_${config.accountName.replace(/\s+/g, '_')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtered Payments
  const filteredPayments = payments.filter(p => {
    const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
    const matchesSearch = 
      p.memberName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.gcashRefNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.officialReceiptNo && p.officialReceiptNo.toLowerCase().includes(searchTerm.toLowerCase())) ||
      p.paymentType.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Calculate Metrics
  const pendingCount = payments.filter(p => p.status === 'PENDING_VERIFICATION').length;
  const approvedCount = payments.filter(p => p.status === 'APPROVED').length;
  const totalApprovedAmount = payments.filter(p => p.status === 'APPROVED').reduce((sum, p) => sum + p.amountPaid, 0);

  return (
    <div className="space-y-6">
      {/* Top Banner Alert */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-sm flex items-center gap-3 animate-fade-in shadow-xs">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-sm flex items-center gap-3 animate-fade-in shadow-xs">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="font-medium">{successMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 text-slate-800 shadow-xs relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 rounded-full text-xs font-semibold tracking-wide text-emerald-800 border border-emerald-200">
              <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
              Manual Verification GCash Gateway
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              {role === 'MEMBER' && 'GCash QR Payment Portal'}
              {role === 'STAFF' && 'GCash Payment Cashier Verification'}
              {role === 'ADMIN' && 'GCash QR Account & Settings Management'}
            </h1>
            <p className="text-slate-500 text-sm max-w-2xl leading-relaxed">
              Pay savings deposits, loan amortizations, and share capital instantly via GCash. Submissions are reviewed and verified directly by the cashier.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchGcashData}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh Data
            </button>
            {config && (
              <span className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border ${
                config.enabled 
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                  : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}>
                <span className={`w-2 h-2 rounded-full ${config.enabled ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></span>
                {config.enabled ? 'GCash Payments Active' : 'GCash Payments Disabled'}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* MEMBER VIEW */}
      {role === 'MEMBER' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Official GCash QR Card & Instructions */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-6 lg:self-start">
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-blue-50 text-blue-600 rounded-2xl">
                    <QrCode className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">Cooperative GCash QR</h3>
                    <p className="text-xs text-slate-500">Scan using your GCash Mobile App</p>
                  </div>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 bg-blue-100 text-blue-700 rounded-lg">Official</span>
              </div>

              {config?.enabled === false ? (
                <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl text-center space-y-2">
                  <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
                  <p className="text-sm font-semibold text-slate-700">GCash Payments Disabled</p>
                  <p className="text-xs text-slate-500">The cooperative administration has temporarily disabled GCash QR payments.</p>
                </div>
              ) : (
                <>
                  {/* QR Image Frame */}
                  <div className="bg-gradient-to-b from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-6 text-center space-y-4">
                    {config?.qrCodeUrl ? (
                      <div className="bg-white p-4 rounded-2xl shadow-md inline-block max-w-[240px] border border-slate-100">
                        <img 
                          src={config.qrCodeUrl} 
                          alt="Official GCash QR Code" 
                          className="w-full h-auto rounded-lg mx-auto object-contain"
                        />
                      </div>
                    ) : (
                      <div className="w-48 h-48 bg-slate-200 rounded-2xl flex items-center justify-center mx-auto text-slate-400 text-xs">
                        No QR Image Configured
                      </div>
                    )}

                    <div className="space-y-1">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Account Name</p>
                      <p className="text-base font-extrabold text-blue-900">{config?.accountName || 'CCT COOPERATIVE INC.'}</p>
                      <p className="text-sm font-bold text-slate-700 font-mono bg-white inline-block px-3 py-1 rounded-lg border border-slate-200 mt-1">
                        {config?.mobileNumber || '0917-888-2288'}
                      </p>
                    </div>

                    <button
                      onClick={handleDownloadQr}
                      disabled={!config?.qrCodeUrl}
                      className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs disabled:opacity-50"
                    >
                      <Download className="w-4 h-4" />
                      Download / Save QR Code
                    </button>
                  </div>

                  {/* Step-by-Step Instructions */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <Info className="w-4 h-4 text-blue-600" />
                      Payment Steps
                    </h4>
                    <div className="bg-slate-50 rounded-2xl p-4 text-xs text-slate-600 space-y-2 whitespace-pre-line border border-slate-100 leading-relaxed">
                      {config?.instructions || '1. Open GCash app and scan the QR code above.\n2. Enter exact amount paid.\n3. Take screenshot of receipt.\n4. Fill form with GCash Reference Number.'}
                    </div>
                  </div>
                </>
              )}
            </div>


          </div>

          {/* Right Column: Submission Form & History */}
          <div className="lg:col-span-7 space-y-6">

            {/* =======================================================================
                MY ACTIVE LOAN ACCOUNTS MODULE (Compact Table View)
                ======================================================================= */}
            {role === 'MEMBER' && (
              <div id="my-active-loans-module" className="bg-white border border-slate-200/80 shadow-xs rounded-3xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
                      <CreditCard size={20} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-slate-900 text-base">My Active Loan Accounts</h3>
                        <span className="text-[11px] font-extrabold px-2.5 py-0.5 bg-emerald-100 text-emerald-800 rounded-full font-mono">
                          {activeLoans.filter((l: any) => (l.status === 'ACTIVE' || l.status === 'APPROVED' || l.status === 'DISBURSED') && (l.balance || 0) > 0).length} Active
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        Click "Pay via GCash" on any active loan account to open the repayment gateway.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Active Loans Table */}
                {activeLoans.filter((l: any) => (l.status === 'ACTIVE' || l.status === 'APPROVED' || l.status === 'DISBURSED') && (l.balance || 0) > 0).length > 0 ? (
                  <div className="overflow-x-auto border border-slate-200/80 rounded-2xl max-h-80 overflow-y-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="sticky top-0 bg-slate-100/90 backdrop-blur-xs text-slate-700 font-bold border-b border-slate-200 z-10">
                        <tr>
                          <th className="py-3 px-3.5">Loan Number</th>
                          <th className="py-3 px-3.5">Loan Product</th>
                          <th className="py-3 px-3.5 text-right">Remaining Balance</th>
                          <th className="py-3 px-3.5 text-right">Monthly Amort.</th>
                          <th className="py-3 px-3.5">Next Due Date</th>
                          <th className="py-3 px-3.5">Loan Status</th>
                          <th className="py-3 px-3.5">Payment Progress</th>
                          <th className="py-3 px-3.5 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {activeLoans
                          .filter((l: any) => (l.status === 'ACTIVE' || l.status === 'APPROVED' || l.status === 'DISBURSED') && (l.balance || 0) > 0)
                          .map((loan: any) => {
                            const remainingBalance = loan.balance || 0;
                            const monthlyAmort = loan.monthlyAmortization || 0;
                            const nextSchedule = loan.amortizationSchedule?.find((s: any) => s.status === 'PENDING' || s.status === 'OVERDUE');
                            const nextDueDate = nextSchedule?.dueDate || loan.nextDueDate || loan.dueDate || 'N/A';

                            return (
                              <tr key={loan.id} className="hover:bg-emerald-50/40 transition-colors">
                                <td className="py-3 px-3.5 font-mono font-bold text-slate-900 whitespace-nowrap">
                                  #{loan.id.substring(0, 8).toUpperCase()}
                                </td>
                                <td className="py-3 px-3.5 font-semibold text-slate-800 whitespace-nowrap">
                                  {loan.loanTypeName || 'Loan Product'}
                                </td>
                                <td className="py-3 px-3.5 font-extrabold text-rose-600 font-mono text-right whitespace-nowrap">
                                  ₱{remainingBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                </td>
                                <td className="py-3 px-3.5 font-bold text-slate-800 font-mono text-right whitespace-nowrap">
                                  ₱{monthlyAmort.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                </td>
                                <td className="py-3 px-3.5 font-mono text-amber-700 font-semibold whitespace-nowrap">
                                  <span className="inline-flex items-center gap-1">
                                    <Calendar size={12} className="text-amber-600 shrink-0" />
                                    {nextDueDate}
                                  </span>
                                </td>
                                <td className="py-3 px-3.5 whitespace-nowrap">
                                  <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 rounded-full font-extrabold text-[10px] font-mono uppercase inline-block">
                                    {loan.status || 'ACTIVE'}
                                  </span>
                                </td>
                                <td className="py-3 px-3.5 whitespace-nowrap">
                                  <div className="w-24 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                                    <div 
                                      className="bg-emerald-500 h-full rounded-full"
                                      style={{ width: `${Math.min(100, Math.max(0, ((loan.principalAmount - remainingBalance) / loan.principalAmount) * 100))}%` }}
                                    ></div>
                                  </div>
                                  <span className="text-[10px] text-slate-500 font-mono mt-1 block">
                                    {Math.round(Math.min(100, Math.max(0, ((loan.principalAmount - remainingBalance) / loan.principalAmount) * 100)))}% Paid
                                  </span>
                                </td>
                                <td className="py-3 px-3.5 text-center whitespace-nowrap">
                                  <button
                                    onClick={() => setSelectedLoanForModal(loan)}
                                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs inline-flex items-center gap-1.5 transition-all cursor-pointer"
                                  >
                                    <QrCode size={14} />
                                    Pay via GCash
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-2">
                    <CheckCircle2 size={24} className="text-slate-400 mx-auto" />
                    <h4 className="text-xs font-bold text-slate-700">No Active Loan Accounts</h4>
                    <p className="text-[11px] text-slate-500">
                      You currently have no outstanding loan balances to pay.
                    </p>
                  </div>
                )}
              </div>
            )}



            {/* Payment History Table */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Payment History</h3>
                  <p className="text-xs text-slate-500">Track and view receipts for submitted repayments and deposits.</p>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full font-mono">{payments.length} Total</span>
              </div>

              {payments.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <Clock className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="text-sm font-semibold text-slate-600">No Payment Submissions Yet</p>
                  <p className="text-xs text-slate-400">Your submitted GCash payments will appear here with verification statuses.</p>
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-200/80 rounded-2xl max-h-96 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 bg-slate-100/90 backdrop-blur-xs text-slate-700 font-bold border-b border-slate-200 z-10">
                      <tr>
                        <th className="py-3 px-3.5">Payment Date</th>
                        <th className="py-3 px-3.5">Loan Number</th>
                        <th className="py-3 px-3.5">Loan Product</th>
                        <th className="py-3 px-3.5 text-right">Amount Paid</th>
                        <th className="py-3 px-3.5">GCash Reference Number</th>
                        <th className="py-3 px-3.5">Verification Status</th>
                        <th className="py-3 px-3.5 text-center">View Receipt</th>
                        <th className="py-3 px-3.5 text-center">Download Receipt</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {payments.map(p => {
                        const matchedLoan = activeLoans.find(l => l.id === p.targetReferenceId);
                        const loanProductDisplay = p.paymentType === 'LOAN_PAYMENT'
                          ? (matchedLoan?.loanTypeName || 'Loan Repayment')
                          : p.paymentType === 'SAVINGS_DEPOSIT'
                          ? 'Savings Deposit'
                          : 'Share Capital';

                        return (
                          <React.Fragment key={p.id}>
                            <tr className="hover:bg-slate-50/80 transition-colors">
                              <td className="py-3 px-3.5 text-slate-600 font-medium whitespace-nowrap">
                                {p.paymentDate}
                              </td>
                              <td className="py-3 px-3.5 font-mono font-bold text-slate-800 whitespace-nowrap">
                                {p.paymentType === 'LOAN_PAYMENT' && p.targetReferenceId
                                  ? `#${p.targetReferenceId.substring(0, 8).toUpperCase()}`
                                  : '—'}
                              </td>
                              <td className="py-3 px-3.5 font-semibold text-slate-800 whitespace-nowrap">
                                {loanProductDisplay}
                              </td>
                              <td className="py-3 px-3.5 font-extrabold text-slate-900 font-mono text-right whitespace-nowrap">
                                ₱{p.amountPaid.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                              </td>
                              <td className="py-3 px-3.5 font-mono font-bold text-blue-600 whitespace-nowrap">
                                {p.gcashRefNumber}
                              </td>
                              <td className="py-3 px-3.5 whitespace-nowrap">
                                {p.status === 'PENDING_VERIFICATION' && (
                                  <span className="px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full font-bold text-[10px] inline-flex items-center gap-1">
                                    <Clock className="w-3 h-3 text-amber-600" />
                                    Pending Verification
                                  </span>
                                )}
                                {p.status === 'APPROVED' && (
                                  <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full font-bold text-[10px] inline-flex items-center gap-1">
                                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                    Verified & Approved
                                  </span>
                                )}
                                {p.status === 'REJECTED' && (
                                  <span className="px-2.5 py-1 bg-rose-100 text-rose-800 rounded-full font-bold text-[10px] inline-flex items-center gap-1">
                                    <XCircle className="w-3 h-3 text-rose-600" />
                                    Rejected
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-3.5 text-center whitespace-nowrap">
                                <button
                                  onClick={() => setPreviewProofUrl({ url: p.proofAttachmentUrl, name: p.proofFileName || 'Proof.png', type: p.proofFileType || 'image/png' })}
                                  className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Eye className="w-3 h-3" />
                                  View Receipt
                                </button>
                              </td>
                              <td className="py-3 px-3.5 text-center whitespace-nowrap">
                                {p.status === 'APPROVED' ? (
                                  <button
                                    onClick={() => setReceiptPayment(p)}
                                    className="px-2.5 py-1.5 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <FileText className="w-3 h-3" />
                                    Download Receipt
                                  </button>
                                ) : (
                                  <span className="text-[11px] text-slate-400 font-medium">Pending Approval</span>
                                )}
                              </td>
                            </tr>
                            {p.status === 'REJECTED' && (
                              <tr className="bg-rose-50/60">
                                <td colSpan={8} className="px-4 py-2.5">
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-rose-900 bg-rose-100/80 p-3 rounded-2xl border border-rose-200 shadow-xs">
                                    <div className="flex items-start sm:items-center gap-2">
                                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5 sm:mt-0" />
                                      <span>
                                        <strong>Cashier Rejection Reason:</strong> {p.rejectionReason || 'Reference number or receipt screenshot could not be verified by Cashier.'}
                                      </span>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* STAFF & CASHIER VERIFICATION VIEW */}
      {(role === 'STAFF' || role === 'ADMIN') && (
        <div className="space-y-6">
          {role === 'STAFF' && (
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center gap-6">
              <div className="flex-1 space-y-2 text-center md:text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full font-bold text-xs uppercase tracking-wide">
                  <QrCode size={14} /> Official Cooperative QR
                </div>
                <h3 className="font-extrabold text-slate-900 text-lg">Centralized GCash Payouts</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto md:mx-0">
                  This is the official read-only QR code and payment details configured by the Administrator. Verify incoming member payments against this account.
                </p>
                <div className="pt-2 flex flex-col gap-1">
                  <span className="text-[11px] font-bold text-slate-400 uppercase">Account Name</span>
                  <span className="text-sm font-extrabold text-blue-900">{config?.accountName || 'Not Set'}</span>
                  <span className="text-xs font-bold text-slate-700 font-mono mt-0.5">{config?.mobileNumber || 'Not Set'}</span>
                </div>
              </div>
              <div className="shrink-0 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                {config?.qrCodeUrl ? (
                  <img src={config.qrCodeUrl} alt="Cooperative QR" className="w-32 h-32 object-contain rounded-xl shadow-xs bg-white" />
                ) : (
                  <div className="w-32 h-32 flex items-center justify-center text-slate-400 text-xs text-center border border-dashed border-slate-300 rounded-xl">No QR Uploaded</div>
                )}
              </div>
            </div>
          )}

          {/* Stat Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Submissions</p>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">{payments.length}</p>
              </div>
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                <FileText className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-amber-200 bg-amber-50/20 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-amber-700 uppercase tracking-wider">Pending Verification</p>
                <p className="text-2xl font-extrabold text-amber-900 mt-1">{pendingCount}</p>
              </div>
              <div className="p-3 bg-amber-100 text-amber-700 rounded-xl">
                <Clock className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-emerald-200 bg-emerald-50/20 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Approved Payments</p>
                <p className="text-2xl font-extrabold text-emerald-900 mt-1">{approvedCount}</p>
              </div>
              <div className="p-3 bg-emerald-100 text-emerald-700 rounded-xl">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Verified Collections</p>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">
                  ₱{totalApprovedAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                <Wallet className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Verification Table & Filter Toolbar */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-600" />
                Submitted GCash Receipts Queue
              </h3>

              {/* Status Filter Pills */}
              <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                {['ALL', 'PENDING_VERIFICATION', 'APPROVED', 'REJECTED'].map(st => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      statusFilter === st 
                        ? 'bg-white text-blue-700 shadow-xs' 
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {st === 'ALL' && 'All'}
                    {st === 'PENDING_VERIFICATION' && `Pending (${pendingCount})`}
                    {st === 'APPROVED' && 'Approved'}
                    {st === 'REJECTED' && 'Rejected'}
                  </button>
                ))}
              </div>
            </div>

            {/* Search Input */}
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search member name, GCash ref #, or receipt #..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all font-medium"
              />
            </div>

            {/* Submissions Table */}
            {filteredPayments.length === 0 ? (
              <div className="py-12 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-700">No Payment Proofs Found</p>
                <p className="text-xs text-slate-400">There are no payment submissions matching your active status filter or search criteria.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 font-semibold bg-slate-50">
                      <th className="py-3 px-3">Submitted At</th>
                      <th className="py-3 px-3">Member Name</th>
                      <th className="py-3 px-3">Purpose</th>
                      <th className="py-3 px-3">GCash Ref #</th>
                      <th className="py-3 px-3">Amount Paid</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredPayments.map(p => (
                      <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-3 text-slate-500 font-medium whitespace-nowrap">
                          {new Date(p.submittedAt).toLocaleDateString()} {new Date(p.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="py-3 px-3 font-bold text-slate-900">
                          {p.memberName}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-700">
                          {p.paymentType === 'SAVINGS_DEPOSIT' && 'Savings Deposit'}
                          {p.paymentType === 'SHARE_CAPITAL' && 'Share Capital'}
                          {p.paymentType === 'LOAN_PAYMENT' && 'Loan Payment'}
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-blue-600">
                          {p.gcashRefNumber}
                        </td>
                        <td className="py-3 px-3 font-extrabold text-slate-900">
                          ₱{p.amountPaid.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          {p.status === 'PENDING_VERIFICATION' && (
                            <span className="px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full font-bold text-[10px] inline-flex items-center gap-1">
                              <Clock className="w-3 h-3 text-amber-600" />
                              Pending Verification
                            </span>
                          )}
                          {p.status === 'APPROVED' && (
                            <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full font-bold text-[10px] inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              Approved ({p.officialReceiptNo})
                            </span>
                          )}
                          {p.status === 'REJECTED' && (
                            <span className="px-2.5 py-1 bg-rose-100 text-rose-800 rounded-full font-bold text-[10px] inline-flex items-center gap-1">
                              <XCircle className="w-3 h-3 text-rose-600" />
                              Rejected
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right space-x-2 whitespace-nowrap">
                          <button
                            onClick={() => setPreviewProofUrl({ url: p.proofAttachmentUrl, name: p.proofFileName || 'Proof.png', type: p.proofFileType || 'image/png' })}
                            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                            View Proof
                          </button>
                          {p.status === 'PENDING_VERIFICATION' ? (
                            role === 'STAFF' ? (
                              <button
                                onClick={() => {
                                  setSelectedPayment(p);
                                  setVerificationRemarks('');
                                  setRejectionReason('');
                                  setVerifyMode('APPROVE');
                                }}
                                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer shadow-xs"
                              >
                                <ShieldCheck className="w-3 h-3" />
                                Verify Cashier
                              </button>
                            ) : (
                              <span className="px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-lg text-[11px] font-medium italic inline-flex items-center gap-1">
                                <Clock className="w-3 h-3 text-amber-600" />
                                Staff Verification Required
                              </span>
                            )
                          ) : (
                            p.status === 'APPROVED' && (
                              <button
                                onClick={() => setReceiptPayment(p)}
                                className="px-2.5 py-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-lg font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                              >
                                <FileText className="w-3 h-3" />
                                Official Receipt
                              </button>
                            )
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ADMIN CONFIGURATION MODULE */}
      {role === 'ADMIN' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                <QrCode className="w-5 h-5 text-blue-600" />
                Cooperative GCash Account & QR Code Settings
              </h3>
              <p className="text-xs text-slate-500">Update official GCash mobile number, account name, QR code image, and member instructions.</p>
            </div>

            <form onSubmit={handleSaveAdminConfig} className="space-y-4">
              {/* Enable / Disable Toggle */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-800">Enable GCash QR Payments</p>
                  <p className="text-[11px] text-slate-500">Allow members to submit GCash payment proofs in their portal.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={adminEnabled}
                    onChange={(e) => setAdminEnabled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Account Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">GCash Account Name *</label>
                  <input
                    type="text"
                    required
                    value={adminAccountName}
                    onChange={(e) => setAdminAccountName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all font-bold text-slate-800"
                  />
                </div>

                {/* Mobile Number */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">GCash Mobile Number *</label>
                  <input
                    type="text"
                    required
                    value={adminMobileNumber}
                    onChange={(e) => setAdminMobileNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all font-mono font-bold text-blue-700"
                  />
                </div>
              </div>

              {/* Instructions */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Instructions for Members</label>
                <textarea
                  rows={4}
                  value={adminInstructions}
                  onChange={(e) => setAdminInstructions(e.target.value)}
                  className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all font-mono leading-relaxed"
                />
              </div>

              {/* Upload QR Code Image */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">Official QR Code Image</label>
                <div className="flex items-center gap-4">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      if (f.type.startsWith('image/')) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          const img = new Image();
                          img.onload = () => {
                            const canvas = document.createElement('canvas');
                            const MAX_WIDTH = 800;
                            const MAX_HEIGHT = 800;
                            let width = img.width;
                            let height = img.height;
                            if (width > height) {
                              if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
                            } else {
                              if (height > MAX_HEIGHT) { width *= MAX_HEIGHT / height; height = MAX_HEIGHT; }
                            }
                            canvas.width = width;
                            canvas.height = height;
                            const ctx = canvas.getContext('2d');
                            if (ctx) {
                              ctx.drawImage(img, 0, 0, width, height);
                              setAdminQrUrl(canvas.toDataURL('image/jpeg', 0.8));
                            } else {
                              setAdminQrUrl(event.target?.result as string);
                            }
                          };
                          img.src = event.target?.result as string;
                        };
                        reader.readAsDataURL(f);
                      } else {
                        const reader = new FileReader();
                        reader.onload = () => setAdminQrUrl(reader.result as string);
                        reader.readAsDataURL(f);
                      }
                    }}
                    className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSavingConfig}
                className="w-full py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md disabled:opacity-50"
              >
                {isSavingConfig ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Saving Changes...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Save GCash Settings
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Admin Preview Card */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-base border-b border-slate-100 pb-3">Live Member Portal Preview</h3>
            
            <div className="bg-gradient-to-b from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-6 text-center space-y-4">
              {adminQrUrl ? (
                <div className="bg-white p-4 rounded-2xl shadow-md inline-block max-w-[220px] border border-slate-100">
                  <img src={adminQrUrl} alt="QR Code Preview" className="w-full h-auto rounded-lg mx-auto object-contain" />
                </div>
              ) : (
                <div className="w-44 h-44 bg-slate-200 rounded-2xl flex items-center justify-center mx-auto text-slate-400 text-xs">
                  No QR Image
                </div>
              )}

              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Account Name</p>
                <p className="text-sm font-extrabold text-blue-900">{adminAccountName || 'CCT COOPERATIVE INC.'}</p>
                <p className="text-xs font-bold text-slate-700 font-mono bg-white inline-block px-3 py-1 rounded-lg border border-slate-200 mt-1">
                  {adminMobileNumber || '0917-888-2288'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STAFF VERIFICATION MODAL / LIGHTBOX */}
      {selectedPayment && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white rounded-3xl max-w-4xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8 space-y-0">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-700 to-indigo-700 text-white p-6 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-blue-200" />
                  GCash Payment Verification Panel
                </h3>
                <p className="text-xs text-blue-100 mt-0.5">Submitted by {selectedPayment.memberName} on {new Date(selectedPayment.submittedAt).toLocaleDateString()}</p>
              </div>
              <button
                onClick={() => setSelectedPayment(null)}
                className="p-2 text-white/80 hover:text-white bg-white/10 rounded-xl cursor-pointer transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content: Dual Pane */}
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-100 max-h-[75vh] overflow-y-auto">
              {/* Left Pane: Proof Image Preview */}
              <div className="p-6 bg-slate-50 flex flex-col items-center justify-center space-y-4">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider self-start">Uploaded GCash Receipt</p>
                {selectedPayment.proofAttachmentUrl ? (
                  <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-200 max-h-[420px] overflow-hidden flex items-center justify-center">
                    <img
                      src={selectedPayment.proofAttachmentUrl}
                      alt="GCash Proof"
                      className="max-h-[380px] w-auto object-contain rounded-xl"
                    />
                  </div>
                ) : (
                  <div className="p-8 text-slate-400 text-xs">No attachment available</div>
                )}
                <button
                  onClick={() => setPreviewProofUrl({ url: selectedPayment.proofAttachmentUrl, name: selectedPayment.proofFileName || 'Proof', type: selectedPayment.proofFileType || 'image' })}
                  className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" /> Fullscreen View
                </button>
              </div>

              {/* Right Pane: Transaction Details & Verification Action */}
              <div className="p-6 space-y-6 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-500 font-medium">Member Name:</span>
                      <span className="text-xs font-extrabold text-slate-900">{selectedPayment.memberName}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-500 font-medium">Payment Purpose:</span>
                      <span className="text-xs font-bold text-blue-700">
                        {selectedPayment.paymentType === 'SAVINGS_DEPOSIT' && 'Regular Savings Deposit'}
                        {selectedPayment.paymentType === 'SHARE_CAPITAL' && 'Share Capital'}
                        {selectedPayment.paymentType === 'LOAN_PAYMENT' && 'Loan Repayment'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center border-t border-blue-200/50 pt-2">
                      <span className="text-xs text-slate-500 font-medium">GCash Reference Number:</span>
                      <span className="text-sm font-mono font-extrabold text-blue-900">{selectedPayment.gcashRefNumber}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-500 font-medium">Amount Paid:</span>
                      <span className="text-base font-black text-emerald-700">
                        ₱{selectedPayment.amountPaid.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-500 font-medium">Payment Date:</span>
                      <span className="text-xs font-semibold text-slate-800">{selectedPayment.paymentDate}</span>
                    </div>
                    {selectedPayment.remarks && (
                      <div className="text-xs text-slate-600 bg-white p-2 rounded-xl border border-blue-100 mt-2">
                        <span className="font-bold">Member Note:</span> {selectedPayment.remarks}
                      </div>
                    )}
                  </div>

                  {/* Verification Mode Selection */}
                  <div className="flex rounded-xl bg-slate-100 p-1">
                    <button
                      onClick={() => setVerifyMode('APPROVE')}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                        verifyMode === 'APPROVE' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Approve Payment
                    </button>
                    <button
                      onClick={() => setVerifyMode('REJECT')}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                        verifyMode === 'REJECT' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Reject Payment
                    </button>
                  </div>

                  {verifyMode === 'APPROVE' && (
                    <div className="space-y-3 bg-emerald-50/60 p-4 rounded-2xl border border-emerald-100">
                      <p className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Approval Actions:
                      </p>
                      <ul className="text-[11px] text-emerald-800 space-y-1 list-disc list-inside">
                        <li>Generates Official Receipt Number</li>
                        <li>Automatically credits member's account balance</li>
                        <li>Records transaction in financial accounting ledger</li>
                        <li>Dispatches in-app and SMS confirmation alert</li>
                      </ul>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">Cashier Verification Remarks (Optional)</label>
                        <input
                          type="text"
                          placeholder="e.g. Reference verified with GCash portal"
                          value={verificationRemarks}
                          onChange={(e) => setVerificationRemarks(e.target.value)}
                          className="w-full p-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                    </div>
                  )}

                  {verifyMode === 'REJECT' && (
                    <div className="space-y-3 bg-rose-50/60 p-4 rounded-2xl border border-rose-100">
                      <p className="text-xs font-bold text-rose-900 flex items-center gap-1.5">
                        <XCircle className="w-4 h-4 text-rose-600" />
                        Rejection Details:
                      </p>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">Reason for Rejection *</label>
                        <textarea
                          rows={2}
                          required
                          placeholder="e.g. Invalid GCash reference number or unreadable receipt image."
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                          className="w-full p-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Submit Action Button */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    onClick={() => setSelectedPayment(null)}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  {verifyMode === 'APPROVE' && (
                    <button
                      onClick={() => handleVerifySubmit('APPROVE')}
                      disabled={isVerifying}
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md flex items-center gap-2 disabled:opacity-50"
                    >
                      {isVerifying ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                      Confirm & Approve Payment
                    </button>
                  )}
                  {verifyMode === 'REJECT' && (
                    <button
                      onClick={() => handleVerifySubmit('REJECT')}
                      disabled={isVerifying || !rejectionReason.trim()}
                      className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md flex items-center gap-2 disabled:opacity-50"
                    >
                      {isVerifying ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <XCircle className="w-3.5 h-3.5" />}
                      Confirm Rejection
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* OFFICIAL RECEIPT MODAL */}
      {receiptPayment && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden p-8 space-y-6 relative">
            <button
              onClick={() => setReceiptPayment(null)}
              className="absolute right-4 top-4 p-2 text-slate-400 hover:text-slate-600 rounded-full transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Receipt Printable Card */}
            <div id="official-receipt-print" className="space-y-6 border border-slate-200 p-6 rounded-2xl bg-white shadow-xs">
              <div className="text-center space-y-1 border-b border-slate-200 pb-4">
                <div className="inline-flex p-2 bg-blue-50 rounded-xl text-blue-700 mb-1">
                  <Building2 className="w-6 h-6" />
                </div>
                <h2 className="font-extrabold text-slate-900 text-lg uppercase tracking-wide">CCT COOPERATIVE INC.</h2>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Official Payment Receipt</p>
                <p className="text-[11px] font-mono font-bold text-blue-700 mt-1">OR #: {receiptPayment.officialReceiptNo}</p>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Member Name:</span>
                  <span className="font-bold text-slate-900">{receiptPayment.memberName}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Payment Purpose:</span>
                  <span className="font-bold text-slate-900">
                    {receiptPayment.paymentType === 'SAVINGS_DEPOSIT' && 'Regular Savings Deposit'}
                    {receiptPayment.paymentType === 'SHARE_CAPITAL' && 'Share Capital Contribution'}
                    {receiptPayment.paymentType === 'LOAN_PAYMENT' && 'Loan Repayment'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">GCash Ref Number:</span>
                  <span className="font-mono font-bold text-blue-700">{receiptPayment.gcashRefNumber}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Payment Date:</span>
                  <span className="font-semibold text-slate-800">{receiptPayment.paymentDate}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Verified By:</span>
                  <span className="font-semibold text-slate-800">{receiptPayment.verifierName || 'Cashier'} ({new Date(receiptPayment.verifiedAt || '').toLocaleDateString()})</span>
                </div>
              </div>

              <div className="bg-blue-50/80 p-4 rounded-xl border border-blue-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 uppercase">Amount Paid</span>
                <span className="text-xl font-black text-blue-900">
                  ₱{receiptPayment.amountPaid.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="text-center text-[10px] text-slate-400 border-t border-slate-100 pt-3">
                This official receipt certifies that payment was received and verified by CCT Cooperative Cashier.
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => window.print()}
                className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all"
              >
                <Printer className="w-4 h-4" /> Print Receipt
              </button>
              <button
                onClick={() => setReceiptPayment(null)}
                className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULLSCREEN PROOF PREVIEW MODAL */}
      {previewProofUrl && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl relative space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="font-bold text-slate-800 text-sm truncate">{previewProofUrl.name}</h4>
              <button
                onClick={() => setPreviewProofUrl(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[70vh] overflow-auto flex items-center justify-center bg-slate-100 rounded-2xl p-4">
              {previewProofUrl.url ? (
                <img src={previewProofUrl.url} alt="Receipt Attachment" className="max-h-[60vh] w-auto object-contain rounded-lg" />
              ) : (
                <p className="text-xs text-slate-400">No image available</p>
              )}
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setPreviewProofUrl(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULLSCREEN QR CODE ZOOM MODAL */}
      {qrZoomModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl relative space-y-4 text-center">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="font-bold text-slate-800 text-sm">Personal GCash QR Code</h4>
              <button
                onClick={() => setQrZoomModal(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <img src={qrZoomModal} alt="GCash QR Code Zoomed" className="w-full h-auto object-contain rounded-xl shadow-xs" />
            </div>

            <div className="flex justify-center">
              <button
                onClick={() => setQrZoomModal(null)}
                className="px-6 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loan Payment Modal */}
      {selectedLoanForModal && (
        <LoanPaymentModal
          loan={selectedLoanForModal}
          token={token}
          onClose={() => setSelectedLoanForModal(null)}
          onSuccess={(msg) => {
            setSuccessMsg(msg);
            fetchGcashData();
            onRefreshStats?.();
          }}
        />
      )}
    </div>
  );
}
