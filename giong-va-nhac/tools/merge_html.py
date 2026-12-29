#!/usr/bin/env python3
"""Inlines a game's local .js/.css files into one HTML file, keeping assets/ (voice, music) as separate files.
Usage: python merge_html.py SRC.html OUT.html"""
import os, re, sys
src, out = sys.argv[1:3]; base = os.path.dirname(os.path.abspath(src))
h = open(src, encoding='utf8').read()
def js(m):
    s = m.group(1)
    if s.startswith('assets/') or '://' in s: return m.group(0)
    return '<script>\n' + open(os.path.join(base, s), encoding='utf8').read().replace('</script>', '<\\/script>') + '\n</script>'
def css(m):
    s = m.group(1)
    if '://' in s: return m.group(0)
    return '<style>\n' + open(os.path.join(base, s), encoding='utf8').read() + '\n</style>'
h = re.sub(r'<script src="([^"]+)"></script>', js, h)
h = re.sub(r'<link rel="stylesheet" href="([^"]+)">', css, h)
open(out, 'w', encoding='utf8').write(h)
print(out, len(h))
