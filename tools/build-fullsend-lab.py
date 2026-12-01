#!/usr/bin/env python3
"""Package the original lab reproducibly without vendoring upstream sources."""
from pathlib import Path
import gzip
import hashlib
import io
import tarfile
root=Path(__file__).resolve().parents[1]/'static/labs/fullsend-internals'
files=['execution-map.svg','README.txt','sources.json','run-lab.py','starter_test.go','reference_test.go']
(root/'SHA256SUMS').write_text(''.join(hashlib.sha256((root/name).read_bytes()).hexdigest()+'  '+name+'\n' for name in files))
archive=io.BytesIO()
with tarfile.open(fileobj=archive,mode='w',format=tarfile.PAX_FORMAT) as tar:
    for name in files+['SHA256SUMS']:
        content=(root/name).read_bytes()
        info=tarfile.TarInfo(name);info.size=len(content);info.mode=0o644;info.mtime=0
        tar.addfile(info,io.BytesIO(content))
(root/'lab.tar.gz').write_bytes(gzip.compress(archive.getvalue(),mtime=0))
print('Packaged native Fullsend contract lab')
