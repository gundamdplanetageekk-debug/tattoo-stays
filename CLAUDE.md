# Tattoo-Friendly Stays & Saunas Japan — 作業メモ（自動実行・手動実行の両方が読む）

- 収益化とアフィリエイトの最新の状況は **docs/AFFILIATE_STATUS.md** にある。収益リンクを触る前に、必ず読むこと。
- **Awin のリンク（プレースホルダー・ダミーURLも含む）は、オーナーから承認の連絡があるまで入れない。**
- **Booking.com（CJ）が承認されるまでは、Agoda と Klook の既存の導線を維持する。**
- 収益用のID・リンク先・スイッチは、オーナーの許可なしに変えない。
- このリポジトリは公開。鍵や個人情報、非公開のメモをコミットしない。
- オーナーへの報告は日本語、サイトの内容は自然な英語。
- Google AdSense パブリッシャーID: **ca-pub-5430601809748856**（公開情報。`src/layouts/Base.astro` の `<head>` に審査用スクリプト、`public/ads.txt` に ads.txt を設置済み）。広告枠の配置はオーナーの許可なしに増やさない。

- 都市ページの「Which one to choose」は `src/data/cities.json` の `advice`（手書き）。`stays.json` で施設の追加・削除・ポリシー変更をしたら、`advice` と `guides.json` のシール比較表も合わせて直す。

## 週1回の方針チェック（GitHub Action、月曜）
- 結果は `reports/update-report.md` と `src/data/policy-state.json` に自動保存される（PRは作らない）。掲載データは変えない。
- 週次の見直しでは、最初にこのレポートを読み、変化があった宿を公式ページで確認してから `stays.json` を直す。
