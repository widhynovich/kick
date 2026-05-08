# Admin Panel - Quick Reference Card

## 🔐 DEFAULT CREDENTIALS
- **Username:** `admin`
- **Password:** `admin123`

⚠️ **CHANGE THIS IN PRODUCTION!**

## 🌐 ADMIN PANEL URL
```
http://localhost:3000/admin
```

## 📝 QUICK STEPS

### 1️⃣ Login
```
Admin Username: admin
Admin Password: admin123
Click: Login
```

### 2️⃣ Upload Logo
```
File Formats: PNG, WebP, JPEG
Max Size: 5MB
Methods: Click upload or Drag & Drop
Place: Drop in upload area
Click: Upload Logo
Wait: Success notification
```

### 3️⃣ Verify
```
Check logo preview on admin panel ✓
Check current logo information ✓
Refresh lobby page to see new logo ✓
```

---

## 🔧 ENVIRONMENT SETUP

### Windows (PowerShell) - Custom Password
```powershell
$env:ADMIN_PASSWORD = "your_secure_password"
npm start
```

### Windows (CMD) - Custom Password
```cmd
set ADMIN_PASSWORD=your_secure_password
node server.js
```

### Linux/Mac - Custom Password
```bash
export ADMIN_PASSWORD="your_secure_password"
npm start
```

---

## 📁 FILES CREATED/MODIFIED

### New Files
- ✅ `admin.html` - Admin panel interface
- ✅ `ADMIN_PANEL_GUIDE.md` - Full documentation
- ✅ `admin_setup.js` - Setup helper script
- ✅ `lobby_logo/` - Directory for storing logos

### Modified Files
- ✅ `server.js` - Added admin routes & logo management
- ✅ `lobby.html` - Dynamic logo loading

---

## 🚀 GET STARTED

```bash
# 1. Start server
npm start

# 2. Open admin panel in browser
# http://localhost:3000/admin

# 3. Login
# Username: admin
# Password: admin123

# 4. Upload logo
# Choose image file
# Click Upload Logo

# 5. Check lobby
# Go to lobby
# See new logo in loading screen
```

---

## 📊 API QUICK REFERENCE

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/admin` | GET | Admin panel page |
| `/admin/login` | POST | Login endpoint |
| `/get-lobby-logo` | GET | Get current logo info |
| `/admin/upload-logo` | POST | Upload new logo |

---

## ⚙️ CONFIGURATION

### Change Admin Password
**In `server.js` (line with ADMIN_ACCOUNTS):**
```javascript
const ADMIN_ACCOUNTS = {
  'admin': 'your_new_password'
};
```

### Add More Admin Accounts
```javascript
const ADMIN_ACCOUNTS = {
  'admin': 'password1',
  'manager': 'password2',
  'superadmin': 'password3'
};
```

### Change Max Upload Size
**In `server.js` (logoUpload multer config):**
```javascript
limits: { fileSize: 5 * 1024 * 1024 }, // 5MB → change number
```

---

## 💾 DATA STORAGE

```
lobby_logo/
├── lobby_logo.webp     ← Current logo
└── metadata.json       ← Upload info
```

Logo persists across server restarts automatically!

---

## ❌ TROUBLESHOOTING

### Can't Login
- Check username & password
- Make sure password is changed from default

### Upload Fails
- File size must be < 5MB
- Only PNG, WebP, JPEG allowed
- Check console for error details

### Logo Not Showing
- Refresh lobby page (Ctrl+R)
- Clear browser cache
- Check `/lobby_logo/` folder exists

---

## 🔒 SECURITY NOTES

- ⚠️ Change default credentials before production
- ⚠️ Use HTTPS in production
- ⚠️ Keep password strong (min 8 chars, mixed case/numbers)
- ⚠️ Tokens are generated per session

---

## 📞 SUPPORT

For issues or questions:
1. Check `ADMIN_PANEL_GUIDE.md` for full docs
2. Run `node admin_setup.js` for setup info
3. Check server console for error messages
4. Verify all files are in place

---

## ✨ FEATURES

✅ Web-based admin panel
✅ Easy login system
✅ Drag & drop file upload
✅ Real-time preview
✅ File validation
✅ Metadata tracking
✅ Persistent storage
✅ Multiple admin support (configurable)

---

**Last Updated:** April 16, 2026
**Version:** 1.0
