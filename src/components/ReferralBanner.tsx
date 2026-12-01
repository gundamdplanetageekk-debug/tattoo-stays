import { useEffect, useState } from 'react';
import type { CrossRef } from '../utils/types';

interface Props { refs: Record<string, CrossRef> }

/** Shows a context-aware welcome when the visitor arrives with ?ref=inked-onsen etc. */
export default function ReferralBanner({ refs }: Props) {
  const [active, setActive] = useState<CrossRef | null>(null);

  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get('ref');
    if (ref && refs[ref]) setActive(refs[ref]);
  }, [refs]);

  if (!active) return null;
  return (
    <aside role="status" className="border-b border-emerald-200 bg-emerald-50">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
        <div>
          <p className="font-semibold">{active.headline}</p>
          <p className="text-ink/80">{active.body}</p>
        </div>
        <div className="flex items-center gap-3">
          <a className="font-semibold text-kaki underline underline-offset-4" href={active.backUrl}>{active.backLabel}</a>
          <button type="button" onClick={() => setActive(null)} aria-label="Dismiss" className="rounded px-2 py-1 text-ink/60 hover:bg-black/5">×</button>
        </div>
      </div>
    </aside>
  );
}
