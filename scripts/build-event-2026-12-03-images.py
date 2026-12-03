"""NPC pictures for /news/patch-2026-12-03 (Snowy Gifts, Find the Santa, White Festa),
out of the client's own files: each NPC by its navi_npc sprite id, resolved
through npcidentity.lub, the same way as build-event-2026-11-images.py.

  prontera 146/86    sprite 10209  Ribello (navi_npc row "Ev1", the
                                   attendance NPC in the event notice)
  Santa              sprite 718    JT_4_M_SANTA (the notice does not say
                                   where he stands, only that he is in a town)
  White Festa 2026 (event notice 213), all in aldebaran unless noted:
  174/164 sprite 711 Winter · 159/127 sprite 710 Sparkle (the snowman; the
  same sprite is the White Festa Promoter in six towns) · 172/162 sprite 924
  Marin · 124/238 sprite 891 Cotty · 217/212 sprite 716 Twinkle · 169/178
  sprite 564 Card Exchange Machine

Run: python scripts/build-event-2026-12-03-images.py
Reads every GrfDiffTool snapshot (newest first), then the full 22 Sep 2026
extract for older sprites. Writes PNGs only; no raw game file leaves those
folders.
"""
import os, sys
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
import lub
from ro_sprite import Spr, Act, render
from grf_snapshots import weekly_roots

ROOTS = [*weekly_roots(), r'D:\Data grf roz\data_grf_extracted\files\data']
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'images', 'events', '2026-12-03')
os.makedirs(OUT, exist_ok=True)

NPCS = {10209: 'ribello', 718: 'santa', 711: 'winter', 710: 'sparkle', 924: 'marin', 891: 'cotty', 716: 'twinkle', 564: 'card-machine'}


def find(rel):
    for root in ROOTS:
        p = os.path.join(root, rel)
        if os.path.exists(p):
            return p
    return None


def sprite_base(folder, name):
    for root in ROOTS:
        base = os.path.join(root, 'sprite', folder, name)
        if os.path.exists(base + '.spr') and os.path.exists(base + '.act'):
            return base
    return None


def save_sprite(base, out_name, scale=2):
    spr, act = Spr(base + '.spr'), Act(base + '.act')
    img = render([(spr, act, False)], 0, 0, size=(400, 400), origin=(200, 300))
    box = img.getbbox()
    if box:
        img = img.crop(box)
    img = img.resize((img.width * scale, img.height * scale), Image.NEAREST)
    img.save(os.path.join(OUT, out_name + '.png'))
    print('wrote', out_name, img.size)


L = lub.runtime()
lub.load(L, find(os.path.join('luafiles514', 'lua files', 'datainfo', 'npcidentity.lub')))
by_id = {}
for k, v in L.globals().items():
    if 'npcidentity' in str(k).lower() or 'jobtbl' in str(k).lower():
        for jt, sid in v.items():
            by_id[int(sid)] = jt.decode() if isinstance(jt, bytes) else str(jt)
        break

for sid, out in NPCS.items():
    jt = by_id.get(sid)
    if not jt:
        print('no JT for', sid, out)
        continue
    name = jt[3:].lower() if jt.startswith('JT_') else jt.lower()
    base = sprite_base('npc', name) or sprite_base('몬스터', name)
    if not base:
        print('no sprite for', sid, jt)
        continue
    save_sprite(base, out)
print('done')
