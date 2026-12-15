# Growth ideas (keep this list alive)

Each weekly run: implement ONE item from "Backlog" (verified facts only), move it to "Done" with the date, and add at least one new idea you think would help travelers or search traffic.

## Backlog
- Add confirmed stays for Fukuoka (none yet), then more for Sapporo, Tokyo, Kyoto, Osaka.
- Per-stay detail pages (/stays/<id>/) with policy source, how to ask, access notes — long-tail search.
- Article: capsule and sauna hotels that refuse tattoos (build from restrictive.json, with sources).
- Article: hotels with private baths or rooms with their own bath, by city.
- Yokohama GREEN×EXPO 2027 page: where to stay with a tattoo-friendly bath (confirm event dates on the official site first).
- Hakuba ski-season page linking to Hakuba Snow Compass (https://hakubacompass.com/) with a ?ref=tattoo-stays link.
- Longer, verified city intros (neighborhood tips, transport from the airport).
- Page for tattoo-friendly sento near stays, linking to Inked Onsen (https://onsen.japantravellabs.com/) with ?ref=tattoo-stays.
- Candidates to verify and add next: Hotel Intergate Kyoto Shijo Shinmachi (https://www.intergatehotels.jp/kyoto-shijo/bath/, two cover stickers) and Vessel Hotel Campana Kyoto Gojo (https://www.vessel-hotel.jp/campana/kyoto/bath/, two cover stickers).
- Show sticker size limits directly on stay cards, so travelers can compare without opening each source.
- Fukuoka/Sapporo watch list: re-check Hakata Onsen Fujinoen and Jozankei Yurakusoan for an official tattoo statement (third-party mentions only so far).
- Show a "women only / men only" label on cards, since some capsule hotels are single-gender.

## Done
- 2026-12-02: city pages (/tokyo/ etc.), guide "ask a hotel about tattoos", dynamic sitemap.
- 2026-12-08: guide "tattoo cover sticker rules compared" (/guides/tattoo-cover-sticker-rules/).

- 2026-12-15: guide "Japanese tattoo signs" (/guides/japanese-tattoo-signs/).

## Extra Rules & Fit データの拡充（継続タスク）
- `stays.json` の任意項目 `fit`（`piercing` / `tall` / `couple`）は、**出典URLがある事実だけ**を `{ "note": "...", "sourceUrl": "..." }` で入れる。未確認は書かない（タグなし＝未確認であって「不可」ではない）。
- 現在の確認済み: Sierra Resort Hakuba（カップル・家族向け貸切風呂）のみ。次に探す: カプセル／キャビンの長さ（例: 2.1m）、LL・3L浴衣の用意、ピアス・ネイルの入浴規定、貸切風呂の対象（家族・カップル）。
- 週次更新のたびに、既存施設から1〜2件ずつ公式ページで確認して `fit` を増やす。
