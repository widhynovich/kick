#!/usr/bin/env node

/**
 * QUICK START GUIDE - Admin Panel Testing
 * 
 * Ini adalah file untuk setup dan testing admin panel
 * Run: node admin_setup.js
 */

const fs = require('fs');
const path = require('path');

console.log(`
╔════════════════════════════════════════════════════════════════════╗
║       ADMIN PANEL - SETUP & QUICK START GUIDE                     ║
╚════════════════════════════════════════════════════════════════════╝
`);

// Check if required files exist
const requiredFiles = ['admin.html', 'server.js', 'lobby.html'];
const missingFiles = requiredFiles.filter(f => !fs.existsSync(path.join(__dirname, f)));

if (missingFiles.length > 0) {
  console.log('❌ MISSING FILES:');
  missingFiles.forEach(f => console.log(`   - ${f}`));
  process.exit(1);
}

console.log('✅ All required files found!');

// Create lobby_logo directory if not exists
const logoDir = path.join(__dirname, 'lobby_logo');
if (!fs.existsSync(logoDir)) {
  fs.mkdirSync(logoDir);
  console.log('✅ Created lobby_logo directory');
} else {
  console.log('✅ lobby_logo directory exists');
}

console.log(`
╔════════════════════════════════════════════════════════════════════╗
║                   SETUP INSTRUCTIONS                               ║
╚════════════════════════════════════════════════════════════════════╝

1. START SERVER
   Command: npm start  (or: node server.js)

2. OPEN ADMIN PANEL
   URL: http://localhost:3000/admin

3. DEFAULT CREDENTIALS
   Username: admin
   Password: admin123

4. CHANGE PASSWORD (Production)
   Set environment variable before starting server:
   
   Windows (PowerShell):
   $env:ADMIN_PASSWORD = "your_new_password"
   
   Linux/Mac:
   export ADMIN_PASSWORD="your_new_password"

5. UPLOAD LOGO
   - Click on upload area or drag & drop
   - Select PNG, WebP, or JPEG file (max 5MB)
   - Click "Upload Logo" button
   - Logo will be loaded in lobby on next visit

╔════════════════════════════════════════════════════════════════════╗
║                    API ENDPOINTS                                    ║
╚════════════════════════════════════════════════════════════════════╝

GET /admin
  - Serves admin panel UI

POST /admin/login
  - Login endpoint
  - Body: { username, password }

GET /get-lobby-logo
  - Get current lobby logo info
  - Returns: { logoUrl, logoName, lastUpdated }

POST /admin/upload-logo
  - Upload new logo
  - Requires: multipart/form-data with 'logo' file and 'token'

╔════════════════════════════════════════════════════════════════════╗
║                    FOLDER STRUCTURE                                 ║
╚════════════════════════════════════════════════════════════════════╝

`);

console.log(`deploy/
├── lobby_logo/               (NEW) Menyimpan logo custom
│   ├── lobby_logo.webp      Logo yang diupload
│   └── metadata.json        Informasi metadata
├── admin.html               (NEW) Admin panel interface
├── ADMIN_PANEL_GUIDE.md     (NEW) Dokumentasi lengkap
├── lobby.html               (UPDATED) Load logo dinamis
├── server.js                (UPDATED) Backend routes
└── ...
`);

console.log(`
╔════════════════════════════════════════════════════════════════════╗
║                   TESTING CHECKLIST                                 ║
╚════════════════════════════════════════════════════════════════════╝

□ Admin panel loads at /admin
□ Can login with admin/admin123
□ Can upload logo file (try fps.webp)
□ Logo preview shows after selection
□ Upload success notification appears
□ Logo shows in lobby loading screen
□ Logo persists after server restart
□ Metadata file created in lobby_logo/
□ Different admins can see upload history

╔════════════════════════════════════════════════════════════════════╗
║                   COMMANDS TO RUN                                   ║
╚════════════════════════════════════════════════════════════════════╝

1. Start server with npm:
   npm start

2. Start server directly:
   node server.js

3. Start with custom admin password:
   (Windows PowerShell)
   $env:ADMIN_PASSWORD="MySecurePass"; npm start

4. Check lobby_logo content:
   dir lobby_logo  (Windows)
   ls -la lobby_logo  (Linux/Mac)

`);

// Display current setup status
console.log(`
╔════════════════════════════════════════════════════════════════════╗
║                   CURRENT SETUP STATUS                              ║
╚════════════════════════════════════════════════════════════════════╝
`);

const status = {
  'Admin Panel File': fs.existsSync(path.join(__dirname, 'admin.html')),
  'Logo Directory': fs.existsSync(logoDir),
  'Server Updated': checkServerUpdated(),
  'Lobby Updated': checkLobbyUpdated(),
};

Object.entries(status).forEach(([key, value]) => {
  console.log(`${value ? '✅' : '❌'} ${key}`);
});

console.log(`
╔════════════════════════════════════════════════════════════════════╗
║              READY TO USE! 🚀                                       ║
╚════════════════════════════════════════════════════════════════════╝

Next Steps:
1. Start your server (npm start)
2. Go to http://localhost:3000/admin
3. Login with admin/admin123
4. Upload a logo
5. Check ~/.../lobby and refresh to see new logo

Happy uploading! 🎨
`);

// Helper functions
function checkServerUpdated() {
  const content = fs.readFileSync(path.join(__dirname, 'server.js'), 'utf-8');
  return content.includes('app.post(\'/admin/login\'') && 
         content.includes('logoDir') &&
         content.includes('/get-lobby-logo');
}

function checkLobbyUpdated() {
  const content = fs.readFileSync(path.join(__dirname, 'lobby.html'), 'utf-8');
  return content.includes('loadLobbyLogo()') && 
         content.includes('id="loadingLogo"');
}
