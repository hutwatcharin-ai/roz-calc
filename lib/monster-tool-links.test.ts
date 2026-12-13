import { describe, expect, it } from 'vitest';
import { botMapFor, monsterToolLinks } from './monster-tool-links';

const spawn = (map_code: string, amount: number | null, map_display_name: string | null = null) => ({ map_code, amount, map_display_name });

describe('monster page tool links', () => {
  it('always offers the build simulator on this monster', () => {
    expect(monsterToolLinks({ id: 1002, name_en: 'Poring', is_mvp: true }, [], {})[0].href).toBe('/tools/build?monster=1002');
  });
  it('sends bot setup to the map with the most of it, ticked', () => {
    const links = monsterToolLinks(
      { id: 1002, name_en: 'Poring', is_mvp: false },
      [spawn('prt_fild08', 50, 'Prontera Field 08'), spawn('prt_fild05', 70, 'Prontera Field 05')],
      {},
    );
    expect(links[1].href).toBe('/tools/bot-setup?map=prt_fild05&tick=1002');
    expect(links[1].label).toContain('Prontera Field 05');
  });
  it('folds a channel copy to the map that owns the page', () => {
    expect(botMapFor([spawn('gef_fild10_a', 40, 'Geffen Field')], { gef_fild10_a: 'gef_fild10' })?.code).toBe('gef_fild10');
  });
  it('never sends anyone to a map known only by its code', () => {
    const named = spawn('c_tower2', 55, 'Clock Tower 2F');
    expect(botMapFor([named, spawn('tow_d02_a', 109, 'tow_d02_a')], {})?.name).toBe('Clock Tower 2F');
    expect(botMapFor([spawn('gef_fild03_', null, 'gef_fild03_')], {})).toBeNull();
  });
  it('offers no bot for an MVP or when there is nowhere to send it', () => {
    expect(monsterToolLinks({ id: 1039, name_en: 'Baphomet', is_mvp: true }, [spawn('prt_maze03', 1)], {})).toHaveLength(1);
    expect(monsterToolLinks({ id: 1002, name_en: 'Poring', is_mvp: false }, [], {})).toHaveLength(1);
  });
});
