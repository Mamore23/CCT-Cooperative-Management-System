const fs = require('fs');
let code = fs.readFileSync('src/server/routes.ts', 'utf8');

const target3 = `  if ((type === 'WITHDRAWAL' || type === 'REFUND') && releaseMethod === 'GCASH' && !gcashRefNumber) {
    res.status(400).json({ error: 'GCash Transaction Reference Number is required for GCash withdrawals.' });
    return;
  }`;

const replacement3 = `  if ((type === 'WITHDRAWAL' || type === 'REFUND') && releaseMethod === 'GCASH') {
    if (!member.gcashNumber) {
      res.status(400).json({ error: 'Member does not have a registered GCash number in their profile.' });
      return;
    }
    if (!gcashRefNumber) {
      res.status(400).json({ error: 'GCash Transaction Reference Number is required for GCash withdrawals.' });
      return;
    }
  }`;

if (code.includes(target3)) code = code.replace(target3, replacement3);

fs.writeFileSync('src/server/routes.ts', code);
