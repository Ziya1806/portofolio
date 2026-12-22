# Lab 01: Segmentasi VLAN & Inter-VLAN Routing (MikroTik RouterOS)

Dokumentasi praktik infrastruktur jaringan untuk membangun segmentasi divisi menggunakan **VLAN**, pembagian IP efisien dengan **VLSM**, dan **Inter-VLAN Routing** menggunakan MikroTik RouterOS.

---

## 1. Studi Kasus & Tujuan
- **Tujuan:** Memisahkan *broadcast domain* tiap divisi agar lalu lintas jaringan lebih aman dan tertib, menghemat alokasi IP dengan metode VLSM, serta menghubungkan antar-divisi melalui *Inter-VLAN Routing*.
- **Skenario Kebutuhan Host (dari blok `192.168.10.0/24`):**
  - **VLAN 10 (`Admin`):** kebutuhan ~30 host → `/26` (62 host usable)
  - **VLAN 20 (`Lab TJKT`):** kebutuhan ~100 host → `/25` (126 host usable)
  - **VLAN 30 (`Tamu / Wi-Fi`):** kebutuhan ~20 host → `/27` (30 host usable)

---

## 2. Topologi Jaringan

```text
[Internet / ISP]
       | (ether1 - DHCP Client / NAT)
   [MikroTik Router]
       | (ether2 - Trunk: VLAN 10, 20, 30)
   [Managed Switch]
   /      |      \
VLAN 10  VLAN 20  VLAN 30
(Admin)   (Lab)   (Tamu)
```

---

## 3. Tabel Pengalamatan IP (VLSM)

| VLAN ID | Nama Divisi | Network / Prefix | Gateway (Router) | Range IP DHCP | Broadcast |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `10` | Admin | `192.168.10.0/26` | `192.168.10.1` | `192.168.10.10 – .62` | `192.168.10.63` |
| `20` | Lab TJKT | `192.168.10.64/25` | `192.168.10.65` | `192.168.10.70 – .190` | `192.168.10.191` |
| `30` | Tamu | `192.168.10.192/27` | `192.168.10.193` | `192.168.10.200 – .222` | `192.168.10.223` |

---

## 4. Konfigurasi RouterOS (`config-mikrotik.rsc`)
File konfigurasi lengkap tersedia di [`config-mikrotik.rsc`](./config-mikrotik.rsc). Ringkasan inti:

1. **Interface VLAN:** Membuat `vlan10-admin`, `vlan20-lab`, dan `vlan30-tamu` di `ether2` (port trunk menuju switch).
2. **IP Address & DHCP Server:** Memberikan IP gateway dan DHCP pool terpisah untuk masing-masing VLAN.
3. **NAT & Firewall:** Mengaktifkan `masquerade` di `ether1` untuk akses internet, serta memblokir trafik dari `VLAN 30 (Tamu)` menuju `VLAN 10 (Admin)` agar jaringan internal tetap aman.

---

## 5. Pengujian & Verifikasi
- [x] Client di setiap VLAN menerima IP otomatis sesuai subnet masing-masing.
- [x] `ping` dari Client ke Gateway masing-masing VLAN berhasil (`reply`).
- [x] `ping` antar-VLAN (`VLAN 10` ↔ `VLAN 20`) berhasil melalui routing router.
- [x] Akses dari `VLAN 30 (Tamu)` ke `VLAN 10 (Admin)` terblokir oleh aturan firewall filter.

---

## 6. Troubleshooting
1. **Masalah:** Client di VLAN 20 tidak mendapat IP DHCP dari Router.
   - **Penyebab:** Port switch yang mengarah ke router (`ether1`) belum di-set sebagai *tagged/trunk* untuk VLAN ID 20.
   - **Solusi:** Menambahkan port trunk ke daftar *tagged port* pada konfigurasi *Bridge VLAN Filtering* di switch.
2. **Masalah:** Client bisa `ping` gateway tetapi tidak bisa mengakses internet.
   - **Penyebab:** Aturan `srcnat` (`action=masquerade`) pada `out-interface=ether1` belum dibuat atau DNS belum diteruskan.
   - **Solusi:** Menambahkan rule NAT masquerade dan mengaktifkan `allow-remote-requests=yes` pada `/ip dns`.
