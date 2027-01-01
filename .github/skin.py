"""모양 묶음 만들기: python3 .github/skin.py <원본 폴더>
원본 폴더 = src/(skin.css · art.json · img/*.webp) + key(없으면 새로 만듦). 결과 = data/skin/ (잠김) · skin/pack.js · 끝나면 ver.py"""
import hashlib, json, os, pathlib, re, subprocess, sys, zlib
from base64 import b64decode, b64encode
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
ROOT, SRC = pathlib.Path(__file__).resolve().parent.parent, pathlib.Path(sys.argv[1]).resolve()
OUT, KEY, OWN = ROOT / 'data/skin', SRC / 'key', ROOT / 'data/a/skin'

def seal(key, b):
    iv = os.urandom(12); return b'WENC\x02' + iv + AESGCM(key).encrypt(iv, zlib.compress(b, 9), None)

if not KEY.exists(): KEY.write_text(b64encode(os.urandom(32)).decode() + '\n')
key = b64decode(KEY.read_text())
pub = json.loads((ROOT / 'site.json').read_text())['a'].get('k')
if pub and not OWN.exists(): OWN.write_bytes(seal(b64decode(pub), key))
if not OWN.exists(): sys.exit('열쇠를 넣을 수 없어요')
OUT.mkdir(parents=True, exist_ok=True); keep = set()

def put(b):   # 이름 = 내용 + 열쇠 지문 → 그대로인 것은 다시 안 씀
    n = hashlib.sha256(key + b).hexdigest()[:20]; keep.add(n)
    if not (OUT / (n + '.webp')).exists(): (OUT / (n + '.webp')).write_bytes(seal(key, b))
    return n

art = json.loads((SRC / 'src/art.json').read_text())
art['css'] = re.sub(r'\n\s*', '\n', re.sub(r'/\*.*?\*/', '', (SRC / 'src/skin.css').read_text(), flags=re.S))
art['img'] = {p.stem: put(p.read_bytes()) for p in sorted((SRC / 'src/img').glob('*.webp'))}
if (SRC / 'src/cast.json').exists(): art['cast'] = json.loads((SRC / 'src/cast.json').read_text()) | {'st': [{'tag': p.stem[3:].capitalize(), 'code': p.read_text()} for p in sorted((SRC / 'src').glob('st-*.html'))]}
for k in ('prof', 'duo', 'prm', 'talk', 'bub'):
    if (SRC / f'src/{k}.json').exists(): art[k] = put((SRC / f'src/{k}.json').read_bytes())
name = put(json.dumps(art, ensure_ascii=False, sort_keys=True).encode())
for p in OUT.iterdir():
    if p.name.removesuffix('.webp') not in keep or not p.suffix: p.unlink()
(ROOT / 'skin/pack.js').write_text(f"export const PACK = '{name}';\n")
subprocess.run([sys.executable, str(ROOT / '.github/ver.py')], check=True)
print('묶음', len(keep), '개')
