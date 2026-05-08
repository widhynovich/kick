# Room System Implementation Guide

## Fitur yang Telah Diimplementasikan

### 1. **Database** (database.js)
✅ Tabel `rooms` - Menyimpan data room
✅ Tabel `room_members` - Menyimpan member dalam setiap room
✅ Fungsi-fungsi room management:
- `createRoom()` - Membuat room baru
- `getRooms()` - Mengambil daftar room dengan pagination
- `getRoomById()` - Mengambil detail room
- `getRoomMembers()` - Mengambil daftar member dalam room
- `addRoomMember()` - Menambah member ke room
- `removeRoomMember()` - Menghapus member dari room
- `updateRoomStatus()` - Update status room (waiting/started)
- `deleteRoom()` - Menghapus room

### 2. **Server** (server.js)

#### Room Configuration (Admin Settings)
```javascript
ROOM_CONFIG = {
  creationPrice: 3000,        // Harga membuat room
  minPlayers: 2,              // Min pemain untuk mulai game
  maxPlayers: 5,              // Max pemain per room
  maxRoomsCount: 100,         // Max total rooms
  durationOptions: [5, 10, 20] // Opsi durasi game
}
```

#### REST Endpoints
- `GET /room-config/get` - Ambil konfigurasi room (public)
- `POST /room-config/set` - Set konfigurasi room (butuh secret key)

#### Socket Events
1. **listRooms** - Menampilkan daftar room dengan pagination
   ```javascript
   socket.emit('listRooms', { page: 1 })
   socket.on('roomsListed', (data) => {...})
   ```

2. **createRoom** - Membuat room baru
   ```javascript
   socket.emit('createRoom', {
     userId, username, roomName, duration
   })
   socket.on('roomCreated', (data) => {...})
   ```

3. **joinRoom** - Masuk ke room
   ```javascript
   socket.emit('joinRoom', {
     userId, username, roomId
   })
   socket.on('roomJoined', (data) => {...})
   ```

4. **leaveRoom** - Keluar dari room
   ```javascript
   socket.emit('leaveRoom', { userId, roomId })
   ```

5. **startRoom** - Mulai game di room (hanya creator)
   ```javascript
   socket.emit('startRoom', { userId, roomId })
   socket.on('autoJoinGame', (data) => {...}) // Auto join game
   ```

6. **roomListUpdated** - Broadcast ketika room list berubah

### 3. **Client UI** (lobby.html)

#### Admin Settings Tab
- Lokasi: Tab "Admin Settings" di navbar
- Fitur:
  - Set harga pembuatan room
  - Set minimum pemain untuk mulai
  - Set maximum pemain per room
  - Set maximum total rooms
  - Lihat konfigurasi saat ini
- Security: Meminta secret key untuk menyimpan konfigurasi

#### Rooms Tab (Member Side)
- Lokasi: Tab "Rooms" di navbar
- Fitur:
  - **Create Room Section:**
    - Input nama room
    - Pilih durasi (5/10/20 menit)
    - Tombol create (cost = ROOM_CONFIG.creationPrice)
  
  - **Available Rooms Section:**
    - Tabel room dengan kolom:
      - Room Name
      - Status (Open/Full)
      - Players (current/max)
      - Action (Join/Full button)
    - Pagination: max 20 room per page
    - Auto-refresh ketika room list berubah

## Cara Kerja Sistem

### Flow Pembuatan dan Start Room
1. **Member create room**
   - Biaya: creationPrice points (default 3000)
   - Points dikurangi dari balance member
   - Room dibuat dengan status "waiting"

2. **Member lain join room**
   - Cek apakah room penuh
   - Cek apakah sudah minimum players
   - Tambah ke room members

3. **Creator start room**
   - Cek apakah room has minimum players
   - Create game dengan ID = room ID
   - Initialize semua players dengan spawn point random
   - Emit autoJoinGame ke semua members
   - Members otomatis masuk ke game.html

4. **Game dimulai**
   - Game ID = Room ID
   - Timer sesuai duration yang dipilih
   - Players di-pair otomatis (no pairing needed)
   - Prize distribution = same as usual

## Admin Secret Key

Default: `admin_secret_key_change_this` (dapat diubah via `.env` dengan `ADMIN_SECRET`)

Gunakan untuk:
- Mengatur konfigurasi room di lobby admin tab
- Atau gunakan endpoint `POST /room-config/set` dengan `secretKey`

## Testing

### Test Create Room
```javascript
// Di console browser (saat login)
socket.emit('createRoom', {
  userId: 1,
  username: 'TestUser',
  roomName: 'Test Room',
  duration: 5
})
```

### Test List Rooms
```javascript
socket.emit('listRooms', { page: 1 })
```

### Test Join Room
```javascript
socket.emit('joinRoom', {
  userId: 1,
  username: 'TestUser',
  roomId: 'room_...'
})
```

## Poin Penting

✅ Room dibuat dengan biaya yang dikonfigurasi admin
✅ Member harus punya minimal players untuk start
✅ Auto-pairing ketika room di-start (no extra pairing needed)
✅ Game ID = Room ID (untuk tracking)
✅ Pagination: max 20 room per page
✅ Admin bisa set semua parameter room
✅ Secret key protected admin settings
✅ Real-time update room list untuk semua members

## Database Queries

- Rooms otomatis di-persist di database
- Member list per room tersimpan
- Status tracking (waiting/started)
- Total room count untuk max limit check

## Perubahan dari Game System

⚠️ **Tidak ada** - Game system tetap sama
✅ Room hanya mengumpulkan players
✅ Ketika start, auto-pairing dengan ID = room ID
✅ Prize distribution tetap sama
