const mysql = require('mysql2/promise');

// Konfigurasi User Database
const users = {
  admin: { user: 'admin', password: 'admin123' },
  petugas: { user: 'petugas', password: 'petugas123' },
  anggota: { user: 'mhs', password: 'mhs123' }
};

// Variabel untuk menyimpan pool yang sudah aktif
// Format: { admin: PoolObject, anggota: PoolObject, ... }
const activePools = {};

module.exports = async function getDB(role) {
  // Validasi: Jika role tidak ada di daftar users, pakai default (misal: anggota)
  if (!users[role]) {
    console.warn(`Role '${role}' tidak ditemukan, menggunakan role default.`);
    role = 'anggota'; 
  }

  // CEK: Apakah kita sudah punya pool untuk role ini?
  if (!activePools[role]) {
    
    // JIKA BELUM: Buat Pool baru (Hanya dieksekusi sekali di awal)
    activePools[role] = mysql.createPool({
      host: 'localhost',
      user: users[role].user,
      password: users[role].password,
      database: 'perpus',
      
      // KONFIGURASI PENTING UNTUK STRESS TEST:
      waitForConnections: true,
      connectionLimit: 10,  // Maksimal hanya 10 koneksi db per role (Hemat Memory)
      queueLimit: 0         // Sisanya antre, jangan ditolak (Error hilang)
    });
  }

  // JIKA SUDAH ADA: Kembalikan pool yang lama (Reuse)
  return activePools[role];
};