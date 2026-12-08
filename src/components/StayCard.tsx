import type { ExtraInfo, Stay, TierInfo, UiLabels } from '../utils/types';
import { bookingLinks } from '../utils/affiliate';

const TIER_STYLE: Record<string, string> = {
  emerald: 'bg-emerald-100 text-emerald-900 ring-emerald-300',
  amber: 'bg-amber-100 text-amber-900 ring-amber-300',
  sky: 'bg-sky-100 text-sky-900 ring-sky-300',
  violet: 'bg-violet-100 text-violet-900 ring-violet-300',
};

interface Props {
  stay: Stay;
  cityName: string;
  tier: TierInfo;
  featureLabels: Record<string, string>;
  extras: Record<string, ExtraInfo>;
  confidenceLabels: Record<string, string>;
  ui: UiLabels;
}

export default function StayCard({ stay, cityName, tier, featureLabels, extras, confidenceLabels, ui }: Props) {
  const links = bookingLinks(stay.name, cityName);
  return (
    <article id={stay.id} className="flex flex-col rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold leading-snug">{stay.name}</h3>
          <p className="text-sm text-ink/60">{cityName} · {stay.area}</p>
        </div>
        <span className="shrink-0 rounded-md bg-ink/5 px-2 py-1 text-sm font-semibold" title={ui.priceNote}>{stay.priceBand}</span>
      </div>

      <p className={`mt-3 inline-flex w-fit items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ${TIER_STYLE[tier.color]}`} title={tier.description}>
        {tier.label}
      </p>

      <p className="mt-3 text-sm leading-relaxed">{stay.notes}</p>

      {stay.features.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {stay.features.map((f) => (
            <li key={f} className="rounded bg-ink/5 px-2 py-0.5 text-xs">{featureLabels[f] ?? f}</li>
          ))}
        </ul>
      )}

      {stay.fit && Object.keys(stay.fit).length > 0 && (
        <div className="mt-3 rounded-lg bg-ink/[0.04] p-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink/50">{ui.goodToKnow}</p>
          <ul className="mt-1 space-y-1">
            {Object.entries(stay.fit).map(([k, v]) => (
              <li key={k} className="flex flex-wrap items-center gap-x-2 text-xs">
                <span className="rounded-full bg-white px-2 py-0.5 ring-1 ring-black/10" title={extras[k]?.label}>{v.note}</span>
                {v.sourceUrl && <a href={v.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-ink/60 underline underline-offset-2">Source</a>}
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-3 text-xs text-ink/60">
        {confidenceLabels[stay.confidence]} · reviewed {stay.lastReviewed}
      </p>
      <p className="mt-1 text-xs">
        <a href={stay.policyUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
          {ui.officialLink}: {stay.policyLabel}
        </a>
        {stay.officialUrl && stay.officialUrl !== stay.policyUrl && (
          <> · <a href={stay.officialUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Official site</a></>
        )}
      </p>

      <div className="mt-auto pt-4">
        <p className="mb-2 text-xs text-ink/60">{ui.confirmNote}</p>
        <div className="flex flex-wrap gap-2">
          {links.map((l) => (
            <a key={l.partner} href={l.url} target="_blank" rel={l.affiliated ? 'sponsored noopener' : 'noopener'}
               className="rounded-lg bg-kaki px-3 py-2 text-sm font-semibold text-white hover:opacity-90">
              {ui.bookOn} {l.label}
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}
