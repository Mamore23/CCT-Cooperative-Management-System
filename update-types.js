const fs = require('fs');
let code = fs.readFileSync('src/types.ts', 'utf8');

const target = `export interface Transaction {
  id: string;
  memberId: string;
  memberName: string;
  type: TransactionType;
  amount: number;
  referenceId?: string; // e.g., loanId, paymentId
  description: string;
  processedBy: string; // System, Admin, Staff
  createdAt: string;
}`;

const replacement = `export interface Transaction {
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
}`;

code = code.replace(target, replacement);
fs.writeFileSync('src/types.ts', code);
