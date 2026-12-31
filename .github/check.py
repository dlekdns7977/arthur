"""올라온 파일 검사 (파일 이름 · 내용은 기록에 안 찍음)"""
import pathlib, re, sys
bad = 0
for p in pathlib.Path('data').rglob('*') if pathlib.Path('data').exists() else []:
    if p.is_file():
        b = p.read_bytes()
        bad += not (len(b) > 33 and b[:4] == b'WENC' and b[4] in (1, 2))
if bad: print(f'data: 확인할 파일 {bad}개')
tok = 0
for p in pathlib.Path('.').rglob('*'):
    if p.is_file() and '.git' not in p.parts and p.stat().st_size < 2_000_000:
        tok += bool(re.search(rb'github_pat_\w{40,}|gh[pousr]_[A-Za-z0-9]{36}', p.read_bytes()))
if tok: print(f'지워야 할 값이 든 파일 {tok}개')
sys.exit(1 if bad or tok else 0)
