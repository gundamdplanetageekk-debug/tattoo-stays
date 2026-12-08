import { useEffect, useMemo, useState } from 'react';
import StayCard from './StayCard';
import type { City, CrossPromo, ExtraInfo, Stay, Tier, TierInfo, UiLabels } from '../utils/types';

interface Props {
  stays: Stay[];
  cities: City[];
  tiers: Record<string, TierInfo>;
  features: Record<string, string>;
  extras: Record<string, ExtraInfo>;
  confidence: Record<string, string>;
  ui: UiLabels;
  promo: CrossPromo;
}

const PRICES = ['$', '$$', '$$$'] as const;

const csv = (v: string | null): string[] => (v ? v.split(',').filter(Boolean) : []);

export default function StayFinder({ stays, cities, tiers, features, extras, confidence, ui, promo }: Props) {
  const [city, setCity] = useState('all');
  const [tierSel, setTierSel] = useState<Tier[]>([]);
  const [priceSel, setPriceSel] = useState<string[]>([]);
  const [featSel, setFeatSel] = useState<string[]>([]);
  const [extraSel, setExtraSel] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  // Initialise from URL: ?city=tokyo&tier=friendly,private&price=$&f=sauna&ref=hakuba-snow
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const ref = p.get('ref');
    const cityParam = p.get('city') ?? (ref && promo.refs[ref]?.defaultCity) ?? 'all';
    setCity(cities.some((c) => c.id === cityParam) ? cityParam : 'all');
    setTierSel(csv(p.get('tier')).filter((t): t is Tier => t in tiers));
    setPriceSel(csv(p.get('price')).filter((x) => (PRICES as readonly string[]).includes(x)));
    setFeatSel(csv(p.get('f')).filter((f) => f in features));
    setExtraSel(csv(p.get('x')).filter((x) => x in extras));
    setReady(true);
  }, []);

  // Keep the URL shareable (preserves unrelated params such as ref).
  useEffect(() => {
    if (!ready) return;
    const p = new URLSearchParams(window.location.search);
    const set = (k: string, v: string) => (v ? p.set(k, v) : p.delete(k));
    set('city', city === 'all' ? '' : city);
    set('tier', tierSel.join(','));
    set('price', priceSel.join(','));
    set('f', featSel.join(','));
    set('x', extraSel.join(','));
    const qs = p.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`);
  }, [city, tierSel, priceSel, featSel, extraSel, ready]);

  const cityName = (id: string) => cities.find((c) => c.id === id)?.name ?? id;

  const filtered = useMemo(
    () =>
      stays.filter(
        (s) =>
          (city === 'all' || s.city === city) &&
          (tierSel.length === 0 || tierSel.includes(s.tier)) &&
          (priceSel.length === 0 || priceSel.includes(s.priceBand)) &&
          featSel.every((f) => s.features.includes(f)) &&
          extraSel.every((x) => Boolean(s.fit?.[x as 'piercing' | 'tall' | 'couple'])),
      ),
    [stays, city, tierSel, priceSel, featSel, extraSel],
  );

  const toggle = <T,>(list: T[], v: T): T[] => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const reset = () => { setCity('all'); setTierSel([]); setPriceSel([]); setFeatSel([]); setExtraSel([]); };
  const extraCount = (id: string) => stays.filter((s) => s.fit?.[id as 'piercing' | 'tall' | 'couple']).length;
  const activeCity = cities.find((c) => c.id === city);

  const chip = (on: boolean) =>
    `rounded-full border px-3 py-1.5 text-sm transition ${on ? 'border-ink bg-ink text-white' : 'border-black/15 bg-white hover:bg-black/5'}`;

  return (
    <section id="finder" aria-labelledby="finder-h" className="scroll-mt-4">
      <h2 id="finder-h" className="text-2xl font-bold">{ui.finderTitle}</h2>

      <div className="mt-4 space-y-4 rounded-2xl border border-black/10 bg-white p-4">
        <div>
          <label htmlFor="city" className="text-sm font-semibold">{ui.cityLabel}</label>
          <select id="city" value={city} onChange={(e) => setCity(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-black/15 bg-white px-3 py-2 sm:w-72">
            <option value="all">{ui.allCities}</option>
            {cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <fieldset>
          <legend className="text-sm font-semibold">{ui.tierLabel}</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {Object.entries(tiers).map(([id, t]) => (
              <button key={id} type="button" aria-pressed={tierSel.includes(id as Tier)} title={t.description}
                      onClick={() => setTierSel(toggle(tierSel, id as Tier))} className={chip(tierSel.includes(id as Tier))}>
                {t.label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-semibold">{ui.priceLabel}</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {PRICES.map((p) => (
              <button key={p} type="button" aria-pressed={priceSel.includes(p)} onClick={() => setPriceSel(toggle(priceSel, p))} className={chip(priceSel.includes(p))}>{p}</button>
            ))}
          </div>
          <p className="mt-1 text-xs text-ink/60">{ui.priceNote}</p>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-semibold">{ui.featuresLabel}</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {Object.entries(features).map(([id, label]) => (
              <button key={id} type="button" aria-pressed={featSel.includes(id)} onClick={() => setFeatSel(toggle(featSel, id))} className={chip(featSel.includes(id))}>{label}</button>
            ))}
          </div>
        </fieldset>

        <details className="group rounded-xl border border-black/10 bg-ink/[0.03] p-3" open={extraSel.length > 0}>
          <summary className="cursor-pointer text-sm font-semibold">
            {ui.moreFilters}{extraSel.length > 0 && <span className="ml-2 rounded-full bg-ink px-2 py-0.5 text-xs text-white">{extraSel.length}</span>}
          </summary>
          <div className="mt-2 flex flex-wrap gap-2">
            {Object.entries(extras).map(([id, x]) => (
              <button key={id} type="button" aria-pressed={extraSel.includes(id)} title={x.hint}
                      onClick={() => setExtraSel(toggle(extraSel, id))} className={chip(extraSel.includes(id))}>
                {x.label} <span className="opacity-60">({extraCount(id)})</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-ink/60">{ui.extrasNote}</p>
        </details>

        <div className="flex items-center justify-between text-sm">
          <p aria-live="polite"><strong>{filtered.length}</strong> {ui.results}</p>
          <button type="button" onClick={reset} className="underline underline-offset-4">{ui.reset}</button>
        </div>
      </div>

      {activeCity && (
        <p className="mt-4 rounded-lg bg-ink/5 p-3 text-sm">
          <strong>{activeCity.name}</strong>
          {activeCity.badge && <span className="ml-2 rounded-full bg-kaki px-2 py-0.5 text-xs font-semibold text-white">{activeCity.badge}</span>}
          <span className="block text-ink/70">{activeCity.blurb}</span>
        </p>
      )}

      {filtered.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-black/20 p-6 text-center text-ink/70">
          {extraSel.length > 0 ? ui.noResultsExtras : ui.noResults}{' '}
          <a href="#ask" className="underline underline-offset-4">{ui.askCta}</a>
        </p>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {filtered.map((s) => (
            <StayCard key={s.id} stay={s} cityName={cityName(s.city)} tier={tiers[s.tier]}
                      featureLabels={features} extras={extras} confidenceLabels={confidence} ui={ui} />
          ))}
        </div>
      )}
    </section>
  );
}
