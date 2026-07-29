const fs = require('fs');
let code = fs.readFileSync('src/views/MemberDashboard.tsx', 'utf8');

const target1 = `                        <td className="py-3.5 px-4 text-slate-600">{t.description}</td>`;
const replacement1 = `                        <td className="py-3.5 px-4 text-slate-600">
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
                        </td>`;

const target2 = `                        <td className="py-3.5 px-4 text-slate-650">{t.description}</td>`;
const replacement2 = `                        <td className="py-3.5 px-4 text-slate-650">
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
                        </td>`;

code = code.replace(target1, replacement1);
code = code.replace(target2, replacement2);
fs.writeFileSync('src/views/MemberDashboard.tsx', code);
