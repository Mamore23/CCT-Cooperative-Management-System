const fs = require('fs');
let code = fs.readFileSync('src/views/StaffDashboard.tsx', 'utf8');

const target = `                    {cashierReleaseMethod === 'GCASH' && (() => {
                      const tgt = members.find(m => m.id === cashierMemberId);
                      if (!tgt) return <p className="text-xs text-slate-500 italic">Select a member first.</p>;
                      
                      const gcashName = tgt.gcashAccountName || tgt.fullName;
                      const gcashNum = tgt.gcashNumber || tgt.phone || '';`;

const replacement = `                    {cashierReleaseMethod === 'GCASH' && (() => {
                      const tgt = members.find(m => m.id === cashierMemberId);
                      if (!tgt) return <p className="text-xs text-slate-500 italic">Select a member first.</p>;
                      
                      if (!tgt.gcashNumber) {
                        return (
                          <div className="bg-red-50 p-3 rounded-xl border border-red-200 text-red-700 text-xs font-semibold mt-2">
                            ⚠️ This member does not have a registered GCash number in their profile. GCash disbursement cannot be processed. Please ask the member to update their profile or choose Cash.
                          </div>
                        );
                      }

                      const gcashName = tgt.gcashAccountName || tgt.fullName;
                      const gcashNum = tgt.gcashNumber;`;

code = code.replace(target, replacement);
fs.writeFileSync('src/views/StaffDashboard.tsx', code);
