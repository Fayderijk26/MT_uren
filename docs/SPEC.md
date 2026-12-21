# Monkey Town Uren: wat de app doet en wat er nog moet gebeuren

Dit is het ontwerp. Wijzigt iets in het gedrag van de app, pas dan eerst dit bestand aan (met toestemming van de eigenaar) en bouw daarna.

Bron: de eenvoudige versie (`v2/`), samen met de beslissingen uit de gesprekken met de eigenaar. De delen onder "Nog te bouwen" zijn **nog niet gebouwd**.

---

## 1. Doel
Medewerkers vullen hun gewerkte uren in. De leiding keurt ze goed. Niemand vergeet iets, en aan het eind van de maand staan de uren klaar voor de loonadministratie. Het moet snel en overzichtelijk zijn op een telefoon.

**Ontwerpprincipe voor de schermen:** wat wil je zien als je de app opent? Eerst: *wanneer heb ik dienst?* Dan: *wat moet ik nog doen en welke aanvragen lopen er?*

## 2. Rollen
| Rol | Wat mag die |
|---|---|
| **Medewerker** | Eigen rooster, uren invullen, vrij vragen, beschikbaarheid doorgeven, reageren op voorstellen. Ziet alleen eigen gegevens. |
| **Leidinggevende** | Als Medewerker. Is **dagleiding** op de dagen dat hij of zij zelf dienst heeft: beoordeelt dan de uren van iedereen die dag. Kan niet plannen of publiceren. Mag ook de eigen uren goedkeuren. |
| **Bedrijfsleider** (meerdere mogelijk) | Alles. Maakt het rooster, publiceert, beoordeelt altijd (op elke dag), beslist over aanvragen. Mag de eigen uren goedkeuren. |

Bij elke rol kan straks **Uren bijhouden: nee** (ronde 10). Bijvoorbeeld de eigenaar van Monkey Town: bedrijfsleider met alle rechten, maar niet op uurbasis betaald.

**Dagleiding** wordt uitgerekend: wie leidinggevende is en die dag een dienst heeft. Er wordt niets handmatig aangewezen. Er mogen op één dag **meerdere dagleidingen** zijn. Zij kunnen allemaal de uren van iedereen van die dag goedkeuren, ook de eigen uren.

## 3. Wat de app nu doet (gebouwd)
- **Rooster:** de bedrijfsleider maakt concept-diensten en publiceert ze per dag. Medewerkers zien alleen gepubliceerde diensten. Diensten mogen aansluiten maar niet overlappen.
- **Uren:** een medewerker vult begin, eind en pauze in (pauzeknoppen 0, 15, 30, 45, 60 minuten; bij nieuwe uren staat de pauze vooraf volgens de pauzeregel, zie 9c). De leiding keurt goed of vraagt aanpassen, met een reden. Goedgekeurde uren zijn vergrendeld. Afwijkingen van het rooster zijn zichtbaar ("Volgens rooster" als het klopt).
- **Ongeplande dienst:** een medewerker kan een extra gewerkte dienst met uren indienen. De leiding keurt goed of wijst af, met reden.
- **Stand-by:** een stand-bydienst heeft een uiterste tijd voor een besluit en wordt eenmalig afgehandeld (oproepen of vrijgeven).
- **Vrij vragen:** voor een dag of periode. De bedrijfsleider keurt goed of wijst af. Bij bestaande diensten in die periode wordt bij goedkeuren gekozen wat ermee gebeurt. Te late aanvragen (minder dan drie weken vooruit) worden niet geblokkeerd maar gemarkeerd voor de bedrijfsleider.
- **Beschikbaarheid:** vaste dagen en tijden per medewerker (ook om de week), en "extra beschikbaar" voor een losse dag. Een wijziging van de vaste dagen moet door de bedrijfsleider worden goedgekeurd.
- **Voorstellen:** is een dienst buiten iemands beschikbaarheid, dan staat er een basisdienst binnen de beschikbaarheid en een voorstel voor de rest. De medewerker antwoordt ja, nee of met andere tijden.
- **Tijden** zijn altijd op een kwartier. Tijdzone `Europe/Amsterdam`.
- **Pagina's:** Vandaag, Rooster (voor medewerkers: Mijn rooster met kalender), Uren, Vrij en beschikbaarheid.
- De gegevens staan nu in de browser (`localStorage`) en zijn **niet gedeeld** tussen mensen. Dat is alleen geschikt voor een demo (zie ronde 8).

## 4. Besluiten van de eigenaar (blijven staan)
1. Berichten tussen mensen in de app zijn **bewust weggelaten**. Bij problemen bellen of WhatsAppen ze. Uitzondering: de **Weekly** van de bedrijfsleider bij het publiceren (ronde 14). Dat is een wekelijkse update in één richting; reageren kan niet.
2. Kantoordienst bestaat niet als aparte soort: een dienst is een dienst.
3. Bedrijfsleiders en leidinggevenden mogen hun eigen uren goedkeuren. **Gewijzigd (24 november):** hun eigen uren zijn meteen goedgekeurd bij het indienen; nog een keer goedkeuren is dubbelop. Op één dag mogen meerdere dagleidingen de uren van iedereen goedkeuren.
4. Bij uren heet de actie **"Aanpassen vragen"** (niet terugsturen). Afwijzen is alleen voor ongeplande diensten en voorstellen.
5. Vrij vragen: minimaal drie weken vooruit. Alleen een goedgekeurde aanvraag telt als vrij.
6. Voor uren die precies met het rooster overeenkomen komt een knop **"Alles goedkeuren"**.
7. De maandnorm wordt berekend uit de contracturen en is niet handmatig in te typen (een bedrijfsleider mag overschrijven, met reden). Bevestigd door het bedrijf (24 november): contracturen per week × 52 ÷ 12, elke maand gelijk. Niet iedereen heeft hetzelfde aantal uren. Contracturen veranderen alleen per de 1e van een maand.
8. Herinneringen: een overzichtsmail aan de leiding en medewerkers op dagen dat ze dienst hebben, en een tweede herinnering de volgende dag om 09:00.
9. ~~Terugdateren van ongeplande diensten en het invullen van ontbrekende uren kan zolang de maand nog niet is afgesloten.~~ **Gewijzigd (gesprek 24 november, bouwen in 9e):** medewerkers kunnen uren invullen en ongeplande diensten terugdateren tot en met de **laatste dag van de maand, 23:59**. Daarna gaat de maand voor hen op slot. Alleen de bedrijfsleider kan daarna nog uren invullen, tot de maand is afgesloten.
10. Tijden blijven **per kwartier**.
11. Uren heropenen mag **alleen de bedrijfsleider**, met een reden, en **nooit na het afsluiten van de maand**.
12. De knop **"Herinner via WhatsApp"** komt er, voor de bedrijfsleider én voor de dagleiding. Hij opent WhatsApp met een ingevulde tekst. Telefoonnummers worden bewaard, zijn alleen zichtbaar voor leiding en bedrijfsleider, staan alleen in de echte database en **nooit in de repository**.
13. **Openingstijden:** elke dag 09:00–17:30 (voor bezoekers). Medewerkers werken vaak van 08:30 (openen) tot 18:00 (opruimen en schoonmaak). Daarom is de **werkdag** 08:30–18:00: dat is de standaardtijd van een nieuwe dienst en van "hele dag beschikbaar". Wie korter werkt, past de tijden aan. **Gewijzigd (gesprek 24 november, bouwen in 12):** de standaard werkdag is doordeweeks 08:30–17:30 en in het weekend 08:30–18:00. De tijdkeuzes lopen van 06:00 tot 22:00 (nu 00:00–23:45).
14. **Ingediend is ingediend.** De medewerker kan ingediende uren niet zelf aanpassen. Dat kan alleen nadat de leiding "Aanpassen vragen" heeft gedaan (zo werkt het nu al). Eindigen de uren vóór het geplande einde van de dienst, dan krijgt de leiding een **waarschuwing** (niet blokkeren).
15. Voor later: pushmeldingen (zie ronde 11), collega's zien in het rooster, toeslagen. Ziek en verlof: zie ronde 9 (uitkomst gesprek 24 november).
16. **Inloggen met e-mail en wachtwoord** (niet met telefoonnummer en sms: dat kost geld). De bedrijfsleider zet een medewerker erin met e-mailadres. Die krijgt een uitnodigingsmail en kiest daarmee een wachtwoord. Daarna blijft de medewerker ingelogd op die telefoon tot hij of zij uitlogt. Wachtwoord vergeten gaat via een mail met een link. Wie niet door een bedrijfsleider is toegevoegd of op inactief staat, komt er niet in. Advies aan medewerkers: zet de app op het beginscherm (Safari › Delen › Zet op beginscherm), dan blijft de login bewaard. Uitwerking in ronde 8.

## 5. Nog niet besloten (vraag het de eigenaar, bouw niet op een gok)
Het gesprek met het bedrijf was op 24 november. De uitkomst staat in ronde 9 ("Uitkomst gesprek 24 november") en in de rondes 12 t/m 14. Wat nog open is:

- **Feestdagen:** de keuze bij een dichte dag is besloten (ronde 12). Open: moet de app feestdagen zelf voorstellen, of zet de bedrijfsleider ze steeds zelf dicht?
- **Export:** wat het percentage bij een vast contract betekent (85% is waarschijnlijk 32 uur; hoeveel uur is dan 100%?). Of de export automatisch naar de loonadministratie gaat: voorlopig niet, alleen naar de bedrijfsleiders. *Navragen.*
- **Herinnering extra beschikbaarheid** (eens per maand, voor medewerkers zonder vast contract): wel of niet? *Navragen.*
- **Ziek bij oproepkrachten** (besloten 24 november): de bedrijfsleider kiest Doorbetalen of Wachtdag, net als bij vast. Gaat iemand ziek naar huis, dan vult die de gewerkte uren in (van … tot …) en wordt niet geregistreerd dat die ziek was.
- **Notities "Extra":** wat betekent elk punt, en hoort het in deze app? *Navragen.*
- **Niet besproken, blijft zoals het nu is:** cao, toeslagen, vinkje jonger dan 18, privacygegevens en bewaartermijn, welke meldingen, accounts (wordt besproken bij ronde 8), loonpercentage bij ziekte (beslist de loonadministratie).

## 6. Nog te bouwen, in rondes
Eén ronde is één pull request (of een paar kleine). Na elke ronde probeert de eigenaar het zelf en loopt de tests door.

**Ronde 1: opruimen**
- Oude code naar `legacy/` (`app.js`, `manager.js`, `demo.js`, `availability.js`, `contract.js` in de hoofdmap, `supabase/`, `integration/`, `tests/demo.test.mjs`). `excel/` blijft.
- De tijden als **één instelling** (`TIMES` in `model.js`) in plaats van losse tekst `'08:30'` en `'18:00'` in meerdere bestanden: openingstijden voor bezoekers 09:00–17:30, werkdag 08:30–18:00 (zie besluit 13). De namen in `pilot.js` blijven zoals ze zijn (besluit van de eigenaar).
- Oude migratiecode (`read()` en `migratePilot` in de schil) eruit, zodra de eigenaar bevestigt dat oude browserdata niet nodig is. (Nog niet gedaan: blijft voorlopig staan.)
- *Klaar als:* `npm test` groen, de site werkt, geen verwijzing meer naar `legacy/`.

**Ronde 2: ontbrekende uren zichtbaar**
- Leiding en bedrijfsleider zien op Vandaag een kaart "Uren ontbreken (N)": per persoon de dag en hoeveel dagen te laat. Ook de eigen ontbrekende uren (nu zien leiding en bedrijfsleider die niet).
- Op de tab Uren een lijst "Ontbreekt".
- Bij elke persoon met ontbrekende uren een knop **"Herinner"** voor de bedrijfsleider en de dagleiding. Die opent WhatsApp met de tekst "Hoi {naam}, wil je je uren van {dag} nog invullen?". Een persoon in `db.people` kan een veld `phone` hebben (nieuw veld). In de demo is dat leeg: "Herinner" opent WhatsApp dan met de tekst maar zonder ontvanger, en je kiest zelf het contact. Zo kan een verzonnen nummer nooit bij een echt persoon uitkomen. Echte nummers komen via ronde 7 en 8, nooit in de repository.
- Ontbrekende uren kunnen worden ingevuld zolang de maand niet is afgesloten.
- *Scenario:* Elise vergeet haar uren van dinsdag. Woensdag ziet zij "Nog in te vullen"; Eva (bedrijfsleider) en Sylvia (leiding die dinsdag werkte) zien "Uren ontbreken (1)". Als Elise invult, verdwijnt het bij iedereen.

**Ronde 3: regels rond uren** (in twee delen: 3a goedkeuren en heropenen, 3b tijdregels en waarschuwingen)
- Uren mogen al **tijdens de dienst** worden ingediend, maar de **eindtijd mag niet later zijn dan het huidige tijdstip** (`Europe/Amsterdam`). Voorbeeld: iemand staat tot 16:00 ingepland en wil om 13:00 al uren invullen. Dat kan, maar dan tot en met 13:00 en niet tot 16:00. Er is **15 minuten speling**: om 12:50 mag 13:00 al worden ingevuld. Voor een dag in het verleden mag de eindtijd elke tijd zijn. Hetzelfde geldt voor een ongeplande dienst: het einde mag niet in de toekomst liggen.
- *Scenario:* het is 13:00 en Elise staat tot 18:00 ingepland. Zij vult 08:30–13:00 in en dat lukt. 08:30–16:00 wordt geweigerd met de uitleg dat de eindtijd niet later kan zijn dan nu.
- De bedrijfsleider (alleen die) kan goedgekeurde uren heropenen, met reden. Dat kan nooit meer nadat de maand is afgesloten (zie ronde 4). Leidinggevenden kunnen niet heropenen.
- Bewaar bij goedkeuring door wie en wanneer, en laat dat zien. Dat geldt ook als iemand zijn eigen uren goedkeurt.
  Nieuwe velden bij ingediende uren (`db.hours`): `approvedBy` (wie), `approvedAt` (wanneer), `reopenedBy` (wie heropende). Bij heropenen en opnieuw indienen blijven `approvedBy` en `approvedAt` staan, zodat de leiding ziet wie eerder goedkeurde.
- De bedrijfsleider opent uren van anderen via het weekrooster: dienst aantikken, dan "Uren bekijken".
- Een leidinggevende mag de eigen uren goedkeuren. **Nu is dat geblokkeerd** (`mayReview` in `model.js` weigert dat voor een leidinggevende). Pas dat aan. Meerdere dagleidingen op één dag werken al: controleer met een test dat ze allebei de uren van iedereen kunnen goedkeuren.
- *Scenario:* Iris en Sylvia hebben allebei dienst. Iris keurt de uren van Elise goed, Sylvia de uren van Iris, en Iris mag ook haar eigen uren goedkeuren.
- Waarschuwing (niet blokkeren) bij pauze 0 bij een lange dag: **meer dan 5,5 uur** gewerkt (Arbeidstijdenwet).
- Waarschuwing voor de leiding (niet blokkeren) als de uren eindigen vóór het geplande einde van de dienst (besluit 14).
- *Scenario:* om 13:00 dient Elise 08:30–13:00 in en werkt daarna door. Zij kan haar ingediende uren niet zelf aanpassen. De leiding ziet een waarschuwing dat de uren eerder eindigen dan het rooster en kiest "Aanpassen vragen". Daarna past Elise de eindtijd aan en dient opnieuw in.
- *Scenario:* Eva heropent goedgekeurde uren van Elise met reden "pauze klopte niet". Elise ziet "Aanpassen", past aan, dient opnieuw in. De leiding ziet wie eerder goedkeurde.

**Ronde 4: maandoverzicht**
- Contracturen per medewerker (nodig voor de norm). Bedrijfsleider ziet per persoon: goedgekeurd, nog open, norm, verschil.
- Export (CSV of Excel) voor de loonadministratie. Maand afsluiten: vergrendelt de uren van die maand. Daarna kan niemand (ook de bedrijfsleider niet) uren van die maand nog invullen, aanpassen, goedkeuren of heropenen.
- Twee delen: **4a** maandoverzicht, norm en Excel-export (alleen goedgekeurde uren); **4b** maand afsluiten.
- **Norm:** contracturen per week × 52 ÷ 12. De bedrijfsleider kan de norm per persoon per maand overschrijven, met reden.
- **Afsluiten:** alleen de bedrijfsleider, en pas vanaf de 1e van de volgende maand. Staan er nog uren open, dan eerst een waarschuwing met wie; daarna bevestigen.
- **Noodknop:** een afgesloten maand gaat niet meer open, behalve via een noodknop voor de bedrijfsleider, met reden. Dat wordt vastgelegd.
- **Nieuwe velden:** `contractHours` bij een persoon (uren per week); `db.normOverrides` (lijst van `{user, month, minutes, reason, by}`); `db.closedMonths` (lijst van `{month, by, at}`); `db.monthReopens` (lijst van `{month, by, at, reason}`, het logboek van de noodknop).
- *Scenario:* de bedrijfsleider sluit november af. Er staan nog uren open: de app waarschuwt en toont wie.

**Ronde 5: interface** (in drie delen: 5a tabbalk en Vandaag, 5b teamrooster, 5c statuslabels)
- Tabbalk onderaan op een telefoon (Vandaag, Rooster, Uren, Aanvragen), met aantal-bolletjes. **Uren:** eigen uren nog in te vullen of aan te passen, plus voor leiding en bedrijfsleider de uren die zij moeten beoordelen. **Aanvragen:** voor een medewerker de voorstellen om te beantwoorden; voor de bedrijfsleider de aanvragen en voorstellen om over te beslissen.
- **Vandaag** is voor iedere rol op dezelfde manier opgebouwd, vanuit de vraag *wat wil je zien als je de app opent?*
  1. **Bovenaan: wanneer heb ik dienst.** Eerst "Mijn dienst vandaag" of, als er vandaag geen is, "Eerstvolgende dienst". Dit staat altijd als eerste.
  2. **Daaronder: wat moet ik nog doen en welke aanvragen lopen er.** Bijvoorbeeld uren invullen, een voorstel beantwoorden, een lopende vrij-aanvraag, en voor leiding en bedrijfsleider uren die ontbreken, uren die beoordeeld moeten worden en aanvragen waarop ze moeten reageren.
  3. **Daarna de rest**, zoals voor leiding wie er vandaag werkt en de roosterwijzigingen.
- Teamrooster: dagweergave op een telefoon, weekraster op een groter scherm. Het weekraster mag onderaan de huidige dag niet afgekapt lijken.
- Kalender: blijft zoals hij is (besluit eigenaar: het huidige overzicht is duidelijk). Geen stippen.
- Eén set statuschips met kleur en tekst. Tijdkeuze: Van en Tot blijven keuzelijsten per kwartier, met live "Netto" (al gebouwd). Geen −15/+15-knoppen (besluit eigenaar).
- De keuzelijst "Demoprofiel" blijft tot ronde 8 en verdwijnt daar door het inloggen.
- **5d (na proef eigenaar):** een dienst is *bezig* (oranje label "Dienst bezig") van de begintijd tot de eindtijd uit het rooster. Daarna is hij voorbij: zonder uren is het "Ontbreekt", voor de medewerker én direct voor de leiding. Subkopjes onder Uren krijgen bolletjes: **Mijn uren** = eigen uren in te vullen of aan te passen; **Uren goedkeuren** = te beoordelen + ontbrekende uren van het team. Het bolletje bij Uren is de som.
- **5e (na proef eigenaar):** Aanvragen krijgt voor de bedrijfsleider de subkopjes **Mijn aanvragen** en **Beoordelen** (vrije dagen en roostervoorstellen). Medewerkers zien hun voorstellen ook bij Aanvragen. Beoordelen toont naam, datum, hoe lang vrij en de reden, met de knoppen Aanvraag goedkeuren en Aanvraag afwijzen; de reden verschijnt pas na Afwijzen. De medewerker ziet het besluit op Vandaag (goedgekeurd groen, afgewezen grijs met reden) tot hij op **Gezien** tikt. Nieuw veld bij een aanvraag: `seen` (de medewerker heeft het besluit gezien). Onder Mijn aanvragen staan alleen aanvragen die nog open zijn of waarvan de datum nog komt.
- **5f (na proef eigenaar):** extra beschikbaarheid op een dag waarvan het rooster al gepubliceerd is, komt bij de bedrijfsleider op Vandaag en onder Aanvragen › Beoordelen (telt mee in het bolletje). Keuze: **Inplannen** (hele opgegeven tijd of andere tijden daarbinnen, plus werkplek; de dienst staat meteen in het rooster) of **Niet inplannen**. De medewerker krijgt een melding ("Extra ingepland: …, naar aanleiding van je opgegeven beschikbaarheid." of "Je bent niet extra ingepland.") en ziet bij Extra beschikbaar een label: Wacht op bedrijfsleider, Ingepland of Niet ingepland. Op een nog niet gepubliceerde dag blijft het zoals het was (zichtbaar in het rooster). Nieuw veld bij extra beschikbaarheid: `declined` (bedrijfsleider koos Niet inplannen). Of er al is ingepland wordt uitgerekend.
- Extra beschikbaarheid opgeven voor een dag waarop je al bent ingepland kan niet: je krijgt "Je bent op deze dag al ingepland." Onder Mijn aanvragen staan alleen eigen aanvragen en beschikbaarheid (ook voor de bedrijfsleider).
- **5g (na proef eigenaar):** ontbrekende uren staan per medewerker bij elkaar, met één herinnering voor alle dagen.

**Ronde 6: rooster-gemak**
- **6a Alles goedkeuren:** bovenaan Uren goedkeuren de knop "Alles goedkeuren (n)" voor uren die precies volgens rooster zijn: zelfde begin- en eindtijd en geen waarschuwing. De pauze telt niet mee (besluit eigenaar). Eerst een bevestiging met de lijst.
- **6b Vorige week kopiëren:** gebouwd en daarna weer weggehaald (besluit eigenaar: alleen Concept uit vaste beschikbaarheid). Wel gebleven: botst een concept met de opgegeven beschikbaarheid, dan staat dat eronder.
- Teamrooster heeft dezelfde bovenbalk als Mijn rooster: rechts ‹ Vandaag ›, links de knoppen.
- **6c Concept uit vaste beschikbaarheid:** iedereen als concept op de vaste dagen en tijden (extra beschikbaarheid en om-de-week tellen mee). Goedgekeurd vrij: hele dag overgeslagen, deels vrij krijgt een concept voor de rest van de dag. Vrij dat nog wacht: concept blijft, met rood "Let op: vrij gevraagd, nog beoordelen". Wordt het later goedgekeurd, dan staat er "Let op: vrij (goedgekeurd)" en haalt de bedrijfsleider de dienst zelf weg.
- Excel-import als concept: overgeslagen (besluit eigenaar). `excel/` blijft voor de export.

**Ronde 7: medewerkers beheren**
- Toevoegen, rol wijzigen, op inactief zetten, contracturen en telefoonnummer invullen (nummer alleen zichtbaar voor leiding en bedrijfsleider). Meerdere bedrijfsleiders netjes ondersteunen (meldingen niet alleen naar de eerste).
- **7a:** onder Rooster de subkopjes Teamrooster en Medewerkers (alleen bedrijfsleider). Toevoegen en wijzigen: naam (verplicht, uniek), rol, contracturen (0–40), telefoonnummer (niet verplicht). Er blijft altijd minstens één bedrijfsleider. Nieuwe velden bij een persoon: `phone` en `active`.
- **7b:** op inactief zetten kan pas als de persoon geen diensten meer in de toekomst heeft (de app laat zien welke). Inactief: niet in rooster, demoprofiel, herinneringen of concept uit vaste beschikbaarheid; oude uren blijven en tellen mee. Kopje Inactief met Weer actief maken.
- **7c:** meldingen voor de bedrijfsleider gaan naar iedere actieve bedrijfsleider. Leiding ziet de medewerkerslijst niet (besluit eigenaar).
- **7d: werkplekken vloer en keuken.** Er zijn twee werkplekken: **Vloer** en **Keuken** (besluit eigenaar; ook leiding en bedrijfsleider staan op vloer of keuken, geen aparte werkplek voor dagleiding). Nieuw veld bij een persoon: `areas` (lijst met `Vloer` en/of `Keuken`, minstens één; in te stellen onder Medewerkers). De werkplek van een dienst (`area`) is altijd een van de werkplekken van die persoon. Wie één werkplek heeft, krijgt die vanzelf (geen keuze in het formulier); wie beide heeft, krijgt twee knoppen, Vloer staat vooraf gekozen. Geldt bij een conceptdienst, extra beschikbaarheid inplannen en een ongeplande dienst. Concept uit vaste beschikbaarheid: de eerste werkplek (vloer, of keuken voor wie alleen keuken doet). Een keukendienst krijgt een **K** in het teamrooster; een vloerdienst niets. Oude werkplekken (Speelvloer, Dagleiding, Bar) worden de werkplek van die persoon. Werkplekken weghalen bij een medewerker verandert bestaande diensten niet.
- **7e: kleine aanpassingen.** Op Vandaag (Mijn dienst vandaag, Nog in te vullen) en bij Uren › Gewerkte uren staat de knop naast de dienst, net als Herinner. **Concept uit vaste beschikbaarheid** kan alleen voor een week die nog moet beginnen en waarvan nog geen dag gepubliceerd is (besluit eigenaar: daarna zijn het losse aanpassingen); de regel staat in `model.js` (`mayPlanWeek`).
- **7f: publiceren per week.** Het rooster wordt altijd per week (maandag t/m zondag) gepubliceerd; de knop Dag publiceren is weg (besluit eigenaar). Ook op de telefoon staat in de dagweergave **Week publiceren** voor de week van die dag (voorlopig; kan later weg, publiceren is vooral iets voor de laptop). Losse aanpassingen in een gepubliceerde week (extra beschikbaarheid inplannen, dienst wijzigen na een aanvraag) gaan per dienst, zoals eerder.

**Ronde 8: gedeelde opslag en inloggen (apart project)**
- Nu staat alles in de browser. Voor echt gebruik: Supabase met inloggen en één plek voor de gegevens. Dezelfde `model.js` draait op de server (de gebruiker wordt bepaald uit het login-token, niet uit een keuzelijst) en de server stuurt alleen terug wat die rol mag zien. Versienummer tegen tegelijk schrijven. Een testproject met nepgegevens.
- **Inloggen** (besluit 16): Supabase Auth met e-mail en wachtwoord. Openbaar aanmelden staat uit; alleen een uitnodiging door een bedrijfsleider. Nieuw veld bij een persoon: `email` (verplicht voor inloggen, alleen zichtbaar voor de bedrijfsleider, alleen in de echte database en nooit in de repository). Op inactief zetten blokkeert het inloggen.
- **Mail:** de ingebouwde mail van Supabase is alleen voor testen (een paar mails per uur). Voor echt gebruik koppelen we een gratis maildienst (bijvoorbeeld Resend of Brevo) via SMTP. Het bedrijf maakt dat account aan.
- Delen: **8a** opslag en regels op de server (de demo blijft werken), **8b** inloggen met e-mail en wachtwoord, **8c** per rol alleen de juiste gegevens, **8d** proef met twee of drie collega's.
- Daarna de mails en pushmeldingen: zie ronde 11.
- **Besluiten eigenaar (3 december):**
  - **Database:** Supabase, **gratis plan**, project in een EU-regio. Het bedrijf maakt het account aan met een bedrijfsmailadres en voegt de beheerder toe. Verwerkersovereenkomst (DPA) van Supabase accepteren.
  - **Back-up (gratis, zelf geregeld):** elke nacht een GitHub Action die de database exporteert, **versleutelt** (met `age`; alleen de publieke sleutel staat in GitHub, de geheime sleutel bewaart het bedrijf in een wachtwoordmanager) en als **artifact van 30 dagen** opslaat in een **private repository**. Geen commits met gegevens: die blijven voor altijd in de geschiedenis staan. De verbinding met de database staat als geheim (secret) in GitHub, nooit in de code. Met een korte handleiding om terug te zetten. Later eventueel het Pro-plan van Supabase (ongeveer $25 per maand).
  - **Domein:** het bedrijf regelt een eigen domein. Daarmee de app op een nette link (bijvoorbeeld `uren.<domein>.nl`, via GitHub Pages) en de mail (afzender op dat domein).
  - **Maildienst:** Resend (gratis tot 100 mails per dag, 3.000 per maand); Brevo als alternatief.
- **Nog te kiezen:** waar de code en de back-up komen. Een (gratis) GitHub-organisatie van het bedrijf met de beheerder als admin, of het account van de beheerder. GitHub Pages is gratis bij een **openbare** repository (de site is sowieso openbaar; de gegevens zijn beschermd door het inloggen). Moet de code **privé** blijven, dan is een betaald plan nodig (Team voor een organisatie of Pro voor een eigen account, rond de $4 per gebruiker per maand). De back-up-repository is altijd privé; dat kan gratis.
- **Privacy en beveiliging** (hoort bij 8a–8c, moet klaar zijn vóór de proef 8d):
  - **Row level security op elke tabel.** De sleutel in de browser is openbaar. De browser leest en schrijft daarom niets rechtstreeks: alles gaat via de server, die met `model.js` controleert wie wat mag. *Scenario:* Isis is ingelogd en probeert de uren en het telefoonnummer van Elise op te halen: dat mislukt. Zo ook voor elke tabel en elke rol.
  - Supabase-project in een **EU-regio**. Het bedrijf tekent de verwerkersovereenkomst (DPA) van Supabase en een verwerkersovereenkomst met de beheerder van de app.
  - **Geen tracking:** geen statistieken, advertenties of bestanden van andere sites (nu laadt de app niets van buiten). De bewaarde login is noodzakelijk, dus geen cookiebanner.
  - **Privacyverklaring** als link onder het inlogscherm. Concepttekst: `docs/privacy.md` (het bedrijf vult naam, contactpersoon en bewaartermijn in). Geen aparte gebruiksvoorwaarden: het is een werkinstrument.
  - **Zo weinig mogelijk gegevens:** naam, e-mail, telefoon (niet verplicht), rol, contract, werkplek, rooster, uren, ziek, vrij. **Geen geboortedatum** en geen adres. Is later een waarschuwing voor werktijden van jongeren nodig, dan alleen een vinkje "jonger dan 18".
  - **Ziekte:** alleen dát iemand ziek is, nooit waarom (ziek melden heeft bewust geen reden). Bij het tekstvak van vrij vragen komt: "Vermeld geen medische informatie."
  - **Bewaartermijn:** gegevens ouder dan de afgesproken termijn worden verwijderd (voorstel: 2 jaar na het afsluiten van de maand). De maandexport is het archief van het bedrijf voor de loonadministratie (7 jaar). *Te vragen aan het bedrijf.*
- **Tot dit klaar is, mogen er geen echte medewerkersgegevens in de app.**
- **Uitgewerkt voorstel (9 december, nog niet besloten):** `docs/plan-ronde8.md`. Opslag als één document met logboek, back-up als versleuteld zip-bestand met maandkopie per mail, hersteltest, geen spreadsheet, GitHub-organisatie van het bedrijf en eigen domein. Na akkoord gaan de besluiten hierheen.

**Ronde 9: ziek en verlof** (9a en 9b voorlopig gebouwd; na het gesprek van 24 november volgen 9c t/m 9h)
Kan vóór ronde 8 gebouwd worden: het zijn regels in `model.js`, dus het werkt ook in de demo. De keuzes hieronder zijn **voorlopig** (besluit eigenaar 23 november: eerst de werking, daarna definitief na overleg). Zie de lijst "Te overleggen met het bedrijf" onderaan.

*Wat er misging (gecontroleerd 23 november):*
- Vrij vragen kent maar één soort. De app weet niet of het betaald verlof, onbetaald vrij of ziekte is.
- Bij goedkeuren verdwijnt de dienst uit het rooster. Daarna staat nergens meer hoeveel uur iemand gepland stond.
- Het maandoverzicht telt alleen gewerkte uren. Wie met een vast contract verlof had, lijkt uren tekort te komen. De export heeft een kolom afwezigheid (`absenceMinutes`), maar die staat altijd op 0.
- Ziekmelden bestond niet.

**9a: ziek melden per dienst** (gebouwd; wordt aangepast in 9c en 9d: geen ziekmelding meer door de medewerker zelf, nieuwe pauzeregel)
- Ziek melden gaat **per dienst**. Er is geen "beter melden": elke dienst wordt apart ziek gemeld.
- **Wie:** de medewerker zelf, voor een eigen dienst die nog niet begonnen is (vandaag of later). De dagleiding van die dag en de bedrijfsleider kunnen het namens iemand doen, ook achteraf. Iedereen met een dienst kan zich ziek melden, ook met contract Uren.
- **Niet mogelijk:** bij een stand-bydienst, een ongeplande dienst, een dienst waarvoor al uren zijn ingediend, of in een afgesloten maand.
- Er is **geen goedkeuring** nodig. Ziek melden via de app is niet genoeg: wie zichzelf ziek meldt, ziet in het venster "Ziek melden doe je ook telefonisch bij de leidinggevende van de dag. Dit mag niet alleen via deze app." (besluit eigenaar).
- **Vastleggen:** de dienst blijft bestaan en krijgt het veld `sick` (`{by, at}`: wie het meldde en wanneer). Zo blijven de geplande tijden bewaard. Nieuw veld bij een dienst: `sick`.
- **Hoeveel uur:** de geplande tijd van de dienst. Is de dienst langer dan 3 uur, dan gaat er 30 minuten pauze af. Voorbeeld: 08:30–15:00 is 6u 30m gepland en telt 6u 00m ziek. Dit wordt uitgerekend, niet opgeslagen.
- **Gevolgen:** een ziek gemelde dienst hoeft niet ingevuld te worden, telt niet als ontbrekend en staat niet bij Nog open in het maandoverzicht. Uren indienen kan niet. Een leidinggevende die ziek is gemeld, is die dag geen dagleiding. In het rooster staat bij de dienst "Ziek gemeld". De dienst kan niet meer gewijzigd worden; eerst de ziekmelding intrekken.
- **Zichtbaar:** de medewerker ziet "Ziek gemeld" bij de dienst. Meldt iemand anders het, dan krijgt de medewerker een melding op Vandaag. De bedrijfsleider en de dagleiding zien op Vandaag het kaartje **Ziek gemeld** (vandaag en later).
- **Achteraf ziek melden** (iemand belde ziek maar vergat de app): bij **Ontbreekt** (Uren goedkeuren en Vandaag) staat naast Herinner de knop **Ziek melden**, voor de bedrijfsleider en de dagleiding van die dag. Bij één dag noemt de knop die dag ("Ziek melden do 19 nov"). Bij meer dagen is er één knop; die opent een venster met per dag een vinkje (niets vooraf aangevinkt) en meldt de gekozen dagen in één keer ziek (actie `sickMany`, alles of niets). Een medewerker kan een voorbije dienst niet zelf ziek melden.
- **Intrekken** (bij een vergissing): door wie het meldde of een bedrijfsleider, zolang de maand open is. Een voorbije dienst staat daarna weer bij de ontbrekende uren.
- Het maandoverzicht rekent de ziekte-uren al uit (`monthSummary` geeft `sick`). De kolommen in het overzicht en de export komen in 9c.
- *Scenario:* Elise meldt zich ziek voor zaterdag 10:00–18:00. Die dienst telt 7u 30m ziek, staat niet bij Nog in te vullen en niet bij de ontbrekende uren.
- *Scenario:* Elise is al aan het werk. Ze kan zich niet meer zelf ziek melden; Iris (dagleiding die dag) of Eva kan dat wel.

**9b: soort bij vrij vragen** (gebouwd; verlof in dagen en bijzonder verlof volgen in 9g)
- **Soort contract** per persoon, verplicht, in te stellen onder Medewerkers: **Vast** (met maandnorm) of **Uren** (betaald per gewerkt uur, de norm is alleen informatie). Nieuw veld: `contract` (`vast` of `uren`). In de demo heeft Isis contract Uren, de rest Vast.
- **Vrij vragen krijgt een soort.** Nieuw veld bij een aanvraag: `type` (`verlof` of `onbetaald`).
  - **Verlof (betaald):** alleen bij een vast contract. De medewerker vraagt aan, de bedrijfsleider keurt goed. Telt mee als uren.
  - **Onbetaald vrij:** voor iedereen. Telt niet mee. Dit is wat Vrij vragen nu doet; bestaande aanvragen worden Onbetaald vrij.
  - Bij een vast contract staat Verlof (betaald) vooraf gekozen. De medewerker kan ook Onbetaald vrij kiezen.
- **Soort aanpassen bij goedkeuren** (voorlopig, besluit eigenaar 23 november): de bedrijfsleider ziet de gevraagde soort en kan die bij het goedkeuren veranderen. De gevraagde soort blijft bewaard (nieuw veld `askedType`, alleen als de soort is aangepast) en de medewerker ziet op Vandaag "Soort aangepast: je vroeg ...".
- Bij goedkeuren bewaart de aanvraag welk deel van de diensten binnen de vrije tijd viel (nieuw veld `dropped`, lijst van `{date, start, end}`; ook bij onbetaald vrij). Kiest de bedrijfsleider dat een hele dienst vervalt terwijl maar een deel vrij was gevraagd, dan telt alleen het gevraagde deel. Verlof telt de geplande tijd daarvan, met dezelfde pauzeregel als ziek (`absentMinutes`). Betaald verlof goedkeuren kan alleen als de medewerker dan nog een vast contract heeft, en niet in een afgesloten maand. Een verlofdag zonder dienst telt niet mee. Staan er nog geen diensten in die periode, dan waarschuwt de app de bedrijfsleider: "dit verlof telt nu 0 uur".
- Geen verlofsaldo in de app: dat houdt de loonadministratie bij (advies, zie overleg). De app legt alleen de opgenomen verlofuren vast.
- Het maandoverzicht rekent de verlofuren al uit (`monthSummary` geeft `leave`). De kolommen komen in 9c.
- *Scenario:* Isis (contract Uren) kan geen betaald verlof kiezen, alleen onbetaald vrij.
- *Scenario:* Elise krijgt verlof voor zaterdag 10:00–18:00. De dienst verdwijnt uit het rooster en telt 7u 30m verlof.

**Mijn uren (bij Uren, voor iedereen)**
- Bovenaan de kaart **Mijn uren** met de maandkeuze in de kop. Groot het **totaal** van de maand: goedgekeurd + ziek gemeld + verlof (betaald). Daaronder een balk en drie tegels met die drie soorten.
- **Nog te doen** staat in een rode regel: het aantal diensten dat ontbreekt en waarvoor aanpassen is gevraagd (een aantal diensten, geen uren: die zijn nog onbekend). Ze tellen niet mee in het totaal.
- **Wacht op beoordeling** telt niet mee in het totaal en staat er apart onder ("telt mee zodra het is goedgekeurd"). Onbetaald vrij staat er niet bij.
- Daaronder de kaart **Diensten**, met de knop Ongeplande dienst invullen rechts naast de kop: gewerkte diensten tot vandaag, ziek gemelde diensten en verlofdagen (ook later in de maand), met hoeveel ze tellen. Nieuwste bovenaan.
- De getallen komen uit `monthSummary` (nu ook met `pending`), dezelfde als in het maandoverzicht van de bedrijfsleider. Norm en verschil staan er nog niet; dat volgt na het besluit over de maandnorm (9c).

**Uitkomst gesprek met het bedrijf (24 november)**
Hieronder per deelronde wat er gebouwd wordt, in deze volgorde. Elke deelronde is één pull request, met akkoord van de eigenaar vooraf. Open punten staan in hoofdstuk 5. Komt er een nieuw veld, dan staat het hier; de precieze naam wordt bij het plan van die ronde bevestigd.

**9c: pauzeregel** (gebouwd 24 november; `pauseFor` en `pauseQuestion` in `model.js`)
- Gerekend van begin tot eind van de dienst: **tot en met 3 uur** geen pauze, **meer dan 3 uur** 15 minuten, **6 uur of meer** 30 minuten. Voorbeeld: 08:30–14:30 is 6 uur en telt 5u 30m.
- Bij nieuwe uren staat de pauze volgens deze regel vooraf gekozen (nu altijd 30 minuten).
- Kiest iemand bij 6 uur of meer een kortere pauze, dan vraagt de app: "Let op: officieel heb je recht op 30 min pauze. Klopt het dat je maar 15 min pauze hebt gehad?" Het blijft een vraag, geen blokkade.
- Ziekte-uren gebruiken dezelfde regel (nu: 30 minuten bij meer dan 3 uur).
- De vooraf gekozen pauze verandert mee als iemand de tijden aanpast, zolang de pauze niet zelf is aangeklikt.

**9d: ziek melden door de leiding, besluit door de bedrijfsleider** (gebouwd 24 november; actie `sickDecide`)
- **Medewerkers melden zich niet meer zelf ziek** in de app. De knop gaat weg. Ze bellen de leiding.
- Ziek melden doen de dagleiding van die dag en de bedrijfsleider (zoals nu). Een leidinggevende kan zichzelf ziek melden. Het venster heeft geen belmelding meer (besluit eigenaar 24 november).
- Per ziek gemelde dienst beslist de bedrijfsleider: **Doorbetalen** of **Wachtdag (niet doorbetalen)**. Contract en cao noemen 2 wachtdagen, maar de bedrijfsleider kiest per situatie. Tot het besluit staat er "Wacht op besluit" en telt de dienst nog niet mee.
- De medewerker ziet bij de dienst: "Ziek gemeld door … op …" en daarna "telt mee" of "telt niet mee (wachtdag)".
- Nieuwe velden bij de ziekmelding (`sick`): `paid` (true = doorbetalen, false = wachtdag), `decidedBy`, `decidedAt`. De bedrijfsleider ziet op Vandaag de kaart **Ziek: besluit nodig** en kiest daar of in het venster van de dienst. Wat wacht, staat bij Mijn uren apart ("ziek wacht op besluit").
- Geldt ook voor oproepkrachten (nog bevestigen, zie hoofdstuk 5).
- Blijft zoals het is: geen betermelding (ziek per dienst); halverwege ziek naar huis = gewerkte uren invullen; ziek op een dag zonder dienst telt niet mee; het loonpercentage bij ziekte rekent de loonadministratie.

**9e: maand dicht op de laatste dag** (gebouwd 24 november; `monthOver`, `mayEnter`, `fillProblem` in `model.js`)
- Medewerkers vullen uren in en dateren ongeplande diensten terug tot en met de laatste dag van de maand, 23:59 (zie besluit 9). Daarna kunnen zij niets meer aan die maand doen.
- Daarna ziet de bedrijfsleider bij Ontbreekt de diensten zonder uren (de dagleiding niet meer; Herinner verdwijnt). Per dienst: zelf invullen of leeg laten. Bij meer dagen van één persoon is er één knop **Uren invullen** met een venster per dag. Uren die de bedrijfsleider voor iemand anders invult, zijn meteen goedgekeurd. Een lege dienst blijft zichtbaar bij die maand: "Gepland op …, niet ingevuld, niet meegeteld".
- **Afsluiten kan niet zolang er uren wachten op beoordeling.** De bedrijfsleider keurt ze eerst goed of laat ze goedkeuren (nu is dat alleen een waarschuwing). Ook niet zolang er om aanpassing is gevraagd (de bedrijfsleider vult ze dan zelf in) of een ziekmelding geen besluit heeft (besluit eigenaar 24 november: de bedrijfsleider moet een keuze maken).
- De bedrijfsleider mag al op de laatste dag afsluiten. Dan **moet** de bedrijfsleider eerst de uren invullen van iedereen die die dag nog ingepland staat.
- Uren waarvoor "Aanpassen vragen" na 23:59 nog open staat, kan alleen de bedrijfsleider nog afhandelen. Vanaf de laatste dag van de maand kan de bedrijfsleider uren van die maand voor iemand anders invullen.

**9f: maandnorm en lopend saldo** (gebouwd 24 november; `saldo` in `model.js`, lijst `saldoCorrections`. Het saldo telt de afgesloten maanden)
- Norm: contracturen per week × 52 ÷ 12 (besluit 7). Niet bij contract Uren en niet bij Uren bijhouden: nee. Een oproepkracht heeft dus ook in het maandoverzicht geen norm, en de bedrijfsleider kan die niet aanpassen.
- **Twee soorten contract: Vast en Oproep** (besluit eigenaar 24 november). Waar in deze SPEC "contract Uren" staat, is Oproep bedoeld. In de app heet de keuze Oproep; intern blijft de waarde `uren`, zodat bestaande gegevens niet hoeven te worden omgezet.
- Het verschil (gewerkt + ziek dat meetelt + verlof, min de norm) gaat elke maand mee naar de volgende maand en naar het volgende jaar: een **lopend saldo** plus- en minuren.
- De medewerker ziet zijn eigen saldo bij Mijn uren. Het saldo van anderen ziet alleen de bedrijfsleider (besluit eigenaar 24 november; leidinggevenden niet). Mijn uren (opbouw volgens de eigenaar, 24 november): **Saldo begin <maand>**, dan het **Totaal <maand>** (gewerkt + ziek doorbetaald + verlof) met de onderdelen, in het klein de norm van de maand, "Tot nu toe: X van Y (verschil)" (norm naar rato van de kalenderdagen tot en met vandaag) en de wachtdagen. Na de maand: **Saldo einde <maand>**, met "Nog niet afgesloten" zolang de bedrijfsleider de maand niet heeft afgesloten. Daaronder de vakantiedagen. Het maandoverzicht van de bedrijfsleider rekent nog met de hele norm.
- Geen grens en geen toeslag. Het saldo wordt nooit vanzelf afgerekend: de bedrijfsleider zet het op 0 als het is uitbetaald of verrekend (met reden, vastgelegd). Aan het eind van het jaar bekijkt het bedrijf het saldo.
- Hoe een verlofdag in het saldo telt: open punt (hoofdstuk 5).
- Nieuw: een lijst met saldo-correcties (wie, wanneer, hoeveel, reden). Het saldo zelf wordt uitgerekend, niet opgeslagen.

**9g: vakantiedagen in dagen** (gebouwd 24 november; `leaveDays`, `vacationLeft` in `model.js`, lijst `leaveCorrections`)
- Besluiten eigenaar 24 november: een verlofdag telt als de dag een vaste werkdag is in de vaste beschikbaarheid (keuze 1A); vakantiedagen gaan in hele dagen, plus- en minuren in uren (eerder of langer werken). Wat over is gaat mee naar het volgende jaar; de bedrijfsleider kan het saldo aanpassen (nieuw aantal, met reden, vastgelegd). Bijzonder verlof: zwangerschapsverlof, ouderschapsverlof, rouwverlof, kort verzuim, anders (met reden).
- Een verlofdag telt altijd **8 uur** in de uren van de maand, ook zonder geplande dienst (besluit eigenaar 24 november). Betaald verlof gaat in hele dagen.
- **Nog te overleggen, te kiezen in de testfase met proefgebruikers:**
  - **Overuren inzetten** als vierde soort vrij (alleen vast contract). Telt niet als verlof: de uren van de vervallen diensten gaan van het saldo plus- en minuren af. De bedrijfsleider ziet bij beoordelen het saldo en keurt goed of af. Staat er nog geen dienst, dan telt het 0 uur.
  - Een deel van de dag vrij kan alleen als overuren inzetten of onbetaald vrij, niet als betaald verlof.
- Bijzonder verlof Anders: een verplicht tekstvak "Reden bijzonder verlof" met "Vermeld geen medische informatie"; beide alleen zichtbaar bij Anders. Nieuw veld bij een aanvraag: `specialReason`.
- Bijzonder verlof keurt de bedrijfsleider goed of af. **Bij goedkeuren kiest de bedrijfsleider of het betaald wordt** (besluit eigenaar 24 november): betaald telt 8 uur per vaste werkdag en gaat niet van de vakantiedagen af; niet betaald telt 0 uur en gaat dus van het saldo plus- en minuren af. Nieuw veld bij een aanvraag: `paid`.
- **Hoe het nu is gebouwd (voorlopig, nog definitief maken na navraag bij de loonadministratie).** Uitgangspunt van de eigenaar: iedereen met een vast contract krijgt elke maand hetzelfde loon; er wordt nooit minder uitbetaald; alles loopt via het saldo plus- en minuren.
  | Soort | Vakantiedag eraf | Telt in de uren | Effect op saldo plus/min |
  |---|---|---|---|
  | Verlof (betaald) | ja, 1 per vaste werkdag | 8 uur per dag | geen |
  | Bijzonder verlof, betaald | nee | 8 uur per dag | geen |
  | Bijzonder verlof, niet betaald | nee | 0 | min-uren |
  | Onbetaald vrij | nee | 0 | min-uren |
  | Overuren inzetten | nee | 0 | min-uren |
  Bij een vast contract doen onbetaald vrij en overuren inzetten nu hetzelfde. Klopt het uitgangspunt niet (wordt onbetaald verlof wel ingehouden op het loon), dan moet onbetaald vrij anders: geen min-uren, wel een eigen kolom in de export voor de loonadministratie.
- Gekozen bij het bouwen (te bevestigen): bijzonder verlof kan iedereen vragen en telt niet mee in de uren van de maand; zonder ingevulde vakantiedagen controleert de app niets.
- Medewerkers en leidinggevenden met een vast contract zien hun eigen saldo plus- en minuren en vakantiedagen bij Mijn uren.
- Verlof telt in **dagen**: 1 verlofdag is 1 dag, ongeacht de uren. Bijvoorbeeld: 32 uur per week heeft 21 vakantiedagen per jaar.
- Bij het aanmaken van een medewerker vult de bedrijfsleider het **aantal vakantiedagen per jaar** en een **startsaldo** in. Het verlofjaar is het kalenderjaar.
- De app houdt het saldo bij (opgenomen en over). Aan het eind van het jaar wordt het gelijkgetrokken met de loonadministratie.
- **Betaald verlof** kan tot het saldo op is; daarna alleen onbetaald vrij (de app controleert dat). Over vrij boven het saldo beslist de bedrijfsleider: van de plusuren af of onbetaald.
- Vaste medewerkers vragen vrij voor hun vaste werkdagen; die dag gaat van het saldo af (zie ronde 13).
- De medewerker kiest betaald of onbetaald, de bedrijfsleider kan het aanpassen (zoals nu). Oproepkrachten: alleen onbetaald vrij (zoals nu). Drie weken vooruit blijft (besluit 5).
- **Bijzonder verlof:** een derde soort met een keuzelijst (bijvoorbeeld zwangerschapsverlof, of Anders met een reden). De bedrijfsleider beslist wat ermee gebeurt. Bij het tekstvak staat "Vermeld geen medische informatie." Welke soorten en keuzes: open punt.
- Nieuwe velden: vakantiedagen per jaar en startsaldo bij een persoon; soort bijzonder verlof bij een aanvraag.

**9h: maandoverzicht en twee exports** (gebouwd 24 november, zonder mail; `exportData` in `month.js`. De kolom Percentage blijft leeg tot dat besloten is. `name` blijft de naam in de app; de vier nieuwe velden zijn voor de export. Hebben twee mensen dezelfde naam, dan toont de app overal naam en achternaam (`displayName`); de achternaam is dan bij allebei verplicht)
- Uren als decimaal getal (6,50). Eén regel per persoon.
- **Export voor de loonadministratie** (zoals het bedrijf nu in Excel werkt): personeelsnummer, achternaam met voorletters, voornaam, vast of oproep (bij vast een percentage, zie hoofdstuk 5), uren gewerkt, dagen gewerkt (aantal losse dagen met gewerkte uren, ook als het maar 3 uur was). Ziek en verlof staan in eigen kolommen, niet bij uren gewerkt.
- **Uitgebreide export** voor de bedrijfsleiders: daarbij gewerkt, ziek, verlof, onbetaald vrij, totaal, norm, verschil en saldo. Later misschien: hoe vaak ziek, hoeveel extra beschikbaarheid, hoeveel vrij gevraagd.
- Na het afsluiten gaan beide bestanden per mail naar alle bedrijfsleiders (de mail komt na ronde 8). Automatisch naar de loonadministratie: voorlopig niet.
- Nieuwe velden bij een persoon: personeelsnummer, achternaam, voorletters, voornaam (nu één veld `name`).
- **Aangevuld 18 december (plan livegang, stap 1):** de loonexport heeft nu ook de kolommen Wachtdagen (aantal),
  Bijzonder verlof betaald (uren) en Dicht doorbetaald (uren); Ziek heet Ziek doorbetaald. De uitgebreide export
  heeft dezelfde kolommen erbij. Welke kolommen de loonadministratie echt wil, is nog navragen.
- **Controles bij afsluiten** (naast de bestaande): ieder in de afrekening heeft een personeelsnummer, geen twee
  mensen hebben hetzelfde nummer, en goedgekeurde uren van dezelfde persoon op dezelfde dag overlappen niet
  (anders zouden ze dubbel worden betaald). Afsluiten kan pas als dit klopt.

*Voorlopige keuzes van vóór het gesprek (ter vergelijking; de uitkomst staat hierboven):*
| Onderwerp | Nu (voorlopig) | Of liever |
|---|---|---|
| Ziekte-uren | Geplande tijd van de dienst, min 30 minuten pauze bij meer dan 3 uur | Gemiddelde per dag uit het contract (bijv. contracturen ÷ 5); of de pauze volgens een andere regel |
| Ziek op een dag zonder dienst | Telt niet mee | Bij een vast contract toch uren per dag uit het contract |
| Beter melden | Niet: ziek per dienst | Ziekteperiode met een begin en "beter gemeld", die alle diensten daarin ziek maakt |
| Halverwege ziek naar huis | Niet in de app: medewerker vult de gewerkte uren in | Rest van de dienst als ziek registreren |
| Ziek melden vooruit | Medewerker kan elke eigen dienst vanaf vandaag ziek melden | Alleen vandaag en morgen; verder vooruit via de leiding |
| Ziek bij contract Uren | Iedereen kan ziek melden; de app registreert de uren, de loonadministratie beslist over uitbetalen | Ziek alleen bij vast contract (let op: ook uurkrachten hebben meestal recht op doorbetaling voor ingeroosterde diensten) |
| Wachtdag | Geen | Eerste ziektedag niet doorbetaald, als cao of contract dat zegt |
| Verlof-uren | Geplande tijd van de vervallen diensten, min 30 minuten pauze bij meer dan 3 uur (zelfde regel als ziek) | Zonder pauzeaftrek; of contracturen ÷ 5 per verlofdag |
| Wie kiest betaald of onbetaald | De medewerker kiest (bij vast contract staat Verlof vooraf gekozen); de bedrijfsleider kan het aanpassen bij goedkeuren | Alleen de bedrijfsleider kiest bij goedkeuren; de medewerker vraagt alleen "vrij" |
| Verlof bij contract Uren | Niet mogelijk, alleen onbetaald vrij | Ook betaald verlof voor uurkrachten (zij bouwen wettelijk ook verlof op, vaak uitbetaald per uur) |
| Verlofdag zonder dienst | Telt niet mee; waarschuwing bij 0 uur | Contracturen ÷ 5 per verlofdag; of de bedrijfsleider vult de uren in bij goedkeuren |
| Verlofsaldo | Niet in de app, bij de loonadministratie | Saldo in de app (opbouw, vervallen, overuren: foutgevoelig met twee administraties) |
| Feestdagen en sluitingsdagen | Geen invloed op de norm | Gaan af van de norm als het park dicht is |

**Ronde 10: account zonder urenregistratie** (gebouwd 23 november; regels in `model.js`, `tracksHours`)
- *Waarom:* de eigenaar van Monkey Town doet nu het werk van de bedrijfsleider. Komt er een bedrijfsleider, dan krijgt de eigenaar een eigen account met alle rechten van de bedrijfsleider: uren goedkeuren, vrije dagen beoordelen, roosters maken, publiceren, maand afsluiten. Haar uren hoeven niet geregistreerd te worden: ze wordt niet per uur betaald.
- Nieuw veld bij een persoon: `tracksHours` (Uren bijhouden: ja of nee; standaard ja). In te stellen onder Medewerkers, bij elke rol. Het is een eigen instelling naast de rol, zodat het ook kan voor bijvoorbeeld een bedrijfsleider in loondienst met een vast salaris.
- Bij **nee**:
  - Geen uren invullen, geen Nog in te vullen, niet bij Ontbreekt, geen Herinner.
  - Niet in het maandoverzicht en niet in de export. Geen maandnorm.
  - Geen kaart Mijn uren; bij Uren staat alleen Uren goedkeuren.
  - Ziek melden en vrij vragen in de app: niet nodig (voorlopig weg).
  - Wel alle rechten van de rol.
- *Scenario:* de eigenaar staat zaterdag in het rooster. Zondag staat haar dienst niet bij Ontbreekt en ze krijgt geen herinnering. Ze keurt wel de uren van de rest goed.
- *Besluit eigenaar app (23 november):* er zijn **meerdere mensen** van wie de uren niet tellen. Zij staan **wel in het rooster**, net als iedereen (dienst zichtbaar voor het team, publiceren zoals altijd).
- Een leidinggevende met Uren bijhouden: nee is op haar dagen gewoon **dagleiding** (de rechten horen bij de rol). *Nog bevestigen met het bedrijf* (niet besproken op 24 november).
- Demo: **Mieke**, leidinggevende, Uren bijhouden: nee. Woensdag 11:00–17:00 en zondag 11:00–16:00. Oudere demogegevens in de browser krijgen haar er vanzelf bij.

**Ronde 11: pushmeldingen en herinneringsmails** (nog niet gebouwd; pas na ronde 8, want er is een server en een login nodig)
- **Pushmeldingen** op de telefoon. De app wordt installeerbaar: een eigen icoon op het beginscherm (manifest en service worker). Melding aan of uit per telefoon, met de knop "Meldingen aan".
  - iPhone: alleen als de app op het beginscherm staat (iOS 16.4 of nieuwer). Android: ook vanuit de browser.
  - Versturen gaat via een functie bij Supabase (gratis plan).
- Een melding is een extra seintje. De melding op Vandaag blijft de hoofdplek, want niet iedereen zet push aan en een melding komt niet altijd aan.
- Voorstel welke meldingen (per stuk kiezen met het bedrijf, liever weinig dan veel):
  - Medewerker: uren van gisteren ontbreken nog; aanpassen gevraagd; vrij-aanvraag goedgekeurd of afgewezen; ziek gemeld door de leiding; nieuw voorstel; rooster voor volgende week gepubliceerd.
  - Bedrijfsleider: nieuwe aanvraag om te beoordelen.
  - **Bedrijfsleider: maand afronden.** Vanaf de 1e van de volgende maand: mail én pushmelding "November kan worden afgesloten. Nog X uren te beoordelen en Y ontbreken. Sluit de maand af en download het maandoverzicht." Elke paar dagen opnieuw tot de maand is afgesloten. Na afsluiten opent meteen het downloaden van het maandoverzicht.
- **Mails** (besluit 8): dagoverzicht aan wie dienst had en de herinnering de volgende dag om 09:00, via de maildienst uit ronde 8.
- *Te vragen aan het bedrijf:* welke meldingen wel en niet; hoe vaak de maandherinnering terugkomt; tot welke dag de maand afgerond moet zijn (hangt samen met de loonperiode).
- **Uit het gesprek van 24 november:**
  - Herinnering uren invullen na het einde van de dienst (om **17:30** doordeweeks en **18:00** in het weekend), **in plaats van** de mail om 09:00 de volgende dag (besluit eigenaar 24 november; vervangt dat deel van besluit 8).
  - Maandelijks een mail aan de bedrijfsleider. Misschien een weekoverzicht aan leidinggevenden: nog niet besloten.
  - **Twee dagen voor het einde van de maand** aan wie nog uren open heeft: "Let op: over 2 dagen kun je je uren niet meer aanpassen. Vul je uren nog in!"
  - De maand moet op de laatste dag af zijn (zie 9e). De herinnering "maand afronden" past zich daaraan aan.
  - Na afsluiten worden beide exports gemaild naar alle bedrijfsleiders (9h).
  - Melding bij een nieuwe Weekly (ronde 14).
  - Eventueel: maandelijkse herinnering extra beschikbaarheid voor medewerkers zonder vast contract (open punt, hoofdstuk 5).

**Ronde 12: rooster — openingstijden, sluitingsdagen en standaardtijden** (gebouwd 24 november; `setDay`, `dayTimes`, `closedPeople` in `model.js`, lijst `days`)
- De bedrijfsleider kan per dag **aangepaste openingstijden** opgeven en een dag **dicht** zetten. Een dag die dicht is, is in het rooster bij iedereen lichtrood met de melding "Dicht".
- Standaard werkdag doordeweeks 08:30–17:30, weekend 08:30–18:00 (besluit 13). Geldt voor een nieuwe dienst en voor "hele dag beschikbaar".
- Tijdkeuzes: geen beperking, van 00:00 tot 23:45 per kwartier (besluit eigenaar 24 november; eerder 06:00–22:00).
- **Feestdag of sluitingsdag op iemands vaste dag** (vast contract): bij het dicht zetten ziet de bedrijfsleider "Je zet nu deze dag dicht. Dit is een normale werkdag voor X en Y. Wil je hun uren gewoon doorbetalen of zijn dit min-uren?" (besluit eigenaar 24 november). Doorbetalen telt 8 uur per persoon (net als een verlofdag), min-uren telt 0. Eén keuze voor iedereen op die dag. Verlof op een dichte dag kost geen vakantiedag en telt niet dubbel.
- Een dag met diensten kan niet dicht: eerst de diensten weghalen. Op een dichte dag kan niemand worden ingepland.
- Waar (besluit eigenaar 3 december): **Dag instellen** naast de datum in de dagweergave (telefoon); in het weekrooster (laptop) klikt de bedrijfsleider op de datum zelf. Ook via **Vakanties en drukke dagen** › **Dag dicht of andere tijden**. Dichte dagen en andere openingstijden staan daar in de lijst Gepland, met Wijzigen en Weghalen.
- Medewerkers zien de dichte dag ook in Mijn rooster; bij Mijn uren staat "1 dag dicht, doorbetaald (8u 0m)".
- Nieuw: een lijst met dagen met aangepaste tijden of dicht.

**Ronde 13: vaste werkdagen en vrij vragen** (gebouwd 24 november; `setFixedDays`, `needsInstead` in `model.js`)
- Besluiten eigenaar 24 november: vaste werkdagen zijn hetzelfde als de vaste beschikbaarheid. Niet beschikbaar zonder goedkeuring mag op elke dag die geen vaste werkdag is, en staat in het eigen rooster, het teamrooster van bedrijfsleider en leidinggevenden; geen melding en niet bij roosterwijzigingen. In de pop-up voor oproepkrachten: meerdere dagen, met tijden, elke datum (niet alleen dezelfde week).
- Gebouwd: Eva vinkt bij Medewerker de vaste werkdagen aan met tijden (een gewijzigde dag geldt vanaf vandaag). Niet beschikbaar is een keuze bij Extra beschikbaar (één dag). Bij vrij vragen op een vaste dag vraagt de app een oproepkracht bij versturen naar andere dagen (tot drie); die worden aangegeven beschikbaarheid, gekoppeld aan de aanvraag (veld `request` bij extra beschikbaarheid, `instead` bij de aanvraag).
- Gekozen bij het bouwen (te bevestigen): Niet beschikbaar kan vanaf vandaag, zonder minimale termijn.
- Besluit eigenaar 24 november (later op de dag): een gewijzigde vaste werkdag gaat in vanaf een datum (Geldig vanaf); tot die datum geldt de oude. Vraagt de medewerker de wijziging, dan keurt de bedrijfsleider die goed (bestond al).
- Andere tijden voor één vaste werkdag (bijv. Isis op zaterdag pas vanaf 11:00) zijn een **aanvraag** (soort `day` in `requests`) die de bedrijfsleider goedkeurt. Tot dan geldt de vaste beschikbaarheid; in Mijn rooster staat een geel balkje "Wacht op akkoord". Op een dag die geen vaste werkdag is blijft extra beschikbaarheid zonder aanvraag.
- *Waarom:* het bedrijf wil niet dat medewerkers te makkelijk vrij vragen.
- Bij het aanmaken van een medewerker vult de bedrijfsleider de **vaste werkdagen** in (de vaste beschikbaarheid wordt echt vast). De medewerker kan een wijziging vragen; de bedrijfsleider beslist (zoals nu).
- **Vast contract:** vrij vragen kan alleen voor een vaste werkdag; die dag gaat van het verlofsaldo af (9g). Op andere dagen geeft de medewerker **Niet beschikbaar** of **Extra beschikbaar** op. Niet beschikbaar staat alleen in het rooster van de bedrijfsleider; geen melding en geen goedkeuring.
- **Oproepkrachten** hebben ook een vaste beschikbaarheid (vaak een weekenddag). Vraagt een oproepkracht vrij voor een vaste dag, dan vraagt de app: **"Kan je een andere dag van de week toevallig wel werken?"** (besluit eigenaar 24 november).
  - **Ja:** de oproepkracht kiest welke dag en vult die in. Dat wordt extra beschikbaarheid. *Bij het plan bevestigen:* ook de tijden, en kan het meer dan één dag zijn?
  - **Nee:** er wordt niets extra opgegeven.
  - Daarna wordt de vrij-aanvraag verstuurd en ziet de oproepkracht dat de aanvraag wacht op goedkeuring.
  - De bedrijfsleider ziet bij de aanvraag: "Vraagt vrij voor zaterdag …/…" en of er een andere dag is opgegeven. Bij wel: "Heeft in plaats daarvan aangegeven zondag …/… te kunnen werken. Wil je deze vrije dag goedkeuren?"
  - De extra beschikbaarheid staat gewoon in het rooster van de bedrijfsleider (zoals extra beschikbaarheid nu).
  - Bij de oproepkracht staat die dag als **"Aangegeven beschikbaarheid"** met de opgegeven tijden. Pas na inplannen en publiceren staat hij definitief in het rooster.
- **Beschikbaarheid is een wens, geen garantie.** Bij het opgeven staat: "Let op: je wordt niet standaard van 08:30 tot 18:00 ingepland. Dit is alleen je beschikbaarheid." Past iemand de tijden aan: "Let op: je wordt niet meteen op deze tijd ingepland. We proberen rekening te houden met je wensen."
- **Later beginnen op een vaste dag** (besluit eigenaar 24 november): geen verlof. De medewerker geeft voor die dag "Beschikbaar vanaf 10:00" op (Extra beschikbaar, één dag). Gewerkte uren tellen gewoon; minder werken op de ene dag en meer op een andere compenseert elkaar via het saldo. Pas een hele dag vrij is een verlofdag.

**Ronde 14: Weekly bij publiceren** (gebouwd 24 november; `v2/weekly.js`, `weeklySave`/`weeklyRead` in `model.js`)
- Besluiten eigenaar 24 november: Eva publiceert meestal één week, soms twee (dan publiceert ze twee keer). **Per week een eigen weekly.** Alleen het rooster bijwerken: de weekly blijft zoals hij is, niet opnieuw lezen. Alleen de weekly aanpassen: Eva kiest **opnieuw laten lezen** (het rooster is dan weer verborgen tot het lezen) of **alleen aanpassen** (zonder dat iemand het hoeft te zien). De bedrijfsleider hoeft hem zelf niet af te vinken. Een **afbeelding** mag erbij.
- Gebouwd: bij Week publiceren een tekstvak (verplicht als de week nog geen weekly heeft) en een afbeelding. Een regel die met - begint wordt een opsomming. De afbeelding wordt in de browser verkleind (max. 1000 pixels breed, JPEG). Medewerkers en leidinggevenden zien in Mijn rooster en het teamrooster eerst de weekly; de dagen van die week blijven leeg tot "Ik heb de weekly gelezen". Daarna staat de weekly onder het rooster. Eva ziet onder het teamrooster wie hem heeft gelezen en de knop Weekly aanpassen.
- Nieuwe lijst in `db`: `weeklies` met per week `{week (maandag), text, image, version, by, at, reads: {persoon: gelezen versie}}`.
- Eerstvolgende dienst op Vandaag is wazig met de knop "Lees eerst de weekly" zolang de weekly van die week niet gelezen is (besluit eigenaar 24 november). De meldingen "Ingepland: …" bij Roosterwijzigingen blijven zoals ze zijn.
- De afbeelding staat nu in de browseropslag (proef). Bij de echte database (ronde 8) gaat hij naar bestandsopslag.
- Bij het publiceren van een week schrijft de bedrijfsleider een **Weekly**: punten die die week aandacht nodig hebben.
- De Weekly is **verplicht** bij elke week die gepubliceerd wordt (besluit eigenaar 24 november).
- Bij medewerkers en leidinggevenden staat de Weekly **over het rooster van die week**. Het rooster van die week is pas zichtbaar na de knop **"Ik heb de weekly gelezen"**.
- Daarna blijft de Weekly terug te lezen: hij staat **onder het rooster van die week**. Bij de bedrijfsleider ook, met de knop om hem aan te passen.
- Past de bedrijfsleider de Weekly aan, dan kan die het vinkje **"Opnieuw laten lezen"** aanzetten; dan moet iedereen opnieuw bevestigen. Zonder vinkje (bijvoorbeeld een tikfout) niet.
- De bedrijfsleider ziet wie de Weekly heeft gelezen.
- Reageren kan niet (besluit 1).
- Nieuw: de Weekly per week (tekst, versie) en wie hem heeft gelezen.

**Ronde 15: publiceren duidelijker** (gebouwd 24 november; `publishBlockers` in `model.js`)
- Besluiten eigenaar 24 november: publiceren wacht op de beslissing over open aanvragen (andere tijden of vrij) op een dag waarop iemand in het concept staat. Een concept maken op een dag met een open aanvraag kan ook niet: eerst beslissen. Botst een dienst met de (goedgekeurde) beschikbaarheid, dan krijgt de medewerker een voorstel; bij een goedgekeurde aanvraag staat erbij "al goedgekeurd, daarom vragen we het de medewerker".
- Het publiceervenster heeft drie groepen: **Eerst beslissen** (met Beoordelen), **Voorstel aan medewerker** (wat die aangaf en welke vraag die krijgt) en **Wordt ingepland** (dichtgeklapt, open te klappen).
- Dienstvoorstel: de medewerker kiest Dienst accepteren of Wijziging voorstellen (dan pas de tijden), of Ik kan niet. Reageert de medewerker met andere tijden, dan ziet de bedrijfsleider "Reactie op extra dienst" (geen vaste werkdag of geen beschikbaarheid) of "Reactie op dienstvoorstel", met de reden, wat er gevraagd was en wat de medewerker voorstelt. Nieuw veld bij een voorstel: `asked` (de oorspronkelijk gevraagde tijden). De medewerker ziet op Vandaag het kopje **Vraag om te werken** met bijvoorbeeld "Extra dienst · do 3 dec" en "Eva G. vraagt of je deze extra dienst kunt werken." (of: buiten je beschikbaarheid, of: je had vrij gevraagd). De bedrijfsleider ziet het kopje **Reactie op voorstel** met de reden.
- Vandaag heeft geen kopje Nieuwe weekly meer; alleen de eerstvolgende dienst is wazig als die in de week van een ongelezen weekly valt.

**Volgorde na ronde 15** (besluit eigenaar 24 november): eerst rondes 16 t/m 18, daarna ronde 8 (echte database). Alles hieronder is **nog niet gebouwd** en heeft open vragen; eerst beantwoorden, dan bouwen.

**Besluit eigenaar 3 december:** geen V3. We maken V2 af. De beschikbaarheid blijft zoals hij is; alleen de vakanties en drukke dagen komen erbij (ronde 18, hieronder).

**Ronde 16: feestjes in het rooster** (gebouwd 3 december; `setParties`, `partyStaff` in `model.js`, lijst `parties`)
- Per dag het **aantal feestjes** en of de **lounge** is afgehuurd. De bedrijfsleider en alle leidinggevenden vullen het in en passen het aan (in het teamrooster op "+ feestjes" of op het aantal tikken). Aantal 0 zonder lounge: weg.
- **Iedereen** ziet het klein onder de datum: "8 feestjes + lounge" (of "1 feestje", of "Lounge"), in het teamrooster en in Mijn rooster. Zonder woorden als "druk" (besluit eigenaar 3 december).
- Bij een medewerker een vinkje **Kan feestjes doen** (de bedrijfsleider zet het, bij Medewerker wijzigen).
- **Per feestjesmedewerker maximaal 5 feestjes** (besluit eigenaar): 10 feestjes → minstens 2. Iedereen met het vinkje die die dag is ingepland (of in het concept staat) telt mee, ook wie niet de hele dag werkt. Ziek gemeld en stand-by tellen niet.
- **De leiding telt niet mee** (besluit eigenaar: de dagleiding doet vaak geen feestjes, maar kan het wel als het nodig is). Leidinggevenden en de bedrijfsleider met het vinkje staan apart als "Leiding kan bijspringen".
- Te weinig: **alleen een waarschuwing** (besluit eigenaar). In het teamrooster onder de datum "Te weinig feestjesmensen: 1 van 2", en in het publiceervenster "Let op: za 12 dec: 10 feestjes, 1 feestjesmedewerker ingepland (minstens 2 nodig)." Publiceren kan gewoon.
- Op Vandaag bij de leiding (kaart Wie werkt er vandaag?): "Vandaag 10 feestjes + lounge. Kunnen feestjes doen: A en B. Leiding kan bijspringen: C." Bij te weinig: "Let op: minstens 2 nodig."
- **De lounge telt mee** (besluit eigenaar 3 december): een afgehuurde lounge vraagt één feestjesmedewerker extra. 8 feestjes + lounge → minstens 3.
- Later misschien een koppeling met het reserveringssysteem (alleen als dat systeem dat toelaat).
- Nieuw: bij een persoon `parties` (ja/nee); een lijst `parties` met `{date, count, lounge, by, at}`.

**Ronde 17: dagleiding en toiletlijst** (gebouwd 3 december; `toiletList` in `model.js`; niets opgeslagen)
- "Vandaag werken: A, B, C": dat staat al op Vandaag bij de dagleiding en de bedrijfsleider (kaart **Wie werkt er vandaag?**, met de tijden en vloer/keuken).
- **Toiletlijst** (besluiten eigenaar 3 december): alleen op Vandaag bij de **dagleiding** (en de bedrijfsleider), in het **weekend** en in **vakanties** (ronde 18). Drie rondes: **11:00, 13:00 en 15:00**. Afvinken hoeft niet.
- Per ronde kiest de app iemand die **op dat tijdstip ingepland staat**. **Iedereen mag**, ook de dagleiding, **behalve wie die dag een keukendienst heeft**. Ziek gemeld en stand-by tellen niet.
- Liefst drie verschillende mensen. Zijn er te weinig, dan mag iemand twee keer. Staat er niemand op de vloer, dan staat er "Niemand op de vloer op dat moment".
- **Eerlijk verdelen:** wie de afgelopen 30 dagen het minst op de lijst stond, is eerst aan de beurt; bij gelijk wie het langst geleden was, daarna op naam. De lijst wordt elke keer uitgerekend uit het rooster (ook die van eerdere dagen), dus er wordt niets bewaard. Verandert het rooster van een eerdere dag achteraf, dan kan de verdeling daarna iets verschuiven.

**Ronde 18: vakanties en drukke dagen** (gebouwd 3 december; `setPeriod`, `holidayFor`, `holidayNotices`, `holidayOverview` in `model.js`, lijst `periods`)
- **Drukke dagen in het rooster.** De bedrijfsleider zet met de hand een periode of losse dag in het rooster (knop **Vakanties en drukke dagen** in het teamrooster: bovenaan wat al gepland is, ook dichte dagen, met **Wijzigen** en **Weghalen** rechts; daaronder de knoppen **Nieuwe toevoegen** en **Dag dicht of andere tijden**), met een soort en een naam: **Vakantie** (bijvoorbeeld "Kerstvakantie", 21 dec – 3 jan), **Feestdag** (open, bijvoorbeeld Tweede Kerstdag) of **Studiedag**. Iedereen ziet die dagen met een eigen kleur en de naam, in het teamrooster en in Mijn rooster. Een feestdag waarop Monkey Town dicht is, gaat zoals nu met **Dicht** (ronde 12).
- **Studiedag:** alleen een label. De beschikbaarheid verandert niet.
- **Vakantie, medewerkers met vaste dagen (contract):** hun vaste dagen blijven gewoon staan. Een maand van tevoren op Vandaag: "21 dec – 3 jan is het kerstvakantie. Kun je extra werken? Geef je extra beschikbaarheid op." (met de bestaande extra beschikbaarheid; niet verplicht).
- **Vakantie, 0-uren:** in de vakantie geldt de vaste beschikbaarheid niet. **Niets opgegeven = de hele dag beschikbaar.** In Mijn rooster staat "Vakantie: beschikbaar"; ze tikken de dagen aan die ze **niet** kunnen.
  - **4 weken van tevoren** op Vandaag: "21 dec – 3 jan is het kerstvakantie. Geef uiterlijk ma 30 nov door wanneer je niet kunt. Geef je niets door, dan ben je de hele dag beschikbaar. Je vaste beschikbaarheid geldt in deze weken niet." Als mail of pushmelding pas na ronde 8 en 11.
  - **Deadline 3 weken van tevoren** (net als vrij vragen). Daarna kan een dag niet meer op Niet beschikbaar of op een deel van de dag; dan alleen nog met een vrij-aanvraag. De hele dag beschikbaar zetten kan altijd. Een oproepkracht die in de vakantie vrij vraagt op de vaste dag, krijgt niet de vraag om een andere dag (de vaste dag geldt dan niet).
  - **Goedgekeurd vrij gaat altijd voor.** Die dagen staan als **Vrij**, niet als "Vakantie: beschikbaar". Ze tellen niet mee voor een maximum en hoeven niet opnieuw te worden opgegeven. In de melding staat erbij: "Je hebt al vrij op 24 t/m 26 dec."
  - **Vrij gevraagd, nog niet beslist:** de dag staat als "Vrij gevraagd · wacht op akkoord". Publiceren wacht op die beslissing (zoals ronde 15). Wordt het afgewezen, dan is die dag weer "Vakantie: beschikbaar".
  - Niet beschikbaar opgeven is geen vrij: het kost geen verlof en heeft geen akkoord nodig.
  - **Maximaal 3 hele dagen Niet beschikbaar per week** (besluit eigenaar 3 december). Een **deel van de dag** niet kunnen telt **niet** mee (besluit eigenaar): zo loont het om "ik kan wel van 9 tot 14" te zeggen.
  - **Positief en stimulerend** (besluit eigenaar): tikt een 0-urenkracht een vakantiedag aan, dan staat er eerst: "Het is vakantie: we kunnen alle handjes goed gebruiken! Kun je misschien een deel van de dag?" De grote knop is **Ik kan een deel van de dag** (vanaf … tot …); de kleinere knop **Ik kan de hele dag niet**. Eronder: "Je kunt deze week nog 2 hele dagen niet beschikbaar opgeven."
  - Na 3 dagen: "Je hebt deze week al 3 dagen niet beschikbaar opgegeven. In de vakantie kunnen we alle handjes gebruiken. Kun je wel een deel van de dag? Lukt het echt niet, vraag dan vrij aan." Met de knoppen **Ik kan een deel van de dag** en **Vrij vragen**.
- **Overzicht voor de bedrijfsleider** bij het plannen van een vakantie: onder het teamrooster een kaart "Kerstvakantie: oproepkrachten" met per dag: Beschikbaar (met tijden bij een deel van de dag) · Niet · Vrij · Ingepland. Eronder wie nog niets heeft opgegeven (dus de hele dag beschikbaar).
- **Concept uit vaste beschikbaarheid** slaat 0-urenkrachten in een vakantie over: zij zijn allemaal beschikbaar, dus de bedrijfsleider plant ze zelf in met het overzicht (besluit eigenaar 3 december; kan nog veranderen als de feedback daarom vraagt).
- Nieuw: een lijst `periods` met `{id, from, through, kind: 'vakantie'|'feestdag'|'studiedag', name, by, at}`. Niet beschikbaar en een deel van de dag gaan met de bestaande extra beschikbaarheid (`db.extra`, met `off` of tijden); in een vakantie is dat bij een oproepkracht nooit een aanvraag.
- Geen open vragen meer (besluiten eigenaar 3 december).

**Misschien ooit: kleine ronde** (uit de analyse van 3 december; besluit eigenaar 9 december: nu niet bouwen)
- Een vrij-aanvraag die nog niet beslist is, zelf **intrekken**.
- "Niet beschikbaar" en extra beschikbaarheid **weghalen** (terug naar "niets opgegeven").
- De periode in het rooster **"Schoolvakantie"** noemen, zodat "Vakantiedagen" altijd je eigen verlof is.
- Een **gevulde demo** met feestjes, vakanties en vinkjes, voor wie gaat testen.

**Notities "Extra"** (24 november, nog uit te werken met de eigenaar): 2 feestjes per kwartier binnen; etenstijden automatisch maken; planning medewerkers maken; welk pakket en pakketten voor volwassenen; lasergametijden; apen verwen(?). *Wat hiermee bedoeld wordt: navragen (hoofdstuk 5).*

## 7. Woordenlijst
- **Concept:** diensten die nog niet zichtbaar zijn voor medewerkers. **Publiceren** maakt ze zichtbaar.
- **Dagleiding:** de leidinggevende met een dienst op die dag.
- **Aanpassen vragen:** de leiding vraagt de medewerker de uren te corrigeren.
- **Voorstel:** een vraag aan een medewerker of zij ook (op andere tijden) wil werken.
- **Ongeplande dienst:** een dienst die niet in het rooster stond maar wel is gewerkt.

## 8. Contracten en maandafsluiting (18 december 2026)

- Een medewerker krijgt employedFrom en employedThrough (laatste dag in dienst, inclusief).
  Bij toevoegen is de start standaard vandaag. Bij oude profielen blijft een onbekende datum leeg.
- De laatst ingevoerde contractvoorwaarden gaan in op contractFrom. contractHistory bevat per eerdere
  periode de ingangsdatum, het contract, de weekuren en de keuze om uren bij te houden.
  Een wijziging gaat per eerste van de maand in. De bedrijfsleider ziet hierover een waarschuwing.
- De norm is naar verhouding van het aantal kalenderdagen in dienst, afgerond op minuten.
  Vóór en na het dienstverband ontstaat geen norm. Een handmatig aangepaste norm blijft leidend.
  Wijzigingen mogen afgesloten maanden niet beïnvloeden.
- Bij afsluiting legt de bedrijfsleider de personeelslijst van de afrekening vast (closedMonths[].staff, alleen ID's).
  Alle bedragen en uren blijven berekend. De export toont het saldo tot en met de gekozen maand.
  Een latere deactivering wijzigt de afrekening niet. Uren bijhouden uitzetten mag geen ingediende uren verbergen.
- Inactieve profielen mogen geen acties meer uitvoeren, ook niet via een open sessie.
  Alleen een geplande, niet-zieke dienst zonder stand-by geeft een leidinggevende dagleiding.
  De eigen uren van leiding blijven direct goedgekeurd.
- Dichte dagen worden ook overgeslagen bij automatisch plannen. Bij accepteren en publiceren
  controleert de app opnieuw of de dag open en de maand nog niet afgesloten is.
  Beschikbaarheid vanaf 00:00 blijft bij opnieuw openen behouden.
- In het medewerkersoverzicht ziet de bedrijfsleider de huidige contracturen en toekomstige wijzigingen met ingangsdatum.
- Besluiten eigenaar 18 december: een contractwijziging gaat standaard in op de eerste van **volgende** maand.
  De vraag naar de ingangsdatum verschijnt pas als contract, contracturen of uren bijhouden verandert.
  Het saldo plus- en minuren blijft zichtbaar na een overstap naar oproep of zonder uren.
  Een melding over een dichte dag noemt de dag en de medewerker.

### Afsluitversies (plan livegang stap 2, 20 december 2026)

- Besluit eigenaar: bij afsluiten legt de app de hele maandadministratie vast. Dat is een bewuste uitzondering op
  werkregel 2, want een afgesloten loonmaand is een vastgelegd feit.
- Nieuwe lijst `monthVersions`: per afsluiting maand, versie (1, 2, ...), door, op, reden (bij versie 2 en verder:
  de reden van het laatste heropenen), per medewerker de gegevens voor de export (personeelsnummer, namen,
  contract, uren, ziek, wachtdagen, verlof, bijzonder verlof, dicht doorbetaald, onbetaald, overuren, norm,
  verschil, saldo begin en eind, vakantiedagen begin en eind), de goedgekeurde diensten en de diensten die bewust
  niet meetellen. Een versie verandert nooit meer. Nieuw veld `version` bij `closedMonths`.
- Export en saldo van een afgesloten maand komen uit de versie, niet uit een nieuwe berekening. Een latere
  wijziging van naam, personeelsnummer, contract of rekenregel verandert ze dus niet.
- Heropenen houdt de versie bewaard. Opnieuw afsluiten maakt de volgende versie. De uitgebreide export heeft dan
  een tabblad "Verschil met V1" (wat per medewerker anders is). Het maandoverzicht toont de versie en de reden.
- De gedeelde versie geeft een medewerker alleen de eigen regels van een versie, zonder reden en zonder afsluiter
  (21 december: de reden is vrije tekst die over anderen kan gaan).
- Het tabblad "Verschil met V1" vergelijkt alles wat in de exports staat: personeelsnummer, namen, contract,
  contracturen, alle uren, saldo begin en eind, en vakantiedagen begin en eind (21 december).
- **Correctie van een eerdere maand terwijl een latere al is afgesloten** (21 december). Het saldo nu is juist; het
  vastgelegde eindsaldo van de latere maand blijft zoals het was. Het verschil wordt niet nog eens geboekt (dan
  telt het dubbel), maar wel gemeld: op de gecorrigeerde maand, in de Maandcheck van de open maanden erna (met
  namen en het verschil) en in de correctiemail (alleen het aantal). Functie `saldoGaps` in `model.js`. Sluit de
  eerstvolgende maand af, dan verdwijnt de melding, want die afsluiting heeft het juiste saldo.
- Oudere gegevens met een afgesloten maand zonder versie krijgen bij het laden alsnog versie 1.
- Ook de tabel in het maandoverzicht komt bij een afgesloten maand uit de versie. Daaronder staan Afgesloten en
  Exports, en onderaan "Niet meegeteld" (de diensten die bij afsluiten bewust niet meetelden, zonder knoppen).
- Het tabblad Exportinformatie in beide Excel-bestanden vermeldt maand, status, versie, afgesloten door, afgesloten
  op en bij een correctie de reden.

### Weekoverzicht en maandcheck (plan livegang stap 3, 20 december 2026)

- De bedrijfsleider ziet op Vandaag het **Weekoverzicht** van vorige week (maandag tot en met zondag): ingepland
  (geplande diensten met de pauze volgens de regel), gewerkt en goedgekeurd, het verschil, uren die ontbreken, te
  beoordelen, aanpassing gevraagd, ziek zonder besluit (tot en met die week) en open aanvragen. Bovenaan "Actie nodig: X punten" of "Alles in orde, je hoeft
  niets te doen". Alleen wie uren bijhoudt, geen stand-by. Functie `weekOverview` in `model.js`.
  Staat er uit een eerdere week (in een open maand) nog iets open, dan telt dat mee als "Nog open uit eerdere
  weken". Anders zou er "Alles in orde" staan terwijl er nog werk ligt.
- **Opvallend** (besluit eigenaar 20 december): gewerkte tijden die meer dan 1 uur afwijken van het rooster, niet
  ingeplande diensten, en het aantal medewerkers dat in die maand vaker dan 2 keer ziek is (zonder namen).
- In het Maandoverzicht staat bij een open maand de **Maandcheck**: wat het afsluiten nog tegenhoudt (ontbreekt,
  te beoordelen, aanpassing gevraagd, ziek zonder besluit, problemen met personeelsnummers of overlappende uren).
  Functie `monthCheck`; het afsluiten gebruikt dezelfde controles. Is alles bijgewerkt maar de maand nog niet om,
  dan staat er "Alle registraties zijn bijgewerkt. Je kunt deze maand vanaf <laatste dag> afsluiten." Geen
  emoji's of iconen in deze teksten: strak en zakelijk.
- Dezelfde cijfers komen later in de mails aan de bedrijfsleider (ronde 8e en 11).

### Mailteksten (plan livegang stap 2 van de vervolgstappen, 20 december 2026)

- `v2/mails.js` maakt onderwerp, tekst en HTML van de mails aan de bedrijfsleider. Nog niets wordt verstuurd: dat
  doet straks de server (wanneer, naar wie, opnieuw proberen). Het bestand gebruikt alleen `model.js`.
- Weekmail (maandag 08:00): `Monkey Town Uithoorn | Weekoverzicht week N`. Eerst "Actie nodig" of "Alles in orde",
  dan wat er te doen is, dan de uren en Opvallend. Knop Open de app.
- Twee dagen voor het einde: `Actie nodig | Maandafsluiting <maand>` (of "Alles in orde"). Herinnering vanaf de
  1e om 09:00, alleen als de maand nog open is: `Herinnering | Maand <maand> afsluiten`.
- Na afsluiten: `Loonadministratie <maand jaar> | Definitief V1` met aantal medewerkers, totalen, bewust niet
  meegeteld, wie en wanneer, en of de archivering is gecontroleerd. Na een correctie:
  `CORRECTIE loonadministratie <maand jaar> | V2` met de vorige versie, het aantal gewijzigde medewerkers, het
  verschil in totalen, eventueel de saldomelding, en dat deze versie de vorige vervangt. De reden staat niet in de
  mail ("De reden van de correctie staat in de app."), want het is vrije tekst.
- De twee downloadknoppen gaan elk naar hun eigen export: `?maand=2026-11&versie=2&export=loon` of
  `export=uitgebreid`. Na inloggen geeft de app (straks de server) het bestand.
- Geen namen van medewerkers, geen ziektegegevens en geen bijlagen: alleen aantallen en knoppen naar de app.
- Elke mail heeft een vaste sleutel (`week:2026-W47`, `maand-v1:2026-11`...), zodat de server hem nooit twee keer
  verstuurt.

### Gegevensversie (plan livegang 2.4, 20 december 2026)

- Nieuw veld `schemaVersion` in `db` (nu 1, `SCHEMA` in `model.js`). `migrate(db)` vult ontbrekende lijsten aan,
  zet `active` en `phone` bij een persoon, geeft een afgesloten maand zonder afsluitversie alsnog versie 1 en zet
  de gegevensversie. Twee keer omzetten verandert niets.
- `migrate` draait bij elk laden in de browser, straks ook op de server en bij het terugzetten van een back-up.
- Gegevens van een nieuwere versie van de app worden geweigerd ("Vernieuw de pagina").
- Verandert later de opbouw van `db`, dan: `SCHEMA` verhogen en de omzetting in `migrate` zetten, met een test.
  Wat alleen voor de demogegevens is (proefdata aanvullen), blijft in `app.js`.

### Voorbereiding gedeelde versie

De server controleert het sessietoken bij Supabase Auth. Alleen één actief profiel met het bijbehorende
bevestigde e-mailadres geeft toegang. Het veld email uit ronde 8 wordt alleen in de gedeelde versie gebruikt.
De rol komt uit de app. De bedrijfsleider ontvangt de volledige administratie. Medewerkers krijgen hun eigen
gegevens en algemene kalenderinformatie. Leiding krijgt ook het teamrooster en de te beoordelen uren op
eigen leidingdagen. De demo blijft lokaal. Er is nog geen live koppeling of keuze van database-indeling.
Het opslaan controleert de versie van het geopende scherm. Bij een conflict vernieuwt de gebruiker
eerst de pagina. De echte opslag moet vergelijken en schrijven in één transactie.
Zie server/session.js en tests/server.test.mjs voor de proef met twee gelijktijdige acties.

### Demo december (21 december 2026)

- De app laadt de demo `demoDecember()` uit `v2/pilot.js` (opslagnaam `monkeytown-demo-dec2026`). Dezelfde
  nepmedewerkers en vaste roosters, vanaf 2 november tot en met 31 december. Eva heeft in de demo 18 contracturen
  (2 vaste dagen).
- November is afgesloten (versie 1, op 1 december), met één niet ingevulde dienst die bewust niet meetelde.
- December tot en met 20 december: bijna alles goedgekeurd. Open: 3 uren te beoordelen, 1 keer aanpassing gevraagd,
  2 diensten zonder uren, 1 ziekmelding zonder besluit (Iris, 10 december) en 1 doorbetaald (Sylvia, 2 december).
  Verlof: Elise op 24 december goedgekeurd, Sylvia vraagt 30 december aan. Vanaf 21 december alleen rooster.
- `pilotRoster()` (de novemberset) blijft voor de tests.
