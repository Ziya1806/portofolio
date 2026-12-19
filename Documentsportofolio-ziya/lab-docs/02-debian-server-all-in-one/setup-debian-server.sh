#!/bin/bash
# Ringkasan instalasi & verifikasi layanan Debian Server (Lab 02)

# 1. Update & install paket inti
apt update && apt install -y isc-dhcp-server bind9 nginx samba postfix dovecot-imapd dovecot-pop3d openssh-server iptables-persistent

# 2. Aktifkan IP Forwarding
sed -i 's/#net.ipv4.ip_forward=1/net.ipv4.ip_forward=1/' /etc/sysctl.conf
sysctl -p

# 3. NAT Gateway (ens33 = WAN)
iptables -t nat -A POSTROUTING -o ens33 -j MASQUERADE
netfilter-persistent save

# 4. Cek status seluruh layanan
systemctl status isc-dhcp-server bind9 nginx smbd ssh postfix --no-pager
