import { describe, expect, it } from 'vitest';
import { botName, deviceOf, fromPath, thaiDay, thaiDayStart } from './ad-clicks';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const LINE_APP = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari Line/14.19.0';
const FB_APP = 'Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/489.0.0.0;]';

describe('botName', () => {
  it('lets people through, in-app browsers of LINE and Facebook included', () => {
    for (const ua of [IPHONE, CHROME, LINE_APP, FB_APP]) expect(botName(ua)).toBeNull();
  });
  it('names the link-preview fetchers', () => {
    expect(botName('facebookexternalhit/1.1;line-poker/1.0')).toBe('facebook-preview');
    expect(botName('facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)')).toBe('facebook-preview');
    expect(botName('Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)')).toBe('discord');
    expect(botName('TelegramBot (like TwitterBot)')).toBe('telegram');
  });
  it('names crawlers, scripts and headless browsers', () => {
    expect(botName('Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)')).toBe('google');
    expect(botName('curl/8.4.0')).toBe('script');
    expect(botName(CHROME.replace('Chrome/', 'HeadlessChrome/'))).toBe('headless');
    expect(botName('Mozilla/5.0 (compatible; AhrefsBot/7.0)')).toBe('other-bot');
  });
  it('counts no agent and a HEAD request as not a person', () => {
    expect(botName('')).toBe('no-agent');
    expect(botName(null)).toBe('no-agent');
    expect(botName(IPHONE, 'HEAD')).toBe('head-request');
  });
});

describe('deviceOf', () => {
  it('splits phones from computers', () => {
    expect(deviceOf(IPHONE)).toBe('mobile');
    expect(deviceOf(FB_APP)).toBe('mobile');
    expect(deviceOf(CHROME)).toBe('desktop');
    expect(deviceOf(null)).toBe('desktop');
  });
});

describe('fromPath', () => {
  it('keeps only the path of a page on this site', () => {
    expect(fromPath('https://rozerothai.com/database/monsters?page=2', 'rozerothai.com')).toBe('/database/monsters');
    expect(fromPath('https://www.rozerothai.com/', 'rozerothai.com')).toBe('/');
  });
  it('drops another site, a missing and a broken referrer', () => {
    expect(fromPath('https://l.facebook.com/', 'rozerothai.com')).toBeNull();
    expect(fromPath(null, 'rozerothai.com')).toBeNull();
    expect(fromPath('not a url', 'rozerothai.com')).toBeNull();
  });
});

describe('thaiDay', () => {
  it('rolls over at midnight in Thailand, not in UTC', () => {
    expect(thaiDay(new Date('2026-11-30T16:59:00Z'))).toBe('2026-11-30');
    expect(thaiDay(new Date('2026-11-30T17:00:00Z'))).toBe('2026-12-01');
    expect(thaiDayStart('2026-12-01')).toBe('2026-11-30T17:00:00.000Z');
  });
});
