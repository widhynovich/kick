# Admin Panel - Lobby Logo Manager Guide

## Overview
Fitur admin panel memungkinkan administrator untuk login dan mengupload logo khusus untuk dijadikan loading screen di lobby. Logo yang diupload akan menggantikan logo default (`fps.webp`).

## Akses Admin Panel

### URL
```
http://localhost:3000/admin
```
atau
```
https://yourdomain.com/admin
```

### Credentials Default
- **Username:** `admin`
- **Password:** `admin123`

⚠️ **PENTING:** Ubah password di production!

## Mengubah Credentials Admin

### Method 1: Environment Variable (Recommended untuk Production)
Set environment variable `ADMIN_PASSWORD` sebelum menjalankan server:

**Windows (PowerShell):**
```powershell
$env:ADMIN_PASSWORD = "your_secure_password"
node server.js
```

**Windows (Command Prompt):**
```cmd
set ADMIN_PASSWORD=your_secure_password
node server.js
```

**Linux/Mac:**
```bash
export ADMIN_PASSWORD="your_secure_password"
node server.js
```

**Dengan .env file (gunakan package dotenv):**
```
ADMIN_PASSWORD=your_secure_password
```

### Method 2: Edit Langsung di Code
Edit file `server.js` baris yang berisi `ADMIN_ACCOUNTS`:
```javascript
const ADMIN_ACCOUNTS = {
  'admin': 'your_secure_password' // Change in production!
};
```

## Cara Menggunakan Admin Panel

### Step 1: Login
1. Akses URL `/admin`
2. Masukkan **Admin Username** dan **Admin Password**
3. Klik tombol **Login**

### Step 2: Upload Logo
1. Setelah login berhasil, Anda akan melihat Admin Panel
2. Di section **Logo Preview** akan menampilkan logo saat ini
3. Ada beberapa cara upload:
   - **Klik area upload** untuk membuka file picker
   - **Drag & Drop** file logo ke area upload
4. Pilih file logo dengan format:
   - PNG (.png)
   - WebP (.webp)
   - JPEG (.jpg, .jpeg)
5. **Ukuran maksimal:** 5MB
6. Setelah memilih, akan muncul preview logo
7. Klik tombol **Upload Logo** untuk mengupload

### Step 3: Verifikasi
1. Tunggu notifikasi upload successful
2. Logo akan langsung diupdate di panel
3. Saat user membuka lobby berikutnya, mereka akan melihat logo yang baru diupload

## Fitur Admin Panel

### Dashboard Informasi
- **Current Logo:** Nama file logo yang sedang digunakan
- **Last Updated:** Waktu terakhir logo diupload
- **Admin Username:** Username yang login
- **Logout Button:** Untuk keluar dari admin panel

### Logo Preview
- Menampilkan preview real-time dari logo yang dipilih
- Menampilkan logo saat ini di server

### Upload Form
- File input dengan drag & drop support
- Validasi ukuran file
- Validasi tipe file (hanya image)
- Status loading saat proses upload

## Struktur Folder

```
/deploy/
├── lobby_logo/               # Folder untuk menyimpan logo custom
│   ├── lobby_logo.webp      # Logo yang diupload (name selalu sama)
│   └── metadata.json        # Informasi metadata logo
├── admin.html               # Admin panel UI
├── lobby.html               # Lobby yang akan menampilkan logo
├── server.js                # Backend server dengan admin routes
└── fps.webp                 # Default logo (fallback)
```

## Routes API

### POST /admin/login
**Login untuk admin**
```
Method: POST
URL: /admin/login
Body: {
  "username": "admin",
  "password": "admin123"
}

Response Success (200):
{
  "success": true,
  "message": "Admin login successful",
  "token": "admin:admin:timestamp_base64",
  "username": "admin"
}

Response Error:
{
  "success": false,
  "message": "Invalid username or password"
}
```

### GET /get-lobby-logo
**Mendapat informasi logo saat ini**
```
Method: GET
URL: /get-lobby-logo

Response Success:
{
  "success": true,
  "logoUrl": "/lobby_logo/lobby_logo.webp",
  "logoName": "my_logo.png",
  "lastUpdated": "4/16/2026, 10:30:45 AM"
}
```

### POST /admin/upload-logo
**Upload logo baru**
```
Method: POST
URL: /admin/upload-logo
Content-Type: multipart/form-data
Body:
- logo: (file)
- token: (admin token dari login)

Response Success:
{
  "success": true,
  "message": "Logo uploaded successfully",
  "logoUrl": "/lobby_logo/lobby_logo.webp"
}

Response Error:
{
  "success": false,
  "message": "Error message"
}
```

### GET /admin
**Admin panel page**
```
Method: GET
URL: /admin
Response: admin.html (UI untuk admin panel)
```

## Data Persistensi

Logo dan metadata disimpan di folder `lobby_logo/`:
- **lobby_logo.webp:** File logo yang diupload (selalu disimpan dengan nama ini)
- **metadata.json:** Informasi tentang logo (nama original, waktu upload, user yang upload)

Data ini akan persistent meskipun server restart.

## Keamanan

### Current Implementation
- Token-based authentication (simple)
- File upload validation (size & type)
- Multer middleware untuk handle upload

### Rekomendasi untuk Production
1. ✅ **Ubah default password** menggunakan environment variable
2. ✅ **Gunakan HTTPS** untuk login
3. ✅ **Tambakan rate limiting** untuk endpoint login
4. ✅ **Tambakan encryption** untuk password dalam database
5. ✅ **Setup session timeout** untuk auto-logout

## Troubleshooting

### Upload Gagal
- Pastikan file size < 5MB
- Pastikan format file adalah PNG, WebP, atau JPEG
- Check console untuk error message

### Logo Tidak Update di Lobby
- Refresh halaman lobby dengan Ctrl+R (clear cache)
- Check folder `lobby_logo/` apakah logo_logo.webp sudah ada
- Pastikan `/lobby_logo` route dapat diakses

### Login Gagal
- Pastikan username dan password benar
- Pastikan password sudah diganti dari default `admin123`
- Check environment variable `ADMIN_PASSWORD` jika menggunakan env var

## Customization

### Menambah Admin Account Baru
Edit `ADMIN_ACCOUNTS` di `server.js`:
```javascript
const ADMIN_ACCOUNTS = {
  'admin': process.env.ADMIN_PASSWORD || 'admin123',
  'admin2': 'password2',  // Tambah ini
  'manager': 'password3'  // Atau ini
};
```

### Mengubah Ukuran File Import Maximum
Cari di `server.js` bagian `logoUpload = multer`:
```javascript
limits: { fileSize: 5 * 1024 * 1024 }, // Ubah angka 5 ke nilai lain (dalam MB)
```

### Mengubah Path Logo
Ubah di `server.js`:
```javascript
const logoDir = path.join(__dirname, 'custom_folder_name');
```

## Support

Untuk pertanyaan atau issue terkait admin panel, check log di console server untuk melihat error details.
