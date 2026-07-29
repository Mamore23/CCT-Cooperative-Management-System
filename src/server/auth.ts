/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router, Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import bcryptjs from 'bcryptjs';
import { CooperativeDB } from '../db/db.js';
import { User, Member, Staff, Role } from '../types.js';

const JWT_SECRET = process.env.JWT_SECRET || 'cooperative-jwt-super-secret-key-123';
export const authRouter = Router();

// Express typing helpers
export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: Role;
  };
}

// Authentication Middleware
export function authenticateJWT(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication token is missing or malformed' });
    return;
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; email: string; role: Role };
    (req as AuthenticatedRequest).user = decoded;
    next();
  } catch (e) {
    res.status(403).json({ error: 'Invalid or expired authentication token' });
  }
}

// RBAC Middleware
export function requireRole(roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = (req as AuthenticatedRequest).user;
    if (!user || !roles.includes(user.role)) {
      res.status(403).json({ error: 'Forbidden: You do not have permission to access this resource' });
      return;
    }
    next();
  };
}

// Helper to compute effective permissions for a user
export function getUserEffectivePermissions(user: { id: string; role: Role }, db: any): Record<string, boolean> {
  const result: Record<string, boolean> = {};
  const matrix = db.permissions || [];
  const dbUser = db.users?.find((u: any) => u.id === user.id);
  const roleKey = user.role.toLowerCase() as 'admin' | 'staff' | 'member';

  for (const rule of matrix) {
    let allowed = !!rule[roleKey];
    if (dbUser?.customPermissions && typeof dbUser.customPermissions[rule.module] === 'boolean') {
      allowed = dbUser.customPermissions[rule.module];
    }
    result[rule.module] = allowed;
  }
  return result;
}

// Dynamic Module Permission Middleware
export function requirePermission(moduleKey: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = (req as AuthenticatedRequest).user;
    if (!user) {
      res.status(401).json({ error: 'Unauthorized: Authentication required' });
      return;
    }

    const db = CooperativeDB.load();
    const perms = getUserEffectivePermissions(user, db);

    if (perms[moduleKey] === true) {
      return next();
    }

    res.status(403).json({ error: `Permission Denied: Your account (${user.role}) does not have access to the '${moduleKey}' module.` });
  };
}

// Register Online (Members Only)
authRouter.post('/register', (req: Request, res: Response) => {
  const {
    email,
    password,
    fullName,
    phone,
    initialShareCapital,
    address,
    birthdate,
    gender,
    civilStatus,
    emergencyContact,
    occupation,
    monthlyIncome,
    govIdUrl,
    govIdFileName,
    selfieUrl,
    selfieFileName,
    supportingDocUrl,
    supportingDocFileName,
    otherRequirements
  } = req.body;

  if (!email || !password || !fullName || !phone) {
    res.status(400).json({ error: 'Please provide all required fields' });
    return;
  }

  const db = CooperativeDB.load();

  // Check if user already exists
  const userExists = db.users.some(u => u.email.toLowerCase() === email.toLowerCase());
  if (userExists) {
    res.status(400).json({ error: 'Email address is already registered' });
    return;
  }

  const salt = bcryptjs.genSaltSync(10);
  const passwordHash = bcryptjs.hashSync(password, salt);
  const userId = 'u_' + Math.random().toString(36).substring(2, 11);

  // New User
  const newUser: User = {
    id: userId,
    email: email.toLowerCase(),
    passwordHash,
    role: 'MEMBER',
    createdAt: new Date().toISOString()
  };

  const shareAmt = Number(initialShareCapital) || 0;

  // New Member (PENDING by default)
  const newMember: Member = {
    id: userId,
    email: email.toLowerCase(),
    fullName,
    phone,
    status: 'PENDING',
    shareCapital: shareAmt,
    regularSavings: 0,
    timeDeposits: 0,
    dividendsEarned: 0,
    createdAt: new Date().toISOString(),
    address: address || '',
    birthdate: birthdate || '',
    gender: gender || '',
    civilStatus: civilStatus || '',
    emergencyContact: emergencyContact || '',
    occupation: occupation || '',
    monthlyIncome: monthlyIncome ? Number(monthlyIncome) : 0,
    govIdUrl: govIdUrl || '',
    govIdFileName: govIdFileName || (govIdUrl ? 'government_id.jpg' : ''),
    selfieUrl: selfieUrl || '',
    selfieFileName: selfieFileName || (selfieUrl ? 'selfie_photo.jpg' : ''),
    supportingDocUrl: supportingDocUrl || '',
    supportingDocFileName: supportingDocFileName || (supportingDocUrl ? 'supporting_document.pdf' : ''),
    otherRequirements: otherRequirements || ''
  };

  db.users.push(newUser);
  db.members.push(newMember);

  if (!db.memberDocuments) db.memberDocuments = [];

  const nowIso = new Date().toISOString();

  if (govIdUrl) {
    const isPdf = govIdUrl.startsWith('data:application/pdf');
    db.memberDocuments.push({
      id: 'doc_' + Math.random().toString(36).substring(2, 11),
      memberId: userId,
      memberName: fullName,
      fileName: govIdFileName || (isPdf ? 'government_id.pdf' : 'government_id.jpg'),
      fileType: isPdf ? 'application/pdf' : 'image/jpeg',
      documentCategory: 'GOV_ID',
      fileDataUrl: govIdUrl,
      fileSize: Math.round(govIdUrl.length * 0.75),
      status: 'PENDING',
      uploadedAt: nowIso,
      updatedAt: nowIso
    });
  }

  if (selfieUrl) {
    const isPdf = selfieUrl.startsWith('data:application/pdf');
    db.memberDocuments.push({
      id: 'doc_' + Math.random().toString(36).substring(2, 11),
      memberId: userId,
      memberName: fullName,
      fileName: selfieFileName || (isPdf ? 'selfie_with_id.pdf' : 'selfie_photo.jpg'),
      fileType: isPdf ? 'application/pdf' : 'image/jpeg',
      documentCategory: 'SELFIE',
      fileDataUrl: selfieUrl,
      fileSize: Math.round(selfieUrl.length * 0.75),
      status: 'PENDING',
      uploadedAt: nowIso,
      updatedAt: nowIso
    });
  }

  if (supportingDocUrl) {
    const isPdf = supportingDocUrl.startsWith('data:application/pdf');
    db.memberDocuments.push({
      id: 'doc_' + Math.random().toString(36).substring(2, 11),
      memberId: userId,
      memberName: fullName,
      fileName: supportingDocFileName || (isPdf ? 'proof_of_income_billing.pdf' : 'supporting_doc.jpg'),
      fileType: isPdf ? 'application/pdf' : 'image/jpeg',
      documentCategory: 'INCOME_PROOF',
      fileDataUrl: supportingDocUrl,
      fileSize: Math.round(supportingDocUrl.length * 0.75),
      status: 'PENDING',
      uploadedAt: nowIso,
      updatedAt: nowIso
    });
  }

  // If initial payment, record transaction
  if (shareAmt > 0) {
    db.transactions.push({
      id: 'tx_' + Math.random().toString(36).substring(2, 11),
      memberId: userId,
      memberName: fullName,
      type: 'DEPOSIT',
      amount: shareAmt,
      description: 'Initial Share Capital Deposit Commitment (Pending Account Verification)',
      processedBy: 'System',
      createdAt: new Date().toISOString()
    });
  }

  CooperativeDB.save(db);
  CooperativeDB.logAudit(userId, email, 'MEMBER', 'MEMBER_ONLINE_REGISTRATION', `Member registration submitted for ${fullName}. Status: PENDING.`);

  res.status(201).json({ message: 'Registration successful! Your account is pending verification by our cooperative staff.' });
});

// Login
authRouter.post('/login', (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Please provide email and password' });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const db = CooperativeDB.load();
    const user = db.users.find(u => u.email && u.email.toLowerCase() === cleanEmail);

    if (!user) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    // Validate Password
    if (!user.passwordHash) {
      if (user.passwordSetupPending) {
        res.status(403).json({ error: 'Please set up your password first using the invitation link or password setup screen.' });
        return;
      }
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    let isMatch = false;
    try {
      isMatch = bcryptjs.compareSync(password, user.passwordHash);
    } catch (e) {
      isMatch = false;
    }

    if (!isMatch) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    // Check verification status based on role
    if (user.role === 'MEMBER') {
      const member = db.members.find(m => m.id === user.id);
      if (!member) {
        res.status(403).json({ error: 'Member record not found' });
        return;
      }
      if (member.status === 'PENDING') {
        res.status(403).json({ error: 'Your account is pending verification and approval by staff. Please check back later.' });
        return;
      }
      if (member.status === 'UNDER_REVIEW') {
        res.status(403).json({ error: 'Your account application is currently under review by cooperative staff.' });
        return;
      }
      if (member.status === 'SUSPENDED') {
        res.status(403).json({ error: 'Your account is suspended. Please contact administration.' });
        return;
      }
      if (member.status === 'DEACTIVATED' || member.status === 'REJECTED') {
        res.status(403).json({ error: 'Your account is inactive or was rejected.' });
        return;
      }
    } else if (user.role === 'STAFF') {
      const staff = db.staff.find(s => s.id === user.id);
      if (!staff || staff.status !== 'ACTIVE') {
        res.status(403).json({ error: 'Your staff account has been deactivated.' });
        return;
      }
    }

    // Clear passwordSetupPending if they logged in successfully
    if (user.passwordSetupPending) {
      user.passwordSetupPending = false;
      CooperativeDB.save(db);
    }

    // Generate Token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    CooperativeDB.logAudit(user.id, user.email, user.role, 'USER_LOGIN', `Successfully logged in to the system.`);

    let fullName = 'Cooperative Administrator';
    let avatarUrl = user.avatarUrl || '';

    if (user.role === 'MEMBER') {
      const member = db.members.find(m => m.id === user.id);
      if (member) {
        fullName = member.fullName;
        if (member.avatarUrl) avatarUrl = member.avatarUrl;
      }
    } else if (user.role === 'STAFF') {
      const staff = db.staff.find(s => s.id === user.id);
      if (staff) {
        fullName = staff.fullName;
        if (staff.avatarUrl) avatarUrl = staff.avatarUrl;
      }
    }

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        fullName,
        avatarUrl
      }
    });
  } catch (err: any) {
    console.error('Login Endpoint Error:', err);
    res.status(500).json({ error: 'An unexpected error occurred during login. Please try again.' });
  }
});

// Setup Password for newly approved / invited members
authRouter.post('/setup-password', (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ error: 'Please provide email and password' });
    return;
  }

  const db = CooperativeDB.load();
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());

  if (!user) {
    res.status(404).json({ error: 'User account not found' });
    return;
  }

  const salt = bcryptjs.genSaltSync(10);
  user.passwordHash = bcryptjs.hashSync(password, salt);
  user.passwordSetupPending = false;

  // Ensure member is active
  const member = db.members.find(m => m.id === user.id);
  if (member) {
    member.status = 'ACTIVE';
  }

  CooperativeDB.save(db);
  CooperativeDB.logAudit(user.id, user.email, 'MEMBER', 'PASSWORD_SETUP_COMPLETED', `Successfully completed password setup for approved account: ${email.toLowerCase()}`);

  res.json({ message: 'Your password has been successfully set up! You may now login to the system.' });
});

// Get Current User Session (Me)
authRouter.get('/me', authenticateJWT, (req: Request, res: Response) => {
  const tokenUser = (req as AuthenticatedRequest).user;
  if (!tokenUser) {
    res.status(401).json({ error: 'Session expired' });
    return;
  }

  const db = CooperativeDB.load();
  const user = db.users.find(u => u.id === tokenUser.id);

  if (!user) {
    res.status(401).json({ error: 'User not found' });
    return;
  }

  let details: any = null;
  if (user.role === 'MEMBER') {
    details = db.members.find(m => m.id === user.id);
  } else if (user.role === 'STAFF') {
    details = db.staff.find(s => s.id === user.id);
  } else if (user.role === 'ADMIN') {
    details = { fullName: 'Cooperative Administrator' };
  }

  res.json({
    id: user.id,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    details
  });
});

// Change Password
authRouter.post('/change-password', authenticateJWT, (req: Request, res: Response) => {
  const tokenUser = (req as AuthenticatedRequest).user!;
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    res.status(400).json({ error: 'Please provide current and new passwords' });
    return;
  }

  const db = CooperativeDB.load();
  const user = db.users.find(u => u.id === tokenUser.id);

  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  const isMatch = bcryptjs.compareSync(currentPassword, user.passwordHash);
  if (!isMatch) {
    res.status(400).json({ error: 'Incorrect current password' });
    return;
  }

  const salt = bcryptjs.genSaltSync(10);
  user.passwordHash = bcryptjs.hashSync(newPassword, salt);
  CooperativeDB.save(db);

  CooperativeDB.logAudit(user.id, user.email, user.role, 'CHANGE_PASSWORD', 'Successfully updated user password.');

  res.json({ message: 'Password updated successfully!' });
});

// Simulated Password Reset (Public request)
authRouter.post('/reset-password', (req: Request, res: Response) => {
  const { email, phone } = req.body;

  if (!email || !phone) {
    res.status(400).json({ error: 'Please provide email and registered phone number' });
    return;
  }

  const db = CooperativeDB.load();
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());

  if (!user) {
    res.status(404).json({ error: 'Registered user not found with this email' });
    return;
  }

  // Find either member or staff phone match
  let foundPhone = '';
  if (user.role === 'MEMBER') {
    const member = db.members.find(m => m.id === user.id);
    foundPhone = member?.phone || '';
  } else if (user.role === 'STAFF') {
    const staff = db.staff.find(s => s.id === user.id);
    foundPhone = staff?.phone || '';
  }

  if (!foundPhone || foundPhone.replace(/\D/g, '') !== phone.replace(/\D/g, '')) {
    res.status(400).json({ error: 'Phone number does not match our records' });
    return;
  }

  // Since it's simulated, we reset to 'coop1234' and return SMS simulation notification
  const salt = bcryptjs.genSaltSync(10);
  user.passwordHash = bcryptjs.hashSync('coop1234', salt);
  CooperativeDB.save(db);

  // Send Simulation Notification
  const smsMessage = `[Cooperative SMS Alert] Hello, your password has been reset to temporary password: coop1234. Please login and change it immediately.`;
  CooperativeDB.createNotification(user.id, 'Password Reset Requested', 'Your password has been reset to "coop1234" via recovery flow.');
  CooperativeDB.logAudit(user.id, user.email, user.role, 'PASSWORD_RESET', 'Initiated password reset via email/phone validation.');

  res.json({
    message: 'A password reset SMS has been simulated. Your temporary password is: coop1234',
    smsSimulation: smsMessage
  });
});
