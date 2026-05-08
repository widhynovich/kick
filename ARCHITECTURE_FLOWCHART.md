# 🗺️ ADMIN PANEL - ARCHITECTURE & FLOW

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     CLIENT SIDE                          │
│                   (Web Browser)                          │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────────┐      ┌──────────────────┐        │
│  │   admin.html     │      │   lobby.html     │        │
│  │  - Login Form    │      │  - Loading Screen│        │
│  │  - Upload Form   │      │  - Logo Display  │        │
│  │  - Preview       │      │                  │        │
│  └────────┬─────────┘      └────────┬─────────┘        │
│           │                         │                   │
│           ├─────────────────────────┘                   │
│           │                                             │
│           v                                             │
│        LocalStorage (Session Token, Cache)              │
│                                                          │
└─────────────────────────────────────────────────────────┘
              │                            │
              │ HTTP                       │ HTTP
              │ Requests                   │ Requests
              │                            │
              v                            v
┌─────────────────────────────────────────────────────────┐
│                     SERVER SIDE                          │
│                (Node.js + Express)                       │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────────────────┐                           │
│  │    API ENDPOINTS         │                           │
│  ├──────────────────────────┤                           │
│  │ POST /admin/login        │─→ Authenticate Admin      │
│  │ POST /admin/upload-logo  │─→ Handle Upload           │
│  │ GET /get-lobby-logo      │─→ Return Logo Info        │
│  │ GET /admin               │─→ Serve Admin Panel       │
│  │ GET /lobby_logo/*        │─→ Serve Logo Files        │
│  └──────────────────────────┘                           │
│                                                          │
│  ┌──────────────────────────┐                           │
│  │    CONFIGS & VARS        │                           │
│  ├──────────────────────────┤                           │
│  │ ADMIN_ACCOUNTS{}         │                           │
│  │ logoDir = lobby_logo/    │                           │
│  │ logoMetadata{}           │                           │
│  │ currentLogoFile          │                           │
│  └──────────────────────────┘                           │
│                                                          │
│  ┌──────────────────────────┐                           │
│  │   MULTER (File Upload)   │                           │
│  ├──────────────────────────┤                           │
│  │ - File size limit: 5MB   │                           │
│  │ - Allowed types: IMG     │                           │
│  │ - Dest: lobby_logo/      │                           │
│  └──────────────────────────┘                           │
│                                                          │
└─────────────────────────────────────────────────────────┘
              ▲
              │ File Storage
              │ Read/Write
              │
              v
┌─────────────────────────────────────────────────────────┐
│                     DISK STORAGE                         │
│                  (File System)                           │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  lobby_logo/                                             │
│  ├── lobby_logo.webp   ← Current Logo                   │
│  └── metadata.json     ← Upload Info                    │
│                                                          │
│  (Always saved, survives restart)                       │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## Admin Upload Flow

```
Admin User                Admin Server              Disk Storage
    │                          │                          │
    │  1. Open /admin         │                          │
    ├─────────────────────→   │                          │
    │                    (Serve admin.html)              │
    │  ←─────────────────────  │                          │
    │  (admin.html loaded)     │                          │
    │                          │                          │
    │  2. Submit Login         │                          │
    ├─────────────────────→   │                          │
    │  (username/password)    POST /admin/login           │
    │                          │                          │
    │                    3. Verify Credentials           │
    │                          │                          │
    │  ←─────────────────────  │                          │
    │  (Return token)          │                          │
    │                          │                          │
    │  4. Select & Upload Logo │                          │
    │  (File selected)         │                          │
    ├─────────────────────→   │                          │
    │  (multipart/form-data)   │ POST /admin/upload-logo  │
    │  (logo + token)          │                          │
    │                          │                          │
    │                    5. Validate File                │
    │                          │                          │
    │                    6. Save to Disk  ───────────→  │
    │                          │  (lobby_logo.webp)      │
    │                          │  (metadata.json)        │
    │                          │                 (Saved!) │
    │                          │                          │
    │  ←─────────────────────  │                          │
    │  (Upload Success)        │                          │
    │                          │                          │
    │  (See updated preview)   │                          │
    │
    │
    │
Lobby Player          Lobby Server              Disk Storage
    │                      │                          │
    │  1. Open /lobby      │                          │
    ├────────────────────→ │                          │
    │                 (Serve lobby.html)              │
    │  ←──────────────────  │                          │
    │                      │                          │
    │  2. loadLobbyLogo()  │                          │
    │  (Auto-called)       │                          │
    │                      │                          │
    ├────────────────────→ │ GET /get-lobby-logo   │
    │                      │                          │
    │                      │ 3. Read from Disk ──→ │
    │                      │   (lobby_logo.webp)    │
    │                      │ ←──────────────────── │
    │  ←──────────────────  │ (Return logo URL)     │
    │  (Logo URL)          │                          │
    │                      │                          │
    │  4. Display Logo     │                          │
    │  (In loading screen) │                          │
    │                      │                          │
    ✓ User sees updated logo!
```

---

## File Structure & Flow

```
┌─ ADMIN LOGIN ────────────────────────────────┐
│                                               │
│  admin.html                                   │
│  │                                            │
│  ├─ Shows login form                         │
│  │                                            │
│  └─ POST /admin/login                        │
│     │                                         │
│     └─ server.js                             │
│        ├─ Check ADMIN_ACCOUNTS{}             │
│        ├─ Generate token                     │
│        └─ Return token                       │
│                                               │
└───────────────────────────────────────────────┘

┌─ ADMIN UPLOAD ────────────────────────────────┐
│                                                │
│  admin.html                                    │
│  │                                             │
│  ├─ Show upload form                          │
│  ├─ Drag & drop support                       │
│  ├─ File validation                           │
│  ├─ Preview image                             │
│  │                                             │
│  └─ POST /admin/upload-logo                   │
│     │                                          │
│     └─ server.js                              │
│        ├─ Multer middleware                   │
│        │  ├─ Validate file type              │
│        │  ├─ Check file size                 │
│        │  └─ Temp save to /lobby_logo/       │
│        │                                      │
│        ├─ Parse token from request            │
│        ├─ Rename file: → lobby_logo.webp     │
│        ├─ Save metadata.json                  │
│        │  ├─ originalname                    │
│        │  ├─ uploadedAt (timestamp)          │
│        │  └─ uploadedBy (admin)              │
│        │                                      │
│        └─ Return success response             │
│                                                │
│        DISK STORAGE                           │
│        lobby_logo/                            │
│        ├─ lobby_logo.webp (SAVED!)           │
│        └─ metadata.json (SAVED!)             │
│                                                │
└────────────────────────────────────────────────┘

┌─ LOBBY LOAD ───────────────────────────────────┐
│                                                 │
│  lobby.html (on page load)                     │
│  │                                              │
│  └─ window.addEventListener('load')            │
│     └─ loadLobbyLogo()                         │
│        │                                        │
│        └─ GET /get-lobby-logo                  │
│           │                                     │
│           └─ server.js                         │
│              ├─ Check /lobby_logo/lobby*       │
│              ├─ Build response:                │
│              │  ├─ logoUrl                    │
│              │  ├─ logoName                   │
│              │  └─ lastUpdated                │
│              │                                 │
│              └─ Return JSON response           │
│                                                 │
│        ← logo.logoUrl received                 │
│        ← Set img src = logoUrl                │
│        ← Add cache buster ?t=timestamp        │
│                                                 │
│  ✓ Logo displays in loading screen             │
│                                                 │
└────────────────────────────────────────────────┘
```

---

## Data Flow Diagram

```
                    ADMIN PANEL
                    (admin.html)
                         │
                         │ POST /admin/login
                         ├─────────────────────┐
                         │                      │
                    ┌────v─────┐               │
                    │ Validate │               │
                    │ Creds    │               │
                    └────┬─────┘               │
                         │                      │
                    Token Generated             │
                         │                      │
                    stored in:                  │
                    - localStorage              │
                    - session (client-side)     │
                         │                      │
                    ┌────v──────────────────────┘
                    │
            ┌───────v────────┐
            │  ADMIN PANEL   │  (authenticated)
            │  - Dashboard   │
            │  - Upload Form │
            │  - Logo Preview│
            └───────┬────────┘
                    │
                    │ POST /admin/upload-logo
                    │ (with token + file)
                    │
            ┌───────v────────────────────┐
            │   SERVER VALIDATION        │
            ├─────────────────────────────┤
            │ 1. Verify token             │
            │ 2. Validate file type       │
            │ 3. Validate file size       │
            │ 4. Validate dimensions      │
            └───────┬────────────────────┘
                    │
                    │ ✓ All valid
                    │
            ┌───────v────────────────────┐
            │   FILE PROCESSING          │
            ├─────────────────────────────┤
            │ 1. Save to temp location    │
            │ 2. Rename to standard name  │
            │ 3. Create metadata file     │
            │ 4. Update in-memory state   │
            └───────┬────────────────────┘
                    │
                    │ DISK WRITE
                    │
            ┌───────v────────────────────┐
            │   PERSISTENT STORAGE       │
            ├─────────────────────────────┤
            │ lobby_logo/                 │
            │ ├─ lobby_logo.webp (FILE)  │
            │ └─ metadata.json (INFO)    │
            └───────┬────────────────────┘
                    │
                    │ Response sent
                    │
            ┌───────v────────────────────┐
            │  ADMIN SEES SUCCESS         │
            ├─────────────────────────────┤
            │ ✓ Upload notification       │
            │ ✓ Preview updated           │
            │ ✓ Metadata displayed        │
            └────────────────────────────┘


                    USER → LOBBY
                         │
                    Open /lobby.html
                         │
                    ┌────v──────────┐
                    │ On Page Load   │
                    │ Call Function: │
                    │ loadLobbyLogo()│
                    └────┬───────────┘
                         │
                    GET /get-lobby-logo
                         │
                    ┌────v──────────────────┐
                    │   SERVER CHECKS       │
                    ├──────────────────────┤
                    │ Is custom logo exists?│
                    │ YES → Return URL      │
                    │ NO → Return default   │
                    └────┬─────────────────┘
                         │
                    Response with:
                    {
                      logoUrl: "/lobby_logo/...",
                      logoName: "my_logo.png",
                      lastUpdated: "..."
                    }
                         │
                    ┌────v──────────────────┐
                    │  UPDATE DOM            │
                    ├──────────────────────┤
                    │ Set img.src =         │
                    │ data.logoUrl +        │
                    │ "?t=" + timestamp     │
                    └────┬─────────────────┘
                         │
                    ┌────v──────────────────┐
                    │  LOGO DISPLAYED       │
                    ├──────────────────────┤
                    │ Custom logo shows     │
                    │ in loading screen      │
                    └──────────────────────┘
```

---

## Request/Response Flow

### 1. Admin Login

```
REQUEST:
POST /admin/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}

RESPONSE (Success - 200):
{
  "success": true,
  "message": "Admin login successful",
  "token": "admin:admin:1713276645123_base64",
  "username": "admin"
}

RESPONSE (Error - 200):
{
  "success": false,
  "message": "Invalid username or password"
}
```

### 2. Upload Logo

```
REQUEST:
POST /admin/upload-logo
Content-Type: multipart/form-data

Form Data:
- logo: [binary file]
- token: "admin:admin:1713276645123"

RESPONSE (Success - 200):
{
  "success": true,
  "message": "Logo uploaded successfully",
  "logoUrl": "/lobby_logo/lobby_logo.webp"
}

RESPONSE (Error - 200):
{
  "success": false,
  "message": "File too large" / "Invalid file type"
}
```

### 3. Get Logo Info

```
REQUEST:
GET /get-lobby-logo

RESPONSE (Success - 200):
{
  "success": true,
  "logoUrl": "/lobby_logo/lobby_logo.webp",
  "logoName": "my_logo.png",
  "lastUpdated": "4/16/2026, 10:30:45 AM"
}

RESPONSE (No custom logo):
{
  "success": true,
  "logoUrl": "/fps.webp",
  "logoName": "fps.webp",
  "lastUpdated": "Default"
}
```

---

## Component Diagram

```
┌──────────────────────────────────────────────┐
│          Admin Panel System                    │
└──────────────────────────────────────────────┘
         │          │          │          │
         │          │          │          │
    ┌────v──┐  ┌────v──┐  ┌────v──┐  ┌───v────┐
    │ Auth  │  │Upload │  │Validate│  │Storage │
    │Module │  │Module │  │Module  │  │Module  │
    └────┬──┘  └────┬──┘  └────┬───┘  └───┬────┘
         │          │          │           │
         └──────────┴──────────┴───────────┘
                    │
            ┌───────v────────┐
            │   DB/Disk API   │
            └────────────────┘
```

---

## Component Breakdown

| Component | Purpose | Location |
|-----------|---------|----------|
| **Auth Module** | Login verification | server.js: POST /admin/login |
| **Upload Module** | File handling | server.js: multer config |
| **Validation Module** | File check | server.js: logoUpload middleware |
| **Storage Module** | Disk I/O | server.js: fs operations |
| **Frontend UI** | User interface | admin.html |
| **Metadata** | Track info | lobby_logo/metadata.json |
| **Static Serve** | File serving | server.js: express.static |

---

## State Management

```
CLIENT STATE:
├─ adminToken (localStorage)
├─ adminUser (localStorage)
├─ currentAdmin (Session)
├─ previewImage (DOM)
└─ selectedFile (FileInput)

SERVER STATE:
├─ ADMIN_ACCOUNTS {} (Config)
├─ logoDir (Path)
├─ currentLogoFile (String)
├─ logoMetadata {} (Memory + Disk)
└─ Rate Limit Map (In-Memory)

PERSISTENT STATE (Disk):
├─ lobby_logo/
│  ├─ lobby_logo.webp
│  └─ metadata.json
└─ (Survives restart)
```

---

## Error Handling Flow

```
User Action
    │
    v
Validation
    │
    ├─ VALID   ──────────→ Process
    │                       │
    │                       v
    │                    Success
    │                       │
    │                       └─→ Success Response
    │
    └─ INVALID ──────────→ Error
                            │
                            ├─ Invalid credentials
                            ├─ File too large
                            ├─ Invalid file type
                            ├─ Storage error
                            │
                            └─→ Error Response
                               (With message)
```

---

This architecture ensures:
✅ Secure authentication
✅ Reliable file handling  
✅ Persistent storage
✅ Error recovery
✅ Dynamic logo loading
✅ Scalable design
