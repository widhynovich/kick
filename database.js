// database.js — User management with SQLite
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'users.db');

let db = null;

// Initialize database
function initDB() {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        console.error('[DB] Error opening database:', err);
        return reject(err);
      }

      console.log('[DB] Connected to SQLite database');

      // Create users table if not exists
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          last_login DATETIME,
          total_games INTEGER DEFAULT 0,
          total_wins INTEGER DEFAULT 0,
          points INTEGER DEFAULT 3000
        )
      `, (err) => {
        if (err) {
          console.error('[DB] Error creating users table:', err);
          return reject(err);
        }

        console.log('[DB] Users table ready');

        // Ensure points column exists (for migrated DBs that may not have it)
        db.run(`ALTER TABLE users ADD COLUMN points INTEGER DEFAULT 3000`, (alterErr) => {
          if (alterErr && !/duplicate column name/i.test(alterErr.message)) {
            console.error('[DB] Error adding points column:', alterErr);
            return reject(alterErr);
          }

          // Create game history table
          db.run(`
            CREATE TABLE IF NOT EXISTS game_history (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              user_id INTEGER NOT NULL,
              game_id TEXT NOT NULL,
              placement INTEGER,
              final_position TEXT,
              player_count INTEGER DEFAULT 5,
              created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
              FOREIGN KEY (user_id) REFERENCES users(id)
            )
          `, (err) => {
            if (err) {
              console.error('[DB] Error creating game_history table:', err);
              return reject(err);
            }

            console.log('[DB] Game history table ready');

            // Add player_count column if not exists
            db.run(`ALTER TABLE game_history ADD COLUMN player_count INTEGER DEFAULT 5`, (alterErr) => {
              if (alterErr && !/duplicate column name/i.test(alterErr.message)) {
                console.error('[DB] Error adding player_count column:', alterErr);
              }

              // Create rooms table
              db.run(`
                CREATE TABLE IF NOT EXISTS rooms (
                  id INTEGER PRIMARY KEY AUTOINCREMENT,
                  room_id TEXT UNIQUE NOT NULL,
                  creator_id INTEGER NOT NULL,
                  creator_name TEXT NOT NULL,
                  room_name TEXT NOT NULL,
                  max_players INTEGER DEFAULT 5,
                  duration INTEGER DEFAULT 5,
                  status TEXT DEFAULT 'waiting',
                  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                  started_at DATETIME,
                  FOREIGN KEY (creator_id) REFERENCES users(id)
                )
              `, (err) => {
                if (err && !/duplicate table/i.test(err.message)) {
                  console.error('[DB] Error creating rooms table:', err);
                  return reject(err);
                }

                console.log('[DB] Rooms table ready');

                // Create room members table
                db.run(`
                  CREATE TABLE IF NOT EXISTS room_members (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    room_id TEXT NOT NULL,
                    user_id INTEGER NOT NULL,
                    username TEXT NOT NULL,
                    joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id) REFERENCES users(id)
                  )
                `, (err) => {
                  if (err && !/duplicate table/i.test(err.message)) {
                    console.error('[DB] Error creating room_members table:', err);
                    return reject(err);
                  }

                  console.log('[DB] Room members table ready');
                  resolve();
                });
              });
            });
          });
        });
      });
    });
  });
}

// Register or login user
async function authenticateUser(username, password) {
  return new Promise((resolve, reject) => {
    // Check if user exists
    db.get(
      'SELECT id, password_hash FROM users WHERE username = ?',
      [username],
      async (err, row) => {
        if (err) {
          console.error('[DB] Query error:', err);
          return reject(err);
        }

        if (row) {
          // User exists — verify password
          const isPasswordValid = await bcrypt.compare(password, row.password_hash);
          
          if (isPasswordValid) {
            // Update last_login
            db.run(
              'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?',
              [row.id]
            );
            console.log(`[AUTH] User "${username}" logged in successfully`);
            resolve({ success: true, userId: row.id, username, isNewUser: false });
          } else {
            console.log(`[AUTH] Invalid password for user "${username}"`);
            resolve({ success: false, message: 'Invalid password' });
          }
        } else {
          // User does not exist — register new user with hashed password
          const saltRounds = 10;
          const passwordHash = await bcrypt.hash(password, saltRounds);
          
          db.run(
            'INSERT INTO users (username, password_hash) VALUES (?, ?)',
            [username, passwordHash],
            function(err) {
              if (err) {
                console.error('[DB] Registration error:', err);
                return reject(err);
              }
              console.log(`[AUTH] New user "${username}" registered with ID ${this.lastID}`);
              resolve({ success: true, userId: this.lastID, username, isNewUser: true });
            }
          );
        }
      }
    );
  });
}

// Get user stats
function getUserStats(userId) {
  return new Promise((resolve, reject) => {
    db.get(
      'SELECT total_games, total_wins, points FROM users WHERE id = ?',
      [userId],
      (err, row) => {
        if (err) return reject(err);
        resolve(row || { total_games: 0, total_wins: 0, points: 3000 });
      }
    );
  });
}

function getUserPoints(userId) {
  return new Promise((resolve, reject) => {
    db.get(
      'SELECT points FROM users WHERE id = ?',
      [userId],
      (err, row) => {
        if (err) return reject(err);
        resolve(row ? row.points : 3000);
      }
    );
  });
}

function updateUserPoints(userId, delta) {
  return new Promise((resolve, reject) => {
    console.log(`[DB START] updateUserPoints called: userId=${userId}, delta=${delta}`);
    
    // First get current points
    db.get(
      'SELECT points FROM users WHERE id = ?',
      [userId],
      (err, row) => {
        console.log(`[DB GET] userId=${userId}, found=${!!row}, error=${err ? err.message : 'none'}`);
        
        if (err) {
          console.error(`[DB ERROR GET] userId=${userId}: ${err.message}`);
          return reject(err);
        }
        if (!row) {
          console.error(`[DB ERROR] User ${userId} not found`);
          return reject(new Error('User not found'));
        }
        
        const currentPoints = row.points || 0;
        const newPoints = Math.max(0, currentPoints + delta);
        
        console.log(`[DB CALC] userId=${userId}: ${currentPoints} + ${delta} = ${newPoints}`);
        
        // Then update with calculated value
        db.run(
          'UPDATE users SET points = ? WHERE id = ?',
          [newPoints, userId],
          function(updateErr) {
            if (updateErr) {
              console.error(`[DB ERROR UPDATE] userId=${userId}: ${updateErr.message}`);
              return reject(updateErr);
            }
            console.log(`[DB SUCCESS] Updated userId=${userId}: points ${currentPoints} → ${newPoints}`);
            resolve();
          }
        );
      }
    );
  });
}

function setUserPoints(userId, value) {
  return new Promise((resolve, reject) => {
    db.run(
      'UPDATE users SET points = ? WHERE id = ?',
      [Math.max(0, value), userId],
      function(err) {
        if (err) return reject(err);
        resolve();
      }
    );
  });
}

// Get user game history
function getUserGameHistory(userId) {
  return new Promise((resolve, reject) => {
    db.all(
      'SELECT game_id, placement, final_position, created_at FROM game_history WHERE user_id = ? ORDER BY created_at DESC LIMIT 20',
      [userId],
      (err, rows) => {
        if (err) return reject(err);
        resolve(rows || []);
      }
    );
  });
}

// Get user ID by username
function getUserIdByUsername(username) {
  return new Promise((resolve, reject) => {
    db.get(
      'SELECT id FROM users WHERE username = ?',
      [username],
      (err, row) => {
        if (err) return reject(err);
        resolve(row ? row.id : null);
      }
    );
  });
}

// Add game result
function addGameResult(userId, gameId, placement, playerCount = 5) {
  return new Promise((resolve, reject) => {
    console.log(`[DB] Recording game result: userId=${userId}, gameId=${gameId}, placement=${placement}, playerCount=${playerCount}`);
    const finalPosition = placement === 1 ? 'WIN' : `Place ${placement}`;
    
    // Insert into game_history
    db.run(
      'INSERT INTO game_history (user_id, game_id, placement, final_position, player_count) VALUES (?, ?, ?, ?, ?)',
      [userId, gameId, placement, finalPosition, playerCount],
      function(err) {
        if (err) {
          console.error('[DB] Error adding game result:', err);
          return reject(err);
        }

        // Update user stats
        const isWin = placement === 1 ? 1 : 0;
        db.run(
          'UPDATE users SET total_games = total_games + 1, total_wins = total_wins + ? WHERE id = ?',
          [isWin, userId],
          (err) => {
            if (err) {
              console.error('[DB] Error updating user stats:', err);
              return reject(err);
            }
            console.log(`[DB] ✅ Game result saved: user ${userId} placed ${placement} in game ${gameId} (${isWin ? 'WIN' : 'LOSS'}) with ${playerCount} players`);
            resolve();
          }
        );
      }
    );
  });
}

// ─── ROOM MANAGEMENT FUNCTIONS ──────────────────────────────────
function createRoom(roomId, creatorId, creatorName, roomName, maxPlayers, duration) {
  return new Promise((resolve, reject) => {
    db.run(
      'INSERT INTO rooms (room_id, creator_id, creator_name, room_name, max_players, duration) VALUES (?, ?, ?, ?, ?, ?)',
      [roomId, creatorId, creatorName, roomName, maxPlayers, duration],
      function(err) {
        if (err) return reject(err);
        resolve();
      }
    );
  });
}

function getRooms(limit = 20, offset = 0) {
  return new Promise((resolve, reject) => {
    db.all(
      'SELECT * FROM rooms ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [limit, offset],
      (err, rows) => {
        if (err) return reject(err);
        resolve(rows || []);
      }
    );
  });
}

function getRoomCount() {
  return new Promise((resolve, reject) => {
    db.get(
      'SELECT COUNT(*) as count FROM rooms',
      (err, row) => {
        if (err) return reject(err);
        resolve(row ? row.count : 0);
      }
    );
  });
}

function getRoomById(roomId) {
  return new Promise((resolve, reject) => {
    db.get(
      'SELECT * FROM rooms WHERE room_id = ?',
      [roomId],
      (err, row) => {
        if (err) return reject(err);
        resolve(row);
      }
    );
  });
}

function getRoomMembers(roomId) {
  return new Promise((resolve, reject) => {
    db.all(
      'SELECT user_id, username FROM room_members WHERE room_id = ? ORDER BY joined_at ASC',
      [roomId],
      (err, rows) => {
        if (err) return reject(err);
        resolve(rows || []);
      }
    );
  });
}

function addRoomMember(roomId, userId, username) {
  return new Promise((resolve, reject) => {
    db.run(
      'INSERT INTO room_members (room_id, user_id, username) VALUES (?, ?, ?)',
      [roomId, userId, username],
      function(err) {
        if (err) return reject(err);
        resolve();
      }
    );
  });
}

function removeRoomMember(roomId, userId) {
  return new Promise((resolve, reject) => {
    db.run(
      'DELETE FROM room_members WHERE room_id = ? AND user_id = ?',
      [roomId, userId],
      function(err) {
        if (err) return reject(err);
        resolve();
      }
    );
  });
}

function updateRoomStatus(roomId, status) {
  return new Promise((resolve, reject) => {
    const startedAt = status === 'started' ? new Date().toISOString() : null;
    db.run(
      'UPDATE rooms SET status = ?, started_at = ? WHERE room_id = ?',
      [status, startedAt, roomId],
      function(err) {
        if (err) return reject(err);
        resolve();
      }
    );
  });
}

function deleteRoom(roomId) {
  return new Promise((resolve, reject) => {
    db.run(
      'DELETE FROM rooms WHERE room_id = ?',
      [roomId],
      function(err) {
        if (err) return reject(err);
        db.run('DELETE FROM room_members WHERE room_id = ?', [roomId], (err) => {
          if (err) return reject(err);
          resolve();
        });
      }
    );
  });
}

// Get user novelty (tournament history)
function getUserNovelty(userId) {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT 
        gh.game_id as roomName,
        gh.placement as rank,
        gh.created_at as date,
        CASE WHEN gh.placement = 1 THEN 1 ELSE 0 END as isWinner,
        0 as kills,
        0 as reward,
        5 as duration
       FROM game_history gh 
       WHERE gh.user_id = ? 
       AND (
         (gh.player_count >= 10 AND gh.placement <= 3) OR
         (gh.player_count < 10 AND gh.placement = 1)
       )
       ORDER BY gh.created_at DESC LIMIT 50`,
      [userId],
      (err, rows) => {
        if (err) return reject(err);
        resolve(rows || []);
      }
    );
  });
}

module.exports = {
  initDB,
  authenticateUser,
  getUserStats,
  getUserPoints,
  updateUserPoints,
  setUserPoints,
  getUserGameHistory,
  addGameResult,
  getUserIdByUsername,
  createRoom,
  getRooms,
  getRoomCount,
  getRoomById,
  getRoomMembers,
  addRoomMember,
  removeRoomMember,
  updateRoomStatus,
  deleteRoom,
  getUserNovelty,
};
