// routes/buku.js
const express = require('express');
const router = express.Router();
const getDB = require('../db');
const allow = require('../middleware/rbac');

router.get('/all', allow('anggota'), async (req, res) => {
  try {
    const db = await getDB('anggota');
    
    // Ambil data buku dengan LIMIT untuk mencegah server Crash
    // jika tidak ada LIMIT-nya (1 juta data), server akan Crash (Error 100%).
    const query = `
      SELECT id_buku, judul, penulis, penerbit, tahun_terbit
      FROM Buku
      ORDER BY judul ASC
    `;
    
    const [rows] = await db.query(query);
    
    // Mengirim JSON
    res.json(rows);
    
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database Error' });
  }
});

module.exports = router;