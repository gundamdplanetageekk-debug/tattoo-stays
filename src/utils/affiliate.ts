// Builds outbound booking / shopping URLs from src/data/affiliate-config.json.
// Nothing here is hard-coded: change IDs in the JSON file only.
import cfg from '../data/affiliate-config.json';

export interface BookingLink {
  partner: 'booking' | 'agoda' | 'rakuten';
  label: string;
  url: string;
  affiliated: boolean;
}

const cjWrap = (adId: string, target: string): string =>
  `${cfg.cj.domain}/click-${cfg.cj.pid}-${adId}?url=${encodeURIComponent(target)}`;

const bookingSearch = (q: string) =>
  `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(q)}`;
const agodaSearch = (q: string) =>
  `https://www.agoda.com/search?textToSearch=${encodeURIComponent(q)}`;

/** Search query used for a stay: property name plus city for disambiguation. */
export const stayQuery = (name: string, cityName: string): string =>
  `${name.replace(/\s*\(.*?\)\s*/g, ' ').trim()} ${cityName}`.trim();

/**
 * Returns the booking buttons that are actually backed by a configured partner.
 * - Agoda / Booking.com show as affiliate links only when their CJ ad id is set.
 * - If neither is configured, one plain Booking.com link is returned (no commission).
 * - Rakuten Travel is shown only when an affiliateId is set (deep-link format unverified).
 */
export function bookingLinks(name: string, cityName: string): BookingLink[] {
  const q = stayQuery(name, cityName);
  const out: BookingLink[] = [];
  const ads = cfg.cj.ads;
  if (ads.booking) {
    out.push({ partner: 'booking', label: cfg.labels.booking, url: cjWrap(ads.booking, bookingSearch(q)), affiliated: true });
  }
  if (ads.agoda) {
    out.push({ partner: 'agoda', label: cfg.labels.agoda, url: cjWrap(ads.agoda, agodaSearch(q)), affiliated: true });
  }
  if (cfg.rakuten.affiliateId) {
    const target = `https://search.travel.rakuten.co.jp/ds/hotel/search?f_query=${encodeURIComponent(q)}`;
    out.push({ partner: 'rakuten', label: cfg.labels.rakuten, url: `https://hb.afl.rakuten.co.jp/hgc/${cfg.rakuten.affiliateId}/?pc=${encodeURIComponent(target)}`, affiliated: true });
  }
  if (out.length === 0) {
    out.push({ partner: 'booking', label: cfg.labels.booking, url: bookingSearch(q), affiliated: false });
  }
  return out;
}

/** Amazon search link for waterproof tattoo cover stickers (tag appended when configured). */
export function stickerUrl(): string {
  const base = `https://www.amazon.com/s?k=${encodeURIComponent(cfg.amazon.stickerQuery)}`;
  return cfg.amazon.tag ? `${base}&tag=${encodeURIComponent(cfg.amazon.tag)}` : base;
}

/** Klook search link; adds the affiliate id when configured. */
export function klookUrl(query: string): string {
  const target = `https://www.klook.com/search/result/?query=${encodeURIComponent(query)}`;
  return cfg.klook.aid
    ? `https://affiliate.klook.com/redirect?aid=${cfg.klook.aid}&k_site=${encodeURIComponent(target)}`
    : target;
}

export const isAffiliated = (links: BookingLink[]): boolean => links.some((l) => l.affiliated);
