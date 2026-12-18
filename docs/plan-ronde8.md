# Plan ronde 8: database, inloggen, back-up en waar de app komt te staan

> Voorstel van 9 december 2026. **Nog niet besloten.** Na akkoord van de eigenaar gaan de besluiten naar `docs/SPEC.md` (ronde 8).
> Limieten van Supabase en GitHub zijn opgezocht in december 2026. Controleer ze nog een keer op hun prijspagina's voordat het bedrijf iets afsluit.

---

## 1. Het advies in het kort

| Onderwerp | Advies | Kosten |
|---|---|---|
| Database | Supabase **gratis plan**, EU-regio. Twee projecten: **echt** en **test** (alleen met nepgegevens). | €0 |
| Opslag | Alle gegevens als **één document** in de database, plus een **logboek** van elke actie. `model.js` draait op de server. | €0 |
| Inloggen | E-mail en wachtwoord, alleen op uitnodiging (dat is al besloten, besluit 16). | €0 |
| Back-up | Elke nacht een **versleuteld zip-bestand** (AES-256, wachtwoord) in een **privé GitHub-repository**. Je bewaart 30 dagen dagelijks en 13 maanden de 1e van de maand. | €0 |
| Tweede kopie | Elke maand gaat het versleutelde bestand **per mail naar het bedrijf**. Zo heeft het bedrijf zelf ook een kopie. | €0 |
| Controle | Elke week **zet een robot de back-up op proef terug** in een wegwerp-database. Mislukt dat, dan krijg jij een mail. | €0 |
| Terugzetten | Een knop in GitHub: **"Back-up terugzetten"**, met een handleiding in gewone taal. | €0 |
| Spreadsheet 's nachts | **Niet doen.** Er zit wel een leesbaar Excel-bestand (met namen) **in** de versleutelde back-up. | €0 |
| Code en site | Een gratis **GitHub-organisatie van het bedrijf**. De code is openbaar, de back-up is privé. | €0 |
| Link en mail | Het bedrijf koopt een **eigen domein**: `uren.<domein>.nl`. Dat is ook nodig om mail te kunnen versturen. | ±€10 per jaar |
| Mail | Resend (gratis tot 100 mails per dag). | €0 |

**Totaal: ongeveer €10 per jaar.** Wil het bedrijf de code ook privé, dan komt daar ongeveer $4 per maand bij (zie 7).

---

## 2. Hoe het straks werkt

```
 Telefoon / laptop                          Supabase (EU)
 ┌───────────────┐   inloggen    ┌────────────────────────────────────┐
 │  de app       │ ────────────► │ Auth: e-mail + wachtwoord          │
 │  (GitHub      │               │                                    │
 │   Pages)      │   actie +     │ Server (Edge Function)             │
 │               │   login-token │  1. wie ben je? (uit het token)    │
 │  geen regels, │ ────────────► │  2. model.js: mag dit? wat gebeurt?│
 │  geen sleutel │               │  3. opslaan + logboekregel         │
 │  tot de data  │ ◄──────────── │  4. terug: alleen wat jij mag zien │
 └───────────────┘               │                                    │
                                 │ Database: 1 document + logboek     │
                                 │ Bestanden: Weekly-foto's (privé)   │
                                 └──────────────┬─────────────────────┘
                                                │ elke nacht 03:00
                                 ┌──────────────▼─────────────────────┐
                                 │ GitHub (privé repo "backup")       │
                                 │ versleuteld zip: database + foto's │
                                 │ + leesbaar Excel-overzicht         │
                                 └──────────────┬─────────────────────┘
                                                │ elke maand
                                                ▼
                                   mail naar het bedrijf (versleuteld)
```

---

## 3. Opslag: één document of veel tabellen?

| | **A. Eén document + logboek** (advies) | B. Een tabel per soort gegevens |
|---|---|---|
| Hoe | De hele `db` zoals nu in de browser, maar dan in de database. Elke actie komt in een logboek. | Aparte tabellen voor mensen, diensten, uren, aanvragen... met regels (RLS) per tabel. |
| Past bij de app | Ja. `model.js` werkt nu al zo. Er verandert bijna niets aan de regels. | Nee. Alle regels moeten opnieuw, deels in SQL. Dit is wat de oude versie (`legacy/supabase`, 17 migraties) deed, en daar zijn we van afgestapt. |
| Tegelijk schrijven | Versienummer. Schrijven twee mensen tegelijk, dan voert de server de tweede actie gewoon nog een keer uit op de nieuwste versie. | Per tabel. Ingewikkelder. |
| Groei | ±2–5 MB per jaar. Met de bewaartermijn van 2 jaar blijft het ruim onder de 500 MB van het gratis plan. | Kleiner, maar niet nodig. |
| Terugzetten | Eén document terugzetten. Eenvoudig. | Alle tabellen samen terugzetten. |

**Advies: A.** De database heeft drie onderdelen:
- `app_data`: één rij met het document (`data`), een `version` en `updated_at`;
- `actions`: het logboek, met per actie wie, wanneer, welke actie, welke gegevens en welke versie;
- een opslagplek (bucket) voor de **Weekly-foto's**. Die staan nu in het document (tot 0,7 MB per stuk). Dat loopt binnen een jaar vol, dus ze gaan naar aparte bestandsopslag (1 GB gratis).

**Het logboek is meer dan een geschiedenis.** Je kunt ermee zien wat er is gebeurd ("wie heeft deze dienst weggehaald?"). Als het ooit nodig is, kun je er ook mee terug naar elk moment: neem de back-up van vannacht en speel de acties opnieuw af tot vlak vóór de fout. Dat laatste bouwen we nu nog niet, maar het kan later zonder dat er iets aan de opslag hoeft te veranderen.

**Let op de hoeveelheid dataverkeer.** Het gratis plan heeft 5 GB per maand. Daarom stuurt de server niet het hele document terug, maar alleen wat die persoon nodig heeft: de eigen gegevens, en voor de bedrijfsleider een paar maanden terug en de toekomst. Oudere maanden laadt de app alleen als je ernaar bladert.

---

## 4. Inloggen en wie wat ziet

Inloggen gaat zoals besloten in besluit 16. Hoe het technisch werkt:
- **Openbaar aanmelden staat uit.** Alleen een bedrijfsleider kan iemand uitnodigen (onder Medewerkers, met een e-mailadres).
- De server zoekt bij het login-token de persoon met dat e-mailadres. Is die persoon er niet of staat die op **inactief**, dan krijg je niets te zien.
- **De browser kan nooit zelf in de database.** Op alle tabellen staat row level security aan, **zonder uitzonderingen**. Alleen de server mag erbij, met een geheime sleutel die alleen in Supabase staat. De sleutel die in de app zit, is alleen voor het inloggen.
- **Nieuw in `model.js`: `view(db, persoon)`.** Deze functie bepaalt wat iemand terugkrijgt. Dat is een regel, dus het hoort in het model en krijgt tests, bijvoorbeeld: "Isis haalt de gegevens op: ze ziet de uren en het telefoonnummer van Elise niet."
  Dit is **het grootste werk van ronde 8**. Sommige pagina's rekenen nu met gegevens van anderen, zoals wie er dagleiding is en de toiletlijst. Per pagina moet dus worden bepaald wat een medewerker wel en niet mag zien.
- **Het e-mailadres** komt als veld bij de persoon (`email`). Het is alleen zichtbaar voor de bedrijfsleider en staat nooit in de repository.
- **Iemand wordt inactief:** de server weigert direct. Daarnaast wordt het account in Supabase geblokkeerd.

---

## 5. Back-up: de opties naast elkaar

Het gratis plan van Supabase maakt **geen** back-ups. Dat moeten we dus zelf regelen.

| | **A. Versleuteld zip in privé GitHub-repo** (advies) | B. Google Drive van het bedrijf | C. Supabase Pro ($25 per maand) | D. Google Sheet |
|---|---|---|---|---|
| Kosten | €0 | €0 | ±€300 per jaar | €0 |
| Automatisch | Ja, elke nacht | Ja, maar je hebt een Google-sleutel in GitHub nodig | Ja, dagelijks, 7 dagen bewaard | Ja |
| Hoe lang terug | 30 dagen dagelijks, 13 maanden maandelijks | Zelf te kiezen | 7 dagen | Alleen de laatste stand (plus versiegeschiedenis) |
| Terugzetten | Eén knop | Met de hand downloaden en terugzetten | Knop in Supabase | **Niet goed mogelijk**: de structuur gaat verloren |
| Veilig | Versleuteld. GitHub ziet alleen onleesbare bestanden. | Versleuteld, als je het goed doet | Bij Supabase zelf | Leesbaar voor iedereen die toegang krijgt (zie 6) |
| Zwak punt | Alles bij GitHub. Daarom gaat er een tweede kopie per mail naar het bedrijf. | Nog een account met toegang tot de gegevens | Kopie staat bij dezelfde partij. Gaat het account mis, dan ben je ook de back-up kwijt. | Geen echte back-up |

**Advies: A, met elke maand een kopie per mail naar het bedrijf.** C is pas zinvol als de app echt onmisbaar wordt. Ook dan houden we A aan, want 7 dagen terug bij dezelfde partij is te weinig.

### Hoe de back-up precies werkt
1. **Elke nacht om 03:00** (Nederlandse tijd) start een GitHub Action in de privé repository `backup`.
2. Die maakt een kopie van de database (`pg_dump`) en downloadt de Weekly-foto's.
3. Die maakt een **leesbaar Excel-bestand** met per tabblad: medewerkers, rooster, uren, vrij en ziek. Hier staan wel namen in.
4. Alles gaat in één **zip met AES-256 en een wachtwoord** (7-Zip, ook de bestandsnamen zijn versleuteld).
5. Het zip-bestand wordt opgeslagen als artifact:
   - gewone nachten: **30 dagen** bewaard;
   - de nacht van de 1e van de maand: **400 dagen** bewaard.
   Ruimte: ongeveer 1–2 MB per bestand, dus ±50 MB in totaal. Gratis is 500 MB.
6. **Geen commits met gegevens.** Wat in een commit staat, blijft voor altijd in de geschiedenis. Artifacts verdwijnen vanzelf, en zo verlopen ook de back-ups netjes met de bewaartermijn.
7. **Op de 1e van de maand** gaat hetzelfde zip-bestand ook per mail (via Resend) naar een vast adres van het bedrijf.
8. **Mislukt de back-up, dan krijg jij automatisch een mail van GitHub.**

**Waarom een zip met wachtwoord en niet `age`?** Op 3 december is gekozen voor `age`. Een zip met AES-256 is even sterk, maar het bedrijf kan hem **zelf openen**: met 7-Zip (Windows) of Keka (Mac) en het wachtwoord. Daarna zie je het Excel-bestand. Voor `age` heb je de opdrachtregel nodig. Het wachtwoord staat als geheim in GitHub (je kunt het daar niet teruglezen) en in de wachtwoordmanager van het bedrijf. **Dit is een wijziging van het besluit van 3 december. Beslis jij.**

Het wachtwoord: minstens 24 willekeurige tekens, gemaakt door de wachtwoordmanager. **Raakt het bedrijf het wachtwoord kwijt, dan zijn alle back-ups onbruikbaar.** Zet het daarom bij minstens twee mensen in de wachtwoordmanager.

### De database niet laten slapen
Een gratis project gaat **na een week zonder activiteit op pauze**. Monkey Town is elke dag open, dus dat gebeurt in de praktijk niet. Voor de zekerheid doet de nachtelijke back-up ook elke nacht een kleine vraag aan de database. Een project dat op pauze staat, kun je 90 dagen lang weer aanzetten. Daarna kan het verloren gaan. Dan heb je de back-up nodig.

---

## 6. Terugzetten: drie situaties

| Wat is er gebeurd | Wat je doet | Hoe lang |
|---|---|---|
| **1. Iemand heeft per ongeluk iets weggehaald of fout goedgekeurd** | Niet de hele back-up terugzetten, want dan raak je het werk van vandaag kwijt. Kijk in het logboek wat er gebeurd is en zet het in de app weer goed. | Minuten |
| **2. De gegevens zijn kapot** (een fout in een update, iets raars in de database) | In GitHub › Actions › **"Back-up terugzetten"**: kies de datum en typ `TERUGZETTEN` om te bevestigen. De robot maakt **eerst nog een back-up van de huidige stand** en zet daarna die nacht terug. Wat er sindsdien is ingevoerd, laat het logboek zien. | ±10 minuten |
| **3. Het Supabase-project is weg** (verwijderd, te lang op pauze, account kwijt) | Maak een nieuw gratis project in de EU. Zet de opbouw van de database erin (die staat in de code). Gebruik "Back-up terugzetten" met het nieuwe adres. Pas het adres aan in GitHub en publiceer de site opnieuw. Medewerkers moeten daarna een nieuw wachtwoord kiezen via "Wachtwoord vergeten". | ±1 uur, met de handleiding |
| (4. GitHub is weg) | Gebruik de maandkopie uit de mailbox van het bedrijf en zet die met de hand terug (staat in de handleiding). Je kunt dan maximaal een maand kwijt zijn. Het logboek staat in Supabase, dus dat is er nog. | ±1 uur |

**Elke zondag een hersteltest.** Een back-up waarvan je nooit hebt gecontroleerd of hij werkt, is geen back-up. Een GitHub Action pakt daarom elke week de nieuwste back-up. Die opent hem met het wachtwoord en zet hem terug in een wegwerp-database **in GitHub zelf**, dus niet in Supabase. Daarna controleert hij of `model.js` het document kan lezen en of er mensen en diensten in staan. Daarna gooit hij alles weg. Mislukt de test, dan krijg je een mail.

De handleiding komt in `docs/terugzetten.md`, in gewone taal, met schermafbeeldingen. Een keer per jaar oefen je hem samen met iemand van het bedrijf.

---

## 7. 's Nachts naar een spreadsheet?

Ik begrijp waarom het fijn lijkt. Het bedrijf heeft dan altijd een leesbaar overzicht, ook als de app plat ligt. Toch raad ik het af.

| | Google Sheet **met namen** | Google Sheet **met alleen medewerker-ID** | **Excel in de versleutelde back-up** (advies) |
|---|---|---|---|
| Is het een back-up? | Nee. Je kunt een sheet niet goed terugzetten: de koppelingen tussen diensten, uren en aanvragen gaan verloren. | Nee | Ja. De echte back-up zit ernaast in hetzelfde bestand. |
| Leesbaar voor het bedrijf | Ja | **Nee**: "medewerker 7 werkte 08:30–17:30" zegt niemand iets als de app plat ligt | Ja, na het wachtwoord |
| Persoonsgegevens? | Ja | **Nog steeds wel.** Met een ID ben je nog steeds herkenbaar, want de koppeling staat in de app. Volgens de AVG is dat gepseudonimiseerd, niet anoniem. | Ja, maar versleuteld |
| Veiligheid | Een extra plek met álle gegevens. Eén verkeerd gedeelde link en alles ligt open. Er moet een Google-sleutel in GitHub. | Iets beter, maar hetzelfde soort risico | Zonder wachtwoord onleesbaar, ook voor GitHub |
| Verwerkersovereenkomst | Bij een gewoon (gratis) Google-account niet goed geregeld. Bij Google Workspace wel. | Idem | Niet nodig: GitHub ziet alleen versleutelde gegevens |
| Bewaartermijn | De versiegeschiedenis van de sheet bewaart alles, ook wat na 2 jaar weg moet | Idem | De back-ups verlopen vanzelf (30 dagen of 13 maanden) |

**Conclusie:**
- Een sheet met namen is een extra risico, terwijl de versleutelde back-up hetzelfde doet en veiliger is.
- Een sheet met alleen ID's is veiliger, maar nutteloos: je kunt hem niet lezen en niet terugzetten.
- Het leesbare overzicht komt daarom als Excel **in** de versleutelde back-up.
- Voor de loonadministratie is er al de maandexport (ronde 4).

---

## 8. Waar staat de app, en wie betaalt wat?

| | Link | Code | Van wie | Kosten |
|---|---|---|---|---|
| 1. Zoals nu | `fayderijk26.github.io/MT_uren` | openbaar | jouw account | €0 |
| **2. GitHub-organisatie van het bedrijf + eigen domein** (advies) | `uren.<domein>.nl` | openbaar | het bedrijf (jij bent beheerder) | ±€10 per jaar (domein) |
| 3. Als 2, maar code privé | `uren.<domein>.nl` | privé | het bedrijf | + GitHub Team, ±$4 per maand (1 gebruiker) |
| 4. GitHub Pro op jouw account, betaald door het bedrijf | `uren.<domein>.nl` | privé | **jouw account** | + ±$4 per maand |

**Waarom niet optie 4 (Pro op jouw account)?** Technisch werkt het. Maar dan staat alles van het bedrijf (code, back-ups, geheimen) op jouw persoonlijke account. Stop je ooit, of ben je een tijd niet bereikbaar, dan kan het bedrijf er niet bij. Met een organisatie is het bedrijf eigenaar en ben jij beheerder. Een organisatie is net zo makkelijk en ook gratis. Een betaald abonnement is dan alleen nodig als de code privé moet.

**Moet de code privé?** Nee, dat is niet nodig voor de veiligheid. In de code staan geen gegevens en geen geheimen (regel 7 in `CLAUDE.md`). De beveiliging zit in de server en het inloggen, niet in het verbergen van de code. Voor de publieke code-repository gaan we vóór de start **één keer de hele geschiedenis na** op echte namen of nummers. Wil het bedrijf de code liever niet openbaar, kies dan optie 3. Dat is een keuze van het bedrijf, geen noodzaak.

**De back-up-repository is altijd privé.** Dat is gratis. Het heeft ook een technisch voordeel: GitHub zet geplande acties in een **openbare** repository na 60 dagen zonder wijzigingen stil, in een privé repository niet.

**Waarom een eigen domein bijna nodig is:** om mail te versturen (uitnodigingen, wachtwoord vergeten, herinneringen) wil Resend een **eigen domein** als afzender. Zonder domein kun je alleen naar je eigen adres mailen. Een domein lost dus twee dingen op: een nette link en betrouwbare mail.
- **Heeft Monkey Town Uithoorn al een domein** en kan het bedrijf zelf de DNS aanpassen? Gebruik dan een subdomein (`uren.…`).
- **Staat het domein bij de franchise** en kun je er niet zelf bij? Koop dan een los domein (±€10 per jaar).

---

## 9. Beveiliging: de checklist vóór de proef

- [ ] Row level security staat op elke tabel aan, zonder uitzonderingen. Er is een test die probeert als medewerker iets op te halen en moet mislukken.
- [ ] De geheime serversleutel staat alleen in Supabase. De database-verbinding en het back-up-wachtwoord staan alleen als geheim in GitHub.
- [ ] **Tweestapsverificatie** staat aan op elk account: Supabase, GitHub, de domeinregistratie en Resend.
- [ ] **Minstens twee mensen** kunnen overal bij: jij en iemand van het bedrijf. De wachtwoorden staan in de wachtwoordmanager van het bedrijf.
- [ ] De verwerkersovereenkomsten zijn getekend: Supabase (DPA), en tussen het bedrijf en jou als beheerder.
- [ ] De privacyverklaring staat als link onder het inloggen (`docs/privacy.md`, in te vullen door het bedrijf). Werk die tekst bij: de back-up staat versleuteld bij GitHub, en er gaat een maandkopie naar het bedrijf.
- [ ] De back-up en de hersteltest hebben minstens een week goed gedraaid.
- [ ] De Git-geschiedenis van de publieke repository is nagekeken.
- [ ] Het testproject in Supabase bevat **alleen nepgegevens**.

---

## 10. Wie regelt wat

**Het bedrijf** (met een bedrijfsmailadres, niet een privé-adres):
1. Een Supabase-account en het project in de EU. Jou als beheerder toevoegen. De DPA accepteren.
2. Een GitHub-organisatie (gratis). Jou als beheerder toevoegen.
3. Een domein, of toegang tot de DNS van het bestaande domein.
4. Een Resend-account, gekoppeld aan het domein.
5. Een wachtwoordmanager met het back-up-wachtwoord, bij minstens twee mensen.
6. Een vast mailadres voor de maandkopie van de back-up.
7. De privacyverklaring invullen en een bewaartermijn kiezen (voorstel: 2 jaar).

**Jij:** bouwen (zie 11), de geheimen instellen, de handleiding testen en één keer samen met het bedrijf het terugzetten oefenen.

---

## 11. Volgorde van bouwen

Elk deel is één pull request. Na elk deel probeer je het zelf.

| Deel | Wat | Klaar als |
|---|---|---|
| **8a** | De database (document, logboek, fotobucket) en de server met `model.js`. Eerst alleen het **testproject**. De demo in de browser blijft werken. | Je kunt in het testproject een dienst maken en die is op een tweede telefoon te zien. |
| **8b** | Inloggen: uitnodigen, wachtwoord kiezen, wachtwoord vergeten, inactief = geen toegang. De keuzelijst "Demoprofiel" verdwijnt in de echte versie. | Een uitgenodigde testgebruiker komt erin, een niet-uitgenodigde niet. |
| **8c** | `view()`: iedere rol krijgt alleen de juiste gegevens. De Weekly-foto's naar de bestandsopslag. Tests per rol. | De scenariotests "X probeert gegevens van Y op te halen" zijn groen. |
| **8d** | De back-up, de maandkopie per mail, de wekelijkse hersteltest, de knop "Back-up terugzetten" en `docs/terugzetten.md`. | Het terugzetten is één keer geoefend in het testproject. |
| **8e** | Het domein, de mail via Resend en de privacyverklaring onder het inloggen. Het **echte project** wordt aangezet. | De uitnodigingsmail komt aan vanaf het eigen domein. |
| **8f** | Een proef met 2 à 3 collega's. | |

De SPEC had tot nu toe 8a–8d, met de proef als 8d. Dit plan voegt de back-up (8d) en het domein en de mail (8e) toe als eigen delen.

---

## 12. Wat ik niet zeker weet

- **De limieten van Supabase en GitHub** heb ik opgezocht, maar ze veranderen soms. Over het gratis tegoed van GitHub Actions spraken de bronnen elkaar tegen: 2.000 minuten of $12 per maand. Wij gebruiken maar zo'n 60–100 minuten per maand, dus beide is ruim genoeg.
- **De rekentijd van de server** (maximaal 2 seconden per actie op het gratis plan): `model.js` op een document van een paar MB is waarschijnlijk ruim binnen de grens. Dat meten we in 8a.
- **Het dataverkeer** (5 GB per maand): dat hangt ervan af hoe goed `view()` de gegevens beperkt. We meten het in de proef.
- **Juridisch:** of de huidige afspraken met GitHub voldoende zijn als verwerkersovereenkomst. Omdat GitHub alleen versleutelde bestanden ziet, is dat waarschijnlijk geen probleem. Laat het bedrijf dit wel even nagaan.

## 13. Te beslissen door jou en het bedrijf

1. Akkoord met **één document + logboek** (3)?
2. **Zip met wachtwoord** in plaats van `age` (5)?
3. **Geen spreadsheet**, wel een Excel-bestand in de versleutelde back-up (7)?
4. **GitHub-organisatie van het bedrijf** (8)? Code openbaar of privé (+$4 per maand)?
5. **Domein:** heeft Monkey Town Uithoorn er al een waar het bedrijf zelf bij kan, of kopen we er een?
6. Naar welk mailadres gaat de **maandkopie** van de back-up?
7. De **bewaartermijn**: 2 jaar?
