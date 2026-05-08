# 🔧 File Editor & Hot-Reload System - Quick Start Guide

## ✅ System Status
All components are now properly configured and integrated:
- ✅ Dependencies installed (chokidar added)
- ✅ Router ordering fixed (/editor before catch-all)
- ✅ Socket.IO hot-reload listeners added
- ✅ Authentication with JWT tokens
- ✅ Access token generation via GET method
- ✅ Auto-save and multi-tab editing

---

## 🚀 Quick Access Methods

### **Method 1: Login in Browser (No Token Needed)**
```
http://localhost:6767/editor
```
Then login with:
- **Username:** `Golden_Game989`
- **Password:** `Golden_Game989/***`

### **Method 2: Access Token URL (Shared Link)**
```bash
# 1. Generate a token (POST request)
curl -X POST http://localhost:6767/api/file-editor/generate-token \
  -H "Content-Type: application/json" \
  -d '{"username":"Golden_Game989","password":"Golden_Game989/***","permissions":{"read":true,"write":true}}'
```

Response will include:
```json
{
  "success": true,
  "token": "abc123def456...(64 chars)...",
  "url": "http://localhost:6767/editor?access=abc123def456...",
  "expiresAt": "2026-04-26T12:34:56.789Z",
  "permissions": {
    "read": true,
    "write": true,
    "delete": false
  }
}
```

**2. Share the URL with others** - they can click it directly with no login!
```
http://localhost:6767/editor?access=TOKEN_HERE
```

---

## 📋 Features

### **File Management**
- ✏️ **Edit Files** - Support for .js, .html, .css, .json, .md, .txt, .sql, .py, .java
- 📁 **Browse** - Directory tree with full path navigation
- ➕ **Create** - New files with any supported extension
- 🗑️ **Delete** - Remove files (with confirmation)
- 📝 **Rename** - Change file names/paths
- 💾 **Auto-Save** - Files save automatically
- 🔄 **Hot-Reload** - Changes broadcast via Socket.IO to all connected clients

### **Editor Experience**
- 🎨 **Syntax Highlighting** - Code colors for all supported languages
- 📑 **Multi-Tab Editing** - Open multiple files simultaneously
- ⌨️ **Keyboard Shortcut** - Press `Ctrl+S` (or `Cmd+S` on Mac) to save
- 🔔 **Notifications** - Real-time feedback on actions
- 📊 **File Stats** - Size, line count, last modified time

### **Security**
- 🔐 **JWT Authentication** - Secure token-based sessions (24h expiry)
- 🎫 **Access Tokens** - URL-based access with custom permissions (7d expiry)
- ✅ **Permissions Control** - Grant read/write/delete access per token
- 🚫 **Path Validation** - Prevents directory traversal attacks
- ⛔ **Extension Whitelist** - Only allows safe file types

---

## 🔐 Permission Levels

### **Tokens can have different permissions:**

```bash
# Full access (read, write, delete)
{"permissions":{"read":true,"write":true,"delete":true}}

# Read-only access
{"permissions":{"read":true,"write":false,"delete":false}}

# Read + Write (no delete)
{"permissions":{"read":true,"write":true,"delete":false}}
```

---

## 🎬 Live Example: Complete Workflow

### **Step 1: Start Server**
```bash
npm install  # Install dependencies (includes chokidar)
npm start    # Server runs on port 6767
```

### **Step 2: Generate Access Token for Team Member**
```bash
curl -X POST http://localhost:6767/api/file-editor/generate-token \
  -H "Content-Type: application/json" \
  -d '{
    "username":"Golden_Game989",
    "password":"Golden_Game989/***",
    "permissions":{"read":true,"write":true}
  }'
```

### **Step 3: Share the Link**
Copy the `url` from response and send to your team:
```
http://localhost:6767/editor?access=a1b2c3d4e5f6...
```

### **Step 4: Team Member Opens & Edits**
- Opens the link in browser
- No login needed!
- Can see and edit files
- Changes auto-reload on all connected browsers

### **Step 5: Auto-Compilation (Real-time)**
- Edits to `.js` files trigger Socket.IO broadcasts
- Connected clients see `💾 File updated` notification
- File content auto-refreshes in editor
- Perfect for collaborative coding!

---

## 🛠️ API Endpoints

### **Authentication**
```
POST /api/file-editor/login
  Body: {username, password}
  Response: {success, token, user}

POST /api/file-editor/generate-token
  Body: {username, password, permissions}
  Response: {success, token, url, expiresAt}

GET /api/file-editor/user
  Headers: Authorization: Bearer TOKEN
  Response: {success, user}
```

### **File Operations**
```
GET /api/file-editor/list?path=DIR_PATH
  Headers: Authorization: Bearer TOKEN
  Response: {success, path, items[]}

GET /api/file-editor/read?path=FILE_PATH
  Headers: Authorization: Bearer TOKEN
  Response: {success, content, size, mtime}

POST /api/file-editor/write
  Body: {path, content}
  Headers: Authorization: Bearer TOKEN
  Response: {success, message, mtime}

POST /api/file-editor/create
  Body: {path, content?}
  Headers: Authorization: Bearer TOKEN
  Response: {success, path}

DELETE /api/file-editor/delete?path=FILE_PATH
  Headers: Authorization: Bearer TOKEN
  Response: {success, message}

POST /api/file-editor/rename
  Body: {oldPath, newPath}
  Headers: Authorization: Bearer TOKEN
  Response: {success, message}
```

---

## 🔍 Debugging Tips

### **Check if editor is accessible:**
```bash
curl http://localhost:6767/editor
# Should return HTML, not redirect
```

### **Verify server is running:**
```bash
curl http://localhost:6767/api/file-editor/user \
  -H "Authorization: Bearer any_invalid_token"
# Should return 401 error (not 404)
```

### **Check Socket.IO connection:**
- Open browser DevTools (F12)
- Go to Network tab
- Refresh editor page
- Should see websocket connection to `/socket.io/?`
- Check Console for Socket.IO logs

### **View access tokens stored:**
```bash
cat .access_tokens.json
```

---

## ⚙️ Configuration

### **Change JWT Secret (Production)**
Edit `server.js` line ~29:
```javascript
const JWT_SECRET = process.env.JWT_SECRET || 'YOUR_SECURE_SECRET_HERE';
```

### **Change Admin Credentials**
Edit `server.js` line ~44:
```javascript
const ADMIN_ACCOUNTS = {
  'YourUsername': 'YourPassword'
};
```

### **Add More File Types**
Edit `file-editor.js` line ~69:
```javascript
this.allowedExtensions = ['.js', '.html', '.css', '.json', '.md', '.txt', '.sql', '.py', '.java', '.ts', '.jsx'];
```

### **Change Token Expiry**
Edit `file-editor.js` line ~22 (for access tokens):
```javascript
expiresAt: Date.now() + (7 * 24 * 60 * 60 * 1000) // 7 days
```

---

## 🎯 Use Cases

### **Remote File Editing**
- Edit server files without SSH access
- No terminal needed, just a browser
- Perfect for web hosting without built-in IDE

### **Team Collaboration**
- Multiple people edit files simultaneously
- See updates in real-time with hot-reload
- Ideal for HTML/CSS/JS prototyping

### **Deployment Automation**
- Edit config files on production
- Apply changes immediately
- No redeploy needed for text edits

### **Educational Use**
- Students edit code in browser
- Instructor monitors changes live
- Demo code to entire class

---

## ⚡ Performance Notes

- **File Size Limit:** Currently unlimited (set via Express config)
- **Concurrent Connections:** Limited by Node.js event loop
- **File Watch Performance:** Uses efficient chokidar library
- **Memory Usage:** Minimal - only loads files being edited

---

## 🐛 Known Limitations

1. **No real code execution** - Files are edited/stored but not automatically run
2. **No git integration** - Use git CLI separately if needed
3. **No collaboration cursors** - Edits aren't position-tracked
4. **Basic syntax highlighting** - Uses Highlight.js (not LSP-based)
5. **No file diffs** - Can't see what changed between versions

---

## 📞 Support

For issues:
1. Check browser DevTools Console (F12)
2. Check server terminal for error logs
3. Verify token is still valid (check expiry)
4. Clear sessionStorage: `sessionStorage.clear()`
5. Try accessing `/editor` directly (no token)

---

**Happy editing! 🚀**