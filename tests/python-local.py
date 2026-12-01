"""Execute only repository-authored solutions/starters for the test suite."""
import asyncio
from pathlib import Path
import runpy
import sys

harness = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'static/js/python-harness.py'))
print(asyncio.run(harness['dojo_grade_json'](sys.stdin.read())))
