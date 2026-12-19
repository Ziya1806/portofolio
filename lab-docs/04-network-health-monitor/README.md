# Lab 04: Network & Port Health Monitor (Python CLI)

Tool sederhana berbasis **Python** untuk memantau konektivitas host, resolusi DNS, dan status port layanan jaringan (HTTP/HTTPS/SSH) secara otomatis dari terminal.

---

## 1. Latar Belakang & Tujuan
Sebagai calon **IT Support / NOC Technician**, pengecekan koneksi berulang secara manual (`ping` satu per satu) memakan waktu. Tool ini dibuat untuk:
- Mengecek status beberapa host sekaligus (Gateway, DNS, Server).
- Menguji apakah port layanan (`22`, `80`, `443`) dalam keadaan **OPEN** atau **CLOSED**.
- Mencatat ringkasan status dengan timestamp agar mudah dibaca saat troubleshooting.

---

## 2. Cara Menjalankan
Pastikan Python 3 sudah terpasang, lalu jalankan:

```bash
python monitor.py
```

Tidak membutuhkan library eksternal tambahan (hanya menggunakan modul bawaan Python: `socket`, `subprocess`, `platform`, `datetime`).

---

## 3. Contoh Output
```text
=== Network Health Monitor | 2026-12-19 15:30:00 ===
[UP]   8.8.8.8 (DNS Google)        | Ping: OK
[UP]   1.1.1.1 (Cloudflare DNS)    | Ping: OK
[OPEN] github.com:443 (HTTPS)      | Port reachable
[OPEN] google.com:80 (HTTP)        | Port reachable
```

---

## 4. Pengembangan Selanjutnya
- Menyimpan hasil log otomatis ke file `.csv` / `.txt` untuk laporan harian.
- Menambahkan notifikasi ke Telegram/WhatsApp jika ada server yang `DOWN`.
