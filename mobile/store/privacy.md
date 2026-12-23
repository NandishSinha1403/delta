# Privacy (draft for the store forms and the privacy-policy page)

Checked on 2026-12-24 against the code, not assumed:

- `site/src/lib/analytics.mjs`: `BEACON_TOKEN` is `''`, so the website sends no analytics. If the
  owner sets it, the site (not the apps) loads Cloudflare Web Analytics: no cookies, no personal
  data. Update this note and the store answers if that changes.
- The Pad (`web/src`): no `fetch` or other request to any server; fonts, KaTeX and the engine are
  bundled. Programs, open tabs and settings live in the device's local storage (`delta.v2.files`,
  `delta.theme`, `delta.downloadTheme`, `delta.auto`, presentation settings) and never leave it.
- Share links hold the program in the part after `#`, which browsers never send to a server.
- The apps (`web/src/native.ts`) add only: the share sheet, writing an export to the app's cache
  before sharing it, reading a `.delta` or `.jff` file the user opens, and haptics. No permissions beyond
  internet (Android's default for WebViews; Delta does not use it for data).

## Policy text

Delta does not collect, store or share any personal data. Your programs stay on your device unless
you share them yourself, as a link or a file, through your phone's share sheet. Delta has no
accounts, no ads, no analytics and no tracking. Contact: OWNER TO FILL.

## Store forms

- **App Store privacy "nutrition label":** Data Not Collected.
- **Play Data safety:** No data collected; no data shared. Data is not encrypted in transit because
  none is sent. Users can't request deletion because nothing is stored off the device (uninstalling
  removes everything).
- **Export compliance (Apple):** `ITSAppUsesNonExemptEncryption` = false in `Info.plist`.
