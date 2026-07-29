const fs = require('fs');
const dbPath = './db.json';
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
console.log("Current QR length:", db.systemSettings.gcashConfig.qrCodeUrl.length);
