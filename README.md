# INFIMUM ($INFIMUM) · "The floor under every trade."

Premium-tech, tungt läge. Ett nätverk för perps på Hyperliquid där varje position får ett hårt golv
och en pool fylld av creator fees betalar tillbaka en del av varje förlust. Paperet ligger i `whitepaper.html`.

| | |
|---|---|
| Tema | `quartz` (nytt: ros/magenta, lavendelfärgad horisont, ljusrosa papper) |
| Typsnitt | Manrope + Geist Mono |
| Märke | golv + kurva uppåt (det konvexa utfallet), samma i rail, footer, pfp och favicon |
| Signatur | Horisonten är golvet. Alla Hyperliquid-perps står på den som glödande staplar, sorterade efter 24 h-rörelse och klampade vid −2 % |

## Sidor
`index` · `app` (Explorer) · `check` (Check a wallet) · `lab` (Fault lab) · `nodes` · `pool` · `whitepaper` · `docs` · `run` · `status`

## Riktigt (live, gratis)
- Mark-priser för alla perps på Hyperliquid (alla dexar, 358 st idag): `metaAndAssetCtxs` varje minut, `allMids` var 3:e sekund.
- Check a wallet: `userFills` för valfri adress. Rebate per stängd trade räknas med regeln i paperet. Knapp för delningskort (1200×630).
- Poolen: saldot läses från creator-fee-walleten via Solana RPC (PublicNode) och omräknas med SOL-marken från Hyperliquid.
- Svarar inte Hyperliquid faller sajten tillbaka på en ögonblicksbild från 30 nov 2026 17:36 UTC och visar det med en "snapshot"-lampa.

## Emulerat (märkt beta/next på sidorna)
- De fem vakterna (TYO, SEL, SGP, FRA, IAD) körs i besökarens webbläsare med riktiga fördröjningar mellan regionerna.
- Positionerna de bevakar och återbetalningarna de gör. Automatiska återbetalningar on-chain är "next".

## Fyll i vid launch (i `site/project.js`, överst i CONFIG)
- `ca`: $INFIMUM-mint från pump.fun (visar CA-rutan överallt)
- `poolWallet`: creator-fee-walleten (poolen börjar läsas live)
- `x`: länken till X-kontot
Kör sedan `python3 build.py site` (Claude gör det) och pusha.

## Bygga och publicera
- `site/*.src.html` är källorna. `python3 build.py site` bakar in CSS/JS och delar (`_rail.html`, `_foot.html`) i färdiga `site/*.html`.
- Vercel: Framework **Other**, Root Directory **site**, inget build-kommando. De byggda `.html`, `fonts/`, `og.png` och `fav.png` checkas in.
- Byt `og:image` till en absolut adress (t.ex. `https://infimum.xyz/og.png`) när domänen är klar, annars visar X inget kort.

## Grafik (`brand/`)
`pfp.png` 2000², `banner.png` 3000×1000 (nere till vänster tomt för profilbilden), `launch.png` 3200×1800, `og.png` 1200×630, `fav.png` 180². Status alltid Live, ingen CA.
