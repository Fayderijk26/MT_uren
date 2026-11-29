# V3: plan om te bespreken (nog niet besloten, nog niet gebouwd)

Stand 29 november. Dit is een **gespreksplan**. Niets hiervan is besloten.
Eerst bespreken we de vragen in hoofdstuk 6. Daarna maken we er een spec van, net als bij V2.

## 1. Waarom een V3
- V2 werkt, maar beschikbaarheid en vrij vragen zijn te ingewikkeld geworden.
  Een medewerker kent nu veel begrippen: vaste werkdagen, om de week, extra beschikbaar,
  niet beschikbaar, vrij vragen, andere tijden aanvragen, een andere dag aanbieden en tegenvoorstellen.
- In V3 is er per dag **één vraag**: kan je wel of kan je niet? De app bepaalt zelf of daar akkoord voor nodig is.
- Nieuw in V3: vakantie (vakantieweken en vakantie aanvragen) en een **bord met open diensten**.

## 2. Wat blijft zoals in V2
Dit werkt goed en nemen we over (regels uit `v2/model.js`, met de tests):
- Uren invullen, goedkeuren, aanpassen vragen, heropenen, Alles goedkeuren.
- Dagleiding die de app uitrekent.
- Ziek melden, wachtdag en doorbetalen.
- Maandoverzicht, norm, maand afsluiten, export.
- Dagen dicht en aangepaste openingstijden.
- Weekly bij publiceren.
- Rooster maken als concept en per week publiceren.
- Werkplekken vloer en keuken. Uren bijhouden ja/nee.

## 3. Het idee
### 3a. Werkschema bij het aanmaken van een medewerker
- De bedrijfsleider vult bij een nieuwe medewerker een **werkschema** in: welke dagen, van … tot …, geldig vanaf.
- **Met contract:** de vaste werkdagen. Op die dagen werk je, tenzij je vrij hebt.
- **0-uren:** de vaste dag(en). Bijvoorbeeld Isis: elke zaterdag.
- Het werkschema wijzigen doet de bedrijfsleider, vanaf een datum (zoals in V2 ronde 13).
- Er is **geen aparte pagina** meer om vaste beschikbaarheid in te vullen.

### 3b. Mijn maand: één pagina voor rooster, beschikbaarheid en vrij
Elke medewerker ziet standaard een maandkalender met het eigen rooster. Elke dag heeft één kleur en één regel:

| Dag | Wat je ziet |
|---|---|
| Dag uit je werkschema, nog niet ingepland | groen · **Beschikbaar** 08:30–18:00 |
| Ingepland | **Ingepland** 10:00–17:00 (vervangt het groen) |
| Extra beschikbaar opgegeven | lichtgroen · **Extra beschikbaar** vanaf 11:00 |
| Niet beschikbaar | grijs · **Niet beschikbaar** |
| Vrij gevraagd | geel · **Vrij gevraagd · wacht op akkoord** |
| Vrij (goedgekeurd) | **Vrij** |
| Vakantieweek (0-uren) | groen gestreept · **Vakantieweek: beschikbaar** |
| Dicht | lichtrood · **Dicht** |
| Ziek | **Ziek** |
| Overige dagen | leeg |

Tik je op een dag, dan komt er één venster. Wat erin staat hangt af van de dag:

- **Lege dag:** knop **Ik kan deze dag werken** (hele dag, of vanaf … tot …). Er is geen akkoord nodig.
- **Groene dag (werkschema), of een ingeplande dag:** knop **Ik kan toch niet**. Daarna kies je:
  - **Hele dag niet**, of
  - **Een deel van de dag niet**: dan vul je vanaf … tot … in.
  - De app bepaalt of dit een **vrij-aanvraag** wordt (met akkoord van de bedrijfsleider) of gewoon
    **niet beschikbaar**. Dat hangt af van de regels in hoofdstuk 6, vraag 1.
- **Vakantie of meerdere dagen:** bovenaan de maand een aparte knop **Vakantie aanvragen**, van … tot ….
  Dat is altijd een aanvraag. Zo blijft het venster per dag klein.

### 3c. Bord met open diensten
- Eva zet een dienst op het **bord**: datum, tijden, werkplek en eventueel "feestjes".
- Medewerkers zien het bord en tikken **Ik wil deze dienst**.
- Daarna wordt de dienst ingepland: of meteen, of nadat Eva iemand kiest (vraag 4).
- Op het bord zie je alleen diensten die je kunt doen: de juiste werkplek, en niet op een dag dat je al werkt of vrij bent.
- Dit kan de **voorstellen** van V2 grotendeels vervangen. Een voorstel is dan een open dienst die aan één persoon gericht is (vraag 6).
- Later eventueel: je eigen dienst op het bord zetten om te ruilen (vraag 5).

### 3d. Vakantieweken
- De bedrijfsleider zet vakantieweken in de app.
- Voor 0-uren betekent niets opgegeven dan **beschikbaar**. Je mag maximaal 2 à 3 dagen **Ik kan niet** opgeven.
  Meer vrij gaat via **Vakantie aanvragen**, 21 dagen van tevoren.
- Een maand van tevoren komt er een herinnering op Vandaag (en later als melding).

## 4. Pagina's in V3 (voorstel)
- **Medewerker:** Vandaag · Mijn maand · Bord · Uren.
- **Leiding:** hetzelfde, plus op dagleidingdagen: wie werkt er, uren goedkeuren.
- **Bedrijfsleider:** Vandaag · Rooster (team) · Bord · Aanvragen · Uren · Medewerkers · Maand.

## 5. Technisch (advies)
- V3 bouwen we **meteen op de echte database met login** (zoals ronde 8 van V2). Dan hoeven we niet twee keer over.
- Een nieuwe map `v3/`. V2 blijft online en ongewijzigd tot V3 klaar is.
- We nemen de regels en tests uit V2 over voor alles uit hoofdstuk 2. Alleen beschikbaarheid, vrij en voorstellen zijn nieuw.
- Dezelfde regels als nu: test eerst, Nederlandse scenario-tests, geen echte gegevens in de repository.

## 6. Vragen om te bespreken
1. **"Ik kan toch niet" op een dag uit het werkschema.** Wanneer is dat een vrij-aanvraag en wanneer gewoon niet beschikbaar?
   Voorstel:
   - Met contract: altijd een vrij-aanvraag (het kost verlofuren).
   - 0-uren: niet beschikbaar zonder akkoord, als het minstens 21 dagen vooruit is en je nog niet bent ingepland. Anders een aanvraag.
2. **Vakantie aanvragen:** een aparte knop bovenaan Mijn maand (voorstel), of een vinkje in het venster van een dag?
3. **Om de week** (bijvoorbeeld elke andere zaterdag): moet dat in het werkschema kunnen, of laten we het weg?
4. **Bord:** wie het eerst tikt krijgt de dienst, of melden mensen zich aan en kiest Eva? Of per dienst te kiezen?
5. **Ruilen:** mag een medewerker de eigen dienst op het bord zetten (Eva keurt de ruil goed)? Meteen, of later?
6. **Voorstellen:** mag een voorstel aan één persoon voortaan een gerichte bordienst zijn (Ja / Nee, zonder andere tijden)?
7. **Eva plant buiten iemands beschikbaarheid:** mag dat nog? Of moet ze de dienst dan op het bord zetten?
8. **Lege dagen bij 0-uren:** leeg laten (voorstel), of "niet beschikbaar" tonen?
9. **Feestjes en toiletlijst** (V2 rondes 16 en 17): horen die in de eerste versie van V3, of erna?
10. **Volgorde:** eerst de database en login, daarna Mijn maand en het bord? Of eerst een klikbare demo van Mijn maand om te testen met collega's?
