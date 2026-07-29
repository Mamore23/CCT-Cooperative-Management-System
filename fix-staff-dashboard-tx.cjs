const fs = require('fs');
let code = fs.readFileSync('src/views/StaffDashboard.tsx', 'utf8');

const target = `                        <td className="py-3 px-4 text-slate-500 truncate max-w-[150px]">{t.description}</td>`;

const replacement = `                        <td className="py-3 px-4 text-slate-500 max-w-[200px]">
                          <div className="truncate">{t.description}</div>
                          {t.releaseMethod === 'GCASH' && (
                            <div className="text-[9px] text-blue-600 mt-0.5 font-mono">
                              GCash: {t.gcashNumber || 'N/A'} (Ref: {t.gcashRefNumber || 'N/A'})
                            </div>
                          )}
                          {t.releaseMethod === 'CASH' && (
                            <div className="text-[9px] text-emerald-600 mt-0.5 font-mono">
                              Method: CASH
                            </div>
                          )}
                        </td>`;

code = code.replace(target, replacement);
fs.writeFileSync('src/views/StaffDashboard.tsx', code);
