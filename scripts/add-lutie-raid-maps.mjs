// Puts the two MVP raids of the 24 Dec 2026 update on their habitat maps, so
// the MVP guide and the monster pages list them as open: Stormy Knight (1251)
// on b_xma_d02 (Toy Factory 2F) and Hatii (1252) on b_xma_f01 (Lutie Field),
// each with its _z PvP copy. Codes from the patched client's navi_mob.lub.
// amount stays null, as on the other raid maps. Safe to run again.
//
// Run:  node --env-file=.env.local scripts/add-lutie-raid-maps.mjs [--apply]
import { createClient } from '@supabase/supabase-js';

const ROWS = [
  [1251, 'b_xma_d02', 'Toy Factory 2F'],
  [1251, 'b_xma_d02_z', 'Toy Factory 2F'],
  [1252, 'b_xma_f01', 'Lutie Field'],
  [1252, 'b_xma_f01_z', 'Lutie Field'],
].map(([monster_id, map_code, map_display_name]) => ({ monster_id, map_code, map_display_name, amount: null }));

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const { data, error } = await db.from('monster_spawns').select('monster_id, map_code').in('monster_id', [1251, 1252]);
if (error) throw error;
const have = new Set(data.map((r) => `${r.monster_id} ${r.map_code}`));
const add = ROWS.filter((r) => !have.has(`${r.monster_id} ${r.map_code}`));
console.log(`${add.length} rows to add`);
if (process.argv.includes('--apply') && add.length) {
  const { error: e } = await db.from('monster_spawns').insert(add);
  if (e) throw e;
  console.log('inserted');
}
