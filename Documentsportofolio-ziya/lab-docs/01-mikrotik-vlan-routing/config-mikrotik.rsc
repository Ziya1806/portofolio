# Konfigurasi MikroTik RouterOS - Lab 01 VLAN & Inter-VLAN Routing

/interface vlan
add interface=ether2 name=vlan10-admin vlan-id=10
add interface=ether2 name=vlan20-lab vlan-id=20
add interface=ether2 name=vlan30-tamu vlan-id=30

/ip pool
add name=pool-admin ranges=192.168.10.10-192.168.10.62
add name=pool-lab ranges=192.168.10.70-192.168.10.190
add name=pool-tamu ranges=192.168.10.200-192.168.10.222

/ip address
add address=192.168.10.1/26 interface=vlan10-admin network=192.168.10.0
add address=192.168.10.65/25 interface=vlan20-lab network=192.168.10.64
add address=192.168.10.193/27 interface=vlan30-tamu network=192.168.10.192

/ip dhcp-client
add interface=ether1 disabled=no

/ip dhcp-server
add address-pool=pool-admin interface=vlan10-admin name=dhcp-admin disabled=no
add address-pool=pool-lab interface=vlan20-lab name=dhcp-lab disabled=no
add address-pool=pool-tamu interface=vlan30-tamu name=dhcp-tamu disabled=no

/ip dhcp-server network
add address=192.168.10.0/26 dns-server=192.168.10.1,8.8.8.8 gateway=192.168.10.1
add address=192.168.10.64/25 dns-server=192.168.10.65,8.8.8.8 gateway=192.168.10.65
add address=192.168.10.192/27 dns-server=192.168.10.193,8.8.8.8 gateway=192.168.10.193

/ip dns
set allow-remote-requests=yes servers=8.8.8.8,1.1.1.1

/ip firewall nat
add action=masquerade chain=srcnat out-interface=ether1

/ip firewall filter
add action=drop chain=forward in-interface=vlan30-tamu out-interface=vlan10-admin comment="Isolasi Tamu dari Admin"
