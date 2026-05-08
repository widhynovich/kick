# Quick Start - Room System

## Untuk Admin: Konfigurasi Room

### Method 1: Dari Lobby (Easy)
1. Buka browser → Lobby → Tab "Admin Settings"
2. Isi form:
   - **Room Creation Price**: 3000 (biaya buat room)
   - **Minimum Players**: 2 (min pemain sebelum bisa start)
   - **Maximum Players**: 5 (max per room)
   - **Maximum Rooms Count**: 100 (total max rooms)
3. Klik "Save Configuration"
4. Masukkan secret key: `admin_secret_key_change_this`
5. Lihat config terkini di bagian "Current Configuration"

### Method 2: Via REST API
```bash
curl -X POST http://localhost:3000/room-config/set \
  -H "Content-Type: application/json" \
  -d '{
    "secretKey": "admin_secret_key_change_this",
    "creationPrice": 3000,
    "minPlayers": 2,
    "maxPlayers": 5,
    "maxRoomsCount": 100
  }'
```

### Method 3: Ubah Environment Variable
```bash
# Set di .env
ADMIN_SECRET=your_custom_secret_key
```

---

## Untuk Member: Buat & Join Room

### Buat Room
1. Lobby → Tab "Rooms"
2. Bagian "Create Room":
   - Masukkan nama room
   - Pilih durasi (5, 10, atau 20 menit)
   - Klik "Create Room"
3. **Biaya**: 3000 points (default, bisa dirubah admin)
4. Room akan muncul di "Available Rooms"

### Join Room
1. Lobby → Tab "Rooms"
2. Tabel "Available Rooms" → Cari room
3. Klik tombol "Join"
4. Tunggu creator start game

### Start Game (Creator Only)
1. Setelah ada min players di room
2. Klik "Start Game"
3. Semua members otomatis masuk game
4. Timer mulai sesuai durasi

---

## Configuration Defaults

| Setting | Default | Range |
|---------|---------|-------|
| Creation Price | 3000 pts | 0+ |
| Min Players | 2 | 1+ |
| Max Players | 5 | 1+ |
| Max Rooms | 100 | 1+ |
| Durations | 5,10,20 min | configurable |

---

## Database Storage

Semua room data tersimpan di `users.db`:
- Tabel `rooms` - metadata room
- Tabel `room_members` - member list

Data persist otomatis.

---

## Admin Secret Key

**Lokasi default**: `admin_secret_key_change_this`

**Ubah di .env**:
```
ADMIN_SECRET=my_super_secret_key_12345
```

**Digunakan untuk**:
- Mengubah room configuration
- Protected admin endpoints

---

## Server Port & URL

**Default Port**: 3000

**URLs**:
- Lobby: `http://localhost:3000/lobby`
- Admin Settings Tab: Tab di Lobby
- API: `http://localhost:3000/room-config/get`

---

## Troubleshooting

### "Need 3000 points to create a room"
→ Check player points first

### "Maximum rooms limit reached"
→ Admin perlu increase `maxRoomsCount`

### "Need at least 2 players to start"
→ Tunggu minimum players join

### "Room not found"
→ Room might have been deleted (empty)

### Admin settings tidak tersimpan
→ Secret key salah
→ Copy-paste yang benar dari env

---

## Testing Checklist

- [ ] Admin bisa set room price
- [ ] Admin bisa set min/max players  
- [ ] Member bisa create room (points deducted)
- [ ] Member lain bisa join room
- [ ] Creator bisa start game
- [ ] Room list update real-time
- [ ] Pagination works (20 rooms per page)
- [ ] Game starts dengan room members
- [ ] Points restored jika game end
