"""What the installed client says about NPCs, quests and monster counts, as one
JSON file for scripts/patch.mjs (which compares it with the last patch's).

Run: py -3 scripts/patch_scan.py <navi_npc.lub> <navi_mob.lub> <System folder> <out.json>
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lub  # noqa: E402


def table(path, name):
    L = lub.runtime()
    lub.load(L, path)
    t = L.globals()[name.encode()]
    if t is None:
        raise SystemExit(f'{path}: no {name}')
    return lub.to_py(t)


npc_path, mob_path, system, out = sys.argv[1:5]

# {1: map, 2: id, 3: type, 4: sprite id, 5: scrambled name, 6: name part, 7: x, 8: y}
npcs = sorted({f'{r[1]}|{r[4]}|{r[7]}|{r[8]}' for r in table(npc_path, 'Navi_Npc').values()})
if len(npcs) < 1000:
    raise SystemExit(f'only {len(npcs)} NPCs read from {npc_path}: format changed?')

# Field 4 packs the count and the monster: count << 16 | monster id.
spawns = {}
for r in table(mob_path, 'Navi_Mob').values():
    key = f'{r[1]}|{int(r[4]) & 0xFFFF}'
    spawns[key] = spawns.get(key, 0) + (int(r[4]) >> 16)
if len(spawns) < 1000:
    raise SystemExit(f'only {len(spawns)} spawns read from {mob_path}: format changed?')

quests = {}
for qid, q in table(os.path.join(system, 'OngoingQuestInfoList_enUS.lub'), 'QuestInfoList_string').items():
    quests[str(qid)] = str(q.get('Title') or '') if isinstance(q, dict) else ''

with open(out, 'w', encoding='utf-8') as f:
    json.dump({'npcs': npcs, 'spawns': spawns, 'quests': quests}, f, ensure_ascii=False)
print(f'{len(npcs)} NPCs, {len(spawns)} spawns, {len(quests)} quests')
