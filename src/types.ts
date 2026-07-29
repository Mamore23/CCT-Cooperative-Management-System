/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// User Roles
export type Role = 'ADMIN' | 'STAFF' | 'MEMBER';

// Member Statuses
export type MemberStatus = 'PENDING' | 'UNDER_REVIEW' | 'REVISION_REQUESTED' | 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED' | 'REJECTED';

// Loan Statuses
export type LoanStatus = 'PENDING_REVIEW' | 'UNDER_REVIEW' | 'REVISION_REQUESTED' | 'APPROVED' | 'WAITING_FOR_RELEASE' | 'DISBURSED' | 'RELEASED' | 'PAID' | 'COMPLETED' | 'REJECTED';

// Transaction Types
export type TransactionType = 'DEPOSIT' | 'WITHDRAWAL' | 'LOAN_RELEASE' | 'LOAN_PAYMENT' | 'DIVIDEND_CREDIT';

// Inquiry Statuses
export type InquiryStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';

// Database Models
export interface User {
  id: string;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: string;
  avatarUrl?: string;
  passwordSetupPending?: boolean;
  themePreference?: 'light' | 'dark' | 'system';
  customPermissions?: { [module: string]: boolean };
}

export interface Member {
  id: string; // matches user.id
  email: string;
  fullName: string;
  phone: string;
  status: MemberStatus;
  avatarUrl?: string;
  memberType?: string;
  memberNumber?: string;
  shareCapital: number;
  regularSavings: number;
  timeDeposits: number;
  dividendsEarned: number;
  createdAt: string;
  // Member GCash Information
  gcashNumber?: string;
  gcashAccountName?: string;
  gcashQrCodeUrl?: string;
  gcashUpdatedAt?: string;
  // Extended Membership Application Fields
  address?: string;
  birthdate?: string;
  gender?: string;
  civilStatus?: string;
  emergencyContact?: string;
  occupation?: string;
  monthlyIncome?: number;
  initialShareCapital?: number;
  idNumber?: string;
  govIdUrl?: string;
  govIdFileName?: string;
  selfieUrl?: string;
  selfieFileName?: string;
  supportingDocUrl?: string;
  supportingDocFileName?: string;
  otherRequirements?: string;
  memberDocuments?: MemberDocument[];
  reviewNotes?: string;
  rejectionReason?: string;
  additionalRequirementsRequested?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  verificationDate?: string;
  // Loan Eligibility Flags
  isMigs?: boolean; // Member In Good Standing
  loanOrientationCompleted?: boolean;
  hasAttendedPreMembershipSeminar?: boolean;
  membershipApprovedAt?: string;
}

export interface Staff {
  id: string; // matches user.id
  email: string;
  fullName: string;
  phone: string;
  avatarUrl?: string;
  status: 'ACTIVE' | 'DEACTIVATED';
  createdAt: string;
}

export interface LoanType {
  id: string;
  name: string;
  interestRate: number; // e.g., 0.05 for 5%
  maxDurationMonths: number;
  minAmount: number;
  maxAmount: number;
  // Admin Configurable Loan Eligibility & Policy Rules
  minMembershipMonths?: number;
  minShareCapital?: number;
  requiresMigs?: boolean;
  requiresOrientation?: boolean;
  maxActiveLoansAllowed?: number;
  requiredDocuments?: string[]; // e.g. ['Application Form', 'Government ID', 'Payslip', 'Proof of Billing', 'COE']
  gracePeriodDays?: number;
  penaltyRatePercent?: number;
  description?: string;
}

export interface LoanApplicationDocument {
  id: string;
  documentType: string; // e.g. 'Government ID', 'Payslip', 'Proof of Billing'
  fileName: string;
  fileType: string;
  fileSize: number;
  fileDataUrl: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason?: string;
  uploadedAt: string;
}

export interface LoanEligibilityCheck {
  rule: string;
  title: string;
  passed: boolean;
  requiredValue: string;
  actualValue: string;
  description: string;
}

export interface LoanApplication {
  id: string;
  memberId: string;
  memberName: string;
  loanTypeId: string;
  loanTypeName: string;
  amount: number;
  durationMonths: number;
  status: LoanStatus;
  monthlyAmortization: number;
  purpose?: string;
  collateralDescription?: string;
  coMakerName?: string;
  coMakerContact?: string;
  remarks?: string;
  staffNotes?: string;
  createdAt: string;
  updatedAt?: string;
  reviewedBy?: string; // staff ID
  approvedBy?: string; // admin ID
  documents?: LoanApplicationDocument[];
  requestedAdditionalDocuments?: string[];
  eligibilitySnapshot?: LoanEligibilityCheck[];
}

export interface AmortizationItem {
  installmentNo: number;
  dueDate: string;
  principalAmount: number;
  interestAmount: number;
  totalAmortization: number;
  remainingBalance: number;
  status: 'PENDING' | 'PAID' | 'OVERDUE';
  paymentDate?: string;
  officialReceiptNumber?: string;
  gcashRefNumber?: string;
}

export interface Loan {
  id: string;
  applicationId: string;
  memberId: string;
  memberName: string;
  loanTypeName: string;
  principalAmount: number;
  interestAmount: number;
  totalRepayable: number;
  balance: number;
  monthlyAmortization: number;
  durationMonths: number;
  status: 'ACTIVE' | 'PAID' | 'COMPLETED';
  createdAt: string;
  disbursedAt: string;
  dueDate?: string; // Next payment or maturity due date in YYYY-MM-DD format
  nextDueDate?: string;
  amortizationSchedule?: AmortizationItem[];
  releaseMethod?: 'CASH' | 'GCASH' | 'BANK_TRANSFER';
  releasedBy?: string;
  transactionReferenceNumber?: string;
  releaseRemarks?: string;
}

export interface LoanPayment {
  id: string;
  loanId: string;
  memberId: string;
  memberName?: string;
  amount: number;
  principalPaid?: number;
  interestPaid?: number;
  paymentDate: string;
  processedBy: string; // staff or admin ID or MEMBER
  notes?: string;
  status?: 'PENDING_VERIFICATION' | 'APPROVED' | 'REJECTED';
  paymentMethod?: 'GCASH' | 'BANK_TRANSFER' | 'SAVINGS' | 'CASH';
  referenceNumber?: string;
  proofOfPaymentUrl?: string;
  rejectionReason?: string;
  createdAt?: string;
}

export interface DividendPeriod {
  id: string;
  year: number;
  totalNetSurplus: number;
  dividendRate: number; // e.g., 0.08 for 8%
  status: 'COMPUTED' | 'DISTRIBUTED';
  createdAt: string;
}

export interface MemberDividend {
  id: string;
  dividendPeriodId: string;
  year: number;
  memberId: string;
  memberName: string;
  shareCapitalSnapshot: number;
  regularSavingsSnapshot: number;
  dividendAmount: number;
  status: 'PAID' | 'CREDITED';
  createdAt: string;
}

export interface Transaction {
  id: string;
  memberId: string;
  memberName: string;
  type: TransactionType;
  amount: number;
  referenceId?: string; // e.g., loanId, paymentId
  description: string;
  processedBy: string; // System, Admin, Staff
  createdAt: string;
  releaseMethod?: string;
  gcashNumber?: string;
  gcashRefNumber?: string;
}

export interface Inquiry {
  id: string;
  memberId: string;
  memberName: string;
  category?: string;
  subject: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
  replies?: InquiryReply[];
}

export interface InquiryReply {
  id: string;
  inquiryId: string;
  senderId: string;
  senderName: string;
  senderRole: Role;
  message: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userEmail: string;
  userRole: Role;
  action: string;
  details: string;
  createdAt: string;
}

export type SmsCategory = 
  | 'LOAN_DUE' 
  | 'SAVINGS_DUE' 
  | 'SHARE_CAPITAL_DUE' 
  | 'TIME_DEPOSIT_MATURITY' 
  | 'BULK_ANNOUNCEMENT' 
  | 'INDIVIDUAL_NOTICE';

export type SmsTriggerType = 
  | '7_DAYS_BEFORE' 
  | '3_DAYS_BEFORE' 
  | '1_DAY_BEFORE' 
  | 'ON_DUE_DATE' 
  | 'AFTER_DUE_DATE' 
  | 'MANUAL_SINGLE' 
  | 'BULK_SEND';

export type SmsGatewayProvider = 'Twilio' | 'Semaphore' | 'Vonage' | 'CustomGateway' | 'SystemSimulator';

export interface SmsNotification {
  id: string;
  memberId: string;
  memberName: string;
  memberNumber?: string;
  phone: string;
  category: SmsCategory;
  type: SmsTriggerType;
  loanId?: string;
  loanRef?: string;
  accountRef?: string;
  dueDate?: string; // YYYY-MM-DD
  amountDue?: number;
  paymentRef?: string;
  message: string;
  status: 'Delivered' | 'Sent' | 'Failed' | 'Pending';
  gatewayUsed: SmsGatewayProvider;
  errorDetails?: string;
  cost?: number;
  sentAt?: string;
  createdAt: string;
}

export interface SmsTemplate {
  id: string;
  name: string;
  category: SmsCategory;
  content: string; // Supports placeholders: {{Member Name}}, {{Member Number}}, {{Loan Number}}, {{Amount Due}}, {{Due Date}}, {{Payment Reference}}
  isDefault?: boolean;
  createdAt: string;
}

export interface SmsGatewaySettings {
  activeGateway: SmsGatewayProvider;
  twilioAccountSid?: string;
  twilioAuthToken?: string;
  twilioFromNumber?: string;
  semaphoreApiKey?: string;
  semaphoreSenderName?: string;
  vonageApiKey?: string;
  vonageApiSecret?: string;
  vonageFrom?: string;
  customEndpointUrl?: string;
  customApiKey?: string;
  autoRemindersEnabled: boolean;
  scheduleOffsetDays: number[]; // e.g. [7, 3, 1, 0, -1]
  lastAutoRunAt?: string;
}

export interface SystemSettings {
  cooperativeName: string;
  contactEmail: string;
  contactPhone: string;
  smsNotificationsEnabled: boolean;
  dividendAllocationRate: number; // percentage of net surplus allocated
  cdaRegNo?: string;
  tin?: string;
  address?: string;
  fiscalYear?: string;
  dividendRate?: number;
  minimumShareCapital?: number;
  gcashConfig?: GcashConfig;
}

export interface GcashConfig {
  enabled: boolean;
  accountName: string;
  mobileNumber: string;
  qrCodeUrl: string;
  instructions: string;
}

export type GcashPaymentType = 'SAVINGS_DEPOSIT' | 'LOAN_PAYMENT' | 'SHARE_CAPITAL';
export type GcashPaymentStatus = 'PENDING_VERIFICATION' | 'APPROVED' | 'REJECTED';

export interface GcashPayment {
  id: string;
  memberId: string;
  memberName: string;
  paymentType: GcashPaymentType;
  targetReferenceId?: string; // loanId or account reference
  accountName: string;
  gcashNumber: string;
  paymentReference: string;
  amountDue: number;
  dueDate?: string;
  gcashRefNumber: string;
  amountPaid: number;
  paymentDate: string;
  remarks?: string;
  proofAttachmentUrl: string;
  proofFileName?: string;
  proofFileType?: string;
  status: GcashPaymentStatus;
  submittedAt: string;
  verifierId?: string;
  verifierName?: string;
  verifiedAt?: string;
  verificationRemarks?: string;
  rejectionReason?: string;
  officialReceiptNo?: string;
}

export interface MemberDocument {
  id: string;
  memberId: string;
  memberName: string;
  fileName: string;
  fileType: string;
  documentCategory: 'GOV_ID' | 'SELFIE' | 'INCOME_PROOF' | 'BILLING' | 'LOAN_AGREEMENT' | 'OTHER';
  fileDataUrl: string;
  fileSize: number;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  uploadedAt: string;
  updatedAt?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  notes?: string;
}

export interface PermissionRule {
  module: string;
  name: string;
  description: string;
  admin: boolean;
  staff: boolean;
  member: boolean;
}

export type ReceiptStatus = 'ISSUED' | 'VOIDED';

export interface ReceiptPrintLog {
  printedAt: string;
  printedBy: string;
  userRole: string;
  action: 'INITIAL_PRINT' | 'REPRINT' | 'PDF_DOWNLOAD';
  notes?: string;
}

export interface OfficialReceipt {
  id: string;
  receiptNumber: string;
  transactionId?: string;
  paymentReference?: string;
  applicationId?: string;
  loanId?: string;
  loanNumber?: string;
  loanTypeName?: string;
  memberId: string;
  memberNumber?: string;
  memberName: string;
  paymentType: 'LOAN_RELEASE' | 'LOAN_PAYMENT' | 'SAVINGS_DEPOSIT' | 'SHARE_CAPITAL' | 'TIME_DEPOSIT' | 'FEE' | 'OTHER';
  paymentMethod: 'CASH' | 'GCASH' | 'BANK_TRANSFER' | 'CHECK' | 'SAVINGS' | 'OTHER';
  releaseMethod?: string;
  approvedAmount?: number;
  releasedAmount?: number;
  amountPaid: number;
  amountInWords?: string;
  principalAmount?: number;
  interestAmount?: number;
  penaltyAmount?: number;
  feeAmount?: number;
  gcashDetails?: {
    refNumber?: string;
    accountName?: string;
    mobileNumber?: string;
  };
  transactionReferenceNumber?: string;
  releaseDate?: string;
  paymentDate: string;
  issuedAt: string;
  issuedBy: string;
  issuedById?: string;
  authorizedStaff?: string;
  digitalApproval?: string;
  qrVerification?: string;
  remarks?: string;
  status: ReceiptStatus;
  voidedAt?: string;
  voidedBy?: string;
  voidReason?: string;
  reprintCount: number;
  printLogs: ReceiptPrintLog[];
}

export interface ReceiptSettings {
  orPrefix: string;
  orNextNumber: number;
  numberPadding: number;
  headerTitle: string;
  cdaRegNo: string;
  tin: string;
  address: string;
  contactPhone: string;
  contactEmail: string;
  logoUrl?: string;
  footerNote: string;
  authorizedSignatoryName: string;
  authorizedSignatoryTitle: string;
}

export interface ScheduledBackupConfig {
  enabled: boolean;
  frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY';
  retentionCount: number;
  lastBackupAt?: string;
  nextBackupAt?: string;
  autoDownload: boolean;
}

export interface DatabaseState {
  users: User[];
  members: Member[];
  staff: Staff[];
  loanTypes: LoanType[];
  loanApplications: LoanApplication[];
  loans: Loan[];
  loanPayments: LoanPayment[];
  dividendPeriods: DividendPeriod[];
  memberDividends: MemberDividend[];
  transactions: Transaction[];
  inquiries: Inquiry[];
  inquiryReplies: InquiryReply[];
  notifications: Notification[];
  auditLogs: AuditLog[];
  systemSettings: SystemSettings;
  smsNotifications: SmsNotification[];
  smsTemplates?: SmsTemplate[];
  smsGatewaySettings?: SmsGatewaySettings;
  memberDocuments?: MemberDocument[];
  permissions?: PermissionRule[];
  scheduledBackupConfig?: ScheduledBackupConfig;
  gcashPayments?: GcashPayment[];
  officialReceipts?: OfficialReceipt[];
  receiptSettings?: ReceiptSettings;
}
