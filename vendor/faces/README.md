# HUD portrait generator

Builds `fx/faces.png`, `fx/faces-custom.png` and `js/portraitdata.js`. The game never runs this code.

1. `pip install bpy scipy pillow`, clone https://github.com/makehumancommunity/makehuman into `/tmp/mh/makehuman` (only its CC0 assets are used: head mesh and shape targets), copy this folder to `/tmp/mh`.
2. `python3 -c "from rec5 import *; print(','.join(P))" > names.txt`, `bash par.sh $(cat names.txt)`, `python3 lm.py $(cat names.txt)`, `python3 atlas.py`.

`rec*.py` hold one recipe per fighter (bone structure, skin, hair, beard, headgear). `port.py` turns the lit head into 64x72 pixels with an 8-tone hue-shifted ramp per material. The ramp formula is repeated in `js/portrait.js` for the career hero, keep both the same.

To add faces without redrawing the rest: put recipes in `rec6.py`, run `run.py` and `lm.py` with the new names, `PX=136,125,4 python3 big.py name1,name2` for the pre-fight busts, `PX=136,125,4 python3 blm.py name1,name2` for the blood points, then `python3 append.py <game folder> name1,name2`.

In-fight heads (36x36, two frames) need one more step: `PX=36,36,14 python3 small.py name1,name2` (add `name1_b` for the bare-headed version when the portrait wears a hat), then `GAME=<game folder> python3 headatlas.py` with every head still in `small/`. The body parts in `fx/body.png` come from `bodyparts.py`.
