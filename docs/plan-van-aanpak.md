# Plan van aanpak

Interactieve webapplicatie en CMS bij de tentoonstelling ‘Ontmoet de Oudegracht’

| | |
| --- | --- |
| Opdrachtgever | Het Utrechts Archief (HUA), contactpersoon Ellen Blom, educator |
| Opdrachtnemer | Team Oeteldonk: Tom Tiedemann (klas 3WDV1), werkt zelfstandig |
| Opleiding en module | GLU Webdevelopment, module 10.1 Het Utrechts Archief |
| Git-repository | https://github.com/TomsProgramming/10.1-Module-Het-Utrechts--Archief- |
| Planning | https://trello.com/b/PBKOK9iQ/101-ontmoet-de-oudegracht-team-oeteldonk |
| Gebaseerd op | Debriefing 1.0, technisch ontwerp 1.0 en offerte OD-2026-001 (20 november 2026) |
| Datum | 4 december 2026 |
| Versie | 1.0 |

## 1. Inleiding

### 1.1 De opdracht

Het Utrechts Archief heeft een filmopname uit 1929, gemaakt vanaf een boot die over de Oudegracht vaart. Ik maak een interactieve webapplicatie waarin bezoekers met die film meevaren. Naast de film loopt een kaart mee die laat zien waar de boot is. Bij de bruggen, werven en markten verschijnen tekst en beelden uit het archief. Tikt een bezoeker een punt op de kaart aan, dan springt de film naar die plek.

Bij de webapplicatie hoort een CMS. Daarmee beheren medewerkers van Het Utrechts Archief zelf de locaties, teksten, beelden, de route en de geluiden, zonder technische kennis.

### 1.2 Achtergrond

In 2027 bestaat de Oudegracht 900 jaar. Daarom opent Het Utrechts Archief in maart 2027 de tijdelijke tentoonstelling ‘Ontmoet de Oudegracht’. De webapplicatie draait daar op een groot digibord met touch. Het Utrechts Archief is een overheidsinstelling, dus de applicatie moet toegankelijk zijn voor iedereen (WCAG 2.1 AA).

### 1.3 Doelstelling

Het Utrechts Archief wil bezoekers laten zien hoe de Oudegracht er in 1929 uitzag en welke geschiedenis bij de plekken langs de route hoort. De film en de archiefbronnen versterken elkaar. Het scherm moet ook zonder bediening de aandacht trekken, en de medewerkers moeten de inhoud zelf kunnen aanvullen.

## 2. Doelgroep

**Bezoekers van de tentoonstelling.** Families: kinderen en volwassenen van verschillende leeftijden en achtergronden, die samen voor het scherm staan. Dat betekent voor het ontwerp:

- korte, begrijpelijke teksten en veel beeld;
- grote knoppen die je zonder uitleg kunt bedienen, en geen hover;
- een indeling die je ook op een paar meter afstand kunt lezen;
- een duidelijke start en automatisch terug naar het begin als iemand wegloopt.

**Medewerkers van Het Utrechts Archief.** Zij gebruiken het CMS. Ze hebben geen technische kennis. Het CMS gebruikt daarom gewone taal, waarschuwt bij fouten direct bij het veld en laat zien wat er nog ontbreekt.

## 3. Projectdoelen en randvoorwaarden

### 3.1 Projectdoelen (SMART)

| Nr | Doel | Meetbaar door | Klaar op |
| --- | --- | --- | --- |
| D1 | Alle 8 locaties uit het bronmateriaal (1, 1a, 1b, 1c, 2, 2a, 3 en 5) staan in de webapp, gekoppeld aan het juiste moment in de film en de juiste plek op de kaart. | Testgevallen T03 en T04 | Vr 27 november |
| D2 | Het CMS werkt: een medewerker kan locaties, beelden, de route, geluiden en instellingen beheren. | Feature-tests en testgeval T17 | Vr 27 november |
| D3 | Een tester zonder technische kennis voegt zonder hulp binnen 10 minuten een locatie toe. | Usabilitytest, testgeval T25 | Vr 4 december |
| D4 | De webapp voldoet aan WCAG 2.1 AA: axe vindt geen ernstige fouten en Lighthouse-toegankelijkheid is 95 of hoger. | Testgeval T13 | Vr 4 december |
| D5 | De applicatie start op een schone computer met één Docker-commando. | Testgeval T26 | Vr 4 december |
| D6 | Het werk blijft binnen de 40 uur uit de offerte. | Uren op de Trello-kaarten | Vr 4 december |

### 3.2 Randvoorwaarden

- **Tijd:** maximaal 40 uur (offerte OD-2026-001), verdeeld over vier weken lestijd.
- **Techniek:** webtechniek, de keuze is vrij. Ik gebruik Laravel 13, Inertia v3, React 19, MySQL 8.4 en Leaflet, opgeleverd in Docker (technisch ontwerp, hoofdstuk 5).
- **Apparaat:** groot digibord met touch, liggend. De app moet ook werken op een iPad en andere verhoudingen. Geen mouseover.
- **Toegankelijkheid:** WCAG 2.1 niveau AA.
- **Huisstijl:** kleuren, lettertype en logo van Het Utrechts Archief.
- **Inhoud:** de teksten, beelden en de film komen van Het Utrechts Archief. Ik schrijf geen historische teksten.
- **Openbaar scherm:** bezoekers mogen niet van de app weg kunnen navigeren en de app moet altijd in een bruikbare toestand terugkomen.

## 4. Eisen en wensen

De volledige lijst staat in hoofdstuk 6 van de debriefing, ingedeeld met MoSCoW. Een samenvatting:

**Eisen (must have)**

- De film uit 1929 is de basis en staat groot in beeld.
- Een kaart loopt live met de boot mee.
- Bij punten langs de route verschijnt automatisch informatie met maximaal drie archiefbeelden.
- Punten op de kaart zijn aan te tikken; de film springt dan naar dat punt.
- Alle locaties uit het bronmateriaal zitten erin.
- Geschikt voor een groot touchscreen, responsive en toegankelijk volgens WCAG 2.1 AA.
- Een intro-pop-up bij de start en een weergave die ook zonder bediening aantrekkelijk is.
- Het logo van HUA en een colofon met informatie over HUA, de app en de maker.
- Vormgeving volgens de huisstijl van HUA.
- Een gebruiksvriendelijk CMS voor medewerkers zonder technische kennis.

**Wensen (should have)**

- Geluiden (geen muziek) met een duidelijke geluidsknop.
- Eigen knoppen om de film te bedienen.
- Inzoomen op archiefbeelden en de kaart.
- Functionele animaties, zoals een bootje dat over de kaart vaart.
- Automatisch terug naar het begin na een tijd zonder aanraking.

**Als er tijd over is (could have, meerwerk volgens de offerte)**

- Taalkeuze Nederlands en Engels.
- Google Maps in 3D.
- Een quiz of spelelement.

## 5. Projectaanpak en werkmethode

### 5.1 Fasering

| Fase | Wat | Resultaat |
| --- | --- | --- |
| 1. Voorbereiding | Kick-off, film bekijken, toelichting door Ellen Blom, teamnaam en repository | Teamnaam, repository, eerste ideeën |
| 2. Analyse en ontwerp | Briefing en bronmateriaal uitwerken, open vragen opstellen, techniek kiezen | Debriefing, technisch ontwerp, offerte, plan van aanpak, Trello-board |
| 3. Bouwen | Database, CMS en webapp bouwen, bronmateriaal invoeren | Werkende webapp en CMS met alle locaties |
| 4. Testen en verbeteren | Testgevallen uit het technisch ontwerp, toegankelijkheid, usabilitytest | Testrapport, verbeterde app |
| 5. Oplevering | Docker, README en handleiding, demovideo, presentatie | Opgeleverd product en eindpresentatie |

### 5.2 Werkmethode: SCRUM voor één persoon

Ik werk volgens SCRUM, aangepast aan een team van één.

| Onderdeel | Zo pas ik het toe |
| --- | --- |
| Product backlog | Het Trello-board. Elke kaart is een taak met een label, een deadline en de geschatte tijd. Opties en extra's staan in de lijst ‘Backlog (opties en extra)’. |
| Sprints | Sprints van één week, van maandag tot en met vrijdag. |
| Sprint planning | Op maandag kies ik de kaarten voor die week en zet ik ze op volgorde van deadline in ‘Te doen’. |
| Stand-up | Aan het begin van elke les een korte check van drie vragen: wat heb ik gedaan, wat ga ik doen, wat houdt me tegen? Wat me tegenhoudt en van HUA afhangt, gaat naar de lijst ‘Wachten op HUA’. |
| Voortgang bijhouden | Kaarten gaan van ‘Te doen’ via ‘Bezig’ en ‘Testen’ naar ‘Klaar’. Elke dag dat ik werk, commit en push ik naar GitHub. |
| Sprint review | Op vrijdag bekijk ik wat werkt en laat ik dat waar mogelijk aan de docent zien. |
| Retrospective | Op vrijdag noteer ik wat goed ging en wat beter kan in het logboek, en pas ik de planning voor de volgende week aan. |
| Definition of done | De functie werkt op digibordformaat en op een iPad, de automatische tests slagen, en de kaart staat in ‘Klaar’. |

## 6. Planning

De actuele planning staat op het [Trello-board](https://trello.com/b/PBKOK9iQ/101-ontmoet-de-oudegracht-team-oeteldonk). De uitleg van het board en de urenverdeling staan in [planning.md](planning.md).

### 6.1 Sprints

| Sprint | Week | Periode | Sprintdoel | Belangrijkste taken |
| --- | --- | --- | --- | --- |
| 0 | 1 | 9–13 november | Opdracht begrijpen | Kick-off, film bekijken, toelichting Ellen Blom (wo 11 nov), teamnaam en repository |
| 1 | 2 | 16–20 november | Analyse en ontwerp klaar | Debriefing, offerte, technisch ontwerp, Trello-planning |
| 2 | 3 | 23–27 november | Kern van webapp en CMS werkt | Plan van aanpak, vragen naar HUA, Laravel-project, database, CMS (inloggen, locaties, afbeeldingen, route), videospeler, meelopende kaart, infopaneel |
| 3 | 4 | 30 november – 4 december | Alles af en getest | Intro en colofon, startweergave, geluid, responsive, toegankelijkheid, Docker, testen en testrapport, README, demovideo, presentatie voorbereiden |
| – | 5 | 7–9 december | Presenteren en terugkijken | Eindpresentatie bij HUA (wo 9 dec), evaluatie en reflectie |

### 6.2 Gantt-chart

```mermaid
gantt
    title Ontmoet de Oudegracht – Team Oeteldonk
    dateFormat YYYY-MM-DD
    axisFormat %d %b
    section Voorbereiding
    Kick-off en film bekijken          :done, 2026-11-09, 1d
    Toelichting Ellen Blom             :milestone, done, 2026-11-11, 0d
    Teamnaam en repository             :done, 2026-11-09, 5d
    section Analyse en ontwerp
    Debriefing                         :done, 2026-11-16, 5d
    Offerte en technisch ontwerp       :done, 2026-11-18, 3d
    Trello-planning                    :done, 2026-11-20, 1d
    Plan van aanpak                    :2026-11-23, 1d
    section Bouwen
    Database en CMS                    :2026-11-23, 5d
    Videospeler, kaart en infopaneel   :2026-11-25, 3d
    HUA levert video en teksten        :milestone, 2026-11-27, 0d
    Intro, colofon, startweergave      :2026-11-30, 1d
    Geluid, responsive, toegankelijk   :2026-12-01, 2d
    section Testen en oplevering
    Docker                             :2026-12-02, 1d
    Testen en testrapport              :2026-12-02, 2d
    README, demovideo, presentatie     :2026-12-03, 2d
    Eindpresentatie bij HUA            :milestone, 2026-12-09, 0d
```

### 6.3 Mijlpalen

| Datum | Mijlpaal |
| --- | --- |
| Vr 20 november | Debriefing, offerte, technisch ontwerp en Trello-planning af |
| Ma 23 november | Plan van aanpak af; open vragen en offerte naar Ellen Blom |
| Vr 27 november | HUA levert de film en de ontbrekende teksten aan; CMS en kern van de webapp werken |
| Vr 4 december | Alles af: getest, testrapport, handleiding, demovideo en presentatie |
| Wo 9 december | Eindpresentatie bij Het Utrechts Archief, Hamburgerstraat 28, auditorium (inloop 09:45, start 10:00) |

## 7. Taken en rollen

### 7.1 Rollen

Ik werk zelfstandig, dus ik vervul alle rollen.

| Rol | Wie | Taken |
| --- | --- | --- |
| Product owner | Tom | Eisen en wensen bewaken, prioriteiten bepalen (MoSCoW), contact met HUA via de docent |
| SCRUM-master | Tom | Planning en Trello-board bijhouden, obstakels oplossen, stand-ups en retrospectives |
| Ontwerper | Tom | Gebruikersinterface in de huisstijl, wireframes, toegankelijkheid |
| Frontend-developer | Tom | Webapp: videospeler, kaart, infopaneel, beeldviewer, geluid, responsive |
| Backend-developer | Tom | Database, CMS, inloggen en rechten, uploads, Docker |
| Tester | Tom | Testgevallen, usabilitytest, testrapport |

### 7.2 Wat ik van anderen nodig heb

| Wie | Wat | Wanneer |
| --- | --- | --- |
| Ellen Blom (HUA) | Antwoorden op de open vragen uit de debriefing | Uiterlijk vr 27 november |
| Ellen Blom (HUA) | De film als MP4-bestand in de hoogste kwaliteit en de ontbrekende teksten (1b, 1c) | Uiterlijk vr 27 november |
| Docent | Doorsturen van vragen en offerte naar HUA, feedback op de documenten | Week 2 en 3 |
| Testers | 3 tot 5 bezoekers van verschillende leeftijden en één persoon zonder technische kennis voor het CMS | Week 4 |

## 8. Risicoanalyse

| Risico | Kans | Impact | Maatregel |
| --- | --- | --- | --- |
| HUA levert de film of teksten te laat of niet aan | Middel | Hoog | Bouwen met de Facebookversie van de film en de teksten uit het bronmateriaal. Alles is later in het CMS te vervangen. Deadline 27 november staat in de offerte. |
| De film is te laag van kwaliteit voor een groot scherm | Middel | Middel | Origineel bestand opvragen (vraag 5 debriefing). In het CMS kan HUA zelf een betere versie uploaden. |
| Film en kaart lopen niet gelijk | Middel | Hoog | De route opslaan als reeks tijd- en kaartpunten die in het CMS aan te passen zijn. Unit tests op de positieberekening. |
| Onduidelijk begin- en eindpunt van de route | Hoog | Middel | Uitgaan van het bronmateriaal (Gaardbrug tot Stadhuisbrug) en navragen (vraag 1). |
| Te weinig tijd: ik werk alleen en heb maximaal 40 uur | Hoog | Hoog | Eerst alle musts, coulds pas als die af zijn. Elke week de planning bijsturen. Opties staan apart in de backlog. |
| Technische problemen met de omgeving (PHP-versie, database, build) | Middel | Middel | Alles in Docker met vaste versies. Automatische tests in GitHub Actions bij elke push. |
| Toegankelijkheid blijkt lastig, bijvoorbeeld bij de stille film of de kaart | Middel | Hoog | Ondertitels en een tekstversie bij de film; alle kaartpunten ook bereikbaar via de tijdlijn en het toetsenbord. Vroeg testen met axe en Lighthouse. |
| Bezoekers laten de app in een tussenstand achter | Hoog | Middel | Na een instelbare tijd zonder aanraking automatisch terug naar de wachtstand. Geen externe links. |
| De opdrachtgever voegt extra eisen toe | Laag | Middel | Wijzigingen zijn meerwerk volgens de offerte en gaan eerst naar de backlog. |
| Uitval van internet of de server in de tentoonstelling | Laag | Hoog | Service worker die de app bewaart; optie om alles op een mini-pc naast het digibord te draaien. |
| Werk kwijt door een kapotte laptop | Laag | Hoog | Elke dag committen en pushen naar GitHub. |

## 9. Test- en opleverplan

### 9.1 Testplan

Het testplan staat in hoofdstuk 9 van het technisch ontwerp. Kort samengevat:

| Soort test | Hoe | Wanneer |
| --- | --- | --- |
| Automatische tests | Pest voor het CMS, inloggen, rechten, validatie en uploads; Vitest voor de route- en tijdberekeningen. Draaien bij elke push in GitHub Actions. | Tijdens het bouwen |
| Codekwaliteit | Pint, PHPStan (level 7), lint en TypeScript | Bij elke push |
| Functionele tests | De testgevallen T01–T26 met de hand doorlopen | Week 4 |
| Apparaten en browsers | Digibord of groot touchscreen, iPad staand en liggend, laptop. Chrome, Edge, Firefox en Safari. | Week 4 |
| Toegankelijkheid | axe, Lighthouse, alleen toetsenbord, contrastcheck | Week 4 |
| Beveiliging | Inloggen omzeilen, rechten per rol, XSS, verkeerde uploads, security-headers | Week 4 |
| Usability | Webapp met 3 tot 5 testers van verschillende leeftijden; CMS met iemand zonder technische kennis | Week 4 |
| Installatie | De app vanaf nul starten met Docker Compose | Week 4 |

De resultaten staan in het [testrapport](testrapport.md).

### 9.2 Oplevering

- **Product:** de broncode in deze repository, met een Dockerfile en `compose.prod.yaml`. Met één commando draait de webapp, het CMS en de database.
- **Documentatie:** de README met installatie-instructies en een handleiding voor het CMS, plus de documenten in `docs/`.
- **Demonstratievideo:** een video van 3 tot 5 minuten waarin ik de webapp en het CMS laat zien.
- **Presentatie:** op woensdag 9 december 2026 presenteer ik de app aan de jury van Het Utrechts Archief, met een live demo. Ik laat ook zien hoe een medewerker in het CMS een locatie toevoegt.
- **Na de oplevering:** onderhoud valt buiten de opdracht. Met de README en de handleiding kan Het Utrechts Archief de app zelf installeren, bijwerken en een back-up terugzetten.
