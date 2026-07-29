const fs = require('fs');
const dbPath = './database.json';
const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
console.log("Current QR length:", db.systemSettings.gcashConfig.qrCodeUrl.length);
console.log("Starts with:", db.systemSettings.gcashConfig.qrCodeUrl.substring(0, 50));
