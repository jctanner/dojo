#!/usr/bin/env python3
"""Run a local producer/parser contract test against exact, unchanged source files."""
import argparse
import json
import os
from pathlib import Path
import subprocess
import tempfile

parser=argparse.ArgumentParser()
parser.add_argument('--fullsend',type=Path,required=True)
parser.add_argument('--agents',type=Path,required=True)
choice=parser.add_mutually_exclusive_group(required=True)
choice.add_argument('--variant',choices=['starter','reference'])
choice.add_argument('--test-file',type=Path)
args=parser.parse_args()
here=Path(__file__).resolve().parent
pins=json.loads((here/'sources.json').read_text())['pins']
roots={'fullsend':args.fullsend.resolve(),'agents':args.agents.resolve()}
def git(root,*parts):
    return subprocess.check_output(['git','-C',str(root),*parts],text=True).strip()
for name,root in roots.items():
    if git(root,'rev-parse','HEAD')!=pins[name]:
        raise SystemExit(f'{name}: check out the commit recorded in sources.json')
    # A tracked modification could change the producer or consumer being taught.
    if git(root,'status','--porcelain','--untracked-files=no'):
        raise SystemExit(f'{name}: use a disposable checkout with no tracked modifications')
source=args.test_file.resolve() if args.test_file else here/(args.variant+'_test.go')
if not source.is_file(): raise SystemExit('Test file does not exist')
# Temporary package is inside the module so Go permits importing internal/prescript.
with tempfile.TemporaryDirectory(prefix='dojo_contract_',dir=roots['fullsend']/'internal') as temporary:
    testdir=Path(temporary)
    (testdir/'contract_test.go').write_bytes(source.read_bytes())
    environment=os.environ.copy()
    environment['DOJO_AGENTS_ROOT']=str(roots['agents'])
    environment['GOWORK']='off'
    environment['GOPROXY']='off'
    environment['GOSUMDB']='off'
    relative=testdir.relative_to(roots['fullsend'])
    result=subprocess.run(['go','test','-count=1','-timeout=30s','./'+str(relative)],cwd=roots['fullsend'],env=environment)
    raise SystemExit(result.returncode)
