const fs = require('fs');
let code = fs.readFileSync('src/server/routes.ts', 'utf8');

const target2 = \`    db.transactions.unshift({
      id: txId,
      memberId: member.id,
      memberName: member.fullName,
      type: type as any,
      amount: txAmount,
      description: description || \\\`\\\${\\\${type === 'REFUND' ? 'Refund' : 'Withdrawal'} from \\\${\\\${accountType.replace(/([A-Z])/g, ' $1')}\\\`,
      processedBy: operatorName,
      createdAt: new Date().toISOString()
    });\`;

const replacement2 = \`    db.transactions.unshift({
      id: txId,
      memberId: member.id,
      memberName: member.fullName,
      type: type as any,
      amount: txAmount,
      description: description || \\\`\\\${\\\${type === 'REFUND' ? 'Refund' : 'Withdrawal'} from \\\${\\\${accountType.replace(/([A-Z])/g, ' $1')}\\\`,
      processedBy: operatorName,
      createdAt: new Date().toISOString(),
      releaseMethod: releaseMethod || 'CASH',
      gcashNumber: releaseMethod === 'GCASH' ? member.gcashNumber : undefined,
      gcashRefNumber: releaseMethod === 'GCASH' ? gcashRefNumber : undefined
    });\`;

code = code.replace(target2, replacement2);
fs.writeFileSync('src/server/routes.ts', code);
