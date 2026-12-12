#!/usr/bin/env python3
"""Inline src/draw.js and src/ui.js into one self-contained index.html."""
import pathlib
d = pathlib.Path(__file__).resolve().parent
shell = (d / 'src/shell.html').read_text()
draw = (d / 'src/draw.js').read_text()
ui = (d / 'src/ui.js').read_text()
out = shell.replace('/*DRAW*/', draw).replace('/*UI*/', ui)
(d / 'index.html').write_text(out)
print('wrote', d / 'index.html', len(out), 'bytes')
