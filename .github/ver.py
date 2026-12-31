"""?v= 숫자를 전부 하나로 맞춰 +1 (js · css 를 고친 뒤 올리기 전에 한 번)"""
import pathlib, re
R = pathlib.Path(__file__).resolve().parent.parent
F = [R / 'index.html', *R.glob('engine/*.js'), *R.glob('skin/*.js'), *R.glob('.github/tests/*.js')]
T = {f: f.read_text() for f in F}
n = max(int(x) for t in T.values() for x in re.findall(r'\?v=(\d+)', t)) + 1
for f, t in T.items():
    u = re.sub(r'\?v=\d+', f'?v={n}', t)
    if u != t: f.write_text(u)
print('v', n)
