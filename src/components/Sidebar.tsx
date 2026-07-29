/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Wallet, 
  FileText, 
  Coins, 
  HelpCircle, 
  User as UserIcon, 
  LogOut, 
  Users, 
  ShieldCheck, 
  Database, 
  Settings, 
  History, 
  Menu, 
  X,
  CreditCard,
  Percent,
  CheckCircle,
  TrendingUp,
  FileSpreadsheet,
  MessageSquare,
  Bell,
  LockKeyhole,
  BarChart3,
  PieChart,
  QrCode,
  Receipt
} from 'lucide-react';
import { Role } from '../types.js';

interface SidebarProps {
  role: Role;
  fullName: string;
  email: string;
  avatarUrl?: string;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  cooperativeName: string;
}

export function Sidebar({ 
  role, 
  fullName, 
  email, 
  avatarUrl,
  activeTab, 
  setActiveTab, 
  onLogout,
  cooperativeName
}: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Define tabs based on role
  const getTabs = () => {
    switch (role) {
      case 'ADMIN':
        return [
          { id: 'admin-dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
          { id: 'admin-analytics', label: 'Descriptive Analytics', icon: PieChart },
          { id: 'admin-users', label: 'User & Member Accounts', icon: Users },
          { id: 'admin-loans', label: 'Loan Monitoring', icon: ShieldCheck },
          { id: 'admin-gcash', label: 'GCash QR Management', icon: QrCode },
          { id: 'admin-dividends', label: 'Dividend Management', icon: Percent },
          { id: 'admin-reports', label: 'Financial Reports', icon: BarChart3 },
          { id: 'admin-sms', label: 'SMS Reminders', icon: MessageSquare },
          { id: 'admin-permissions', label: 'Permission Management', icon: LockKeyhole },
          { id: 'admin-logs', label: 'System Audit Logs', icon: History },
          { id: 'admin-backup', label: 'Backup & Restore', icon: Database },
          { id: 'admin-settings', label: 'System Settings', icon: Settings },
        ];
      case 'STAFF':
        return [
          { id: 'staff-dashboard', label: 'Staff Dashboard', icon: LayoutDashboard },
          { id: 'staff-analytics', label: 'Descriptive Analytics', icon: PieChart },
          { id: 'staff-verifications', label: 'Member Approvals', icon: CheckCircle },
          { id: 'staff-loans', label: 'Loan Review & Release', icon: ShieldCheck },
          { id: 'staff-gcash', label: 'GCash Verification', icon: QrCode },
          { id: 'staff-sms', label: 'SMS Reminders', icon: MessageSquare },
          { id: 'staff-cashier', label: 'Savings Cashier', icon: Wallet },
          { id: 'staff-inquiries', label: 'Member Inquiries', icon: HelpCircle },
          { id: 'staff-dividends', label: 'Dividend Tool', icon: Percent },
          { id: 'staff-reports', label: 'Reports & Export', icon: FileSpreadsheet },
        ];
      case 'MEMBER':
      default:
        return [
          { id: 'member-dashboard', label: 'My Dashboard', icon: LayoutDashboard },
          { id: 'member-gcash', label: 'GCash QR Payment', icon: QrCode },
          { id: 'member-savings', label: 'Savings & Capital', icon: Wallet },
          { id: 'member-loans', label: 'Loan Application', icon: CreditCard },
          { id: 'member-loan-receipts', label: 'Loan Receipts', icon: Receipt },
          { id: 'member-dividends', label: 'My Dividends', icon: Coins },
          { id: 'member-ledger', label: 'Ledger & History', icon: TrendingUp },
          { id: 'member-profile', label: 'Profile & Documents', icon: UserIcon },
        ];
    }
  };

  const tabs = getTabs();

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    setIsOpen(false);
  };

  return (
    <>
      {/* Mobile Toggle Button */}
      <div className="md:hidden bg-slate-50 text-slate-900 p-4 flex justify-between items-center shadow-xs border-b border-slate-200">
        <div className="flex items-center gap-2">
          <div className="bg-emerald-600 p-1.5 rounded-lg text-white">
            <Coins size={20} className="text-white" />
          </div>
          <span className="font-semibold text-sm tracking-tight text-slate-900 truncate max-w-[200px]">
            {cooperativeName}
          </span>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-slate-700 hover:text-slate-900 p-1 rounded-lg focus:outline-none cursor-pointer"
          id="btn-sidebar-mobile-toggle"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Overlay for Mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsOpen(false)}
        ></div>
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed top-0 left-0 bottom-0 z-40 w-64 bg-slate-50 border-r border-slate-200 text-slate-800 flex flex-col justify-between transform transition-transform duration-300 ease-in-out md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } md:static md:h-screen`}
        id="sidebar-container"
      >
        {/* Top brand header */}
        <div className="p-6 border-b border-slate-200 flex items-center gap-3">
          <div className="bg-emerald-600 p-2.5 rounded-xl text-white shadow-xs">
            <Coins size={24} />
          </div>
          <div className="overflow-hidden">
            <h1 className="font-bold text-slate-900 tracking-tight text-base truncate">
              {cooperativeName}
            </h1>
            <span className="text-xs text-slate-500 font-mono uppercase tracking-widest block mt-0.5 font-semibold">
              Portal v1.2
            </span>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5 scrollbar-thin">
          <span className="px-3 text-[10px] font-semibold text-slate-500 uppercase tracking-widest block mb-2 font-mono">
            Navigation Menu
          </span>
          {tabs.map(tab => {
            const IconComponent = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all group cursor-pointer ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/80 shadow-xs font-bold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
                id={`sidebar-tab-${tab.id}`}
              >
                <IconComponent
                  size={18}
                  className={`transition-colors ${
                    isActive ? 'text-emerald-600' : 'text-slate-400 group-hover:text-slate-700'
                  }`}
                />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Profile details & Logout */}
        <div className="p-4 border-t border-slate-200 bg-slate-100/60">
          <div className="flex items-center gap-3 px-3 py-2.5 mb-2 rounded-xl bg-white border border-slate-200 shadow-xs">
            {avatarUrl ? (
              <img 
                src={avatarUrl} 
                alt={fullName} 
                className="w-8 h-8 rounded-full object-cover border border-slate-200 shadow-xs"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200 font-bold font-mono text-xs uppercase">
                {(fullName || '').substring(0, 2) || 'US'}
              </div>
            )}
            <div className="overflow-hidden">
              <h4 className="text-xs font-bold text-slate-900 truncate">{fullName || 'User'}</h4>
              <p className="text-[10px] text-slate-500 uppercase font-mono mt-0.5 tracking-wider truncate font-semibold">
                Role: {role}
              </p>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-red-600 hover:text-red-700 hover:bg-red-50 transition-all text-left cursor-pointer"
            id="btn-sidebar-logout"
          >
            <LogOut size={16} className="text-red-500" />
            <span className="text-red-600">Sign Out Session</span>
          </button>
        </div>
      </aside>
    </>
  );
}
