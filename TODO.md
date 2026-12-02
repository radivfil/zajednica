# TODO: nedostajući podaci, resursi i pitanja

> Načelo: **ništa nije izmišljeno.** Nepoznato je prazno u `src/data/clubs.json` / `site.json`
> i stranica to prikazuje kao uredno prazno stanje („Uskoro”, „Raspored još nije objavljen”…).

## 0. Kako su podaci prikupljeni (važno)

Mrežna pravila razvojnog okruženja **blokirala su izravan pristup** `zsugds.hr` i `dugoselo.hr`,
pa stranice nisu mogle biti preuzete niti grbovi skinuti. Podaci su izvučeni iz **javnih rezultata
tražilice** koji indeksiraju podstranice zsugds.hr, te iz companywall.hr (OIB-ovi) i Wikipedije.
**Sve treba potvrditi s izvornim stranicama prije objave.**

| Podatak | Izvor | Pouzdanost |
| --- | --- | --- |
| Nazivi klubova i podstranice | indeks tražilice za zsugds.hr | srednja |
| Predsjednici klubova | sažeci podstranica zsugds.hr u tražilici | srednja, bez datuma |
| OIB Zajednice 66727639339, osnovana 15. 1. 1998. | companywall.hr | srednja |
| OIB: HK 42587346566, KK Dugo Selo 1934 31412547302, S.T.Š.K. 07066158872 | companywall.hr | srednja |
| Adresa Đure Dubenika 2 za ta 3 kluba | companywall.hr | srednja |
| Predsjednik Zajednice Zvonko Kaleb, tajnik Franjo Končić | zsugds.hr (preko tražilice), companywall.hr | srednja |
| NK Dugo Selo osnovan 1923. | Wikipedia | visoka |
| AK Martin: web akmartindugoselo.hr, Ulica Bože Huzanića 89 | akmartindugoselo.hr (preko tražilice) | visoka |
| Kuglački klub osnovan 1934. | naziv kluba („Dugo Selo 1934”) | srednja |

**Klubovi označeni `"verified": false`** u `clubs.json` (pojavili su se u sažetku tražilice, ali nije
pronađena njihova podstranica): **TennisLab klub** i **Taekwondo klub „Martin Grad”**. Potvrdite točan naziv
i članstvo ili ih uklonite.

**Mogući nedostajući klubovi:** stari izvori spominju 17 članica (2015.), a brief „oko 18”. Provjerite popis
na zsugds.hr. Košarkaški klub i NK imaju javno dostupne e-mailove na agregatorima (npr. KK: companywall),
ali nisu upisani dok ih klub ne potvrdi.

## 1. Zajednica (`src/data/site.json`): prioritet

- [ ] **E-mail i telefon Zajednice.** Bez e-maila gumb „Upiši dijete” kod klubova bez kontakta vodi samo na adresu.
- [ ] Potvrda predsjednika i tajnika (+ mandat), sastav **izvršnog odbora**
- [ ] Službeni tekst **misije** (trenutno je prikazan neutralni opisni tekst)
- [ ] IBAN (za transparentnost; opcionalno)
- [ ] **Statut**, financijska izvješća, kriteriji financiranja, zapisnici skupština (PDF) → `public/docs/` + zapis u `src/content/documents/`
- [ ] Aktualni i arhivski **javni pozivi** sa zsugds.hr/javni-pozivi/ (tekst, rokovi, obrasci)
- [ ] Naziv i URL web studija za podnožje (`site.json → studio`) i e-mail za poziv „Želite svoju stranicu?”

## 2. Po klubu (`src/data/clubs.json`)

Za **svaki** klub nedostaje većina sljedećeg:

- [ ] Grb u visokoj kvaliteti (vidi `MISSING_ASSETS.md`); trenutno su svi privremeni monogrami
- [ ] Kratki opis kluba (2–4 rečenice)
- [ ] **Raspored treninga** (dan, sat, dvorana, dobna skupina): ključno za roditelje
- [ ] Kontakt e-mail i telefon, kontakt osoba, tajnik, treneri
- [ ] Adresa (osim AK Martin i 3 kluba s adresom Zajednice)
- [ ] OIB (nedostaje za 14 klubova)
- [ ] Godina osnutka (poznato: NK 1923, Kuglački 1934)
- [ ] Web stranica i **URL feeda vijesti** (RSS ili WordPress) za klubove koji imaju web
- [ ] Facebook / Instagram profili
- [ ] Boja kluba (hex) za naglasak na stranici kluba
- [ ] Sponzori (naziv, logo, poveznica), fotografije za galeriju (uz dopuštenje)

Posebno provjeriti:
- [ ] **AK Martin:** postoji li RSS/WordPress feed na akmartindugoselo.hr (tada upisati `feed`)
- [ ] Predsjednici navedeni na zsugds.hr nemaju datum; potvrditi jesu li aktualni

## 3. Dizajn i resursi

- [ ] **Grb Grada Dugog Sela** (vektor) i potvrda **naglasne boje**. Trenutna `--color-accent: #ffc22e`
      je privremena zlatno-žuta jer grb nije bilo moguće preuzeti. Promjena: `src/styles/global.css`
      (+ `scripts/generate-assets.ts` za OG slike i favicon).
- [ ] Službeni **logo ZŠUGDS** (trenutno privremeni znak u `src/components/Logo.astro`)
- [ ] Fotografije sporta u Dugom Selu (za vijesti / buduću hero fotografiju)

## 4. Tehnička pitanja

- [ ] Gdje će se hostati: **GitHub Pages** ili **Cloudflare Pages**? (oboje je pripremljeno)
- [ ] Domena `zsugds.hr`: tko upravlja DNS-om? Preusmjeravanja poznatih starih podstranica
      (npr. `/nk-dugo-selo/` → `/klubovi/nk-dugo-selo/`) već su u `astro.config.mjs → redirects`;
      dopuniti ako stara stranica ima još adresa.
- [ ] CMS: tko su urednici (GitHub računi) + postavljanje OAuth posrednika (vidi README)
- [ ] Analitika: Plausible (da/ne)? Ako da, upisati domenu u `site.json → plausibleDomain`
- [ ] Engleska verzija: koje stranice prevesti (struktura spremna)
- [ ] Automatski rasporedi utakmica (npr. savezi): izvor podataka za `events` (`source: "auto"`)
- [ ] Lokalni news portal kao izvor vijesti: koji, i dopušta li preuzimanje naslova i sažetaka

## 5. Kad podaci stignu

```bash
# 1. upisati podatke u src/data/clubs.json / site.json (ili kroz /admin/)
# 2. grbove u public/crests/originals/<slug>.svg|png
npm run assets
npm run fetch-news
npm run build && npm run check-links
```
