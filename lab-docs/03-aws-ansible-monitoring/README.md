# Lab 03: Cloud AWS, Ansible Automation & Monitoring (Nagios / Zabbix)

Dokumentasi implementasi infrastruktur cloud di **Amazon Web Services (AWS)**, otomasi konfigurasi server dengan **Ansible**, serta pemantauan kesehatan sistem menggunakan **Nagios** dan **Zabbix**.

---

## 1. Arsitektur Cloud & Monitoring

```text
[Internet]
    |
[AWS ELB (Load Balancer)]
    |
[Auto Scaling Group: EC2 Web Servers] ---> [Cloud RDS (Private Subnet)]
    ^                                             ^
    |                                             |
[Ansible Control Node]                  [Nagios & Zabbix Monitoring]
```

---

## 2. Komponen yang Diimplementasikan

| Komponen | Konfigurasi | Fungsi |
| :--- | :--- | :--- |
| **AWS VPC** | CIDR `10.0.0.0/16` (Public & Private Subnet + IGW) | Isolasi jaringan cloud yang aman |
| **EC2 Instance** | Ubuntu/Debian (`t2.micro`), Security Group Port 22 & 80 | Menjalankan Web Server & agent monitoring |
| **AWS ELB & Auto Scaling** | Target Group HTTP:80 • Min `1` / Max `3` instance | Distribusi trafik & scaling otomatis saat beban naik |
| **Cloud RDS** | MySQL / MariaDB di Private Subnet | Database terkelola yang terpisah dari akses publik |
| **Ansible** | Playbook [`playbook.yml`](./playbook.yml) | Otomasi instalasi & konfigurasi Nginx tanpa SSH manual |
| **Nagios & Zabbix** | Monitoring Host, CPU, RAM, Disk, HTTP, dan RDS | Pemantauan status layanan secara real-time |

---

## 3. Otomasi Server dengan Ansible (`playbook.yml`)
File lengkap tersedia di [`playbook.yml`](./playbook.yml). Dengan satu perintah `ansible-playbook -i inventory.ini playbook.yml`, seluruh node EC2 otomatis terpasang Nginx dan siap melayani trafik dari **AWS ELB**.

---

## 4. Verifikasi & Pengujian
- [x] Akses aplikasi web melalui DNS Name **AWS ELB** berhasil menampilkan halaman web.
- [x] **Auto Scaling** otomatis menambah instance saat simulasi beban tinggi dan menurunkannya kembali saat normal.
- [x] Eksekusi `ansible-playbook` selesai dengan `failed=0`.
- [x] Dashboard **Nagios** dan **Zabbix** menampilkan status seluruh host & layanan `UP / OK`.

---

## 5. Troubleshooting & Keamanan
1. **Masalah:** Target EC2 di AWS ELB berstatus `Unhealthy`.
   - **Penyebab:** Security Group milik EC2 belum mengizinkan trafik masuk port `80` dari Security Group ELB.
   - **Solusi:** Menambahkan *inbound rule* HTTP (`80`) dengan sumber Security Group ELB.
2. **Keamanan:** Tidak pernah menyimpan *AWS Access Key*, *Secret Key*, atau file `.pem` ke dalam repository GitHub.
