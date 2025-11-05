// =========================================================
// File: server.js (Server Node.js - Express)
// =========================================================
import express from 'express';
import bodyParser from 'body-parser';
// Import logika inti dari modul auth.js
import { cekLogin, generateKeyCallback, tampilkanLaporanPromise } from './auth.js';

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.json()); // Untuk parse application/json
// Menentukan folder 'public' sebagai tempat file statis (HTML, CSS, JS)
app.use(express.static('public'));

// Endpoint API untuk proses Login
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    // 1. Cek Login (Sinkron)
    if (!cekLogin(username)) {
        return res.status(401).json({ success: false, message: 'Login gagal! Username/ID salah.' });
    }

    // --- PROSES 2: Penerapan Callback (Buat Key) ---
    generateKeyCallback(username, (error, key) => {
        if (error) {
            return res.status(500).json({ success: false, message: 'Gagal membuat kunci keamanan.' });
        }
        
        // --- PROSES 3: Penerapan Promise (Tampilkan Laporan) ---
        tampilkanLaporanPromise(key)
            .then(laporan => {
                // Semua sukses, kirim data laporan kembali ke client
                res.json({ 
                    success: true, 
                    message: 'Proses Asinkron Selesai Sukses!',
                    laporan: laporan 
                });
            })
            .catch(err => {
                // Gagal di proses laporan
                res.status(500).json({ success: false, message: `Gagal memuat laporan: ${err.message}` });
            });
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`\nServer berjalan di http://localhost:${PORT}`);
    console.log(`Akses halaman login di: http://localhost:${PORT}/index.html`);
});