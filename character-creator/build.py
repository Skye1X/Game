#!/usr/bin/env python3
"""Inline src/face.js, src/body.js and src/ui.js into one self-contained index.html."""
import pathlib
d = pathlib.Path(__file__).resolve().parent
s = (d / 'src/shell.html').read_text()
for k, f in (('/*FACE*/', 'face.js'), ('/*BODY*/', 'body.js'), ('/*UI*/', 'ui.js')):
    s = s.replace(k, (d / 'src' / f).read_text())
(d / 'index.html').write_text(s)
print('wrote', len(s), 'bytes')
