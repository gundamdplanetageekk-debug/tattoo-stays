export type Tier = 'friendly' | 'sticker' | 'private' | 'nearby';
export type Confidence = 'official' | 'reported' | 'dated';

export interface Stay {
  id: string;
  name: string;
  city: string;
  area: string;
  type: 'capsule' | 'hotel' | 'resort' | 'spa';
  tier: Tier;
  priceBand: '$' | '$$' | '$$$';
  features: string[];
  notes: string;
  officialUrl: string | null;
  policyUrl: string;
  policyLabel: string;
  confidence: Confidence;
  lastReviewed: string;
  /** Optional confirmed extras; only set where a source exists. */
  fit?: Partial<Record<'piercing' | 'tall' | 'couple', FitNote>>;
}

export interface FitNote { note: string; sourceUrl?: string }
export interface ExtraInfo { label: string; hint: string }

export interface City { id: string; name: string; blurb: string; badge: string | null }
export interface TierInfo { label: string; short: string; description: string; color: string }
export interface UiLabels { [k: string]: string }
export interface CrossRef {
  headline: string; body: string; backLabel: string; backUrl: string; defaultCity?: string;
}
export interface CrossPromo { refs: Record<string, CrossRef> }
