# FamilyOne — Gonzales Clan Launch Guide

## Option 1: Pinakadali (30 seconds — Cloudflare Pages o Netlify Drag & Drop)
1. Pag-build sa production folder (naa na sa `dist/`):
   ```powershell
   cd "C:\Users\hp\.gemini\antigravity\scratch\family-one"
   npm.cmd run build
   ```
2. Adto sa **https://pages.cloudflare.com** (pareho sa **ChurchOne**!) o **https://app.netlify.com/drop**
3. I-drag ug i-drop ang `dist` folder.
4. Naa na dayon kay live HTTPS link nga pwede i-share sa **Gonzales Clan Messenger GC**!

## Option 2: Cloudflare Pages via Wrangler CLI
```powershell
cd "C:\Users\hp\.gemini\antigravity\scratch\family-one"
npm.cmd run build
npx wrangler pages deploy dist --project-name=gonzales-familyone
```

## Sunod nga Upgrade (Online Multi-Device Sync)
- Karon, naka-save sa device browser (`localStorage`) ang records ug pictures + naay **JSON Export/Import Backup** sa Settings.
- Para mag-sync sa tanang cellphone sa pamilya in real time (Cebu, Davao, Bohol, Manila, Canada, Dubai), ikonekta nato sa **Supabase** (Postgres + Storage bucket).
