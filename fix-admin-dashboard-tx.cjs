const fs = require('fs');
let code = fs.readFileSync('src/views/AdminDashboard.tsx', 'utf8');

const target1 = `                        <td className="py-3 px-3 text-slate-600 max-w-xs truncate">{tx.description}</td>`;
const replacement1 = `                        <td className="py-3 px-3 text-slate-600 max-w-xs">
                          <div className="truncate">{tx.description}</div>
                          {tx.releaseMethod === 'GCASH' && (
                            <div className="text-[10px] text-blue-600 mt-1 font-mono font-bold bg-blue-50 inline-block px-1.5 py-0.5 rounded border border-blue-100">
                              GCash: {tx.gcashNumber || 'N/A'} (Ref: {tx.gcashRefNumber || 'N/A'})
                            </div>
                          )}
                          {tx.releaseMethod === 'CASH' && (
                            <div className="text-[10px] text-emerald-600 mt-1 font-mono font-bold bg-emerald-50 inline-block px-1.5 py-0.5 rounded border border-emerald-100">
                              Method: CASH
                            </div>
                          )}
                        </td>`;

code = code.replace(target1, replacement1);
fs.writeFileSync('src/views/AdminDashboard.tsx', code);
