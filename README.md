# De prijs van uitstel

**Wat kost wachten op een sociaal begrotingsakkoord?**

Een compacte, interactieve analyse van de Belgische begrotingscrisis van december 2026. De vraag: wat kost het dat Vooruit niet eerder “ja” zei tegen een minder sociaal voorstel en wachtte op een socialer akkoord?

- **Live website:** [https://thibaud2304.github.io/de-prijs-van-uitstel/](https://thibaud2304.github.io/de-prijs-van-uitstel/)
- **GitHub:** [https://github.com/Thibaud2304/de-prijs-van-uitstel](https://github.com/Thibaud2304/de-prijs-van-uitstel)

---

## Kort antwoord

Onder de basisaannames (3 maanden uitstel, 55% kans op een sociaal akkoord, € 1 miljard bescherming en € 1 miljard extra miljonairsbijdrage per jaar) levert wachten per saldo **+€ 1,2 miljard** op over 10 jaar.

Maar dat is een gok:

- De kans op een akkoord moet minstens **37%** zijn om quitte te spelen.
- Drie maanden uitstel kost **€ 0,8 miljard** aan welvaart en **€ 1,0 miljard** extra begrotingstekort.
- Zonder herverdeling (herverdeling = 0) verliest wachten altijd.
- Als de miljonairsbijdrage het bestaande pakket van € 1,14 miljard alleen vervangt (extra opbrengst € 0,4 miljard), wordt wachten zelfs bij 100% kans verlieslatend.

**Nuance:** ook MR verwierp het laatste voorstel. De analyse gaat over de beslissing van Vooruit en wijst geen schuld toe.

---

## Wat staat op de website?

1. **Kort antwoord** – drie vragen: wat als Vooruit eerder ja zei, wat als het akkoord lukt, wat als het mislukt.
2. **Speel zelf** – vijf knoppen (uitstel, kans, sociale bescherming, extra miljonairsbijdrage, herverdeling), vier voorinstellingen, twee grafieken.
3. **Uitstel** – wat 3, 6, 9 en 12 maanden uitstel kosten.
4. **Verdeling** – € 1 miljard van de top 1% naar index, zorg en pensioen, plus vier concrete voorbeelden.
5. **Feiten en bronnen** – tijdlijn in vijf momenten, wat vaststaat, wat we aannamen, waar je op moet letten en de belangrijkste bronnen.

De site werkt volledig lokaal. Open [`index.html`](index.html) of gebruik een lokale server:

```bash
open index.html
# of
python3 -m http.server 8765 --bind 127.0.0.1
```

---

## Model in het kort

Het model vergelijkt drie paden: een vroeg akkoord (nulmeting), wachten op een sociaal akkoord, en mislukking.

```
verwacht saldo = kans × (sociale winst − uitstelkosten) − (1 − kans) × verlies bij mislukking
```

- **Sociale winst:** index-, zorg- en pensioenbescherming, gewogen naar inkomen, min de extra miljonairsbijdrage en efficiëntieverliezen.
- **Uitstelkosten:** rente, onzekerheid en extra saneren.
- **Verlies bij mislukking:** € 2,5 miljard (verkiezingen, lange impasse, hogere rente).
- **Rekencode:** [`assets/js/model.js`](assets/js/model.js). Ruwe aannames en uitkomsten: [`data/model-parameters.json`](data/model-parameters.json).

### Belangrijke aannames

| Aanname | Waarde |
|---|---:|
| Uitstel | 3 maanden |
| Kans op sociaal akkoord | 55% |
| Sociale bescherming | € 1,0 miljard/jaar |
| Extra miljonairsbijdrage | € 1,0 miljard/jaar |
| Herverdeling (0 = elke euro telt even zwaar, 2 = weegt zwaar) | 1,0 |
| Kosten per maand uitstel | € 0,10 miljard |
| Verlies bij mislukking | € 2,5 miljard |
| Periode / discontering | 10 jaar / 2% |

De bedragen voor leerkrachten, kankerpatiënten en langdurig zieken zijn berekeningen van Vooruit en niet allemaal onafhankelijk bevestigd. De gedetailleerde begrotingstabel is niet officieel gepubliceerd; de cijfers zijn gereconstrueerd uit De Standaard/GVA/HBVL, Sudinfo, VRT en Kamerstukken.

---

## Bestanden

```
de-prijs-van-uitstel/
├── index.html
├── README.md
├── assets/
│   ├── css/fonts.css, styles.css
│   ├── js/model.js, data.js, app.js
│   ├── fonts/                  # Newsreader & Inter (open source)
│   └── vendor/chart.umd.min.js
└── data/
    ├── model-parameters.json
    └── sources.json            # volledige lijst van 57 bronnen
```

## Publicatie

De site staat op **GitHub Pages** via de `main`-branch. Een lege `.nojekyll` zorgt dat GitHub de bestanden zonder Jekyll-bewerking serveert. Na een push naar `main` bouwt GitHub Pages de site automatisch opnieuw.

*Onafhankelijke, educatieve analyse. Geen voorspelling, geen stemadvies en geen officiële overheidsanalyse. Alle fouten zijn de onze.*
