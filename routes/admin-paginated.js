// routes/admin.js
const express = require('express');
const router = express.Router();
const getDB = require('../db');
const allow = require('../middleware/rbac');

const ITEMS_PER_PAGE = 10;
const ALLOWED_SORT = ['nim', 'nama', 'email', 'no_hp', 'alamat'];

router.get('/anggota', allow('admin'), async (req, res) => {
  try {
    const db = await getDB('admin');

    // 1. Sanitasi Input
    let page = Math.max(1, parseInt(req.query.page) || 1);
    const search = req.query.search || '';
    let sortBy = ALLOWED_SORT.includes(req.query.sortBy) ? req.query.sortBy : 'nim';
    let order = (req.query.order === 'desc') ? 'DESC' : 'ASC';
    const offset = (page - 1) * ITEMS_PER_PAGE;

    // 2. Persiapan Query Builder
    let whereClause = '';
    let queryParams = [];

    if (search) {
      whereClause = `WHERE nim LIKE ? OR nama LIKE ? OR email LIKE ? OR alamat LIKE ?`;
      const likeTerm = `%${search}%`;
      queryParams = [likeTerm, likeTerm, likeTerm, likeTerm];
    }

    // Query Data (Ambil hanya 10 baris)
    const dataQuery = `
      SELECT nim, nama, email, no_hp, alamat 
      FROM Anggota 
      ${whereClause} 
      ORDER BY ${sortBy} ${order} 
      LIMIT ? OFFSET ?
    `;

    // Query Total (Hitung jumlah halaman)
    const countQuery = `SELECT COUNT(*) as total FROM Anggota ${whereClause}`;

    // 3. OPTIMISASI BACKEND: PARALLEL EXECUTION
    // Menjalankan query data & query count secara bersamaan untuk memangkas waktu tunggu
    const [dataResult, countResult] = await Promise.all([
      db.query(dataQuery, [...queryParams, ITEMS_PER_PAGE, offset]),
      db.query(countQuery, queryParams)
    ]);

    const rows = dataResult[0];
    const totalItems = countResult[0][0].total;
    const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

    // 4. Return JSON Ringkas
    res.json({
      data: rows,
      pagination: {
        currentPage: page,
        totalPages: totalPages,
        totalItems: totalItems,
        itemsPerPage: ITEMS_PER_PAGE
      }
    });

  } catch (error) {
    console.error('Database Error:', error);
    res.status(500).json({ error: 'Terjadi kesalahan server' });
  }
});

module.exports = router;