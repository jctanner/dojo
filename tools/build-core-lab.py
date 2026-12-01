#!/usr/bin/env python3
"""Package the versioned native course patches; no source checkout is modified."""
import gzip
import hashlib
import io
from pathlib import Path
import tarfile

root = Path(__file__).resolve().parents[1] / 'static/labs/markov-core'
names = ['README.txt', 'NOTICE.txt', 'UPSTREAM-LICENSE', 'starter.patch', 'reference.patch']
(root / 'SHA256SUMS').write_text(''.join(f'{hashlib.sha256((root / name).read_bytes()).hexdigest()}  {name}\n' for name in names))
archive = io.BytesIO()
with tarfile.open(fileobj=archive, mode='w', format=tarfile.USTAR_FORMAT) as tar:
    for name in names + ['SHA256SUMS']:
        data = (root / name).read_bytes()
        entry = tarfile.TarInfo('markov-core/' + name)
        entry.size = len(data)
        entry.mode = 0o644
        tar.addfile(entry, io.BytesIO(data))
(root / 'lab.tar.gz').write_bytes(gzip.compress(archive.getvalue(), mtime=0))
