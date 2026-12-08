import { useMemo, useState } from 'react';

type Key = 'tattoo' | 'piercing' | 'tall' | 'couple';

const OPTIONS: { key: Key; label: string; en: string; ja: string }[] = [
  {
    key: 'tattoo',
    label: 'Tattoo size and location',
    en: 'I have tattoos on {loc}, about {size}. Can I use the public bath / sauna? If tattoos must be covered, what are the size rules, and do you provide stickers? If you have a private bath or a room with its own bath, please tell me whether I can use it.',
    ja: '{loc}に{size}ほどのタトゥー（刺青）がありますが、大浴場・サウナを利用できますか。シールなどで隠せば利用できる場合は、大きさの条件と、シールをご用意いただけるか教えてください。貸切風呂や、客室にお風呂がある部屋があれば、その利用可否もあわせて教えてください。',
  },
  {
    key: 'piercing',
    label: 'Piercings / gel nails while bathing',
    en: 'I have body piercings and/or long gel nails or nail extensions. Can I use the bath and sauna with them on? If not, do I need to remove them, or is a private bath fine?',
    ja: 'ボディピアスやジェルネイル（長いネイル・エクステ）を着けておりますが、着けたまま大浴場・サウナを利用できますか。外す必要がある場合や、貸切風呂であれば問題ないかも教えてください。',
  },
  {
    key: 'tall',
    label: 'Tall (190 cm+) / large yukata',
    en: 'I am over 190 cm (6\'3"). Do you have a bed long enough for me, and room wear or yukata in LL / 3L (extra-large) sizes?',
    ja: '身長が190cm以上ございます。十分な長さのベッド（またはカプセル）と、LL・3Lなど大きいサイズの浴衣・館内着はございますか。',
  },
  {
    key: 'couple',
    label: 'Private bath for couples / families',
    en: 'Do you have a private bath (kashikiri) that a couple or family can use together? How do I reserve it, and what are the fees and time slots?',
    ja: 'カップル・ご家族で一緒に利用できる貸切風呂はございますか。ご予約方法（事前予約の要否）、料金、利用時間を教えてください。',
  },
];

export default function AskHotelBuilder() {
  const [sel, setSel] = useState<Key[]>(['tattoo']);
  const [date, setDate] = useState('');
  const [loc, setLoc] = useState('');
  const [size, setSize] = useState('');
  const [copied, setCopied] = useState<'' | 'en' | 'ja'>('');

  const toggle = (k: Key) => setSel((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]));

  const { en, ja } = useMemo(() => {
    const chosen = OPTIONS.filter((o) => sel.includes(o.key));
    const fill = (t: string, lang: 'en' | 'ja') =>
      t
        .replace('{loc}', loc.trim() || (lang === 'en' ? '[location]' : '[場所]'))
        .replace('{size}', size.trim() || (lang === 'en' ? '[size]' : '[大きさ]'));
    const d = date.trim();
    const enIntro = `Hello,\n\nI am planning to stay at your hotel on ${d || '[date]'}. I have a few questions before booking.`;
    const jaIntro = `お世話になっております。\n${d || '[日付]'}に宿泊を検討しております。ご予約前にいくつか確認させてください。`;
    const list = (items: string[], single: boolean) => (single ? items[0] : items.map((t, i) => `${i + 1}) ${t}`).join('\n'));
    const enBody = chosen.length ? list(chosen.map((o) => fill(o.en, 'en')), chosen.length === 1) : '';
    const jaBody = chosen.length ? list(chosen.map((o) => fill(o.ja, 'ja')), chosen.length === 1) : '';
    return {
      en: `${enIntro}\n\n${enBody}\n\nThank you very much.`,
      ja: `${jaIntro}\n\n${jaBody}\n\nお手数をおかけしますが、よろしくお願いいたします。`,
    };
  }, [sel, date, loc, size]);

  const copy = async (lang: 'en' | 'ja') => {
    const text = lang === 'en' ? en : ja;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(lang);
    setTimeout(() => setCopied(''), 1800);
  };

  const input = 'mt-1 block w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm';

  return (
    <div className="rounded-2xl border border-black/10 bg-white p-4 sm:p-5">
      <fieldset>
        <legend className="text-sm font-semibold">What do you want to ask?</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {OPTIONS.map((o) => (
            <label key={o.key} className="flex cursor-pointer items-start gap-2 rounded-lg border border-black/10 p-2.5 text-sm has-[:checked]:border-ink has-[:checked]:bg-ink/5">
              <input type="checkbox" className="mt-0.5" checked={sel.includes(o.key)} onChange={() => toggle(o.key)} />
              <span>{o.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <label className="text-sm">Stay date<input className={input} value={date} onChange={(e) => setDate(e.target.value)} placeholder="e.g. 12 March 2027" /></label>
        {sel.includes('tattoo') && (
          <>
            <label className="text-sm">Tattoo location<input className={input} value={loc} onChange={(e) => setLoc(e.target.value)} placeholder="e.g. left forearm" /></label>
            <label className="text-sm">Approx. size<input className={input} value={size} onChange={(e) => setSize(e.target.value)} placeholder="e.g. 15 cm" /></label>
          </>
        )}
      </div>

      {sel.length === 0 ? (
        <p className="mt-4 text-sm text-ink/60">Tick at least one question to build your message.</p>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {([['en', 'English', en], ['ja', '日本語', ja]] as const).map(([lang, title, text]) => (
            <div key={lang}>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">{title}</h3>
                <button type="button" onClick={() => copy(lang)} className="rounded-lg bg-kaki px-3 py-1.5 text-sm font-semibold text-white hover:opacity-90">
                  {copied === lang ? 'Copied ✓' : 'Copy'}
                </button>
              </div>
              <pre lang={lang === 'ja' ? 'ja' : 'en'} className="mt-2 max-h-80 overflow-auto whitespace-pre-wrap rounded-xl bg-ink p-3 text-sm text-white">{text}</pre>
            </div>
          ))}
        </div>
      )}
      <p className="mt-3 text-xs text-ink/60">Replace any [bracketed] parts before sending. Send both versions if the hotel's site is only in Japanese.</p>
    </div>
  );
}
