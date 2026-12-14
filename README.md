# De prijs van uitstel

**Welvaartsverliesanalyse van de Belgische begrotingscrisis (december 2026)**

Een interactieve, onafhankelijke analyse van de vraag: *wat kost het dat Vooruit niet eerder akkoord ging met een minder sociaal begrotingsvoorstel, en wachtte op een hypothetisch akkoord dat wél bij zijn sociale wensen past?*

De website is volledig zelfstandig: open [`index.html`](index.html) in een browser. Er zijn geen externe requests, geen build-stap en geen server nodig. Alle data, grafieken, fonts en code staan lokaal.

**Live website:** [https://thibaud2304.github.io/de-prijs-van-uitstel/](https://thibaud2304.github.io/de-prijs-van-uitstel/)  
**GitHub-repository:** [https://github.com/Thibaud2304/de-prijs-van-uitstel](https://github.com/Thibaud2304/de-prijs-van-uitstel)

---

## Snel starten

**Online:** open de [GitHub Pages-site](https://thibaud2304.github.io/de-prijs-van-uitstel/).

**Lokaal:**

```bash
# Optie 1: open direct in de browser
open index.html

# Optie 2: lokale server (handig op een ander toestel in hetzelfde netwerk)
python3 -m http.server 8765 --bind 127.0.0.1
# → http://127.0.0.1:8765/
```

Aanbevolen: moderne Chrome, Safari of Firefox. De site is responsive (desktop, tablet, mobiel) en werkt ook met `prefers-reduced-motion`.

### Publicatie

De site staat als statische GitHub Pages-website op de `main`-branch van [Thibaud2304/de-prijs-van-uitstel](https://github.com/Thibaud2304/de-prijs-van-uitstel). Een lege `.nojekyll` zorgt dat GitHub de bestanden zonder Jekyll-bewerking serveert. Na een push naar `main` bouwt GitHub Pages de site automatisch opnieuw (meestal binnen 1–2 minuten).

---

## Wat staat er op de site?

| Sectie | Inhoud |
|---|---|
| **Hero & kernboodschap** | De vraag, het basisscenario in één oogopslag en vier takeaways. |
| **01 — Context** | Tijdlijn van 15 oktober tot 1 januari 2027, de cijfers op 14 december en de belangrijkste citaten. |
| **02 — De tafel** | Wat lag er precies op tafel? Vergelijking laatste tabel ↔ Vooruit-eisen, samenstelling €10 mrd, microcases. |
| **03 — Model** | De drie paden (A vroeg akkoord, B wachten → sociaal akkoord, C mislukking), de kernformule en de intuïtie. |
| **04 — Simulator** | 14 instelbare aannames, 5 presets (+ reset), live waterval, break-evencurves, drempelwaarden, downloadbare aannames. |
| **05 — Verdeling** | Geldstroom top 1% → index/zorg/pensioen, netto-effect per inkomensgroep (€/huishouden of % inkomen), top 1%-kaart. |
| **06 — Vertraging & houdbaarheid** | Kosten per maand uitstel, cumulatieve kosten, officiële rentelasten 2025–2031, EC-baseline. |
| **07 — Onzekerheid** | Monte Carlo (5.000 trekkingen), tornado-gevoeligheidsanalyse, staartrisico's. |
| **Tussenbalans** | Wat de analyse wel en niet zegt; drie lessen. |
| **08 — Methode & aannames** | Stapsgewijze formules, begrippenlijst, parameter- en kalibratietabellen, beperkingen. |
| **09 — Bronnen** | 57 bronnen in vijf groepen, met type (feit / claim / analyse / data / methode) en filter. |

**Interactief:** alle schuiven, presets, de verdelingstoggle, de bronfilters, de Monte Carlo-trekking en de JSON-download werken live. De gekozen aannames sturen de hero, de simulator, de verdeling, de vertragingsgrafieken, de tornado en de Monte Carlo.

---

## Basisscenario in het kort

Centrale aannames (aanpasbaar):

- **3 maanden uitstel** van de 2027-maatregelen (maatregelen vanaf 1 april 2027)
- **55% kans** op een sociaal akkoord binnen die termijn
- **€1,0 mrd/jaar** sociale bescherming (index €0,50 + zorg €0,40 + pensioen €0,10 mrd)
- **€1,0 mrd/jaar** extra miljoenairsbijdrage (budgetneutraal; t.o.v. het vroege akkoord)
- **ε = 1,0** (ongelijkheidsaversie), **MCPF = 1,5**, **DWL miljoenairsbijdrage = 0,30**
- **€0,10 mrd/maand** overige uitstelkosten (rente, spread, investeringsonzekerheid) + **(MCPF − 1) × verloren besparingen**
- **€2,5 mrd** faalverlies bij mislukking; sociale disconteringsvoet 2%; horizon 10 jaar

Uitkomst (PV 2027–2036, t.o.v. een vroeg akkoord):

| Grootheid | Waarde |
|---|---:|
| Verwacht netto welvaartseffect | **+€1,19 mrd** |
| Waarde als het lukt | +€4,21 mrd |
| Waarde als het mislukt | −€2,50 mrd |
| Break-evenkans | **37%** |
| Maximaal uitstel bij 55% kans | **11 maanden** |
| Fiscaal gat door 3 maanden uitstel | €1,0 mrd |
| Welvaartskost van uitstel (DWL + rente/spread/onzekerheid) | €0,80 mrd |
| Netto jaarlijkse sociale winst (vóór uitstel) | €0,56 mrd/jaar |

**Interpretatie.** Onder deze aannames is wachten een gok die *net* positief uitvalt: de sociale winst en het herverdelingsgewicht (ε = 1) wegen op tegen de vertragingskosten en het faalrisico. Maar de marge is klein: bij een kans onder 37%, bij meer dan 11 maanden uitstel, of bij ε = 0 slaat het teken om. De uitkomst is dus geen pleidooi vóór of tegen Vooruit; ze laat zien welke aannames de beslissing sturen.

**Gevoeligheid voor de miljoenairsbijdrage.** Het vroege akkoord haalde al €1,14 mrd bij de sterkste schouders. Het basisscenario veronderstelt dat het sociale akkoord dezelfde totale inspanning levert maar de lasten verschuift: €1 mrd minder besparing, €1 mrd extra bijdrage. Als de miljoenairsbijdrage het bestaande pakket eerder *vervangt* dan aanvult, is de extra opbrengst maar €0,3–0,4 mrd; dan zakt de netto sociale winst tot ±€0,03 mrd/jaar (bij R = €0,4 mrd) en wordt wachten zelfs bij 100% zekerheid verlieslatend (p* > 100%). De preset **“Alleen €0,4 mrd extra”** toont dit. Dat maakt de miljoenairsbijdrage tot de grootste hefboom in de analyse.

**Belangrijke nuance.** De premisse “Vooruit weigerde” is juist, maar onvolledig: ook MR verwierp de laatste tabel (te links, te veel belastingen). De analyse isoleert de Vooruit-beslissing als contrafactische vraag; ze is geen schuldtoewijzing.

---

## Model in één oogopslag

Het model is een partieel-evenwichtsmodel met expliciete aannames en een sociale welvaartsfunctie. Het is geen microsimulatie- of algemeen-evenwichtsmodel en vervangt geen officiële analyse.

1. **Verdeling.** 11 inkomensgroepen (D1–D9, D10 excl. top 1%, top 1%) met gekalibreerde inkomensaandelen (Gini ±0,255; mediaan equivalent inkomen €31.299). Sociale bescherming wordt volgens profielen toegerekend; de miljoenairsbijdrage komt volledig bij de top 1%.
2. **Welvaartsgewichten.** CRRA-gewichten `ω_g = (y_g/μ)^(−ε)`, genormaliseerd op gemiddelde 1. ε is een normatieve keuze: 0 = pure efficiëntie; 1 = logaritmisch; hoger = sterker gewicht voor lagere inkomens.
3. **Efficiëntie.** DWL miljoenairsbijdrage `τ·R`; resterend tekort `(S − R)` wordt proportioneel gefinancierd met een extra distortiekost `(MCPF − 1)·(S − R)`.
4. **Uitstel.** `L(d) = 4·min(d,12)/12 + 7·min(max(d−12,0),12)/12` (verloren eerstejaarsbesparingen; daarna 2028/2029). Welvaartskost `C_D = c_D·d + (MCPF − 1)·L(d)`.
5. **Beslissing.**
   ```
   PV = G_net · A_T(r_s, T)
   E[ΔW] = p · (PV − C_D) − (1 − p) · L_fail
   p* = L_fail / (PV − C_D + L_fail)
   ```
   `A_T` is de annuïteitsfactor; `L_fail` het faalverlies bij verkiezingen/extra uitstel.

De volledige formules, tussentijdse waarden en begrippen staan in de site (simulator → “Zo is dit getal berekend” en §08 Methode). De ruwe code staat in [`assets/js/model.js`](assets/js/model.js); de geëxporteerde basisaannames in [`data/model-parameters.json`](data/model-parameters.json).

### Wat feit, claim en aanname is

- **Feit / data:** EC-najaarsprognose, Debt Agency-cijfers, Kamerstukken, Statbel/NBB-cijfers, gerapporteerde beleidsmaatregelen.
- **Claim:** bedragen die partijen noemen (leerkracht −€220, kankerpatiënt €2.000, langdurig zieke €1.000–2.000, miljonairstaks €1 mrd). De Standaard/HBVL bevestigen de remgeld-/VT-verhoging en de eerste-loopbaanjaarregel, niet alle individuele bedragen.
- **Aanname:** S_index, S_care, S_pension, R, p, c_D, L_fail, de verdeling van de sociale bescherming over groepen, het tempo van uitstel.
- **Normatief:** ε, r_s, de waarde van zorg (1,15×), de MCPF (1,5), de DWL-parameter τ (0,30), horizon.

Er is geen officiële, gepubliceerde begrotingstabel: de cijfers zijn gereconstrueerd uit De Standaard/GVA/HBVL, Sudinfo, Le Soir, VRT, Vooruit en Kamerstukken. De laatste tabel is politiek betwist; de analyse dateert van **14 december 2026, 20:00 CET**.

---

## Bestanden

```
de-prijs-van-uitstel/
├── index.html                  # de volledige website
├── README.md                   # dit bestand
├── assets/
│   ├── css/
│   │   ├── fonts.css           # Newsreader & Inter, als data-URI ingebed (file://-proof)
│   │   └── styles.css          # design, layout, responsive, print
│   ├── js/
│   │   ├── model.js            # puur rekenmodel (ook in Node te gebruiken)
│   │   ├── data.js             # bronnen, tijdlijn, maatregelen, cases, presets, methode
│   │   └── app.js              # rendering, Chart.js-grafieken, interactie
│   ├── fonts/                  # originele woff2-bestanden (Newsreader & Inter, open source)
│   └── vendor/chart.umd.min.js # Chart.js 4.4.7 (lokaal)
└── data/
    ├── model-parameters.json   # vaste parameters, aannames, presets, basisuitkomsten
    └── sources.json            # alle 57 bronnen met URL, datum en type
```

### Model hergebruiken in Node

```bash
node -e "const M=require('./assets/js/model.js'); const r=M.compute({D:6, p:.4}); console.log(r.expected, r.pstar, r.maxDelay);"
```

`model.js` exporteert `CONFIG`, `DEFAULTS`, `PARAM_META`, `compute`, `lostSavings`, `weights`, `annuity`, `monteCarlo`, `sensitivity` en formatteerhulpen.

---

## Belangrijkste beperkingen (zie ook §08 op de site)

1. **Niet alleen Vooruit.** MR verwierp de laatste tabel ook. Een sociaal akkoord vergt ook MR; de kans p is daarom eerder een bovengrens dan een voorspelling.
2. **Contrafactisch.** Scenario A heeft nooit bestaan; B is een hypothese; C is een risico. Verlengde impasse, Anders, PS of een minderheidsregering zijn niet als apart scenario gemodelleerd.
3. **Geen officiële tabel.** Reconstructie uit pers en partijbronnen; sommige lijnen overlappen; categorieën zijn niet volledig openbaar.
4. **Partijclaims ≠ feiten.** Individuele bedragen (€220, €2.000, €1.000–2.000) zijn Vooruit-berekeningen en niet onafhankelijk bevestigd.
5. **Normatieve keuzes.** ε, r_s, MCPF, τ, zorgwaarde, p, L_fail en c_D zijn geen objectieve feiten. De site toont ze expliciet en laat je ze aanpassen.
6. **Geen algemeen evenwicht.** Geen groei-, werkgelegenheids-, kapitaalvlucht- of uitvoeringseffecten; geen gedragseffecten in de incidentie; geen verdelingsgevolgen binnen huishoudens.
7. **Geen valse precisie.** Alle cijfers zijn afgerond; de Monte Carlo toont bandbreedte; de analyse is educatief/illustratief en niet afgestemd met een partij.

---

## Bronnen

De volledige, geannoteerde bronnenlijst staat op de site (§09) en in [`data/sources.json`](data/sources.json). Kernbronnen:

- Europese Commissie, *Autumn Economic Forecast 2026* (17 nov. 2026) — tekort, schuld, bbp, groei, inflatie.
- Belgian Debt Agency — *Monthly Bulletin* nov. 2026, *2027 Funding Plan*, *Review 2025–Outlook 2026* — federale schuld, rente, herfinanciering, ratings.
- De Standaard / GVA / HBVL (14 dec. 2026), Sudinfo (14 dec. 2026), Le Soir (12 dec. 2026), VRT NWS, RTBF, NOS, Moustique — laatste tabel, maatregelen, tijdlijn, reacties.
- Vooruit (30 nov. en 14 dec. 2026) — miljonairstaks en drie lijnen.
- Kamerstukken 56K1469/002 (mei 2026) en 56K1912/003 (dec. 2026) — begroting, rentelasten, voorlopige twaalfden.
- Statbel, NBB, indicators.be, CEPAG/Decoster, UGent GEI 36, Planbureau, EUROMOD, RIZIV, Solidaris — verdeling, inkomen, vermogen, zorg, pensioenen.
- EC Taxation Paper 35 (MCPF), FPB Working Papers (MCPF, discontering), EC Social Discount Rates, KCE, OESO wealth taxes, Julio & Yook (politieke onzekerheid) — methodologie.

---

*Onafhankelijke, educatieve analyse. Geen partijstandpunt, geen officiële overheidsanalyse, geen beleggingsadvies. Alle fouten zijn de onze.*
