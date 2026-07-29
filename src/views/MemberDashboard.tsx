/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { LoanStatusBadge, LoanWorkflowStepper } from '../components/LoanStatusWorkflow.js';
import { 
  TrendingUp, 
  Wallet, 
  CreditCard, 
  Coins, 
  HelpCircle, 
  User, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Check, 
  AlertCircle, 
  Send, 
  Plus, 
  Calculator,
  Lock,
  MessageSquare,
  Sparkles,
  Bell,
  FileText,
  Upload,
  Trash2,
  Download,
  CheckCircle2,
  Paperclip,
  Eye,
  QrCode,
  Shield,
  X,
  Receipt,
  Printer,
  Calendar,
  DollarSign,
  ListOrdered,
  ZoomIn,
  ZoomOut,
  RefreshCw,
  Building2,
  Search,
  FileCheck
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { GcashModule } from '../components/GcashModule.js';
import { OfficialReceiptModal } from '../components/OfficialReceiptModal.js';
import { LoanPaymentHistoryModal } from '../components/LoanPaymentHistoryModal.js';
import { LoanPaymentModal } from '../components/LoanPaymentModal.js';
import { OfficialReceipt } from '../types.js';


interface MemberDashboardProps {
  token: string;
  activeTab: string;
  cooperativeName: string;
  onAvatarUpdate?: (newAvatarUrl: string) => void;
}

export function MemberDashboard({ token, activeTab, cooperativeName, onAvatarUpdate }: MemberDashboardProps) {
  // Overall state
  const [stats, setStats] = useState<any>(null);
  const [savingsData, setSavingsData] = useState<any>({ member: null, transactions: [] });
  const [loanTypes, setLoanTypes] = useState<any[]>([]);
  const [loanApplications, setLoanApplications] = useState<any[]>([]);
  const [activeLoans, setActiveLoans] = useState<any[]>([]);
  const [dividends, setDividends] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [activeInquiryId, setActiveInquiryId] = useState<string | null>(null);
  const [activeInquiryDetails, setActiveInquiryDetails] = useState<any>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [receipts, setReceipts] = useState<OfficialReceipt[]>([]);
  const [selectedReceiptForModal, setSelectedReceiptForModal] = useState<OfficialReceipt | null>(null);
  const [selectedLoanForScheduleModal, setSelectedLoanForScheduleModal] = useState<any | null>(null);
  const [selectedLoanForPayModal, setSelectedLoanForPayModal] = useState<any | null>(null);
  const [receiptSearch, setReceiptSearch] = useState('');

  // Avatar Profile Picture Upload State
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarUploading, setAvatarUploading] = useState(false);

  // Personal GCash Payout Info state
  const [memberGcashName, setMemberGcashName] = useState('');
  const [memberGcashNum, setMemberGcashNum] = useState('');
  const [memberGcashQr, setMemberGcashQr] = useState('');
  const [isSavingMemberGcash, setIsSavingMemberGcash] = useState(false);
  const [qrZoomModal, setQrZoomModal] = useState<string | null>(null);

  // Sync GCash payout info when member data updates
  useEffect(() => {
    if (savingsData.member) {
      setMemberGcashName(savingsData.member.gcashAccountName || '');
      setMemberGcashNum(savingsData.member.gcashNumber || '');
      setMemberGcashQr(savingsData.member.gcashQrCodeUrl || '');
    }
  }, [savingsData.member]);

  // Document Upload & Preview State
  const [uploadFileName, setUploadFileName] = useState('');
  const [uploadCategory, setUploadCategory] = useState<'GOV_ID' | 'SELFIE' | 'INCOME_PROOF' | 'BILLING' | 'LOAN_AGREEMENT' | 'OTHER'>('GOV_ID');
  const [uploadFileData, setUploadFileData] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<{
    title: string;
    category: string;
    fileName: string;
    fileType: string;
    fileDataUrl: string;
    uploadedAt?: string;
    updatedAt?: string;
  } | null>(null);
  const [previewZoom, setPreviewZoom] = useState<number>(1);

  // Forms states
  const [depositAmount, setDepositAmount] = useState('');
  const [depositAccount, setDepositAccount] = useState('regularSavings');
  const [loanTypeId, setLoanTypeId] = useState('');
  const [loanAmount, setLoanAmount] = useState('');
  const [loanDuration, setLoanDuration] = useState('12');
  const [loanPurpose, setLoanPurpose] = useState('Personal Need');
  const [collateralDescription, setCollateralDescription] = useState('');
  const [coMakerName, setCoMakerName] = useState('');
  const [coMakerContact, setCoMakerContact] = useState('');
  const [loanAppDocs, setLoanAppDocs] = useState<Array<{ documentType: string; fileName: string; fileDataUrl: string; fileSize: number }>>([]);
  const [eligibilityData, setEligibilityData] = useState<{ isEligible: boolean; checks: any[]; member: any; loanType: any } | null>(null);
  const [eligibilityLoading, setEligibilityLoading] = useState(false);
  const [selectedAppForModal, setSelectedAppForModal] = useState<any | null>(null);

  const [payLoanId, setPayLoanId] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [inquirySubject, setInquirySubject] = useState('');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [replyText, setReplyText] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // General Notification / Success State
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const triggerMessage = (text: string, type: 'success' | 'error' = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 6000);
  };

  // 1. Fetch Stats & Data
  const fetchData = async () => {
    try {
      const headers = { 'Authorization': `Bearer ${token}` };

      // Stats
      const statsRes = await fetch('/api/dashboard/stats', { headers });
      if (statsRes.ok) {
        const d = await statsRes.json();
        setStats(d.stats);
      }

      // Ledger & savings
      const ledgerRes = await fetch('/api/savings/ledger', { headers });
      if (ledgerRes.ok) {
        const d = await ledgerRes.json();
        setSavingsData(d);
      }

      // Loan types
      const ltRes = await fetch('/api/loans/types', { headers });
      if (ltRes.ok) {
        const d = await ltRes.json();
        setLoanTypes(d);
        if (d.length > 0) setLoanTypeId(d[0].id);
      }

      // Loan apps
      const laRes = await fetch('/api/loans/applications', { headers });
      if (laRes.ok) {
        const d = await laRes.json();
        setLoanApplications(d);
      }

      // Active loans
      const alRes = await fetch('/api/loans/active', { headers });
      if (alRes.ok) {
        const d = await alRes.json();
        setActiveLoans(d);
      }

      // Dividends
      const divRes = await fetch('/api/dividends/member', { headers });
      if (divRes.ok) {
        const d = await divRes.json();
        setDividends(d);
      }

      // Inquiries
      const inqRes = await fetch('/api/inquiries', { headers });
      if (inqRes.ok) {
        const d = await inqRes.json();
        setInquiries(d);
      }

      // Notifications
      const notifRes = await fetch('/api/notifications', { headers });
      if (notifRes.ok) {
        const d = await notifRes.json();
        setNotifications(d);
      }

      // Documents
      const docRes = await fetch('/api/documents', { headers });
      if (docRes.ok) {
        const d = await docRes.json();
        setDocuments(d);
      }

      // Official Receipts
      const rcRes = await fetch('/api/receipts', { headers });
      if (rcRes.ok) {
        const d = await rcRes.json();
        setReceipts(d);
      }
    } catch (e) {
      console.error('Error fetching member data', e);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => {
      fetchData();
    }, 8000);
    return () => clearInterval(interval);
  }, [activeTab]);

  // Eligibility evaluation call
  const fetchEligibility = async (typeId: string) => {
    if (!typeId) return;
    setEligibilityLoading(true);
    try {
      const res = await fetch(`/api/loans/check-eligibility?loanTypeId=${typeId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const d = await res.json();
        setEligibilityData(d);
      }
    } catch (err) {
      console.error('Error checking loan eligibility:', err);
    } finally {
      setEligibilityLoading(false);
    }
  };

  useEffect(() => {
    if (loanTypeId && (activeTab === 'member-loans' || activeTab === 'member-dashboard')) {
      fetchEligibility(loanTypeId);
    }
  }, [loanTypeId, activeTab]);

  const handleLoanDocUpload = (docType: string, file: File) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      triggerMessage('File size exceeds maximum 10MB limit.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setLoanAppDocs(prev => {
        const filtered = prev.filter(d => d.documentType !== docType);
        return [...filtered, {
          documentType: docType,
          fileName: file.name,
          fileDataUrl: dataUrl,
          fileSize: file.size
        }];
      });
      triggerMessage(`Attached ${file.name} for ${docType.replace(/_/g, ' ')}`);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLoanDoc = (docType: string) => {
    setLoanAppDocs(prev => prev.filter(d => d.documentType !== docType));
  };

  const [missingLoanDocs, setMissingLoanDocs] = useState<Array<{ documentType: string; fileName: string; fileDataUrl: string; fileSize: number }>>([]);

  const handleMissingLoanDocUpload = (docType: string, file: File) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      triggerMessage('File size exceeds maximum 10MB limit.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setMissingLoanDocs(prev => {
        const filtered = prev.filter(d => d.documentType !== docType);
        return [...filtered, {
          documentType: docType,
          fileName: file.name,
          fileDataUrl: dataUrl,
          fileSize: file.size
        }];
      });
      triggerMessage(`Attached ${file.name} for ${docType.replace(/_/g, ' ')}`);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveMissingLoanDoc = (docType: string) => {
    setMissingLoanDocs(prev => prev.filter(d => d.documentType !== docType));
  };

  const handleResubmitLoan = async (appId: string) => {
    if (missingLoanDocs.length === 0) {
      triggerMessage('Please upload at least one requested document before resubmitting.', 'error');
      return;
    }
    try {
      const res = await fetch(`/api/loans/resubmit/${appId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ documents: missingLoanDocs })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      triggerMessage('Missing documents submitted. Application is back under pending review.');
      setMissingLoanDocs([]);
      setSelectedAppForModal(null);
      fetchData();
    } catch (err: any) {
      triggerMessage(err.message, 'error');
    }
  };

  // Mark notification read
  const markNotificationRead = async (id?: string) => {
    try {
      const res = await fetch('/api/notifications/read', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle local file selection -> Data URL conversion
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setUploadFileData(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Submit document upload
  const handleDocumentUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFileName || !uploadFileData) {
      triggerMessage('Please select a valid document file to upload.', 'error');
      return;
    }
    setUploading(true);
    try {
      const res = await fetch('/api/documents/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          fileName: uploadFileName,
          fileType: 'application/pdf',
          documentCategory: uploadCategory,
          fileDataUrl: uploadFileData
        })
      });
      const data = await res.json();
      if (res.ok) {
        triggerMessage(data.message || 'Document uploaded successfully!');
        setUploadFileName('');
        setUploadFileData(null);
        fetchData();
      } else {
        triggerMessage(data.error || 'Failed to upload document', 'error');
      }
    } catch (err: any) {
      triggerMessage('Error uploading document: ' + err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  // Delete document
  const handleDeleteDocument = async (id: string) => {
    if (!confirm('Are you sure you want to remove this document attachment?')) return;
    try {
      const res = await fetch(`/api/documents/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        triggerMessage(data.message || 'Document removed');
        fetchData();
      } else {
        triggerMessage(data.error || 'Failed to delete document', 'error');
      }
    } catch (err: any) {
      triggerMessage('Error deleting document: ' + err.message, 'error');
    }
  };

  // Replace / Edit Document
  const handleReplaceDocument = async (docId: string, file: File, category?: string) => {
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      triggerMessage('File size exceeds 15 MB limit. Please select a smaller file.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const fileDataUrl = reader.result as string;
      try {
        setUploading(true);
        const res = await fetch(`/api/documents/${docId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            fileName: file.name,
            fileType: file.type,
            documentCategory: category,
            fileDataUrl,
            fileSize: file.size
          })
        });
        const data = await res.json();
        if (res.ok) {
          triggerMessage(data.message || 'Document file replaced successfully!');
          fetchData();
        } else {
          triggerMessage(data.error || 'Failed to replace document', 'error');
        }
      } catch (err: any) {
        triggerMessage('Error replacing document: ' + err.message, 'error');
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Fetch individual inquiry with replies
  const fetchInquiryDetails = async (id: string) => {
    try {
      const res = await fetch(`/api/inquiries/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const d = await res.json();
        setActiveInquiryDetails(d);
        setActiveInquiryId(id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // 2. Action Handlers
  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositAmount || Number(depositAmount) <= 0) return;

    try {
      const res = await fetch('/api/savings/transaction', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          memberId: savingsData.member.id,
          type: 'DEPOSIT',
          accountType: depositAccount,
          amount: Number(depositAmount),
          description: `Online Self-Service Simulated Deposit`
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      triggerMessage(`Simulated deposit of ₱${Number(depositAmount).toLocaleString()} credited to your ${depositAccount.replace(/([A-Z])/g, ' $1')} successfully!`);
      setDepositAmount('');
      fetchData();
    } catch (err: any) {
      triggerMessage(err.message, 'error');
    }
  };

  const handleApplyLoan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loanAmount || Number(loanAmount) <= 0) {
      triggerMessage('Please enter a valid loan principal amount.', 'error');
      return;
    }

    const selectedTypeObj = loanTypes.find(t => t.id === loanTypeId);
    const requiredDocTypes: string[] = selectedTypeObj?.requiredDocuments || [];
    if (requiredDocTypes.length > 0) {
      const uploadedDocTypes = new Set(loanAppDocs.map(d => d.documentType));
      const missing = requiredDocTypes.filter(dt => !uploadedDocTypes.has(dt));
      if (missing.length > 0) {
        triggerMessage(`Missing required supporting document(s): ${missing.map(m => m.replace(/_/g, ' ')).join(', ')}. Please upload attachments below.`, 'error');
        return;
      }
    }

    try {
      const res = await fetch('/api/loans/apply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          loanTypeId,
          amount: Number(loanAmount),
          durationMonths: Number(loanDuration),
          purpose: loanPurpose,
          collateralDescription,
          coMakerName,
          coMakerContact,
          documents: loanAppDocs
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      // Notify other tabs (Admin/Staff) to refresh immediately
      try {
        const bc = new BroadcastChannel('coop_loan_updates');
        bc.postMessage({ type: 'LOAN_SUBMITTED', timestamp: Date.now() });
        bc.close();
      } catch (e) {
        console.warn('BroadcastChannel not supported', e);
      }

      triggerMessage(`Loan application for ${data.application.loanTypeName} of ₱${Number(loanAmount).toLocaleString()} submitted successfully! Status: PENDING_REVIEW.`);
      setLoanAmount('');
      setLoanPurpose('Personal Need');
      setCollateralDescription('');
      setCoMakerName('');
      setCoMakerContact('');
      setLoanAppDocs([]);
      fetchData();
      if (loanTypeId) fetchEligibility(loanTypeId);
    } catch (err: any) {
      triggerMessage(err.message, 'error');
    }
  };

  const handlePayLoan = async (e: React.FormEvent) => {
    e.preventDefault();
    const loanToPay = payLoanId || (activeLoans.find(l => l.status === 'ACTIVE')?.id);
    if (!loanToPay || !payAmount || Number(payAmount) <= 0) return;

    try {
      const res = await fetch('/api/loans/pay', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          loanId: loanToPay,
          amount: Number(payAmount)
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      triggerMessage(data.message);
      setPayAmount('');
      fetchData();
    } catch (err: any) {
      triggerMessage(err.message, 'error');
    }
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquirySubject || !inquiryMessage) return;

    try {
      const res = await fetch('/api/inquiries/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ subject: inquirySubject, message: inquiryMessage })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      triggerMessage('Inquiry successfully logged! Our cooperative officers have been notified.');
      setInquirySubject('');
      setInquiryMessage('');
      fetchData();
    } catch (err: any) {
      triggerMessage(err.message, 'error');
    }
  };

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText || !activeInquiryId) return;

    try {
      const res = await fetch(`/api/inquiries/reply/${activeInquiryId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: replyText })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setReplyText('');
      fetchInquiryDetails(activeInquiryId);
    } catch (err: any) {
      triggerMessage(err.message, 'error');
    }
  };

  const handleInquiryResolve = async (id: string) => {
    try {
      const res = await fetch(`/api/inquiries/resolve/${id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        triggerMessage('Inquiry closed successfully!');
        if (activeInquiryId === id) {
          fetchInquiryDetails(id);
        }
        fetchData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const openReceiptForLoan = async (loan: any) => {
    if (!loan) return;
    const targetId = loan.id || loan.applicationId;
    try {
      const res = await fetch(`/api/receipts/${encodeURIComponent(targetId)}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const receipt = await res.json();
        setSelectedReceiptForModal(receipt);
        return;
      }

      // Try dedicated loan endpoint
      const loanRes = await fetch(`/api/loans/${encodeURIComponent(targetId)}/receipt`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (loanRes.ok) {
        const receipt = await loanRes.json();
        setSelectedReceiptForModal(receipt);
        return;
      }

      const errData = await loanRes.json().catch(() => ({}));
      if (errData.status === 'NOT_RELEASED') {
        triggerMessage('Receipt not yet generated. Loan has not been released yet.', 'error');
        return;
      }

      // Fallback search in receipts array
      const found = receipts.find(r => 
        r.loanId === targetId || 
        r.applicationId === targetId ||
        r.transactionId === targetId || 
        r.loanNumber === targetId
      );

      if (found) {
        setSelectedReceiptForModal(found);
      } else {
        triggerMessage('Receipt not yet generated.', 'error');
      }
    } catch (e) {
      console.error('Error fetching loan receipt:', e);
      triggerMessage('Error fetching receipt details.', 'error');
    }
  };

  const extractGcashRefNumber = (rc: any, loan?: any) => {
    if (loan?.transactionReferenceNumber) return loan.transactionReferenceNumber;
    if (rc?.paymentReference) {
      if (rc.paymentReference.includes('GCASH')) {
        const parts = rc.paymentReference.split('-');
        if (parts.length >= 3) return parts.slice(2).join('-');
      }
      return rc.paymentReference;
    }
    if (rc?.remarks) {
      const match = rc.remarks.match(/Ref:\s*([A-Z0-9-]+)/i);
      if (match && match[1]) return match[1];
    }
    return null;
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) return;

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      triggerMessage('Your security password has been changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err: any) {
      triggerMessage(err.message, 'error');
    }
  };

  // Personal GCash Payout Information Handlers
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
        setMemberGcashName(d.member.gcashAccountName || memberGcashName);
        setMemberGcashNum(d.member.gcashNumber || memberGcashNum);
        setMemberGcashQr(d.member.gcashQrCodeUrl !== undefined ? d.member.gcashQrCodeUrl : memberGcashQr);
      }
      triggerMessage('Personal GCash payout details saved successfully!');
      fetchData();
    } catch (err: any) {
      triggerMessage(err.message, 'error');
    } finally {
      setIsSavingMemberGcash(false);
    }
  };

  const handleMemberQrFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.match(/^image\/(png|jpeg|jpg|webp)$/i)) {
      triggerMessage('Invalid image format. Only PNG, JPG, JPEG, and WebP are allowed.', 'error');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      triggerMessage('File size exceeds 15 MB. Please select a smaller image.', 'error');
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

  const handleRemoveMemberQr = async () => {
    setMemberGcashQr('');
    try {
      const res = await fetch('/api/members/me/gcash-qr', {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        triggerMessage('Uploaded GCash QR Code removed successfully.');
        fetchData();
      }
    } catch (err) {
      console.error('Failed to delete member QR:', err);
    }
  };

  // Profile Picture Handlers
  const handleAvatarFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      triggerMessage('Invalid image format. Please select a JPG, JPEG, PNG, or WebP file.', 'error');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      triggerMessage('File is too large. Maximum size allowed is 10MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 400;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_SIZE) {
            height = Math.round((height * MAX_SIZE) / width);
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width = Math.round((width * MAX_SIZE) / height);
            height = MAX_SIZE;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/webp', 0.85);
          setAvatarPreview(dataUrl);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSaveAvatar = async () => {
    if (!avatarPreview) return;
    setAvatarUploading(true);
    try {
      const res = await fetch('/api/members/avatar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ avatarUrl: avatarPreview })
      });

      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Failed to update profile picture');

      triggerMessage('Profile picture updated successfully!');
      if (onAvatarUpdate) onAvatarUpdate(d.avatarUrl);
      setAvatarPreview(null);
      fetchData();
    } catch (err: any) {
      triggerMessage(err.message, 'error');
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleRemoveAvatar = async () => {
    if (!window.confirm('Are you sure you want to remove your profile picture?')) return;
    setAvatarUploading(true);
    try {
      const res = await fetch('/api/members/avatar', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Failed to remove profile picture');

      triggerMessage('Profile picture removed successfully.');
      if (onAvatarUpdate) onAvatarUpdate('');
      setAvatarPreview(null);
      fetchData();
    } catch (err: any) {
      triggerMessage(err.message, 'error');
    } finally {
      setAvatarUploading(false);
    }
  };

  // Helper loan type mapping to show dynamically
  const selectedLoanTypeObj = loanTypes.find(t => t.id === loanTypeId);

  // Simple Area Chart Mock History
  const ledgerHistoryChart = stats?.recentTransactions ? [...stats.recentTransactions].reverse().map((t: any, index: number) => ({
    name: t.createdAt ? new Date(t.createdAt).toLocaleDateString(undefined, {month: 'short', day: 'numeric'}) : `Tx ${index+1}`,
    Amount: t.type === 'DEPOSIT' || t.type === 'DIVIDEND_CREDIT' || t.type === 'LOAN_RELEASE' ? t.amount : -t.amount,
  })) : [];

  if (!stats || !savingsData.member) {
    return (
      <div className="flex-1 flex justify-center items-center h-screen bg-slate-50 text-slate-500">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs font-semibold font-mono tracking-wider">LOADING COOPERATIVE VAULT SECURELY...</p>
        </div>
      </div>
    );
  }

  const memberInfo = savingsData.member;

  return (
    <div className="flex-1 min-h-screen bg-slate-50/60 text-slate-900 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto" id="member-dashboard-view">
      
      {/* Floating Status / Error Messages */}
      {message && (
        <div className={`fixed top-4 right-4 z-50 max-w-sm rounded-xl p-4 shadow-xl border text-sm flex gap-3 items-start animate-bounce ${
          message.type === 'success' 
            ? 'bg-white border-emerald-200 text-emerald-800 shadow-md shadow-emerald-900/5' 
            : 'bg-white border-rose-200 text-rose-800 shadow-md shadow-rose-900/5'
        }`} id="member-action-toast">
          {message.type === 'success' ? <Check size={18} className="mt-0.5 text-emerald-600" /> : <AlertCircle size={18} className="mt-0.5 text-rose-600" />}
          <span>{message.text}</span>
        </div>
      )}



      {/* GCash QR Payment Tab */}
      {activeTab === 'member-gcash' && (
        <GcashModule token={token} role="MEMBER" activeLoans={activeLoans} onRefreshStats={fetchData} />
      )}

      {/* =======================================================================
          TAB 1: MEMBER DASHBOARD
          ======================================================================= */}
      {activeTab === 'member-dashboard' && (
        <div className="space-y-6 animate-fade-in" id="tab-member-dashboard">
          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Box 1 */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between h-36 relative overflow-hidden group">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold tracking-wider font-mono uppercase text-slate-500">Regular Savings</span>
                <div className="p-2 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/60"><Wallet size={18} /></div>
              </div>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold font-mono tracking-tight text-slate-900">
                  ₱{stats.regularSavings.toLocaleString(undefined, {minimumFractionDigits: 2})}
                </h3>
                <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Available for immediate withdrawal
                </p>
              </div>
            </div>

            {/* Box 2 */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between h-36 relative overflow-hidden group">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold tracking-wider font-mono uppercase text-slate-500">Share Capital</span>
                <div className="p-2 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/60"><Coins size={18} /></div>
              </div>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold font-mono tracking-tight text-slate-900">
                  ₱{stats.shareCapital.toLocaleString(undefined, {minimumFractionDigits: 2})}
                </h3>
                <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Earns yearly high yield dividends
                </p>
              </div>
            </div>

            {/* Box 3 */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between h-36 relative overflow-hidden group">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold tracking-wider font-mono uppercase text-slate-500">Time Deposits</span>
                <div className="p-2 rounded-2xl bg-sky-50 text-sky-600 border border-sky-200/60"><TrendingUp size={18} /></div>
              </div>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold font-mono tracking-tight text-slate-900">
                  ₱{stats.timeDeposits.toLocaleString(undefined, {minimumFractionDigits: 2})}
                </h3>
                <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span> Fixed term, high-interest contracts
                </p>
              </div>
            </div>

            {/* Box 4 */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between h-36 relative overflow-hidden group">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold tracking-wider font-mono uppercase text-slate-500">Active Loans Balance</span>
                <div className="p-2 rounded-2xl bg-rose-50 text-rose-600 border border-rose-200/60"><CreditCard size={18} /></div>
              </div>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold font-mono tracking-tight text-slate-900">
                  ₱{stats.activeLoansBalance.toLocaleString(undefined, {minimumFractionDigits: 2})}
                </h3>
                <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1 font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> {stats.activeLoansCount} active borrowing line
                </p>
              </div>
            </div>

          </div>




          {/* Recent Transaction History list */}
          <div className="bg-white border border-slate-200 shadow-xs rounded-3xl p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-2xl">
                  <FileText size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">My Recent Transactions Log</h3>
                  <p className="text-xs text-slate-500">Self-service financial ledger records and transaction history</p>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-500 font-mono text-[10px] uppercase font-bold">
                    <th className="py-3.5 px-4">Transaction ID</th>
                    <th className="py-3.5 px-4">Type</th>
                    <th className="py-3.5 px-4">Amount</th>
                    <th className="py-3.5 px-4">Description</th>
                    <th className="py-3.5 px-4">Reference Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentTransactions && stats.recentTransactions.length > 0 ? (
                    stats.recentTransactions.map((t: any) => (
                      <tr key={t.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-500">{t.id}</td>
                        <td className="py-3.5 px-4">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono bg-emerald-50 border border-emerald-200 text-emerald-700">
                            {t.type}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-900 font-bold">₱{t.amount.toLocaleString()}</td>
                        <td className="py-3.5 px-4 text-slate-600">
                          <div>{t.description}</div>
                          {t.releaseMethod === 'GCASH' && (
                            <div className="text-[10px] text-blue-600 mt-1 font-mono font-bold bg-blue-50 inline-block px-1.5 py-0.5 rounded border border-blue-100">
                              GCash: {t.gcashNumber || 'N/A'} (Ref: {t.gcashRefNumber || 'N/A'})
                            </div>
                          )}
                          {t.releaseMethod === 'CASH' && (
                            <div className="text-[10px] text-emerald-600 mt-1 font-mono font-bold bg-emerald-50 inline-block px-1.5 py-0.5 rounded border border-emerald-100">
                              Method: CASH
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-slate-400 font-mono">{t.createdAt ? new Date(t.createdAt).toLocaleDateString() : 'N/A'}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-400 font-mono">No transaction events recorded.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* =======================================================================
          TAB 2: MEMBER SAVINGS
          ======================================================================= */}
      {activeTab === 'member-savings' && (
        <div className="space-y-6 animate-fade-in" id="tab-member-savings">
          {/* Card detailing three Savings accounts */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Share Capital */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 space-y-4">
              <div className="flex justify-between items-start">
                <div className="bg-emerald-50 text-emerald-600 p-2.5 rounded-2xl border border-emerald-100">
                  <Coins size={22} />
                </div>
                <span className="text-[10px] font-bold text-emerald-750 bg-emerald-50 border border-emerald-150 px-2 py-0.5 rounded-full uppercase tracking-widest font-mono">Share Capital</span>
              </div>
              <div>
                <h3 className="text-2xl font-bold font-mono tracking-tight text-slate-850">
                  ₱{memberInfo.shareCapital.toLocaleString(undefined, {minimumFractionDigits: 2})}
                </h3>
                <p className="text-xs text-slate-500 mt-1">This represents your equity ownership in the cooperative union. It acts as collateral for loans and earns annual dividends computed from net surplus.</p>
              </div>
              <div className="border-t border-slate-100 pt-4 text-[10px] text-slate-400 flex justify-between font-mono">
                <span>Withdrawable:</span>
                <span className="text-rose-500 font-bold">Membership Cessation Only</span>
              </div>
            </div>

            {/* Regular Savings */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 space-y-4">
              <div className="flex justify-between items-start">
                <div className="bg-indigo-50 text-indigo-600 p-2.5 rounded-2xl border border-indigo-100">
                  <Wallet size={22} />
                </div>
                <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-150 px-2 py-0.5 rounded-full uppercase tracking-widest font-mono">Regular Savings</span>
              </div>
              <div>
                <h3 className="text-2xl font-bold font-mono tracking-tight text-slate-850">
                  ₱{memberInfo.regularSavings.toLocaleString(undefined, {minimumFractionDigits: 2})}
                </h3>
                <p className="text-xs text-slate-500 mt-1">Your core liquid interest-bearing account. Deposits can be made at any time. Used for automated loan payments and self-service online transactions.</p>
              </div>
              <div className="border-t border-slate-100 pt-4 text-[10px] text-slate-400 flex justify-between font-mono">
                <span>Withdrawable:</span>
                <span className="text-emerald-600 font-bold">Yes (Instant Liquid)</span>
              </div>
            </div>

            {/* Time Deposits */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 space-y-4">
              <div className="flex justify-between items-start">
                <div className="bg-purple-50 text-purple-600 p-2.5 rounded-2xl border border-purple-100">
                  <TrendingUp size={22} />
                </div>
                <span className="text-[10px] font-bold text-purple-700 bg-purple-50 border border-purple-150 px-2 py-0.5 rounded-full uppercase tracking-widest font-mono">Time Deposits</span>
              </div>
              <div>
                <h3 className="text-2xl font-bold font-mono tracking-tight text-slate-850">
                  ₱{memberInfo.timeDeposits.toLocaleString(undefined, {minimumFractionDigits: 2})}
                </h3>
                <p className="text-xs text-slate-500 mt-1">High-interest fixed term deposits locked for predefined durations. Generates stable passive returns credited upon contract maturity cycles.</p>
              </div>
              <div className="border-t border-slate-100 pt-4 text-[10px] text-slate-400 flex justify-between font-mono">
                <span>Withdrawable:</span>
                <span className="text-amber-600 font-bold">Upon Contract Maturity</span>
              </div>
            </div>

          </div>

          {/* Interactive Balance Sheet */}
          <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6">
            <h3 className="font-bold text-slate-800 mb-4">Total Liquid Savings Visual Breakdown</h3>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[
                  { name: 'Regular Savings', Balance: memberInfo.regularSavings },
                  { name: 'Share Capital', Balance: memberInfo.shareCapital },
                  { name: 'Time Deposits', Balance: memberInfo.timeDeposits }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#1e293b' }} />
                  <Bar dataKey="Balance" fill="#4f46e5" radius={[10, 10, 0, 0]} maxBarSize={60} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================================
          TAB 3: MEMBER LOANS (APPLY & ELIGIBILITY CENTER)
          ======================================================================= */}
      {activeTab === 'member-loans' && (
        <div className="space-y-6 animate-fade-in" id="tab-member-loans">
          
          {/* Calculator & Application Form */}
          <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-bold text-slate-800 flex items-center gap-2 text-base">
                  <Calculator size={18} className="text-indigo-600" />
                  Loan Program Application & Amortization Calculator
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Select a loan product, enter borrowing parameters, and upload required supporting documents. Applications transition immediately to <strong>Pending Review</strong>.</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-blue-700 bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-xl self-start sm:self-auto">
                <QrCode size={14} className="text-blue-600" />
                <span>Looking to repay a loan? Use <strong>GCash QR Payment</strong> in sidebar</span>
              </div>
            </div>

            <form onSubmit={handleApplyLoan} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                
                {/* Select Loan Product Dropdown */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase font-mono mb-1.5">Select Loan Product</label>
                  <select
                    value={loanTypeId}
                    onChange={(e) => {
                      setLoanTypeId(e.target.value);
                      const selected = loanTypes.find(t => t.id === e.target.value);
                      if (selected && selected.maxDurationMonths) {
                        setLoanDuration(selected.maxDurationMonths.toString());
                      }
                    }}
                    className="block w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-850 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-semibold"
                  >
                    {loanTypes.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({(t.interestRate * 100)}% int. • Max ₱{(t.maxAmount || 0).toLocaleString()})
                      </option>
                    ))}
                  </select>
                </div>
                
                {/* Desired Amount */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase font-mono mb-1.5">Desired Loan Principal Amount (₱)</label>
                  <input
                    type="number"
                    required
                    value={loanAmount}
                    onChange={(e) => setLoanAmount(e.target.value)}
                    placeholder="e.g., 25000"
                    className="block w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-850 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs font-mono font-bold"
                  />
                  {selectedLoanTypeObj && (
                    <span className="text-[10px] text-slate-400 mt-1 block font-mono">
                      Product Limits: Min ₱{(selectedLoanTypeObj.minAmount || 0).toLocaleString()} • Max ₱{(selectedLoanTypeObj.maxAmount || 0).toLocaleString()}
                    </span>
                  )}
                </div>

                {/* Purpose */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase font-mono mb-1.5">Purpose of Loan Application</label>
                  <select
                    value={loanPurpose}
                    onChange={(e) => setLoanPurpose(e.target.value)}
                    className="block w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-850 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                  >
                    <option value="Personal Need">Personal Need</option>
                    <option value="Emergency Expense">Emergency Expense / Medical</option>
                    <option value="Business Expansion">Micro-Business Expansion</option>
                    <option value="Educational / Tuition">Educational / Tuition Fees</option>
                    <option value="Home Improvement">Home Improvement / Repair</option>
                    <option value="Appliance Purchase">Appliance / Vehicle Purchase</option>
                    <option value="Agricultural Inputs">Agricultural / Farm Inputs</option>
                  </select>
                </div>

                {/* Co-Maker Name */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase font-mono mb-1.5">Co-Maker Full Name (Optional)</label>
                  <input
                    type="text"
                    value={coMakerName}
                    onChange={(e) => setCoMakerName(e.target.value)}
                    placeholder="Full name of guarantor member"
                    className="block w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-850 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                  />
                </div>

                {/* Co-Maker Contact */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase font-mono mb-1.5">Co-Maker Contact Phone / Email</label>
                  <input
                    type="text"
                    value={coMakerContact}
                    onChange={(e) => setCoMakerContact(e.target.value)}
                    placeholder="Phone number or email"
                    className="block w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-850 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                  />
                </div>

              </div>

              {/* Live Amortization Computation Summary Box */}
              {selectedLoanTypeObj && loanAmount && Number(loanAmount) > 0 && (
                <div className="bg-emerald-50/60 p-4 rounded-2xl border border-emerald-200/80 space-y-2.5 font-mono text-xs">
                  <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">Live Amortization Computation Schedule</span>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-slate-700">
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase">Interest Rate</span>
                      <span className="font-bold text-slate-900">{(selectedLoanTypeObj.interestRate * 100)}% flat</span>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase">Total Borrowing Interest</span>
                      <span className="font-bold text-slate-900">
                        ₱{(Number(loanAmount) * selectedLoanTypeObj.interestRate * (Number(loanDuration) / 12)).toLocaleString(undefined, {minimumFractionDigits: 2})}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase">Total Repayable Balance</span>
                      <span className="font-bold text-emerald-800">
                        ₱{(Number(loanAmount) + (Number(loanAmount) * selectedLoanTypeObj.interestRate * (Number(loanDuration) / 12))).toLocaleString(undefined, {minimumFractionDigits: 2})}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase">Monthly Installment</span>
                      <span className="font-bold text-indigo-700 text-sm">
                        ₱{((Number(loanAmount) + (Number(loanAmount) * selectedLoanTypeObj.interestRate * (Number(loanDuration) / 12))) / Number(loanDuration)).toLocaleString(undefined, {minimumFractionDigits: 2})} / mo
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Required Documents Upload Section */}
              {selectedLoanTypeObj && (
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div>
                    <h4 className="font-bold text-slate-800 text-xs font-mono uppercase tracking-wide flex items-center gap-1.5">
                      <Paperclip size={14} className="text-indigo-600" />
                      Required Supporting Verification Documents ({selectedLoanTypeObj.name})
                    </h4>
                    <p className="text-[11px] text-slate-500">Please attach all required documents below. Your application cannot be submitted until all listed document requirements are attached.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(selectedLoanTypeObj.requiredDocuments || []).map((docType: string) => {
                      const attachedDoc = loanAppDocs.find(d => d.documentType === docType);
                      return (
                        <div key={docType} className={`p-4 rounded-2xl border transition-all text-xs space-y-2 ${
                          attachedDoc ? 'bg-emerald-50/50 border-emerald-200' : 'bg-slate-50 border-slate-200'
                        }`}>
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-slate-800 uppercase font-mono text-[11px]">
                              {docType.replace(/_/g, ' ')}
                            </span>
                            {attachedDoc ? (
                              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold font-mono bg-emerald-100 text-emerald-800 flex items-center gap-1">
                                <Check size={10} /> Attached
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold font-mono bg-amber-100 text-amber-800">
                                Required
                              </span>
                            )}
                          </div>

                          {attachedDoc ? (
                            <div className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-emerald-200 text-xs">
                              <div className="truncate max-w-[200px]">
                                <span className="font-medium text-slate-800 block truncate">{attachedDoc.fileName}</span>
                                <span className="text-[10px] text-slate-400 font-mono">{(attachedDoc.fileSize / 1024).toFixed(1)} KB</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRemoveLoanDoc(docType)}
                                className="text-rose-600 hover:text-rose-700 p-1 rounded hover:bg-rose-50 transition-all cursor-pointer"
                                title="Remove document"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ) : (
                            <label className="border-2 border-dashed border-slate-300 hover:border-indigo-400 bg-white p-3 rounded-xl flex flex-col items-center justify-center text-center cursor-pointer transition-all">
                              <Upload size={16} className="text-slate-400 mb-1" />
                              <span className="text-[11px] font-semibold text-indigo-600">Click to upload document</span>
                              <span className="text-[9px] text-slate-400 font-mono">PDF, PNG, JPG (Max 10MB)</span>
                              <input
                                type="file"
                                accept="image/*,.pdf"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) handleLoanDocUpload(docType, file);
                                }}
                              />
                            </label>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Submit Application Button */}
              <button
                type="submit"
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs tracking-wider uppercase rounded-xl transition-all shadow-md shadow-emerald-900/10 cursor-pointer flex items-center justify-center gap-2"
              >
                <Send size={15} />
                Submit Loan Application (Pending Review)
              </button>
            </form>
          </div>

          {/* Historic Loan Applications Tracker Ledger */}
          <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 space-y-4">
            <h3 className="font-bold text-slate-800 text-base">Member Loan Applications Ledger & Status Pipeline</h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-mono text-[10px] uppercase">
                    <th className="py-3 px-4">Application ID</th>
                    <th className="py-3 px-4">Loan Program</th>
                    <th className="py-3 px-4">Principal Requested</th>
                    <th className="py-3 px-4">Term</th>
                    <th className="py-3 px-4">Amortization / Month</th>
                    <th className="py-3 px-4">Application Status</th>
                    <th className="py-3 px-4">Staff Review Note</th>
                    <th className="py-3 px-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loanApplications.length > 0 ? (
                    loanApplications.map(a => (
                      <tr key={a.id} className="hover:bg-slate-50/50">
                        <td className="py-3.5 px-4 font-mono text-slate-500 text-[11px]">{a.id}</td>
                        <td className="py-3.5 px-4 text-slate-850 font-bold">{a.loanTypeName}</td>
                        <td className="py-3.5 px-4 font-mono text-slate-800 font-bold">₱{(a.amount || 0).toLocaleString()}</td>
                        <td className="py-3.5 px-4 font-mono text-slate-600">{a.durationMonths} months</td>
                        <td className="py-3.5 px-4 font-mono text-emerald-600 font-bold">₱{(a.monthlyAmortization || 0).toLocaleString()}</td>
                        <td className="py-3.5 px-4">
                          <LoanStatusBadge status={a.status} />
                        </td>
                        <td className="py-3.5 px-4 text-slate-500 truncate max-w-[180px]">{a.remarks || 'No notes yet.'}</td>
                        <td className="py-3.5 px-4 text-center">
                          <button
                            onClick={() => setSelectedAppForModal(a)}
                            className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-1 mx-auto"
                          >
                            <Eye size={12} /> View Details
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400 font-mono">No loan filings submitted yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* =======================================================================
          TAB: LOAN DISBURSEMENT RECEIPTS & PAYMENT SCHEDULE
          ======================================================================= */}
      {activeTab === 'member-loan-receipts' && (
        <div className="space-y-6 animate-fade-in" id="tab-member-loan-receipts">
          
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
            <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 opacity-10 pointer-events-none">
              <Receipt size={240} />
            </div>
            <div className="relative z-10 max-w-3xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono font-semibold border border-emerald-500/30">
                <Receipt size={14} />
                Permanent Audit Trail & Receipts Vault
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Loan Disbursement Receipts</h2>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                Access official cooperative release vouchers, GCash transaction reference numbers, downloadable PDF receipts, and complete amortization payment schedules for all disbursed loan proceeds.
              </p>
            </div>
          </div>

          {/* Quick Stats Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-bold tracking-wider font-mono uppercase text-slate-400 block mb-1">Total Loan Proceeds</span>
              <h3 className="text-2xl font-bold font-mono text-slate-900">
                ₱{activeLoans.reduce((sum, l) => sum + (l.principalAmount || 0), 0).toLocaleString(undefined, {minimumFractionDigits: 2})}
              </h3>
              <p className="text-[11px] text-slate-500 mt-1">Disbursed across {activeLoans.length} active contracts</p>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-bold tracking-wider font-mono uppercase text-slate-400 block mb-1">Official Receipts Issued</span>
              <h3 className="text-2xl font-bold font-mono text-emerald-600">
                {activeLoans.length} Vouchers
              </h3>
              <p className="text-[11px] text-slate-500 mt-1">Permanently archived on production DB</p>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-bold tracking-wider font-mono uppercase text-slate-400 block mb-1">Latest Release Method</span>
              <h3 className="text-2xl font-bold font-mono text-sky-600 truncate">
                {activeLoans.length > 0 ? (activeLoans[0].releaseMethod || 'GCash') : 'N/A'}
              </h3>
              <p className="text-[11px] text-slate-500 mt-1">Direct electronic credit</p>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-bold tracking-wider font-mono uppercase text-slate-400 block mb-1">Outstanding Loan Balance</span>
              <h3 className="text-2xl font-bold font-mono text-indigo-600">
                ₱{activeLoans.reduce((sum, l) => sum + (l.balance || 0), 0).toLocaleString(undefined, {minimumFractionDigits: 2})}
              </h3>
              <p className="text-[11px] text-slate-500 mt-1">Remaining principal + interest</p>
            </div>
          </div>

          {/* Search & Disbursement History Section */}
          <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                  <FileCheck className="text-emerald-600" size={18} />
                  My Disbursed Loans & Official Release Receipts
                </h3>
                <p className="text-xs text-slate-500">Select any released loan to inspect official receipts, GCash references, or repayment schedules.</p>
              </div>

              <div className="relative w-full sm:w-64">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search receipt #, loan ID..."
                  value={receiptSearch}
                  onChange={(e) => setReceiptSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            {/* List / Table of Receipts */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-mono text-[10px] uppercase font-bold bg-slate-50/80">
                    <th className="py-3.5 px-4">Receipt Number</th>
                    <th className="py-3.5 px-4">Loan Reference</th>
                    <th className="py-3.5 px-4">Product Name</th>
                    <th className="py-3.5 px-4">Amount Disbursed</th>
                    <th className="py-3.5 px-4">Release Method & Ref</th>
                    <th className="py-3.5 px-4">Release Date</th>
                    <th className="py-3.5 px-4">Loan Status</th>
                    <th className="py-3.5 px-4">Payment Progress</th>
                    <th className="py-3.5 px-4 text-center">Receipt & Schedule Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeLoans.length > 0 ? (
                    activeLoans
                      .filter(l => {
                        if (!receiptSearch) return true;
                        const term = receiptSearch.toLowerCase();
                        const gcashRef = (l.transactionReferenceNumber || '').toLowerCase();
                        const loanId = l.id.toLowerCase();
                        const typeName = (l.loanTypeName || '').toLowerCase();
                        return loanId.includes(term) || gcashRef.includes(term) || typeName.includes(term);
                      })
                      .map(loan => {
                        const matchingRc = receipts.find(r => r.loanId === loan.id || r.transactionId === loan.id);
                        const gcashRef = extractGcashRefNumber(matchingRc, loan);
                        const receiptNo = matchingRc?.receiptNumber || `OR-${loan.id.substring(0, 8).toUpperCase()}`;

                        return (
                          <tr key={loan.id} className="hover:bg-slate-50/80 transition-colors">
                            <td className="py-3.5 px-4 font-mono font-bold text-emerald-700">
                              <div className="flex items-center gap-1.5">
                                <Receipt size={14} className="text-emerald-600" />
                                <span>{receiptNo}</span>
                              </div>
                            </td>

                            <td className="py-3.5 px-4 font-mono text-slate-700 font-semibold">
                              #{loan.id}
                            </td>

                            <td className="py-3.5 px-4 font-bold text-slate-800">
                              {loan.loanTypeName}
                            </td>

                            <td className="py-3.5 px-4 font-mono font-bold text-emerald-600 text-sm">
                              ₱{loan.principalAmount.toLocaleString(undefined, {minimumFractionDigits: 2})}
                            </td>

                            <td className="py-3.5 px-4">
                              <div className="flex flex-col gap-1">
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold font-mono w-fit ${
                                  loan.releaseMethod === 'GCASH' 
                                    ? 'bg-sky-50 text-sky-700 border border-sky-200' 
                                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                }`}>
                                  {loan.releaseMethod === 'GCASH' && <QrCode size={11} />}
                                  {loan.releaseMethod || 'CASH'}
                                </span>
                                {gcashRef && (
                                  <span className="font-mono text-[10px] text-slate-600 font-bold bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 w-fit">
                                    Ref: {gcashRef}
                                  </span>
                                )}
                              </div>
                            </td>

                            <td className="py-3.5 px-4 font-mono text-slate-500">
                              {loan.disbursedAt ? new Date(loan.disbursedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : (loan.createdAt ? new Date(loan.createdAt).toLocaleDateString() : 'N/A')}
                            </td>
                            
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className={`px-2.5 py-1 rounded-full font-extrabold text-[10px] font-mono uppercase inline-block ${
                                loan.status === 'COMPLETED' ? 'bg-indigo-100 text-indigo-800' : 'bg-emerald-100 text-emerald-800'
                              }`}>
                                {loan.status || 'ACTIVE'}
                              </span>
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <div className="w-24 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                                <div 
                                  className="bg-emerald-500 h-full rounded-full"
                                  style={{ width: `${Math.min(100, Math.max(0, ((loan.principalAmount - (loan.balance || loan.principalAmount)) / loan.principalAmount) * 100))}%` }}
                                ></div>
                              </div>
                              <span className="text-[10px] text-slate-500 font-mono mt-1 block">
                                {Math.round(Math.min(100, Math.max(0, ((loan.principalAmount - (loan.balance || loan.principalAmount)) / loan.principalAmount) * 100)))}% Paid
                              </span>
                            </td>

                            <td className="py-3.5 px-4">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => openReceiptForLoan(loan)}
                                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold rounded-xl transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
                                  title="View official disbursement receipt, print, or download PDF"
                                >
                                  <Receipt size={13} />
                                  View Receipt
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setSelectedLoanForScheduleModal(loan)}
                                  className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-[11px] font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                                  title="Inspect complete monthly payment schedule & due dates"
                                >
                                  <Calendar size={13} />
                                  Statement & Amortization Schedule
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400 font-mono">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <Receipt size={32} className="text-slate-300" />
                          <p className="text-xs font-semibold">No disbursed loan receipts found for this account.</p>
                          <p className="text-[11px] text-slate-400">Once your loan application is approved and released by the cashier, official release vouchers will appear here.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* =======================================================================
          TAB 4: MEMBER DIVIDENDS
          ======================================================================= */}
      {activeTab === 'member-dividends' && (
        <div className="space-y-6 animate-fade-in" id="tab-member-dividends">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 flex items-center gap-5">
              <div className="bg-indigo-50 p-4 rounded-2xl text-indigo-600 border border-indigo-100">
                <Coins size={36} />
              </div>
              <div>
                <span className="text-[10px] font-bold tracking-widest text-slate-450 uppercase font-mono block">Aggregate Dividends Credited</span>
                <h3 className="text-3xl font-extrabold font-mono text-slate-800 tracking-tight mt-1">
                  ₱{memberInfo.dividendsEarned.toLocaleString(undefined, {minimumFractionDigits: 2})}
                </h3>
                <p className="text-xs text-slate-500 mt-1">Automatically credited to your Regular Savings account during distribution cycles.</p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 flex flex-col justify-center">
              <span className="text-xs font-mono text-indigo-600 uppercase tracking-widest font-semibold block mb-1">Cooperative Yield Rules</span>
              <p className="text-xs text-slate-600 leading-relaxed">
                Dividends are computed annually by dividing the allocated portion of net operational surplus by the aggregate share capital of active verified members. The bigger your <strong>Share Capital</strong> balance, the bigger your dividend yield shares.
              </p>
            </div>

          </div>

          <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6">
            <h3 className="font-bold text-slate-800 mb-4">My Annual Dividend Yield Statements</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-mono text-[10px] uppercase">
                    <th className="py-3 px-4">Statement Reference</th>
                    <th className="py-3 px-4">Financial Year</th>
                    <th className="py-3 px-4">Share Capital Snapshot</th>
                    <th className="py-3 px-4">Regular Savings Snapshot</th>
                    <th className="py-3 px-4">Dividend Credited Amount</th>
                    <th className="py-3 px-4">Disbursed Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dividends.length > 0 ? (
                    dividends.map(d => (
                      <tr key={d.id} className="hover:bg-slate-50/50">
                        <td className="py-3.5 px-4 font-mono text-slate-500">{d.id}</td>
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-800">{d.year}</td>
                        <td className="py-3.5 px-4 font-mono text-slate-600">₱{d.shareCapitalSnapshot.toLocaleString()}</td>
                        <td className="py-3.5 px-4 font-mono text-slate-600">₱{d.regularSavingsSnapshot.toLocaleString()}</td>
                        <td className="py-3.5 px-4 font-mono text-emerald-600 font-bold">₱{d.dividendAmount.toLocaleString()}</td>
                        <td className="py-3.5 px-4">
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold font-mono bg-emerald-50 border border-emerald-200 text-emerald-700">
                            {d.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-slate-400 font-mono">No dividend yields issued to this account yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* =======================================================================
          TAB 5: SAVINGS LEDGER
          ======================================================================= */}
      {activeTab === 'member-ledger' && (
        <div className="space-y-6 animate-fade-in" id="tab-member-ledger">
          <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <div>
                <h3 className="font-bold text-slate-800">Savings Account Transaction Ledger</h3>
                <p className="text-xs text-slate-500">Every cash deposit, loan release, loan payment, and dividend credit event is tracked on-ledger.</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-mono text-[10px] uppercase">
                    <th className="py-3 px-4">Reference ID</th>
                    <th className="py-3 px-4">Event Type</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Audit Memo / Description</th>
                    <th className="py-3 px-4">Authorized Operator</th>
                    <th className="py-3 px-4">Ledger Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {savingsData.transactions && savingsData.transactions.length > 0 ? (
                    savingsData.transactions.map((t: any) => (
                      <tr key={t.id} className="hover:bg-slate-50/50">
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-500">{t.id}</td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                            t.type === 'DEPOSIT' || t.type === 'DIVIDEND_CREDIT' || t.type === 'LOAN_RELEASE'
                              ? 'bg-emerald-50 border border-emerald-150 text-emerald-700'
                              : 'bg-rose-50 border border-rose-150 text-rose-700'
                          }`}>
                            {t.type}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-800 font-bold">
                          {t.type === 'DEPOSIT' || t.type === 'DIVIDEND_CREDIT' || t.type === 'LOAN_RELEASE' ? '+' : '-'}
                          ₱{t.amount.toLocaleString(undefined, {minimumFractionDigits: 2})}
                        </td>
                        <td className="py-3.5 px-4 text-slate-650">
                          <div>{t.description}</div>
                          {t.releaseMethod === 'GCASH' && (
                            <div className="text-[10px] text-blue-600 mt-1 font-mono font-bold bg-blue-50 inline-block px-1.5 py-0.5 rounded border border-blue-100">
                              GCash: {t.gcashNumber || 'N/A'} (Ref: {t.gcashRefNumber || 'N/A'})
                            </div>
                          )}
                          {t.releaseMethod === 'CASH' && (
                            <div className="text-[10px] text-emerald-600 mt-1 font-mono font-bold bg-emerald-50 inline-block px-1.5 py-0.5 rounded border border-emerald-100">
                              Method: CASH
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-slate-500 font-mono">{t.processedBy}</td>
                        <td className="py-3.5 px-4 text-slate-400 font-mono">{t.createdAt ? new Date(t.createdAt).toLocaleString() : 'N/A'}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-slate-400 font-mono">No transaction ledger entries found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================================
          TAB 6: INQUIRY CENTER
          ======================================================================= */}
      {activeTab === 'member-inquiries' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in" id="tab-member-inquiries">
          
          {/* List of inquiries & Submit form */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Submit Inquiry Box */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 space-y-4">
              <h3 className="font-bold text-slate-800">Submit Customer Inquiry</h3>
              <form onSubmit={handleInquirySubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase font-mono mb-1.5">Subject Heading</label>
                  <input
                    type="text"
                    required
                    value={inquirySubject}
                    onChange={(e) => setInquirySubject(e.target.value)}
                    placeholder="e.g., Question about Loan Interest"
                    className="block w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-850 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase font-mono mb-1.5">Detailed Inquiry Message</label>
                  <textarea
                    required
                    rows={4}
                    value={inquiryMessage}
                    onChange={(e) => setInquiryMessage(e.target.value)}
                    placeholder="Describe your inquiry or support issue completely..."
                    className="block w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-850 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-indigo-950/10 cursor-pointer"
                >
                  Send Inquiry to Staff
                </button>
              </form>
            </div>

            {/* Inquiries Thread List */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 space-y-4">
              <h3 className="font-bold text-slate-800">Support Inquiry Tickets</h3>
              <div className="space-y-2.5 max-h-[300px] overflow-y-auto scrollbar-thin">
                {inquiries.length > 0 ? (
                  inquiries.map(i => (
                    <button
                      key={i.id}
                      onClick={() => fetchInquiryDetails(i.id)}
                      className={`w-full text-left p-3.5 rounded-2xl border transition-all flex flex-col gap-1.5 cursor-pointer ${
                        activeInquiryId === i.id
                          ? 'bg-indigo-50 border-indigo-250 text-indigo-950'
                          : 'bg-slate-50/50 border-slate-200 text-slate-500 hover:border-indigo-500/20'
                      }`}
                    >
                      <div className="flex justify-between items-center w-full">
                        <span className="text-[10px] font-mono text-slate-400 font-bold">{i.id}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold font-mono ${
                          i.status === 'RESOLVED'
                            ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                            : i.status === 'IN_PROGRESS'
                            ? 'bg-blue-50 border border-blue-200 text-blue-700'
                            : 'bg-amber-50 border border-amber-200 text-amber-700'
                        }`}>
                          {i.status}
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-800 text-xs truncate w-full">{i.subject}</h4>
                      <span className="text-[10px] text-slate-400 font-mono block">
                        Filed: {i.createdAt ? new Date(i.createdAt).toLocaleDateString() : 'N/A'}
                      </span>
                    </button>
                  ))
                ) : (
                  <div className="text-center text-slate-400 text-xs font-mono py-8">
                    No support tickets filed yet.
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Interactive Chat/Replies Thread */}
          <div className="lg:col-span-2">
            {activeInquiryId && activeInquiryDetails ? (
              <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 h-full flex flex-col justify-between space-y-4">
                
                {/* Thread Header */}
                <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-slate-800 text-sm">{activeInquiryDetails.inquiry.subject}</h3>
                    <p className="text-[11px] text-slate-400 font-mono mt-0.5">Ticket ID: {activeInquiryDetails.inquiry.id}</p>
                  </div>
                  {activeInquiryDetails.inquiry.status !== 'RESOLVED' && (
                    <button
                      onClick={() => handleInquiryResolve(activeInquiryDetails.inquiry.id)}
                      className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider font-mono bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 rounded-lg transition-all cursor-pointer"
                    >
                      Resolve & Close Ticket
                    </button>
                  )}
                </div>

                {/* Messages Panel */}
                <div className="flex-1 overflow-y-auto max-h-[400px] p-2 space-y-3 scrollbar-thin">
                  
                  {/* Original Inquiry Message */}
                  <div className="flex gap-3 items-start">
                    <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center font-bold text-xs text-indigo-700 flex-shrink-0">
                      ME
                    </div>
                    <div className="bg-indigo-50/40 p-3.5 rounded-2xl border border-indigo-100 space-y-1.5 max-w-[85%]">
                      <p className="text-xs text-slate-800 leading-relaxed">{activeInquiryDetails.inquiry.message}</p>
                      <span className="text-[9px] text-slate-400 font-mono block">
                        {new Date(activeInquiryDetails.inquiry.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Replies Map */}
                  {activeInquiryDetails.replies.map((rep: any) => {
                    const isStaff = rep.senderRole === 'STAFF' || rep.senderRole === 'ADMIN';
                    return (
                      <div key={rep.id} className={`flex gap-3 items-start ${isStaff ? 'flex-row-reverse' : ''}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                          isStaff ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-750'
                        }`}>
                          {isStaff ? 'ST' : 'ME'}
                        </div>
                        <div className={`p-3.5 rounded-2xl border space-y-1.5 max-w-[85%] ${
                          isStaff 
                            ? 'bg-slate-50 border-slate-200 text-slate-800' 
                            : 'bg-indigo-50/40 border-indigo-100 text-slate-800'
                        }`}>
                          <span className="text-[9px] font-bold text-indigo-600 uppercase tracking-widest font-mono block">
                            {rep.senderName} ({rep.senderRole})
                          </span>
                          <p className="text-xs leading-relaxed">{rep.message}</p>
                          <span className="text-[9px] text-slate-400 font-mono block">
                            {new Date(rep.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    );
                  })}

                </div>

                {/* Reply Form */}
                {activeInquiryDetails.inquiry.status !== 'RESOLVED' ? (
                  <form onSubmit={handleReplySubmit} className="flex gap-2 border-t border-slate-100 pt-3">
                    <input
                      type="text"
                      required
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Type your message reply to support staff..."
                      className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-850 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                    />
                    <button
                      type="submit"
                      className="px-4 bg-indigo-600 hover:bg-indigo-700 rounded-xl text-white flex items-center justify-center transition-all cursor-pointer"
                    >
                      <Send size={14} />
                    </button>
                  </form>
                ) : (
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-205 text-center text-slate-400 text-xs font-mono py-4">
                    This inquiry support ticket is closed and resolved.
                  </div>
                )}

              </div>
            ) : (
              <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 h-full flex flex-col justify-center items-center text-slate-500 text-center py-24">
                <MessageSquare size={36} className="text-slate-350 mb-2.5" />
                <h4 className="font-bold text-slate-700">Inquiry Conversation Threads</h4>
                <p className="text-xs max-w-sm mt-1 text-slate-400">Select an active inquiry ticket on the left pane to view conversation threads and reply history.</p>
              </div>
            )}
          </div>

        </div>
      )}

      {/* =======================================================================
          TAB 7: MEMBER PROFILE
          ======================================================================= */}
      {activeTab === 'member-profile' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in" id="tab-member-profile">
          
          {/* Profile Card */}
          <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 space-y-4 md:col-span-1">
            <div className="text-center space-y-3 py-4">
              <div className="relative group w-24 h-24 mx-auto">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="Preview"
                    className="w-24 h-24 rounded-full object-cover border-2 border-amber-500 shadow-md mx-auto"
                  />
                ) : memberInfo.avatarUrl ? (
                  <img
                    src={memberInfo.avatarUrl}
                    alt={memberInfo.fullName}
                    className="w-24 h-24 rounded-full object-cover border-2 border-indigo-200 shadow-md mx-auto"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-indigo-50 border-2 border-indigo-100 flex items-center justify-center text-indigo-600 font-extrabold text-3xl uppercase font-mono shadow-sm mx-auto">
                    {(memberInfo.fullName || '').substring(0, 2) || 'MB'}
                  </div>
                )}

                <label
                  htmlFor="member-avatar-upload"
                  className="absolute bottom-0 right-0 p-2 bg-indigo-600 text-white rounded-full shadow-md hover:bg-indigo-700 transition-all cursor-pointer"
                  title="Upload / Change Profile Picture"
                >
                  <Upload size={14} />
                  <input
                    id="member-avatar-upload"
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    className="hidden"
                    onChange={handleAvatarFileSelect}
                    disabled={avatarUploading}
                  />
                </label>
              </div>

              {avatarPreview ? (
                <div className="space-y-2 pt-1">
                  <span className="text-[10px] font-bold font-mono text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 inline-block">
                    Image Preview Ready
                  </span>
                  <div className="flex justify-center gap-2">
                    <button
                      type="button"
                      onClick={handleSaveAvatar}
                      disabled={avatarUploading}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition-all shadow-sm flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <Check size={13} />
                      {avatarUploading ? 'Saving...' : 'Save Photo'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAvatarPreview(null)}
                      disabled={avatarUploading}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-all cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : memberInfo.avatarUrl ? (
                <div className="flex justify-center gap-2 pt-1">
                  <label
                    htmlFor="member-avatar-upload"
                    className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-[11px] font-semibold rounded-xl transition-all cursor-pointer"
                  >
                    Replace Photo
                  </label>
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    disabled={avatarUploading}
                    className="px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-semibold rounded-xl transition-all cursor-pointer flex items-center gap-1"
                  >
                    <Trash2 size={12} />
                    Remove
                  </button>
                </div>
              ) : (
                <p className="text-[11px] text-slate-400">Upload profile photo (JPG, PNG, WebP)</p>
              )}

              <div>
                <h3 className="font-bold text-slate-800 text-base">{memberInfo.fullName || 'Member'}</h3>
                <p className="text-xs text-slate-500 mt-1">Cooperative Regular Member</p>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-3 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-slate-400">System ID:</span>
                <span className="text-slate-700 font-semibold text-right">{memberInfo.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Email:</span>
                <span className="text-slate-700 font-semibold text-right truncate max-w-[150px]">{memberInfo.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Phone:</span>
                <span className="text-slate-700 font-semibold text-right">{memberInfo.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Joined On:</span>
                <span className="text-slate-700 font-semibold text-right">{new Date(memberInfo.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Status Code:</span>
                <span className="text-emerald-600 font-bold uppercase text-right">{memberInfo.status}</span>
              </div>
            </div>
          </div>

          {/* Change Security password box */}
          <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 space-y-4 md:col-span-2">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Lock size={18} className="text-indigo-600" />
              Change Security Password
            </h3>
            <p className="text-xs text-slate-500">Update your account credentials to maintain secure transactions access.</p>

            <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase font-mono mb-1.5">Current Password</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="block w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-850 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase font-mono mb-1.5">New Security Password</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="block w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-850 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                  placeholder="Create new strong password"
                />
              </div>

              <button
                type="submit"
                className="py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-indigo-950/10 cursor-pointer"
              >
                Commit Password Update
              </button>
            </form>
          </div>

          {/* MEMBER PERSONAL GCASH PAYOUT INFORMATION CARD */}
          <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 space-y-5 md:col-span-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100">
                  <Wallet className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">My Personal GCash Payout Info</h3>
                  <p className="text-xs text-slate-500">For Loan Disbursements, Dividends & Refunds</p>
                </div>
              </div>
              <span className="text-xs font-bold px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full font-mono">Payout Details</span>
            </div>

            <div className="p-3.5 bg-blue-50/80 border border-blue-200/80 rounded-2xl text-xs text-blue-900 space-y-1">
              <span className="font-bold flex items-center gap-1.5 text-[11px] uppercase font-mono text-blue-800">
                <Shield className="w-4 h-4 text-blue-600" />
                Cooperative Payout Purpose
              </span>
              <p className="text-[11px] leading-relaxed text-blue-950">
                Your uploaded GCash QR code and saved account details are used only when the cooperative sends money to you (Loan Disbursements, Dividend Yields, Savings Withdrawals & Refunds).
              </p>
            </div>

            <form onSubmit={handleSaveMemberGcash} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    GCash Account Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. JUAN DELA CRUZ"
                    value={memberGcashName}
                    onChange={(e) => setMemberGcashName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 transition-all font-medium uppercase"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    GCash Mobile Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 09171234567"
                    value={memberGcashNum}
                    onChange={(e) => setMemberGcashNum(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-emerald-500 transition-all font-mono font-bold"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSavingMemberGcash}
                  className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
                >
                  <Check className="w-4 h-4" />
                  {isSavingMemberGcash ? 'Saving Payout Info...' : 'Save GCash Payout Information'}
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Personal GCash QR Code Image
                </label>
                
                {memberGcashQr ? (
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-center space-y-3">
                    <div className="relative inline-block bg-white p-3 rounded-xl border border-slate-200 shadow-xs max-w-[180px]">
                      <img
                        src={memberGcashQr}
                        alt="Personal GCash QR Code"
                        className="w-full h-auto rounded-lg object-contain mx-auto max-h-[160px]"
                      />
                      <button
                        type="button"
                        onClick={() => setQrZoomModal(memberGcashQr)}
                        className="absolute top-1 right-1 p-1 bg-slate-900/70 text-white rounded-lg hover:bg-slate-900 transition-all cursor-pointer"
                        title="Zoom / Fullscreen Preview"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex justify-center gap-2">
                      <label className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1">
                        <Upload className="w-3.5 h-3.5" />
                        Replace QR
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/jpg,image/webp"
                          className="hidden"
                          onChange={handleMemberQrFileUpload}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={handleRemoveMemberQr}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" />
                        Remove QR
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-slate-200 hover:border-emerald-400 bg-slate-50 hover:bg-white rounded-2xl p-6 text-center transition-all">
                    <label className="cursor-pointer block space-y-2">
                      <QrCode className="w-10 h-10 text-slate-400 mx-auto" />
                      <span className="text-xs font-semibold text-emerald-700 block">Click to upload personal GCash QR Code</span>
                      <span className="text-[10px] text-slate-400 block font-mono">PNG, JPG, JPEG, WebP (Max 15 MB)</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/jpg,image/webp"
                        className="hidden"
                        onChange={handleMemberQrFileUpload}
                      />
                    </label>
                  </div>
                )}
              </div>
            </form>
          </div>

          {/* Document Upload & Verification Section */}
          <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 space-y-4 md:col-span-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <FileText size={18} className="text-indigo-600" />
                  Member Documents & Verification Attachments
                </h3>
                <p className="text-xs text-slate-500 mt-1">Upload Government ID, Income Proof, Billing Statements, and Loan Attachments for verification.</p>
              </div>
              <span className="text-xs font-mono px-3 py-1 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full w-fit">
                {documents.length} File(s) Uploaded
              </span>
            </div>

            {/* Document Upload Form */}
            <form onSubmit={handleDocumentUploadSubmit} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase font-mono mb-1">Document Category</label>
                  <select
                    value={uploadCategory}
                    onChange={(e: any) => setUploadCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-800 text-xs focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="GOV_ID">Government ID</option>
                    <option value="SELFIE">Selfie Photo with ID</option>
                    <option value="INCOME_PROOF">Proof of Income / Payslip</option>
                    <option value="BILLING">Proof of Billing</option>
                    <option value="LOAN_AGREEMENT">Loan Application Attachment</option>
                    <option value="OTHER">Other Requirement Document</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase font-mono mb-1">Select File (PDF / Image)</label>
                  <div className="flex items-center gap-2">
                    <label className="flex-1 px-3 py-2 bg-white border border-dashed border-slate-300 hover:border-indigo-400 rounded-xl text-xs text-slate-600 flex items-center gap-2 cursor-pointer transition-all">
                      <Upload size={14} className="text-indigo-600" />
                      <span className="truncate">{uploadFileName || 'Choose or drag file here...'}</span>
                      <input type="file" accept="image/*,application/pdf" onChange={handleFileChange} className="hidden" />
                    </label>
                    <button
                      type="submit"
                      disabled={uploading || !uploadFileData}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-all shadow-sm cursor-pointer whitespace-nowrap flex items-center gap-1.5"
                    >
                      <Paperclip size={14} />
                      {uploading ? 'Uploading...' : 'Upload Document'}
                    </button>
                  </div>
                </div>
              </div>
            </form>

            {/* Documents List Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 text-[10px] uppercase font-mono bg-slate-50/50">
                    <th className="p-3">File Name</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Uploaded / Updated</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {documents.length > 0 ? (
                    documents.map((doc: any) => {
                      const isPdf = doc.fileType === 'application/pdf' || doc.fileDataUrl?.startsWith('data:application/pdf') || doc.fileName?.endsWith('.pdf');
                      const isApprovedMember = memberInfo?.status === 'ACTIVE';
                      const isReadOnly = isApprovedMember && !memberInfo?.additionalRequirementsRequested;
                      const categoryLabels: Record<string, string> = {
                        GOV_ID: 'Government ID',
                        SELFIE: 'Selfie Verification',
                        INCOME_PROOF: 'Proof of Income',
                        BILLING: 'Proof of Billing',
                        LOAN_AGREEMENT: 'Loan Attachment',
                        OTHER: 'Other Document'
                      };
                      return (
                        <tr key={doc.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="p-3 font-semibold text-slate-800">
                            <div className="flex items-center gap-2">
                              <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
                                <FileText size={16} />
                              </div>
                              <div>
                                <span className="block font-bold text-slate-800 text-xs">{doc.fileName}</span>
                                {doc.fileSize && (
                                  <span className="text-[10px] text-slate-400 font-mono">{(doc.fileSize / 1024).toFixed(1)} KB</span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="p-3 text-slate-700 font-semibold font-mono text-[11px]">
                            <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md border border-slate-200">
                              {categoryLabels[doc.documentCategory] || doc.documentCategory || 'OTHER'}
                            </span>
                          </td>
                          <td className="p-3 text-slate-500 font-mono text-[11px]">
                            <div>
                              <span>{doc.uploadedAt ? new Date(doc.uploadedAt).toLocaleDateString() : 'N/A'}</span>
                              {doc.updatedAt && doc.updatedAt !== doc.uploadedAt && (
                                <span className="text-[9px] text-indigo-600 block">Updated: {new Date(doc.updatedAt).toLocaleDateString()}</span>
                              )}
                            </div>
                          </td>
                          <td className="p-3">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                              doc.status === 'VERIFIED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}>
                              {doc.status || 'PENDING'}
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* View Button */}
                              <button
                                type="button"
                                onClick={() => setPreviewDoc({
                                  title: categoryLabels[doc.documentCategory] || doc.documentCategory,
                                  category: doc.documentCategory,
                                  fileName: doc.fileName,
                                  fileType: isPdf ? 'application/pdf' : 'image/jpeg',
                                  fileDataUrl: doc.fileDataUrl,
                                  uploadedAt: doc.uploadedAt,
                                  updatedAt: doc.updatedAt
                                })}
                                className="p-1.5 text-indigo-600 hover:bg-indigo-50 border border-indigo-100 rounded-lg inline-flex items-center gap-1 transition-all cursor-pointer text-xs font-semibold"
                                title="View / Preview File"
                              >
                                <Eye size={14} /> View
                              </button>

                              {/* Download Button */}
                              <a
                                href={doc.fileDataUrl}
                                download={doc.fileName}
                                className="p-1.5 text-slate-700 hover:bg-slate-100 border border-slate-200 rounded-lg inline-flex items-center gap-1 transition-all text-xs font-semibold"
                                title="Download File"
                              >
                                <Download size={14} />
                              </a>

                              {/* Replace / Edit Button */}
                              {(!isReadOnly) ? (
                                <label
                                  className="p-1.5 text-amber-700 hover:bg-amber-50 border border-amber-200 rounded-lg inline-flex items-center gap-1 transition-all cursor-pointer text-xs font-semibold"
                                  title="Replace / Edit Document File"
                                >
                                  <RefreshCw size={14} />
                                  <span className="hidden sm:inline">Replace</span>
                                  <input
                                    type="file"
                                    accept="image/*,application/pdf"
                                    className="hidden"
                                    onChange={(e: any) => {
                                      if (e.target.files && e.target.files[0]) {
                                        handleReplaceDocument(doc.id, e.target.files[0], doc.documentCategory);
                                      }
                                    }}
                                  />
                                </label>
                              ) : (
                                <span className="p-1.5 text-slate-400 bg-slate-50 border border-slate-200 rounded-lg inline-flex items-center gap-1 text-[10px] font-mono" title="Document is locked because membership is active and verified">
                                  <Lock size={12} /> Locked
                                </span>
                              )}

                              {/* Delete Button */}
                              {!isReadOnly && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteDocument(doc.id)}
                                  className="p-1.5 text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg inline-flex items-center gap-1 transition-all cursor-pointer"
                                  title="Delete Document"
                                >
                                  <Trash2 size={14} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-slate-400 font-mono text-xs">
                        No member verification documents uploaded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

          </div>

        </div>
      )}

      {/* =======================================================================
          TAB 8: MEMBER NOTIFICATIONS
          ======================================================================= */}
      {activeTab === 'member-notifications' && (
        <div className="space-y-6 animate-fade-in" id="tab-member-notifications">
          
          <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                  <Bell size={20} className="text-indigo-600" />
                  Notifications & Member In-App Inbox
                </h3>
                <p className="text-xs text-slate-500 mt-1">Real-time alerts regarding loan due dates, SMS reminders, savings deposit confirmations, and dividends.</p>
              </div>
              <button
                onClick={() => markNotificationRead()}
                className="px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-150 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 w-fit"
              >
                <CheckCircle2 size={14} />
                Mark All as Read
              </button>
            </div>

            {/* Notification items list */}
            <div className="divide-y divide-slate-100 mt-4">
              {notifications.length > 0 ? (
                notifications.map((n: any) => (
                  <div
                    key={n.id}
                    onClick={() => !n.isRead && markNotificationRead(n.id)}
                    className={`p-4 rounded-2xl my-2 transition-all cursor-pointer flex items-start gap-3.5 border ${
                      !n.isRead ? 'bg-indigo-50/50 border-indigo-150 shadow-xs' : 'bg-white border-slate-150'
                    }`}
                  >
                    <div className={`p-2.5 rounded-xl flex-shrink-0 ${!n.isRead ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                      <Bell size={16} />
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <h4 className={`text-xs font-bold ${!n.isRead ? 'text-indigo-900' : 'text-slate-800'}`}>{n.title}</h4>
                        <span className="text-[10px] text-slate-400 font-mono">{new Date(n.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{n.message}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-16 text-slate-400 font-mono text-xs space-y-2">
                  <Bell size={32} className="mx-auto text-slate-300" />
                  <p>Your notification inbox is clear. No unread alerts!</p>
                </div>
              )}
            </div>
          </div>

        </div>
      )}

      {/* Loan Application Details Inspector Modal */}
      {selectedAppForModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-slate-200 space-y-6 animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-bold text-indigo-600 font-mono uppercase tracking-widest block">Application Inspection #{selectedAppForModal.id}</span>
                <h3 className="text-lg font-bold text-slate-800">{selectedAppForModal.loanTypeName} Filing Details</h3>
              </div>
              <button
                onClick={() => setSelectedAppForModal(null)}
                className="p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Status Steps Pipeline */}
            <LoanWorkflowStepper 
              status={selectedAppForModal.status} 
              updatedAt={selectedAppForModal.updatedAt || selectedAppForModal.createdAt} 
              remarks={selectedAppForModal.remarks} 
              loanAmount={selectedAppForModal.amount} 
            />

            {/* Application Overview Details */}
            <div className="grid grid-cols-2 gap-4 text-xs font-mono bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <div>
                <span className="text-[10px] text-slate-400 block uppercase">Requested Principal</span>
                <span className="font-bold text-slate-800 text-sm">₱{(selectedAppForModal.amount || 0).toLocaleString()}</span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 block uppercase">Monthly Amortization</span>
                <span className="font-bold text-emerald-600 text-sm">₱{(selectedAppForModal.monthlyAmortization || 0).toLocaleString()}</span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 block uppercase">Repayment Duration</span>
                <span className="font-semibold text-slate-800">{selectedAppForModal.durationMonths} Months</span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 block uppercase">Filing Date</span>
                <span className="font-semibold text-slate-800">{new Date(selectedAppForModal.createdAt).toLocaleDateString()}</span>
              </div>

              <div className="col-span-2">
                <span className="text-[10px] text-slate-400 block uppercase">Stated Loan Purpose</span>
                <span className="font-medium text-slate-800">{selectedAppForModal.purpose || 'Personal / General Use'}</span>
              </div>

              {selectedAppForModal.coMakerName && (
                <div className="col-span-2">
                  <span className="text-[10px] text-slate-400 block uppercase">Co-Maker / Guarantor</span>
                  <span className="font-medium text-slate-800">{selectedAppForModal.coMakerName} ({selectedAppForModal.coMakerContact || 'No phone'})</span>
                </div>
              )}

              {selectedAppForModal.collateralDescription && (
                <div className="col-span-2">
                  <span className="text-[10px] text-slate-400 block uppercase">Collateral Reference</span>
                  <span className="font-medium text-slate-800">{selectedAppForModal.collateralDescription}</span>
                </div>
              )}
            </div>

            {/* Attached Verification Documents List */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-slate-400 font-mono uppercase block">Uploaded Verification Documents ({selectedAppForModal.documents?.length || 0})</span>
              {selectedAppForModal.documents && selectedAppForModal.documents.length > 0 ? (
                <div className="space-y-2">
                  {selectedAppForModal.documents.map((doc: any, i: number) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                      <div className="flex items-center gap-2">
                        <FileText size={16} className="text-indigo-600" />
                        <div>
                          <span className="font-bold text-slate-800 block">{doc.fileName || doc.documentType}</span>
                          <span className="text-[10px] text-slate-400 font-mono uppercase">{doc.documentType}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold font-mono ${
                          doc.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : doc.status === 'REJECTED' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {doc.status || 'PENDING'}
                        </span>
                        {doc.fileDataUrl && (
                          <a
                            href={doc.fileDataUrl}
                            download={doc.fileName || 'Document.pdf'}
                            className="p-1 text-indigo-600 hover:bg-indigo-50 rounded transition-all"
                            title="Download Document"
                          >
                            <Download size={14} />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 font-mono italic">No supporting documents attached to this application record.</p>
              )}
            </div>

            {/* Staff / Admin Remarks */}
            {selectedAppForModal.remarks && (
              <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl text-xs space-y-1">
                <span className="font-bold text-amber-900 font-mono text-[10px] uppercase block">Staff Reviewer Remarks</span>
                <p className="text-amber-800">{selectedAppForModal.remarks}</p>
              </div>
            )}

            {/* Resubmit Missing Documents */}
            {selectedAppForModal.status === 'REVISION_REQUESTED' && selectedAppForModal.requestedAdditionalDocuments && (
              <div className="bg-orange-50 border border-orange-200 p-4 rounded-2xl space-y-4">
                <div>
                  <h4 className="font-bold text-orange-900 text-xs font-mono uppercase">Upload Requested Documents</h4>
                  <p className="text-[11px] text-orange-800">Please provide the following additional documents requested by the credit committee.</p>
                </div>

                <div className="space-y-3">
                  {selectedAppForModal.requestedAdditionalDocuments.map((docType: string) => {
                    const attachedDoc = missingLoanDocs.find(d => d.documentType === docType);
                    return (
                      <div key={docType} className={`p-3 rounded-xl border transition-all text-xs flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                        attachedDoc ? 'bg-white border-emerald-200' : 'bg-white border-orange-200'
                      }`}>
                        <span className="font-bold text-slate-800 uppercase font-mono text-[11px]">
                          {docType.replace(/_/g, ' ')}
                        </span>
                        
                        {attachedDoc ? (
                          <div className="flex items-center gap-3">
                            <span className="truncate max-w-[150px] font-medium text-slate-600">{attachedDoc.fileName}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveMissingLoanDoc(docType)}
                              className="text-rose-600 hover:text-rose-700 text-[10px] font-bold uppercase font-mono px-2 py-1 bg-rose-50 rounded cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        ) : (
                          <label className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg cursor-pointer transition-all border border-indigo-100 text-[11px] font-bold">
                            <Upload size={14} /> Attach File
                            <input
                              type="file"
                              accept="image/*,.pdf"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleMissingLoanDocUpload(docType, file);
                              }}
                            />
                          </label>
                        )}
                      </div>
                    );
                  })}
                </div>
                
                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => handleResubmitLoan(selectedAppForModal.id)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-sm"
                  >
                    Submit Missing Documents
                  </button>
                </div>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedAppForModal(null)}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold font-mono uppercase rounded-xl transition-all cursor-pointer"
              >
                Close Inspection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================================
          PAYMENT SCHEDULE / LEDGER MODAL FOR MEMBERS
          ======================================================================= */}
      {selectedLoanForScheduleModal && (
        <LoanPaymentHistoryModal
          loan={selectedLoanForScheduleModal}
          token={token}
          cooperativeName={cooperativeName}
          onClose={() => setSelectedLoanForScheduleModal(null)}
          onViewReceipt={(receiptNoOrId) => openReceiptForLoan({ id: receiptNoOrId })}
        />
      )}

      {/* =======================================================================
          GCASH LOAN PAYMENT MODAL FOR MEMBERS
          ======================================================================= */}
      {selectedLoanForPayModal && (
        <LoanPaymentModal
          loan={selectedLoanForPayModal}
          token={token}
          cooperativeName={cooperativeName}
          onClose={() => setSelectedLoanForPayModal(null)}
          onSuccess={(msg) => {
            triggerMessage(msg);
            fetchData();
          }}
        />
      )}

      {/* Official Receipt Modal Rendered for Member */}
      {selectedReceiptForModal && (
        <OfficialReceiptModal
          receipt={selectedReceiptForModal}
          settings={{
            orPrefix: 'OR-',
            orNextNumber: 1001,
            numberPadding: 6,
            headerTitle: cooperativeName || 'Credit & Development Cooperative',
            address: 'Cooperative Main Office, City Hall Complex',
            tin: '123-456-789-000',
            cdaRegNo: 'CDA-REG-2024-9918',
            contactPhone: '+63 917 123 4567',
            contactEmail: 'info@coop.org.ph',
            logoUrl: '',
            footerNote: 'Official Release Receipt / Cashier Voucher. Thank you for your continued patronage.',
            authorizedSignatoryName: 'Head Cashier / Disbursing Officer',
            authorizedSignatoryTitle: 'Authorized Cashier & Finance Officer'
          }}
          userRole="MEMBER"
          onClose={() => setSelectedReceiptForModal(null)}
          onRefresh={fetchData}
          onRecordPrint={async (receiptId, action) => {
            try {
              await fetch(`/api/receipts/${receiptId}/print`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ action })
              });
            } catch (err) {
              console.error('Failed to log print action:', err);
            }
          }}
        />
      )}

      {/* Document Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <FileText className="text-indigo-400 shrink-0" size={20} />
                <div className="truncate">
                  <h3 className="font-bold text-sm text-white truncate">{previewDoc.fileName}</h3>
                  <span className="text-[10px] font-mono text-indigo-300 uppercase block">
                    {previewDoc.category} • Uploaded: {previewDoc.uploadedAt ? new Date(previewDoc.uploadedAt).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!(previewDoc.fileType?.includes('pdf') || previewDoc.fileDataUrl?.startsWith('data:application/pdf') || previewDoc.fileName?.endsWith('.pdf')) && (
                  <div className="flex items-center bg-slate-800 rounded-xl p-1 gap-1 border border-slate-700">
                    <button
                      type="button"
                      onClick={() => setPreviewZoom(prev => Math.max(0.5, prev - 0.25))}
                      className="p-1 text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition-all cursor-pointer"
                      title="Zoom Out"
                    >
                      <ZoomOut size={14} />
                    </button>
                    <span className="text-[10px] font-mono text-slate-300 px-1 font-bold">{Math.round(previewZoom * 100)}%</span>
                    <button
                      type="button"
                      onClick={() => setPreviewZoom(prev => Math.min(3, prev + 0.25))}
                      className="p-1 text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition-all cursor-pointer"
                      title="Zoom In"
                    >
                      <ZoomIn size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewZoom(1)}
                      className="p-1 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-all text-[10px] font-mono cursor-pointer"
                      title="Reset Zoom"
                    >
                      Reset
                    </button>
                  </div>
                )}

                <a
                  href={previewDoc.fileDataUrl}
                  download={previewDoc.fileName}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-sm"
                >
                  <Download size={14} /> Download
                </a>

                <button
                  type="button"
                  onClick={() => { setPreviewDoc(null); setPreviewZoom(1); }}
                  className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all cursor-pointer ml-2"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-auto flex-1 bg-slate-950 flex items-center justify-center min-h-[400px]">
              {previewDoc.fileType?.includes('pdf') || previewDoc.fileDataUrl?.startsWith('data:application/pdf') || previewDoc.fileName?.endsWith('.pdf') ? (
                <div className="w-full h-full min-h-[500px] flex flex-col items-center justify-center space-y-4">
                  <iframe
                    src={previewDoc.fileDataUrl}
                    className="w-full h-[65vh] rounded-2xl border border-slate-800 bg-white"
                    title={previewDoc.fileName}
                  />
                  <p className="text-xs text-slate-400 font-mono flex items-center gap-2">
                    <FileText size={14} className="text-indigo-400" />
                    If PDF preview does not display inline in your browser,
                    <a href={previewDoc.fileDataUrl} download={previewDoc.fileName} className="text-indigo-400 underline font-bold">click here to download PDF file directly</a>.
                  </p>
                </div>
              ) : (
                <div className="overflow-auto max-w-full max-h-full flex items-center justify-center p-4">
                  <img
                    src={previewDoc.fileDataUrl}
                    alt={previewDoc.fileName}
                    style={{ transform: `scale(${previewZoom})`, transformOrigin: 'center center' }}
                    className="max-h-[70vh] max-w-full object-contain rounded-xl shadow-2xl transition-transform duration-200"
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* QR Code Zoom Preview Modal */}
      {qrZoomModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-in" onClick={() => setQrZoomModal(null)}>
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl relative" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setQrZoomModal(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <QrCode className="w-4 h-4 text-emerald-600" />
              Personal GCash QR Code
            </h4>
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <img src={qrZoomModal} alt="GCash QR Code Zoomed" className="w-full h-auto rounded-xl max-h-[350px] object-contain mx-auto" />
            </div>
            <p className="text-[11px] text-slate-500 text-center">Scan or save this QR code for cooperative loan payouts & dividend distributions.</p>
          </div>
        </div>
      )}

    </div>
  );
}
