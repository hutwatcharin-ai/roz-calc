'use client';

// Counts an advertising impression once the slot is actually on screen, not
// when the page renders: a banner below the fold that nobody scrolled to was
// not seen, and the monthly report an advertiser pays for has to say what
// happened rather than what was served.
//
// Ad blockers take GA4 with them, so this counts perhaps 10-20% low. The
// report says so; clicks are counted by our own /go/ad route instead.

import { useEffect, useRef } from 'react';
import { track } from '@/lib/analytics';

// banner_, not ad_: GA4 keeps ad_impression and ad_click for itself and
// rejects them from the Measurement Protocol (NAME_RESERVED, checked
// 23 Sep 2026).
//
// Once per page, not once per visit: the top banner lives in the root layout,
// which stays mounted while the reader moves between pages, so it counted
// one view per visit -- 5% of page views on map pages, 48% on the home page
// where visits start (1 Dec 2026). Each page a reader opens now counts
// the banner again when it is on screen.

export default function AdImpression({ id, slot, advertiser }: { id: string; slot: string; advertiser: string }) {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // The page this banner was last counted on. A banner in a page is
    // counted once and goes with its page; the top banner stays mounted in
    // the layout, so it watches the address and counts again on each page.
    // Not usePathname(): in the layout it did not re-run on a page change
    // (traced 2 Dec 2026), so the top banner still counted once per visit.
    let counted: string | null = null;
    const onScreen = () => {
      // Read the element each time: holding the one from the first render
      // measured a stale node after a page change.
      const node = marker.current;
      if (!node || !node.isConnected) return false;
      const box = node.getBoundingClientRect();
      // At least half of it on screen, the rule the IntersectionObserver
      // version used (threshold 0.5).
      const shown = Math.min(box.bottom, window.innerHeight) - Math.max(box.top, 0);
      return box.width > 0 && box.height > 0 && shown >= box.height / 2;
    };
    const check = () => {
      const here = window.location.pathname;
      if (counted === here || !onScreen()) return;
      counted = here;
      track('banner_impression', { ad_id: id, ad_slot: slot, advertiser });
    };
    check();
    const timer = window.setInterval(check, 700);
    window.addEventListener('scroll', check, { passive: true });
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('scroll', check);
    };
  }, [id, slot, advertiser]);

  return <span ref={marker} aria-hidden="true" className="adslot__marker" />;
}
