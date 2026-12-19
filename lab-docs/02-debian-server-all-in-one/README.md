# Lab 02: Linux Debian Server (NAT, DHCP, DNS, Web, Mail, SFTP & SAMBA)

Dokumentasi praktik administrasi sistem Linux menggunakan **Debian 12** sebagai server gateway dan penyedia layanan jaringan inti untuk klien lokal.

---

## 1. Layanan yang Diimplementasikan
- **NAT Gateway** (`iptables` + IP Forwarding) untuk berbagi koneksi internet dari interface WAN (`ens33`) ke LAN (`ens34`).
- **DHCP Server** (`isc-dhcp-server`) untuk distribusi IP otomatis di segmen `192.168.50.0/24`.
- **DNS Server** (`bind9`) dengan zona *forward* dan *reverse* untuk domain lokal `ziya.local`.
- **Web Server** (`nginx`) untuk menyajikan halaman web lokal melalui `http://ziya.local`.
- **Mail Server** (`postfix` & `dovecot`) untuk layanan email internal `@ziya.local`.
- **File Sharing** (`OpenSSH SFTP` & `SAMBA`) untuk pertukaran file lintas sistem operasi (Linux/Windows).

---

## 2. Spesifikasi Interface & Pengalamatan

| Interface | Peran | Konfigurasi IP | Keterangan |
| :--- | :--- | :--- | :--- |
| `ens33` | WAN (NAT / Bridged) | DHCP dari ISP | Akses internet keluar |
| `ens34` | LAN (Internal Network) | `192.168.50.1/24` | Gateway, DNS, DHCP, Web, Mail, SAMBA |

---

## 3. Ringkasan Konfigurasi Utama

### A. NAT Gateway & IP Forwarding
```bash
# Aktifkan IP Forwarding di /etc/sysctl.conf
net.ipv4.ip_forward=1

# Terapkan NAT Masquerade
iptables -t nat -A POSTROUTING -o ens33 -j MASQUERADE
```

### B. DHCP Server (`/etc/dhcp/dhcpd.conf`)
```text
subnet 192.168.50.0 netmask 255.255.255.0 {
  range 192.168.50.10 192.168.50.100;
  option routers 192.168.50.1;
  option domain-name-servers 192.168.50.1, 8.8.8.8;
  option domain-name "ziya.local";
}
```

### C. DNS Server (`bind9` — `ziya.local`)
- **Forward Zone (`/etc/bind/db.ziya`):** memetakan `ziya.local`, `www.ziya.local`, dan `mail.ziya.local` ke `192.168.50.1`.
- **Reverse Zone (`/etc/bind/db.50`):** memetakan `1.50.168.192.in-addr.arpa` kembali ke `ziya.local`.

### D. Script Otomasi Referensi
Ringkasan perintah instalasi dan pengecekan layanan tersedia di [`setup-debian-server.sh`](./setup-debian-server.sh).

---

## 4. Verifikasi & Pengujian
- [x] `systemctl status isc-dhcp-server bind9 nginx smbd ssh postfix` berstatus `active (running)`.
- [x] Client LAN menerima IP rentang `192.168.50.10–100` dari DHCP Server.
- [x] `nslookup ziya.local` dan `nslookup 192.168.50.1` mengembalikan hasil yang sesuai.
- [x] Akses `http://ziya.local` dari browser client berhasil menampilkan halaman Web Server.
- [x] Upload/download file via `sftp user@192.168.50.1` dan akses folder share SAMBA berjalan lancar.

---

## 5. Troubleshooting
1. **Masalah:** `bind9` gagal restart setelah menambahkan file zona baru.
   - **Pengecekan:** Menjalankan `named-checkconf` dan `named-checkzone ziya.local /etc/bind/db.ziya`.
   - **Solusi:** Memperbaiki tanda titik koma (`;`) dan titik akhir pada FQDN (`ziya.local.`) di file zona.
2. **Masalah:** Client Windows gagal mengakses folder share SAMBA.
   - **Penyebab:** User Linux belum didaftarkan ke database password SAMBA.
   - **Solusi:** Menjalankan `smbpasswd -a <username>` dan memastikan izin folder (`chmod`/`chown`) sudah sesuai.
