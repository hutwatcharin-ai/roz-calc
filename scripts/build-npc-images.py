"""NPC and monster pictures for a news page, drawn from the client's sprites.
Replaces the per-patch build-event-<date>-images.py copies.

Run: py -3 scripts/build-npc-images.py <folder> <sprite id>:<file name> ...
e.g. py -3 scripts/build-npc-images.py 2027-01-07 10327:joanna 749:alchemist
     -> public/images/events/2027-01-07/joanna.png, alchemist.png

Sprite ids: field 4 of navi_npc, as listed in the npm run patch report
(map|sprite|x|y). Exits 1 if any picture could not be made, naming it.
"""
import os
import re
import sys

from PIL import Image

sys.stdout.reconfigure(encoding='utf-8')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lub  # noqa: E402
from grf_snapshots import weekly_roots  # noqa: E402
from ro_sprite import Act, Spr, render  # noqa: E402

ROOTS = [*weekly_roots(), r'D:\Data grf roz\data_grf_extracted\files\data']

if len(sys.argv) < 3 or not re.fullmatch(r'[\w-]+', sys.argv[1]):
    sys.exit(__doc__)
OUT = os.environ.get('NPC_IMAGES_OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'images', 'events', sys.argv[1])
WANT = []
for a in sys.argv[2:]:
    m = re.fullmatch(r'(\d+):([a-z0-9-]+)', a)
    if not m:
        sys.exit(f'not <sprite id>:<file-name>: {a}')
    WANT.append((int(m.group(1)), m.group(2)))


def find(*rel):
    return next((p for p in (os.path.join(r, *rel) for r in ROOTS) if os.path.exists(p)), None)


L = lub.runtime()
lub.load(L, find('luafiles514', 'lua files', 'datainfo', 'npcidentity.lub'))
names = {}
for k, v in L.globals().items():
    if 'npcidentity' in str(k).lower() or 'jobtbl' in str(k).lower():
        names = {int(sid): jt.decode() if isinstance(jt, bytes) else str(jt) for jt, sid in v.items()}
        break

os.makedirs(OUT, exist_ok=True)
failed = []
for sid, out in WANT:
    jt = names.get(sid)
    if not jt:
        failed.append(f'{sid}:{out} (id not in npcidentity)')
        continue
    name = re.sub(r'^JT_', '', jt).lower()
    base = None
    for folder in ('npc', '몬스터'):
        for root in ROOTS:
            b = os.path.join(root, 'sprite', folder, name)
            if not base and os.path.exists(b + '.spr') and os.path.exists(b + '.act'):
                base = b
    if not base:
        failed.append(f'{sid}:{out} (no sprite for {jt})')
        continue
    img = render([(Spr(base + '.spr'), Act(base + '.act'), False)], 0, 0, size=(600, 600), origin=(300, 450))
    box = img.getbbox()
    if not box:
        failed.append(f'{sid}:{out} ({jt} draws nothing: an invisible marker NPC?)')
        continue
    img = img.crop(box)
    img = img.resize((img.width * 2, img.height * 2), Image.NEAREST)
    img.save(os.path.join(OUT, out + '.png'))
    print('wrote', out, img.size)
if failed:
    sys.exit('NOT MADE:\n  ' + '\n  '.join(failed))
