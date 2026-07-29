const fs = require('fs');
let code = fs.readFileSync('src/server/routes.ts', 'utf8');

const target1 = `  if ((type === 'WITHDRAWAL' || type === 'REFUND') && releaseMethod === 'GCASH' && !gcashRefNumber) {
    res.status(400).json({ error: 'GCash Transaction Reference Number is required for GCash withdrawals.' });
    return;
  }`;

const replacement1 = `  if ((type === 'WITHDRAWAL' || type === 'REFUND') && releaseMethod === 'GCASH') {
    if (!member.gcashNumber) {
      res.status(400).json({ error: 'Member does not have a registered GCash number in their profile.' });
      return;
    }
    if (!gcashRefNumber) {
      res.status(400).json({ error: 'GCash Transaction Reference Number is required for GCash withdrawals.' });
      return;
    }
  }`;

const target2 = `    db.transactions.unshift({
      id: txId,
      memberId: member.id,
      memberName: member.fullName,
      type: type as any,
      amount: txAmount,
      description: description || \`\${type === 'REFUND' ? 'Refund' : 'Withdrawal'} from \${accountType.replace(/([A-Z])/g, ' $1')}\`,
      processedBy: operatorName,
      createdAt: new Date().toISOString()
    });`;

const replacement2 = `    db.transactions.unshift({
      id: txId,
      memberId: member.id,
      memberName: member.fullName,
      type: type as any,
      amount: txAmount,
      description: description || \`\${type === 'REFUND' ? 'Refund' : 'Withdrawal'} from \${accountType.replace(/([A-Z])/g, ' $1')}\`,
      processedBy: operatorName,
      createdAt: new Date().toISOString(),
      releaseMethod: releaseMethod || 'CASH',
      gcashNumber: releaseMethod === 'GCASH' ? member.gcashNumber : undefined,
      gcashRefNumber: releaseMethod === 'GCASH' ? gcashRefNumber : undefined
    });`;

code = code.replace(target1, replacement1);
code = code.replace(target2, replacement2);
fs.writeFileSync('src/server/routes.ts', code);
