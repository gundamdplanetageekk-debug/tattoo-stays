// Weekly policy watcher.
// 1. Fetches each stay's policy page and fingerprints only the sentences that mention tattoos.
// 2. If a fingerprint changed since the last run, marks the stay "needsReview" and writes a report.
// 3. If ANTHROPIC_API_KEY is set, asks Claude to propose an updated tier (still reviewed via PR).
// Without a key the script is free: it only detects changes.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const STAYS = new URL('../src/data/stays.json', import.meta.url);
const STATE = new URL('../src/data/policy-state.json', import.meta.url);
const REPORT = new URL('../reports/update-report.md', import.meta.url);
const TIERS = ['friendly', 'sticker', 'private', 'nearby'];
const KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.CLAUDE_MODEL || 'claude-haiku-5-5';
const today = new Date().toISOString().slice(0, 10);

const strip = (html) =>
  html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

const KEYWORDS = /tattoo|tatoo|irezumi|タトゥー|刺青|入れ墨|イレズミ/i;
const tattooSnippets = (text) =>
  text.split(/(?<=[.!?。])\s+/).filter((s) => KEYWORDS.test(s)).map((s) => s.slice(0, 400)).slice(0, 12);

async function fetchText(url) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 20000);
  try {
    const res = await fetch(url, { signal: ctl.signal, headers: { 'user-agent': 'TattooStaysBot/1.0 (+policy check)' } });
    if (!res.ok) return { error: `HTTP ${res.status}` };
    return { text: strip(await res.text()) };
  } catch (e) {
    return { error: String(e.message || e) };
  } finally {
    clearTimeout(t);
  }
}

async function askClaude(stay, snippets) {
  const prompt = `Property: ${stay.name} (${stay.city}). Current tier: ${stay.tier}.
Tiers: friendly = tattoos OK in public baths; sticker = must cover with sticker; private = private bath only; nearby = no bath of its own but friendly sento near.
Sentences about tattoos from the policy page:
${snippets.map((s, i) => `${i + 1}. ${s}`).join('\n')}
Reply with JSON only: {"tier":"friendly|sticker|private|nearby|unclear","summary":"one sentence","confidence":"high|medium|low"}`;
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: MODEL, max_tokens: 300, messages: [{ role: 'user', content: prompt }] }),
  });
  if (!res.ok) throw new Error(`Claude API ${res.status}`);
  const data = await res.json();
  const raw = data.content?.[0]?.text ?? '';
  return JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));
}

const stays = JSON.parse(await readFile(STAYS, 'utf8'));
let state = {};
try { state = JSON.parse(await readFile(STATE, 'utf8')); } catch { /* first run */ }

const lines = [`# Policy check ${today}`, ''];
let changed = 0;
let failed = 0;

for (const stay of stays) {
  const { text, error } = await fetchText(stay.policyUrl);
  if (error) { failed++; lines.push(`- ⚠️ **${stay.name}**: could not fetch (${error}) — ${stay.policyUrl}`); continue; }
  const snippets = tattooSnippets(text);
  const fp = createHash('sha256').update(snippets.join('|')).digest('hex').slice(0, 16);
  const prev = state[stay.id];
  state[stay.id] = { fingerprint: fp, checked: today, mentions: snippets.length };

  if (!prev) { lines.push(`- 🆕 **${stay.name}**: baseline stored (${snippets.length} tattoo mentions)`); continue; }
  if (prev.fingerprint === fp) continue;

  changed++;
  stay.lastReviewed = today;
  stay.needsReview = true;
  lines.push(`- 🔔 **${stay.name}**: tattoo wording changed on ${stay.policyUrl}`);
  snippets.slice(0, 4).forEach((s) => lines.push(`    - ${s}`));

  if (KEY && snippets.length) {
    try {
      const out = await askClaude(stay, snippets);
      lines.push(`    - Claude suggests: **${out.tier}** (${out.confidence}) — ${out.summary}`);
      if (TIERS.includes(out.tier) && out.tier !== stay.tier && out.confidence === 'high') {
        lines.push(`    - Tier changed ${stay.tier} → ${out.tier}`);
        stay.tier = out.tier;
      }
    } catch (e) {
      lines.push(`    - Claude check failed: ${e.message}`);
    }
  }
}

if (changed === 0) lines.push('', failed === stays.length ? 'All fetches failed — no comparison was possible.' : `No policy wording changes detected (${failed} page(s) unreachable).`);
if (failed === stays.length) process.exitCode = 1;
await mkdir(new URL('../reports/', import.meta.url), { recursive: true });
await writeFile(STATE, JSON.stringify(state, null, 2) + '\n');
await writeFile(STAYS, JSON.stringify(stays, null, 2) + '\n');
await writeFile(REPORT, lines.join('\n') + '\n');
console.log(lines.join('\n'));
