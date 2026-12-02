# Nedostajući resursi

> Generira `npm run assets`. Ne uređivati ručno; dostavite datoteke i ponovno pokrenite skriptu.

## Grbovi klubova

Za klubove u nastavku prikazan je privremeni **monogram** (SVG štit s inicijalima).
Pravi grb spremite u `public/crests/originals/<slug>.svg` (poželjno) ili `.png` (min. 512×512 px, prozirna pozadina)
i pokrenite `npm run assets` — skripta će izraditi WebP i ažurirati `clubs.json`.

| Klub | Slug (naziv datoteke) | Razlog |
| --- | --- | --- |
| Nogometni klub Dugo Selo | `nk-dugo-selo` | grb nije pronađen |
| Muški rukometni klub Dugo Selo | `muski-rukometni-klub-dugo-selo` | grb nije pronađen |
| Ženski rukometni klub Dugo Selo | `zenski-rukometni-klub-dugo-selo` | grb nije pronađen |
| Košarkaški klub Dugo Selo | `kosarkaski-klub-dugo-selo` | grb nije pronađen |
| Odbojkaški klub Dugo Selo | `odbojkaski-klub-dugo-selo` | grb nije pronađen |
| Kyokushin karate klub Dugo Selo | `kyokushin-karate-klub-dugo-selo` | grb nije pronađen |
| Taekwondo klub Dugo Selo | `taekwondo-klub-dugo-selo` | grb nije pronađen |
| Taekwondo klub „Martin Grad” Dugo Selo | `taekwondo-klub-martin-grad` | grb nije pronađen |
| Hrvački klub Dugo Selo | `hrvacki-klub-dugo-selo` | grb nije pronađen |
| Kuglački klub Dugo Selo 1934 | `kuglacki-klub-dugo-selo-1934` | grb nije pronađen |
| Športski stolnoteniski klub „Dugo Selo” | `stolnoteniski-klub-dugo-selo` | grb nije pronađen |
| Atletski klub Martin Dugo Selo | `atletski-klub-martin-dugo-selo` | grb nije pronađen |
| Biciklistički klub Dugo Selo | `biciklisticki-klub-dugo-selo` | grb nije pronađen |
| TennisLab klub | `tennislab-klub` | grb nije pronađen |
| Šahovski klub Dugo Selo | `sahovski-klub-dugo-selo` | grb nije pronađen |
| Športsko ribolovno društvo Dugo Selo – Rugvica | `srd-dugo-selo-rugvica` | grb nije pronađen |
| Auto klub Dugo Selo | `auto-klub-dugo-selo` | grb nije pronađen |

## Ostalo

- **Službeni logo Zajednice (ZŠUGDS)**: trenutno je u uporabi privremeni znak (`src/components/Logo.astro`, `public/favicon.svg`).
- **Grb Grada Dugog Sela** (vektorski) radi preuzimanja točne naglasne boje (`--color-accent` u `src/styles/global.css`).
- **Fotografije** za vijesti, galerije klubova i naslovne blokove (vlastite ili s dopuštenjem za objavu).
- **Dokumenti** (PDF): statut, financijska izvješća, kriteriji financiranja, zapisnici → `public/docs/`.
