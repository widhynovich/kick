# Admin Panel Debugging Guides

This guide helps you troubleshoot common issues with the admin panel logo upload system using the enhanced console logging.

## Opening Browser Console

1. **Press `F12`** or **Right-click → Inspect**
2. Go to the **Console** tab
3. Check for messages starting with `[ADMIN LOGIN]`, `[LOGO UPLOAD]`, `[GET LOGO]`

---

## Complete Login & Upload Flow - What to Expect

### Step 1: Admin Login
**What happens:**
1. You enter username and password
2. Click "Login"

**Console Output (Expected):**
```
[ADMIN LOGIN] Attempting login for: admin
[ADMIN LOGIN] Success! Token stored: YWRtaW46YWRtaW46MTcxNTgyODk3Ng==...
```

**If login fails:**
```
[ADMIN LOGIN] Attempting login for: admin
[ADMIN LOGIN] Failed: Invalid username or password
```

**Troubleshooting if login fails:**
- ✓ Check username is spelled correctly
- ✓ Check password is correct (default: `admin123`)
- ✓ Verify server is running on port 3000
- ✓ Check network tab to see if request reached server

---

### Step 2: Select Logo File
**Console Output (Expected):**
- No console output when selecting file (this is normal)
- File name appears in the UI showing file size

**Check:**
- File size shown in MB (must be < 5MB)
- File format is PNG, JPG, or WebP

---

### Step 3: Upload Logo
**What happens:**
1. Click "Upload Logo" button
2. File is sent to server with token

**Console Output (Expected):**
```
[LOGO UPLOAD] Uploading file: logo.png Size: 2.45MB
[LOGO UPLOAD] Token being sent: admin:admin:1715828977...
[LOGO UPLOAD] Success! Logo URL: /lobby_logo/lobby_logo.webp
✓ Logo uploaded successfully!
```

**If upload fails with "Unauthorized":**
```
[LOGO UPLOAD] Uploading file: logo.png Size: 2.45MB
[LOGO UPLOAD] Token being sent: admin:admin:1715828977...
[LOGO UPLOAD] Failed: Unauthorized: Invalid token format
```

---

## Common Issues & Solutions

### Issue 1: "Unauthorized: Invalid token format"
**Cause:** Token encoding/decoding mismatch

**Debug steps:**
1. Open Console (F12)
2. Check the token being sent: `console.log(localStorage.getItem('adminToken'))`
3. Should see a string starting with letters: `YWRtaW46...` (base64 encoded)
4. **Server logs should show:** `[LOGO UPLOAD] Invalid token format`

**Solution:**
- Logout and login again
- Try re-uploading
- If problem persists, restart server

---

### Issue 2: "Unauthorized: Invalid token"
**Cause:** Token format invalid or corrupted

**Debug steps:**
```javascript
// In Console, run:
const token = localStorage.getItem('adminToken');
console.log('Token:', token);
console.log('Token length:', token.length);
console.log('First 50 chars:', token.substring(0, 50));

// Try decoding
const decoded = atob(token);
console.log('Decoded:', decoded);
console.log('Starts with admin:', decoded.startsWith('admin:'));
```

**Expected output:**
```
Token: YWRtaW46YWRtaW46MTcxNTgyODk3Ng==
Token length: 42
First 50 chars: YWRtaW46YWRtaW46MTcxNTgyODk3Ng==
Decoded: admin:admin:1715828977
Starts with admin: true
```

**Solution:**
- Clear localStorage: `localStorage.clear()` then refresh
- Login again
- Re-upload

---

### Issue 3: Upload stuck on loading
**Console Output:**
```
[LOGO UPLOAD] Uploading file: logo.png Size: 2.45MB
[LOGO UPLOAD] Token being sent: admin:admin:1715828977...
// No more messages - upload is stuck
```

**Causes:**
1. Server is not running
2. Network connection issue
3. File too large (check size warning)

**Solutions:**
1. **Check server status:**
   - Terminal should show: `Server running on port 3000`
   - If not, start with: `node server.js`

2. **Check network (in Dev Tools → Network tab):**
   - Refresh page
   - Click upload again
   - In Network tab, look for `upload-logo` request
   - Check Status column - should be 200 if success, 4xx if error

3. **Check file size:**
   - Must be less than 5MB
   - Run in console: `console.log(file_size_in_MB)`

---

### Issue 4: Login fails with "Invalid username or password"
**Console Output:**
```
[ADMIN LOGIN] Attempting login for: admin
[ADMIN LOGIN] Failed: Invalid username or password
```

**Debug steps:**
1. Double-check username and password
2. Check server logs for: `[ADMIN LOGIN] Invalid credentials for: admin`
3. Verify `ADMIN_ACCOUNTS` in server.js contains your credentials

**Check credentials:**
```javascript
// Default credentials in server.js
const ADMIN_ACCOUNTS = {
  'admin': 'admin123'
};
```

**To change password:**
1. Edit `server.js`, find `ADMIN_ACCOUNTS`
2. Change value: `'admin': 'your_new_password'`
3. Restart server: `node server.js`

---

## Server Console Logging

When debugging, also watch the **server terminal** for logs:

### Login Flow
```
[ADMIN LOGIN] Attempt for username: admin
[ADMIN LOGIN] Success for: admin
[ADMIN LOGIN] Token generated (raw): admin:admin:1715828977
[ADMIN LOGIN] Token generated (base64): YWRtaW46YWRtaW46MTcxNTgyODk3Ng==
```

### Upload Flow
```
[LOGO UPLOAD] Starting upload for file: logo.png
[LOGO UPLOAD] Removed old logo
[LOGO UPLOAD] File saved to: e:\WGS-ENGINE\deploy\lobby_logo\lobby_logo.webp
[LOGO UPLOAD] Metadata saved. Uploaded by: admin
```

### Logo Serving
```
[GET LOGO] Serving custom logo
[GET LOGO] Serving default logo
```

---

## Complete Debug Checklist

- [ ] Server running (`node server.js` in terminal)
- [ ] Server shows: `Server running on port 3000`
- [ ] Browser console open (F12 → Console tab)
- [ ] Navigate to `/admin` in browser
- [ ] See admin login form
- [ ] Enter username: `admin`, password: `admin123`
- [ ] Console shows: `[ADMIN LOGIN] Success! Token stored: ...`
- [ ] Upload form appears
- [ ] Select a PNG/JPG/WebP file (< 5MB)
- [ ] Click "Upload Logo"
- [ ] Console shows: `[LOGO UPLOAD] Uploading file: ...`
- [ ] Console shows: `[LOGO UPLOAD] Success! Logo URL: ...`
- [ ] Green success message appears
- [ ] Check `/lobby` page - custom logo should appear in loading screen

---

## Advanced Debugging

### Check directory exists
```javascript
// In server.js, check if directory was created:
// Look at server start-up messages
// Directory should be at: e:\WGS-ENGINE\deploy\lobby_logo\
```

### Check uploaded file exists
```javascript
// In server terminal, after upload:
// Run: dir lobby_logo
// Should see: lobby_logo.webp and metadata.json
```

### Manual test upload using cURL
```bash
# Get token first (login)
curl -X POST http://localhost:3000/admin/login ^
  -H "Content-Type: application/json" ^
  -d "{\"username\": \"admin\", \"password\": \"admin123\"}"

# Response will include token
# Then upload with that token:
curl -X POST http://localhost:3000/admin/upload-logo ^
  -F "logo=@path/to/logo.png" ^
  -F "token=YOUR_TOKEN_HERE"
```

---

## Getting Help

When reporting issues, include:
1. **Browser console output** (F12 → Console)
2. **Server terminal output** (copy/paste last 20 lines)
3. **Steps to reproduce**
4. **Expected vs actual behavior**
5. **Browser and OS** (Windows 10, Chrome v120, etc.)

---

## Quick Reference: Token Format

**Format:** `admin:username:timestamp` (base64 encoded)

**Example:**
- Raw: `admin:admin:1715828977`
- Base64: `YWRtaW46YWRtaW46MTcxNTgyODk3Ng==`

**To decode in browser console:**
```javascript
atob('YWRtaW46YWRtaW46MTcxNTgyODk3Ng==')
// Output: admin:admin:1715828977
```

---

## Files Structure

```
e:\WGS-ENGINE\deploy\
├── server.js              (Backend - runs on port 3000)
├── admin.html             (Admin panel - at /admin)
├── lobby.html             (Lobby with dynamic logo loading)
├── lobby_logo/            (Storage for uploaded files)
│   ├── lobby_logo.webp    (Current uploaded logo)
│   └── metadata.json      (Upload metadata)
└── fps.webp               (Default logo if no custom upload)
```

---

**Last Updated:** 2024
**Version:** 1.0 with Enhanced Logging
