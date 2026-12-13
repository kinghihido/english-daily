# -*- coding: utf-8 -*-
"""合并 A-Z 单词本与 WORDCRAFT 词典为阅读器点词词库 data/reader-dict.json。"""
import json, re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
ROW = re.compile(r'^\|([^|]+)\|([^|]+)\|([^|]+)\|([^|]+)\|([^|]*)\|([^|]*)\|\s*$')

def rows(text):
    for line in text.splitlines():
        m = ROW.match(line.strip())
        if not m:
            continue
        w = m.group(1).strip()
        if not w or w == '单词' or set(w) <= set('-: '):
            continue
        yield {
            'w': w,
            'ph': m.group(2).strip(),
            'pos': m.group(3).strip(),
            'zh': m.group(4).strip(),
            'ex': m.group(5).strip(),
            'src': m.group(6).strip(),
        }

def main():
    base = json.loads((ROOT / 'craft' / 'data' / 'dict.json').read_text(encoding='utf-8'))
    out = {k: dict(v) for k, v in base.items()}
    n_book = 0
    for f in sorted((ROOT / 'vocab').glob('*.md')):
        for e in rows(f.read_text(encoding='utf-8')):
            key = e['w'].lower()
            prev = out.get(key, {})
            merged = dict(prev)
            merged.update({k: v for k, v in e.items() if v})
            merged.setdefault('w', e['w'])
            out[key] = merged
            n_book += 1
    dst = ROOT / 'data' / 'reader-dict.json'
    dst.parent.mkdir(exist_ok=True)
    dst.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print('base', len(base), 'book rows', n_book, 'merged', len(out), 'bytes', dst.stat().st_size)

if __name__ == '__main__':
    main()