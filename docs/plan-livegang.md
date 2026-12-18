# Plan livegang: betrouwbare loonadministratie, opslag, back-up en mails

> Voorstel van 18 december 2026. **Nog niet besloten.** Dit plan vult `docs/plan-ronde8.md` aan en
> vervangt het waar ze verschillen. Na akkoord gaan de besluiten naar `docs/SPEC.md`.
> Uitgangspunt: betrouwbaar, controleerbaar en herstelbaar. Monkey Town kan zonder de ontwikkelaar verder.

---

## 0. Hoe het nu is (eerlijk)

- Alle gegevens staan in de **browser** (localStorage) van één apparaat. Er is geen server en geen back-up.
  Er is nog geen Supabase-project voor Monkey Town. **Nog niet gebruiken voor de echte loonadministratie.**
- Gevonden in de code. Dit moet eerst worden opgelost:
  1. **In de loonexport ontbreken betaalde uren.** `exportData` (`v2/month.js`) heeft kolommen voor gewerkt,
     ziek en verlof. **Betaald bijzonder verlof** en **doorbetaalde dichte dagen** staan er niet in
     (alleen in het Totaal van de uitgebreide export). Wachtdagen staan nergens.
  2. **Afgesloten maanden zijn niet vastgelegd.** Bij het afsluiten slaat de app alleen op wie er in de
     afrekening zat. Alle uren, saldi en de export worden elke keer opnieuw berekend. Een gewijzigde naam,
     personeelsnummer, contract of rekenregel verandert dus een oude maand, en ook het lopende saldo.
  3. **Bij heropenen verdwijnt de afsluiting.** `reopenMonth` haalt hem weg. Alleen een teller (`revision`)
     blijft over. Versie 1 is daarna niet meer terug te halen.
  4. **Een personeelsnummer mag leeg zijn of dubbel voorkomen.** Er is geen controle vóór de export.
  5. De kolom **Percentage** in de loonexport is nog leeg (open punt, hoofdstuk 5 van de SPEC).

---

## 1. Loonadministratie en maandafsluiting

### 1.1 De afsluiting wordt een vaste versie
Bij **Maand afsluiten** maakt de app een **afsluitversie** die daarna nooit meer verandert:

| In de versie | Waarom |
|---|---|
| maand, versienummer (V1, V2…), afgesloten door, tijdstip, reden (verplicht vanaf V2) | wie, wat, wanneer, waarom |
| per medewerker: personeelsnummer, naam, contract, weekuren, percentage **zoals ze op dat moment waren** | latere wijzigingen veranderen niets |
| per medewerker: gewerkt, dagen gewerkt, ziek doorbetaald, wachtdagen (aantal en uren), verlof, betaald en onbetaald bijzonder verlof, doorbetaalde dichte dagen, onbetaald vrij, overuren ingezet, norm, verschil | de volledige maandadministratie |
| per medewerker: **saldo plus/min begin en eind**, **vakantiedagen begin en eind** | saldi per maand vastgelegd |
| alle goedgekeurde diensten (datum, begin, einde, pauze, netto) | het detail achter de totalen |
| bewust niet meegeteld: lege diensten die bij afsluiten zijn bevestigd | controleerbaar |
| beide Excel-bestanden, met een controlegetal (checksum) | de definitieve bestanden |

- **Het lopende saldo leest afgesloten maanden uit de afsluitversie** en rekent ze niet opnieuw uit.
  Zo verandert een oude maand niet meer als er later een regel wijzigt.
- Dit is een **bewuste uitzondering** op werkregel 2 ("sla geen afgeleide dingen op"). Een afgesloten
  loonmaand is geen berekening meer maar een vastgelegd feit. Die uitzondering zet ik in de SPEC.

### 1.2 Heropenen en corrigeren
- Heropenen vraagt een reden en houdt V1 bewaard, met de status **vervangen zodra V2 er is**.
- Opnieuw afsluiten maakt **V2**. De app berekent per medewerker en per kolom het **verschil met V1**.
  Dat verschil komt in de correctiemail en als extra tabblad in de uitgebreide export.
- Het logboek houdt bij wie afsloot, heropende en corrigeerde, wanneer en met welke reden.

### 1.3 Controles vóór het afsluiten
Bestaand: uren die wachten op beoordeling, uren waarbij om aanpassing is gevraagd, ziekmeldingen zonder
besluit, lege diensten (die moet de bedrijfsleider bevestigen). Nieuw:
- **Personeelsnummer ontbreekt of komt dubbel voor** bij iemand in de afrekening: afsluiten kan niet.
- **Twee diensten van dezelfde persoon die elkaar overlappen** op één dag: afsluiten kan niet.
- **Een dienst valt al in een vastgelegde versie**: elke dienst hoort bij precies één maand (de datum
  van de dienst). Na het afsluiten kan aan die maand niets meer veranderen zonder een nieuwe versie.
  Zo kunnen dezelfde uren **niet twee keer** worden uitbetaald.

### 1.4 Controleren wat er nu in de loonexport hoort
Hiervoor zijn **tests** nodig met een uitgewerkte maand per situatie. Daarna leg ik de export
naast de huidige Excel van het bedrijf (zie hoofdstuk 7):

| Situatie | Nu | Voorstel |
|---|---|---|
| Doorbetaalde dichte dag | alleen in het Totaal | eigen kolom in beide exports |
| Bijzonder verlof, betaald | alleen in de uitgebreide export | eigen kolom in de loonexport |
| Wachtdag | nergens | kolom "Wachtdagen" (aantal en uren) |
| Ziek doorbetaald | kolom Ziek | blijft |
| Overuren ingezet | alleen in de uitgebreide export | blijft. Er wordt niets extra uitbetaald, het gaat van het saldo af. |
| Saldo na contractwissel, uit dienst, uren bijhouden uit | blijft zichtbaar (besluit 18 december) | test toevoegen die de afsluitversie gebruikt |

> **Navragen bij de loonadministratie:** welke kolommen zij willen en in welke volgorde, en wat het
> percentage betekent. Zonder dat antwoord bouw ik het voorstel hierboven.

---

## 2. Supabase en gegevensopslag

### 2.1 Is één document voldoende? Ja, met een paar aparte tabellen
Monkey Town heeft tientallen medewerkers en een paar honderd acties per dag. Het document blijft een paar MB
groot. Het inlezen en bewerken kost milliseconden. Aparte tabellen per soort gegevens zouden betekenen dat
alle regels opnieuw moeten (zoals de oude versie in `legacy/supabase` deed). Dat maakt het onbetrouwbaarder,
niet betrouwbaarder.

| Tabel / opslag | Inhoud | Mag veranderen? |
|---|---|---|
| `app_data` | één rij: het document, `version`, `schema_version`, `updated_at` | ja, alleen via de server |
| `actions` | het logboek: wie, wanneer, welke actie, gegevens, reden, versie voor en na | **nee**: alleen toevoegen |
| `month_closings` | de afsluitversies uit 1.1, met de Excel-bestanden als checksum + pad | **nee**: alleen toevoegen |
| `mail_log` | elke geplande mail: sleutel, ontvanger, status, pogingen, fout, verzonden op | ja (status) |
| `backup_runs` | elke back-up en hersteltest: soort, tijd, gelukt, controlegetallen | alleen toevoegen |
| bucket `weekly` | de Weekly-foto's (privé) | |
| bucket `loonarchief` | de definitieve Excel-bestanden (privé) | **nee**: geen overschrijven |

"Mag niet veranderen" regelt de **database zelf** (een trigger weigert bijwerken en verwijderen). Een fout in
de app kan het dus ook niet.

In het document blijft per afgesloten maand alleen een **korte samenvatting** staan (versie, saldo eind per
persoon). Die heeft de app nodig om het lopende saldo uit te rekenen. Het volledige stuk staat apart, in
`month_closings`.

### 2.2 Toegang en beveiliging
- **Alle regels draaien op de server.** Dezelfde `model.js` draait daar. De browser stuurt alleen "ik wil
  actie X" plus het login-token.
- Supabase in een **EU-regio**. Inloggen alleen **op uitnodiging** van de bedrijfsleider.
- **Inactief = direct geen toegang.** De server controleert dat bij elke aanvraag (dat zit al in
  `server/session.js` en het model), en het account wordt in Supabase geblokkeerd.
- **Ieder krijgt alleen wat hij mag zien** (`viewFor` bestaat al). Tests per rol.
- **Row Level Security staat op alle tabellen en buckets aan, zonder regels die iets toestaan.** De browser
  kan er dus nooit zelf bij, alleen de server met een geheime sleutel. Een test probeert het als medewerker
  en moet mislukken.
- **Geen geheimen en geen echte persoonsgegevens in GitHub** (werkregel 7). Sleutels staan als geheim in
  Supabase en GitHub.

### 2.3 Twee mensen tegelijk
Opslaan gebeurt in **één databasetransactie**: alleen schrijven als de versie nog dezelfde is, en de
logboekregel in dezelfde stap. Is de versie intussen veranderd, dan voert de server de actie **één keer
opnieuw uit** op de nieuwste stand. Mag de actie dan niet meer, bijvoorbeeld omdat iemand anders dezelfde
uren al goedkeurde, dan krijgt de gebruiker een duidelijke melding. Niemand overschrijft zo het werk van een
ander.

### 2.4 Latere wijzigingen aan de opbouw
- Elk document heeft een `schema_version`. Bij een wijziging zet een omzetfunctie in `model.js` het oude
  document om (zoals `migratePilot` nu al doet). Ook een oude back-up gaat bij het terugzetten door die
  functie.
- Wijzigingen aan de tabellen staan als genummerde bestanden in de repository (`supabase/migrations`).
  Daarmee bouw je ook een nieuw project in één keer op.

---

## 3. Back-ups en herstel

### 3.1 Waar
Alles staat in een **GitHub-organisatie van Monkey Town** (gratis), met een bedrijfsmailadres als eigenaar
en de ontwikkelaar als beheerder. Er zijn twee **privé** repositories:
- `backup`: de automatische taken en de back-ups (als artifact, ze verlopen vanzelf);
- `loonarchief-<jaar>`: de definitieve loonadministratie, **versleuteld**, één repository per jaar. Na
  de fiscale bewaartermijn (7 jaar) wordt die van het oudste jaar verwijderd.

Zo staan de gegevens altijd op **twee plekken**: in Supabase en, versleuteld, in GitHub. Allebei zijn van het
bedrijf. Niets hangt af van alleen mail, Excel of een persoonlijk account.

### 3.2 Schema (alle tijden Europe/Amsterdam)

| Wanneer | Wat | Bewaard |
|---|---|---|
| Elke wijziging | regel in het logboek (`actions`) | in de database en in elke back-up |
| **Elk uur** | versleutelde kopie van het hele document + logboek | 48 uur |
| **Elke nacht 03:00** | volledige versleutelde back-up: database (ook afsluitversies, mailstatus, instellingen), Weekly-foto's, loonarchief, lijst van accounts (e-mailadressen), controlegetallen, en een leesbaar Excel-overzicht | 30 dagen |
| **De 1e van de maand** | de nachtback-up wordt de maandback-up | 13 maanden |
| **Elke zondag** | automatische hersteltest (zie 3.4) | uitslag in `backup_runs` |
| **Na elke afsluiting** | V1/V2 versleuteld naar `loonarchief-<jaar>`, daarna controle dat de kopie te openen en gelijk is | 7 jaar |

- **Maximaal één uur gegevensverlies.** Het document is klein, dus elk uur een volledige kopie is eenvoudiger
  dan alleen de wijzigingen. Het kost ongeveer 750 van de 2.000 gratis GitHub-minuten per maand.
- Versleuteling: een **zip-bestand met AES-256 en een wachtwoord**. Het bedrijf kan het zelf openen met
  7-Zip of Keka. Het wachtwoord staat als geheim in GitHub en **apart** in de wachtwoordmanager van het
  bedrijf, bij minstens twee mensen.
- **Wachtwoorden van medewerkers zitten niet in de back-up.** De koppeling tussen account en medewerker
  loopt via het e-mailadres, dus die komt vanzelf terug. Na een volledige calamiteit kiest iedereen via
  "Wachtwoord vergeten" een nieuw wachtwoord.

### 3.3 Meldingen
- Mislukt een back-up, archivering of hersteltest, dan **mailt de app meteen** de beheerder en het
  bedrijfsadres (via Resend, niet alleen via GitHub).
- **Een back-up die niet draait, merk je ook op.** GitHub slaat geplande taken soms over. Daarom kijkt
  Supabase elk uur of de laatste gelukte back-up jonger is dan 2 uur. Zo niet, dan volgt een melding.

### 3.4 Hersteltest (elke zondag)
De nieuwste nachtback-up wordt geopend en teruggezet in een **wegwerp-database in GitHub**. Daarna komen
dezelfde controlegetallen als bij het maken van de back-up eruit: het aantal medewerkers, diensten en uren,
het saldo per medewerker, de totalen en checksums per afgesloten maand. Wijkt één getal af, dan mislukt
de test en volgt een melding. Daarna wordt alles weggegooid.

### 3.5 Terugzetten
- **Knop in GitHub "Back-up terugzetten"**: kies een uur- of nachtback-up en typ `TERUGZETTEN`. De taak maakt
  eerst een back-up van de huidige stand, zet terug en draait dan dezelfde controle als in 3.4.
- **Handleiding** `docs/terugzetten.md`, in gewone taal, voor drie situaties: een fout in de app, kapotte
  gegevens, en Supabase helemaal weg (nieuw project, migraties, terugzetten, adres aanpassen).
- **Eén keer per jaar oefenen** met iemand van het bedrijf. De eerste keer is vóór de livegang.

---

## 4. Wekelijkse mail aan Eva (maandag 08:00)

**Onderwerp:** `Monkey Town Uithoorn | Weekoverzicht week 12`

Inhoud, **alleen aantallen en geen namen**:
- ingepland, gewerkt en goedgekeurd, en het verschil (in uren);
- ontbrekend, te beoordelen, aanpassing gevraagd, openstaande aanvragen;
- afwijkingen (aantal en soort, zie de vraag hieronder);
- bovenaan **"Alles in orde, je hoeft niets te doen"** of **"Actie nodig: 3 dingen"**;
- een knop naar het overzicht in de app (inloggen nodig).

De getallen berekent een functie in `model.js`. Die krijgt tests en wordt in de app ook als scherm getoond.
Mail en app laten dus precies hetzelfde zien.

---

## 5. Maandelijkse mails aan Eva

| Wanneer | Onderwerp | Inhoud |
|---|---|---|
| 2 dagen voor het einde van de maand, 09:00 | `Actie nodig \| Maandafsluiting maart` | **aantallen**: ontbrekend, te beoordelen, aanpassing gevraagd, ziek zonder besluit, dubbele/ontbrekende personeelsnummers, overlappende diensten. Link naar het maandoverzicht. Is alles in orde, dan staat dat er. |
| 1e van de maand 09:00, **alleen als de maand nog open is** | `Herinnering \| Maand maart afsluiten` | wat er nog moet + knop naar Maand afsluiten |
| na afsluiten **en nadat archivering is bevestigd** | `Loonadministratie maart 2027 \| Definitief V1` | aantal medewerkers; totalen gewerkt, ziek doorbetaald, verlof, overig doorbetaald (betaald bijzonder verlof, dichte dagen); aantal bewust niet meegetelde diensten; afgesloten door en wanneer; **twee links** naar de bestanden (inloggen nodig); "gearchiveerd en gecontroleerd op <tijd>" |
| na opnieuw afsluiten | `CORRECTIE loonadministratie maart 2027 \| V2` | "Er bestaat een eerdere versie (V1 van <datum>). **Deze versie vervangt V1 voor de verwerking.**" Reden, aantal gewijzigde medewerkers, verschil in totalen, links naar de nieuwe bestanden. Het verschil per persoon staat achter de link. |

Mislukt de archivering, dan krijgt Eva een kort bericht: "Maart is afgesloten, de archivering is nog niet
bevestigd. De beheerder is ingelicht." De beheerder krijgt de technische melding.

---

## 6. Veiligheid van de mails

- **Geen bijlagen.** Bestanden open je via een link die naar de app gaat. Eva moet ingelogd zijn, en de app
  geeft een downloadlink die 5 minuten geldig is.
- **Geen namen en geen ziektegegevens in de mail**, alleen aantallen. *Let op:* de wens "welke
  urenregistraties ontbreken nog?" in de mail van twee dagen voor het einde botst hiermee. Mijn voorstel:
  in de mail het aantal, en de namen achter de link.
- **Nooit dubbel.** Elke mail heeft een vaste sleutel, bijvoorbeeld `week:2027-W12` of `maand-v1:2027-03`. De
  database weigert een tweede mail met dezelfde sleutel.
- **Bijgehouden en opnieuw geprobeerd.** In `mail_log` staan de status, het aantal pogingen en de foutmelding.
  Een mislukte mail wordt tot drie keer opnieuw geprobeerd (na 5, 30 en 120 minuten). Lukt het dan nog niet,
  dan volgt een melding aan de beheerder.
- **Zomer- en wintertijd.** De planner van Supabase rekent in UTC. Daarom draait er **elk kwartier** één
  controle die in Europe/Amsterdam-tijd kijkt of er iets verstuurd moet worden. Samen met de vaste sleutel
  gaat het dus nooit mis bij de klokwissel.
- Afzender op het **eigen domein** van het bedrijf (nodig voor Resend).

---

## 7. Controle vóór livegang

- Alle bestaande tests blijven. Nieuwe scenariotests voor alles hierboven, bijvoorbeeld:
  - "Eva sluit maart af en wijzigt daarna het contract van Elise: de export van maart blijft gelijk."
  - "Eva heropent maart en sluit opnieuw af: V1 blijft bewaard, V2 toont het verschil."
  - "Twee leidinggevenden keuren tegelijk dezelfde uren goed: één lukt, de ander krijgt een melding."
  - "Isis probeert de uren van Elise op te halen: dat mislukt."
  - Contractwissel midden in het jaar, uit dienst, jaarwisseling met saldo en vakantiedagen,
    februari in een schrikkeljaar (2028), de klokwissel in maart en oktober.
- Rollen en rechten met echte logins in het **testproject** (alleen nepgegevens).
- Telefoon (iPhone en Android), tablet en laptop.
- **Een volledige back-up echt terugzetten** in een tweede testproject en de controlegetallen vergelijken.
- **De exports naast de huidige Excel-loonadministratie leggen**, regel voor regel.
- **Minstens één volledige maand naast de huidige administratie draaien.** Pas als die gelijk uitkomt,
  stopt de oude manier.

---

## 8. Volgorde van bouwen

Eén pull request per stap. Na elke stap probeert de eigenaar het zelf. Stap 1 en 2 kunnen meteen, nog in
de browserversie, zonder Supabase.

| Stap | Wat | Klaar als |
|---|---|---|
| **1** | Loonexport compleet (kolommen uit 1.4) + controles vóór afsluiten (personeelsnummers, overlap) | tests per situatie groen, export naast de huidige Excel gelegd |
| **2** | Afsluitversies V1/V2, saldo uit de afsluitversie, verschil bij correctie, wie/wanneer/reden | "contract wijzigen verandert maart niet" is groen |
| **3** | Functies voor het weekoverzicht en de maandcheck in `model.js`, eerst als scherm in de app | Eva ziet in de app wat straks in de mail staat |
| **4** | Supabase-testproject: tabellen, RLS, alleen-toevoegen, opslaan in één transactie met logboek, server | twee telefoons tegelijk, niets overschreven |
| **5** | Inloggen op uitnodiging, inactief blokkeren, `viewFor` per rol, Weekly-foto's naar de bucket | toegangstests per rol groen |
| **6** | Excel op de server, `loonarchief`, archiveren naar GitHub met controle | afsluiten in het testproject zet V1 in GitHub |
| **7** | Uur-, nacht- en maandback-up, hersteltest, meldingen, knop Terugzetten, `docs/terugzetten.md` | terugzetten één keer geoefend, getallen gelijk |
| **8** | Domein, Resend, `mail_log`, de vier soorten mail, opnieuw proberen | alle mails in het testproject ontvangen, geen dubbele |
| **9** | Livegang-checks (hoofdstuk 7), echt project aanzetten, parallelle maand | parallelle maand gelijk |

---

## 9. Wat ik bewust **niet** voorstel (minder ingewikkeld)

- **Geen tabel per soort gegevens.** Eén document plus vier aparte tabellen is genoeg voor deze omvang.
- **Geen herstel "tot op de minuut" door het logboek opnieuw af te spelen.** Met een back-up per uur is dat
  niet nodig. Het logboek is voor controle: wie deed wat.
- **Geen Supabase Pro** (zo'n $25 per maand). Dat geeft 7 dagen back-up bij dezelfde partij. Herstel tot een
  willekeurig moment kost veel meer. Onze eigen back-up buiten Supabase is nodig, hoe dan ook.
- **Geen bijlagen in de mail en geen spreadsheet die elke nacht wordt bijgewerkt.**

---

## 10. Te beslissen

1. Akkoord met de **afsluitversie** als uitzondering op "sla geen afgeleide dingen op" (1.1)?
2. Welke kolommen in de **loonexport**? (Navragen bij de loonadministratie, 1.4.)
3. **Wachtdagen** in de export als aantal, als uren of allebei?
4. In de mail van twee dagen voor het einde **aantallen in plaats van namen** (6)?
5. Wat telt als **opvallende afwijking** in het weekoverzicht? Voorstel: gewerkt wijkt meer dan 1 uur af van
   gepland, ongeplande diensten, en iemand die vaker dan 2 keer per maand ziek is (alleen als aantal).
6. Komt de **herinnering op de 1e** terug zolang de maand open is? Voorstel: elke 2 dagen, tot de 7e.
7. Naar welke adressen gaan de mails (Eva, een algemeen bedrijfsadres) en de technische meldingen?
8. De open punten uit `plan-ronde8.md` §13: GitHub-organisatie, domein, bewaartermijn 2 jaar in de app.
