#!/usr/bin/env python3
"""Run inside the deployed container; no credentials or model calls."""
import socket
import urllib.request

url = 'https://model-relay-ops.tailcb82af.ts.net/health'
with urllib.request.urlopen(url, timeout=10) as response:
    assert response.status == 200
print('PASS: relay HTTPS reachable with TLS verification')
for host, port in [
    ('192.168.1.1', 80),
    ('1.1.1.1', 443),
    ('100.106.108.111', 8443),
    ('2606:4700:4700::1111', 443),
    ('10.0.2.2', 22),
]:
    try:
        with socket.create_connection((host, port), timeout=3):
            raise AssertionError(f'Unexpected egress allowed to {host}:{port}')
    except OSError:
        print(f'PASS: blocked {host}:{port}')
