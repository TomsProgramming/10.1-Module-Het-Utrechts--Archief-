# Testrapport

Interactieve webapplicatie en CMS ‘Ontmoet de Oudegracht’

| | |
| --- | --- |
| Opdrachtgever | Het Utrechts Archief (HUA), Ellen Blom |
| Opdrachtnemer | Team Oeteldonk: Tom Tiedemann (klas 3WDV1) |
| Testplan | Technisch ontwerp, hoofdstuk 9 (testgevallen T01–T26) |
| Geteste versie | Commit `6c99eb0` op branch `webapp-en-cms`. T06 is opnieuw getest na de oplossing van B1, in de commit na `6c99eb0`. B3, B4 en T15 (versie 1.3) zijn getest op branch `focus-en-inlogmelding`, vanaf `1b798f9`. |
| Testdatum | 4 december 2026 |
| Uitgevoerd door | Tom Tiedemann, met hulp van Claude Code (AI-assistent) voor het doorlopen en vastleggen van de tests |
| Versie | 1.3 (B3 en B4 opgelost, T15 opnieuw getest en Vitest toegevoegd aan `composer ci:check`). Versie 1.2: B1 opgelost en T06 opnieuw getest; B7 en B8 gevonden bij het opnemen van de demovideo en opgelost. |

## 1. Samenvatting

- **Automatische tests:** alles geslaagd. 86 Pest-tests (310 controles) en 22 Vitest-tests slagen. Pint, PHPStan (level 7), lint, formattering en TypeScript geven geen fouten.
- **Testgevallen T01–T26:** 16 geslaagd, 6 gedeeltelijk getest of geslaagd met een opmerking, 0 mislukt en 4 nog niet uitgevoerd.
- **Belangrijkste fout opgelost:** de knop ‘Vorige plek’ bleef altijd uitgeschakeld (B1). Dat is opgelost en T06 is opnieuw getest en geslaagd.
- **Gevonden bij het opnemen van de demovideo en opgelost:** sommige knoppen verloren hun lettergrootte of tekstkleur (B7), en na het verwijderen van een locatie bleef haar naam in het kruimelpad van het CMS staan (B8).
- **Opgelost in versie 1.3:** de focus gaat na een pop-up weer terug naar de knop die hem opende (B3), en na 5 foute inlogpogingen ziet de medewerker een Nederlandse melding bij het formulier in plaats van een Engelse foutpagina (B4).
- **Nog open:** de kaartpunten overlappen in de weergave ‘Hele route’ (B2).
- **Nog niet getest:** echt digibord en echte iPad, Safari en Firefox, de usabilitytest met bezoekers en een CMS-gebruiker, offline werken en de duurtest van 8 uur. Zie hoofdstuk 7.

## 2. Testomgeving

| Onderdeel | Gebruikt |
| --- | --- |
| Server | Docker Desktop 29.9.3 op Windows 11. Een **schone installatie**: een apart Compose-project (`oudegracht-schoon`) met lege volumes op poort 8090, gebouwd met `docker compose -f compose.prod.yaml up -d --build`. |
| Startinhoud | De seeder: 8 locaties uit het bronmateriaal, 22 routepunten, 17 archiefbeelden, geen geluiden. |
| Browser | Chromium 156 (de ingebouwde browser van de Claude-desktopapp), met muis en toetsenbord. |
| Schermformaten | Geëmuleerd: 3840 × 2160 (4K-digibord), 1920 × 1080 (digibord), 1180 × 820 (iPad liggend), 820 × 1180 (iPad staand). Het CMS op 1024 × 768. |
| Automatische tests | GitHub Actions (Ubuntu, PHP 8.4, Node 24): `composer ci:check` (lint, formattering, TypeScript, Vitest, Pint, PHPStan en Pest). |
| Niet beschikbaar | Echt digibord, echte iPad, Safari, Firefox, axe DevTools, Lighthouse, NVDA. |

Testdata (een testlocatie, een testafbeelding en een testredacteur) heb ik alleen in deze schone testinstallatie aangemaakt. Die installatie is na het testen verwijderd.

## 3. Automatische tests

| Controle | Commando | Resultaat |
| --- | --- | --- |
| Feature- en unit-tests backend (Pest) | `php artisan test` | **Geslaagd:** 86 geslaagd, 2 overgeslagen, 310 controles |
| Unit-tests frontend (Vitest): route, tijd, locaties | `npm test` | **Geslaagd:** 4 bestanden, 22 tests (2 voor B1, 2 voor B7) |
| PHP-stijl (Pint) | `vendor/bin/pint --test` | **Geslaagd:** 97 bestanden |
| Statische analyse (PHPStan, level 7) | `vendor/bin/phpstan analyse` | **Geslaagd:** geen fouten |
| Lint en formattering (vite-plus) | `npm run check` | **Geslaagd:** 103 bestanden goed opgemaakt, geen waarschuwingen in 94 bestanden |
| TypeScript | `npm run types:check` | **Geslaagd:** geen fouten |

De Pest-tests en de codecontroles draaien bij elke push en pull request in GitHub Actions (workflow `tests`, laatste run geslaagd op 4 december 2026). In versie 1.2 zaten de Vitest-tests nog niet in die workflow. Sinds versie 1.3 draait `composer ci:check` ook `npm test`, zodat ook de Vitest-tests bij elke push meedraaien.

Na de oplossing van B1 heb ik Vitest, `npm run check` en TypeScript opnieuw gedraaid. `npm run check` en TypeScript draaiden in een Node 24-container na een schone `npm ci`, omdat lokaal een paar pakketten ontbraken. Alles slaagt. De PHP-controles heb ik niet opnieuw gedraaid, omdat de oplossing alleen frontendcode raakt.

Na de oplossing van B3 en B4 (versie 1.3) heb ik alles opnieuw gedraaid in de toolchain-container, na een schone `npm ci`: 86 Pest-tests (2 overgeslagen, 310 controles), Pint, PHPStan, `npm run check`, TypeScript en 22 Vitest-tests. Alles slaagt.

## 4. Testgevallen

**Legenda:** ✅ geslaagd · ⚠️ gedeeltelijk getest of geslaagd met een opmerking · ❌ mislukt · ⏳ nog niet uitgevoerd

| ID | Testgeval | Verwacht resultaat | Resultaat | Toelichting |
| --- | --- | --- | --- | --- |
| T01 | Webapp starten zonder aanraking | De film speelt gedempt af, de boot beweegt over de kaart en de infopanelen wisselen | ✅ | De film speelt gedempt en in een lus. De boot verschuift over de kaart en de kaart schuift mee. Het infopaneel wisselde vanzelf van 1 naar 1a, 1b en 1c. De melding ‘Tik om te beginnen’ staat in beeld. |
| T02 | Eerste aanraking | De intro-pop-up verschijnt; na sluiten is de app bedienbaar en speelt geluid af (volgens de instelling) | ✅ | De pop-up ‘Vaar mee door 1929’ met uitleg verschijnt. Na ‘Start de vaartocht’ begint de film bij 0:00 en is alles bedienbaar. Geluid staat standaard uit, volgens de instelling. |
| T03 | Kaart loopt mee | Op 5 willekeurige momenten staat de boot op de goede plek ten opzichte van de bruggen in de film | ✅ | Berekend uit de route: tijdens het tijdvak van elke locatie komt de boot binnen 13 m van het kaartpunt; bij de Gaardbrug (1) is dat 27 m. Met het oog gecontroleerd op 1:44 (Maartensbrug) en 2:08 (Kalisbrug): de film vaart onder de brug door en de boot staat op het kaartpunt van die brug. |
| T04 | Locatie verschijnt | Bij de starttijd van de Maartensbrug toont het paneel naam, tekst en afbeeldingen | ✅ | Op 1:24 toont het paneel ‘2 De Maartensbrug’ met tekst en 3 archiefbeelden. De aria-live-melding zegt ‘Nu in beeld: 2, De Maartensbrug’. |
| T05 | Punt op de kaart aantikken | Tikken op de Kalisbrug zet de film op de starttijd van die locatie | ⚠️ | Als de kaart de boot volgt: tikken op 3 zet de film op 1:57 en het paneel op de Kalisbrug. **Maar** in de weergave ‘Hele route’ op 1920 × 1080 liggen de punten over elkaar heen, en een tik op de Kalisbrug opende de Vismarkt (B2). |
| T06 | Videobediening met touch | Pauze, 10 seconden terug of vooruit, vorige en volgende werken met één tik | ✅ | Afspelen, pauzeren, 10 s terug, 10 s vooruit en ‘Volgende plek’ werken met één klik. De knoppen zijn 69 px hoog op 1920 × 1080. **Eerste test mislukt:** ‘Vorige plek’ bleef altijd uitgeschakeld (B1). **Hertest na de oplossing:** in de eerste 3 s van de film staat ‘Vorige plek’ uit en daarna gaat hij vanzelf aan. 8 s in de Maartensbrug gaat hij terug naar het begin daarvan (1:24); 1,5 s erin gaat hij naar de vorige plek (1:08). In de laatste plek staat ‘Volgende plek’ uit. |
| T07 | Beeld inzoomen | De viewer opent; inzoomen met twee vingers en met plus en min werkt; sluiten werkt | ⚠️ | De viewer opent schermvullend met bijschrift en bron. Twee keer plus vergroot 2,25 keer, min verkleint weer. ‘Volgend beeld’ en ‘Sluiten’ werken. Inzoomen met twee vingers kon ik zonder touchscreen niet testen. |
| T08 | Geluid | Het geluid van een locatie start en faadt in; de geluidsknop zet alle geluid uit | ⚠️ | De geluidsknop wisselt tussen ‘Geluid aan’ en ‘Geluid uit’. In de startinhoud heeft geen enkele locatie een geluid, dus het in- en uitfaden per locatie kon ik niet testen. Of het kabbelende water te horen is, moet nog met speakers worden gecontroleerd. |
| T09 | Colofon | De knop Info toont informatie over HUA, de applicatie en de maker | ✅ | Het colofon toont informatie over HUA, de tentoonstelling, de bronnen (film, beelden, kaart) en de maker. |
| T10 | Terug naar het begin | Na 90 seconden zonder aanraking: pop-ups dicht, geluid uit, startweergave | ✅ | Met het colofon open en het geluid aan 96 s gewacht: het colofon was dicht, het geluid uit, de startweergave terug en de film opnieuw begonnen. |
| T11 | Zonder muis | Alle functies werken op een iPad; niets hangt af van hover | ⚠️ | In de code van de webapp hangt niets af van hover. Op de geëmuleerde iPad-formaten is alles bereikbaar met tikken; de knoppen zijn daar 52 px hoog. Nog testen op een echte iPad. |
| T12 | Toetsenbord | Alle knoppen zijn met Tab bereikbaar, de focus is zichtbaar en Esc sluit pop-ups | ⚠️ | De tabvolgorde is logisch en elke knop heeft een blauwe focusrand van 4 px (ook de kaartpunten). In pop-ups blijft de focus binnen de pop-up en Esc sluit hem. Spatie speelt af of pauzeert, de pijltjes spoelen 10 s. **Maar** na het sluiten van een pop-up springt de focus naar het begin van de pagina in plaats van terug naar de knop (B3). B3 is in versie 1.3 opgelost in de code; met het toetsenbord nog opnieuw testen. |
| T13 | Automatische toegankelijkheidscheck | axe vindt geen ernstige fouten; Lighthouse-toegankelijkheid 95 of hoger | ⏳ | axe en Lighthouse waren niet beschikbaar. Wel handmatig gecontroleerd: `lang="nl"`, alle afbeeldingen hebben een alt-tekst, alle knoppen hebben een naam, één h1 en logische koppen, landmarks aanwezig. axe en Lighthouse moeten nog in Chrome worden gedraaid. |
| T14 | Responsive | De layout klopt op 3840 × 2160, 1920 × 1080 en een iPad staand en liggend | ✅ | Op alle vier de formaten past alles zonder scrollbalk. Op 4K schaalt alles mee (bedieningsknoppen 138 px). Op de iPad staand staat de video boven, daaronder de kaart, en schuift het infopaneel van onderen omhoog. Op de iPad liggend staan video en kaart naast elkaar. |
| T15 | Inloggen in het CMS | Goede gegevens geven het dashboard; een fout wachtwoord geeft een melding; na 5 pogingen tijdelijk geblokkeerd | ✅ | Goede gegevens geven het dashboard. Een fout wachtwoord geeft ‘Dit e-mailadres en wachtwoord horen niet bij elkaar.’ Na 5 foute pogingen is inloggen 60 s geblokkeerd (HTTP 429). **Maar** de medewerker ziet dan een Engelse foutpagina ‘Too Many Requests’ in plaats van een Nederlandse melding (B4). Opnieuw getest na de oplossing van B4 (versie 1.3): na 5 foute pogingen gaat de medewerker terug naar het formulier met ‘Te veel inlogpogingen. Probeer het over … seconden opnieuw.’ en het ingevulde e-mailadres. Ook met het goede wachtwoord blijft inloggen dan geblokkeerd (twee feature-tests). |
| T16 | Toegang en rollen | Zonder login word je naar de inlogpagina gestuurd; een redacteur kan geen gebruikers beheren | ✅ | Zonder login stuurt `/beheer` door naar `/login`. Registreren en wachtwoord vergeten bestaan niet (404). Een redacteur opent locaties, route en geluiden, maar krijgt 403 bij instellingen en gebruikers, ook bij een directe POST naar `/beheer/gebruikers`. |
| T17 | Locatie aanmaken met de tijdcode-kiezer | De nieuwe locatie verschijnt op de juiste tijd en plek in de webapp | ✅ | Testlocatie aangemaakt met tijdvak 2:50–2:58 en de knop ‘Positie van de boot bij start’. Het CMS waarschuwde dat het tijdvak overlapt met locatie 5. Na het aanzetten van ‘Zichtbaar in de webapp’ verscheen de locatie op de tijdlijn; op 2:52 toonde het paneel de testlocatie en stond de boot op 11 px van het kaartpunt. |
| T18 | Validatie | Een eindtijd vóór de starttijd geeft een duidelijke melding; een afbeelding zonder alt-tekst wordt niet opgeslagen | ✅ | Eindtijd vóór starttijd: ‘De eindtijd moet later zijn dan de starttijd.’ Zonder alt-tekst kun je ‘Toevoegen’ niet versturen (verplicht veld); de server controleert dit ook (Pest-test). Een wachtwoord van minder dan 12 tekens geeft ‘Wachtwoord moet minimaal 12 tekens lang zijn.’ |
| T19 | Verkeerde upload | Een .php-bestand of een te groot bestand wordt geweigerd met een melding | ✅ | `.php`: ‘Dit bestandstype kan niet. Kies een JPG, PNG of WebP.’ Een `.png` met PHP-code erin: de server weigert met ‘Alleen JPG, PNG en WebP zijn toegestaan.’ Een bestand van 21 MB: ‘Dit bestand is groter dan 20 MB.’ Een echte PNG werd opgeslagen onder een willekeurige naam. |
| T20 | XSS | `<script>` in een tekstveld verschijnt als tekst en wordt niet uitgevoerd | ✅ | `<script>alert(…)</script>` in naam en tekst, en `<img src=x onerror=…>` in de alt-tekst, verschijnen in het CMS, het infopaneel, de tijdlijn en op het kaartpunt als gewone tekst. Er werd niets uitgevoerd en er kwam geen script- of img-element bij. Quotes, `&`, `< >` en tekens als é, ü en ß blijven goed. |
| T21 | Verwijderen en herstellen | Een verwijderde locatie staat in de prullenbak en is te herstellen | ✅ | Na ‘Verwijderen’ vraagt het CMS om bevestiging. De locatie staat daarna in de prullenbak met de datum waarop ze definitief verdwijnt (over 30 dagen). Na ‘Herstellen’ staat ze weer in de webapp, met haar archiefbeeld. |
| T22 | Inhoud verversen | Een wijziging in het CMS staat binnen 5 minuten op het digibord als niemand de app gebruikt | ✅ | De webapp stond in de startweergave en ik heb in een ander tabblad de testlocatie verwijderd. Na precies 300 s vroeg de webapp `/api/tour/versie` en `/api/tour` op, en de locatie verdween van de tijdlijn zonder dat de pagina herlaadde. |
| T23 | Zonder internet | Met het netwerk uit blijft de app draaien met de bewaarde inhoud | ⏳ | Niet te testen in de gebruikte browser: de service worker registreert daar niet (‘An unknown error occurred when fetching the script’), terwijl `/sw.js` wel gewoon laadt (B6). Moet nog in Chrome of Edge. Let op: de service worker bewaart de app, de gegevens en de archiefbeelden, maar niet de video. Zonder verbinding met de server speelt de film dus niet; draait alles op een mini-pc naast het digibord, dan is dat geen probleem. |
| T24 | Duurtest | De app draait 8 uur zonder vastlopen of oplopend geheugengebruik | ⏳ | Nog niet uitgevoerd. |
| T25 | Usability CMS | Een tester zonder technische kennis voegt zonder hulp binnen 10 minuten een locatie toe | ⏳ | Nog niet uitgevoerd; hiervoor is een echte tester nodig. |
| T26 | Installatie met Docker | Op een schone Windows- en Linux-computer start de app met één commando, en na een herstart zijn de gegevens en uploads er nog | ⚠️ | **Windows:** met één commando gebouwd en gestart in 41 s (met Docker-lagen uit een eerdere build in de cache), migraties en startinhoud automatisch, eerste beheerder aangemaakt. Na `docker compose down` en `up -d` was de app na 12 s terug, met de testlocatie en het geüploade beeld (WebP en miniatuur). **Linux:** nog niet getest. |

## 5. Aanvullende controles

Uit de testchecklist van school:

| Controle | Resultaat |
| --- | --- |
| Favicon | ✅ `favicon.ico`, `favicon.svg`, `apple-touch-icon.png` en een webmanifest |
| Title en meta-tags | ✅ Titel ‘Ontmoet de Oudegracht’, meta description, viewport en `lang="nl"` |
| Console | ⚠️ Eén foutmelding: de registratie van de service worker (B6). Verder geen fouten of 404’s. |
| Laadtijd | ✅ Lokaal: eerste beeld na 0,35 s, pagina geladen na 0,11 s, 294 KB overgedragen. Nog te meten op het netwerk van HUA. |
| CMS-adressen afgeschermd | ✅ Alles onder `/beheer` vraagt om inloggen; instellingen en gebruikers alleen voor een beheerder |
| Rechten voor de klant | ✅ Twee rollen: beheerder en redacteur. De eerste beheerder wordt bij de installatie aangemaakt. **Het standaardwachtwoord uit `compose.prod.yaml` moet HUA na de eerste keer inloggen wijzigen.** |
| Formulieren: leeg, verkeerd, rare tekens, quotes, HTML | ✅ Zie T18, T19 en T20 |
| CSRF | ✅ Een verzoek zonder CSRF-token wordt geweigerd (doorgestuurd met een melding dat de pagina verlopen is) |
| Security-headers | ✅ Content-Security-Policy met nonce, X-Frame-Options DENY, X-Content-Type-Options nosniff, Referrer-Policy en Permissions-Policy. HSTS wordt alleen via HTTPS meegestuurd. securityheaders.com kan pas als de app online staat. |
| Privacy en cookies | ✅ Bezoekers vullen niets in en er zijn geen tracking-cookies. De webapp zet alleen een sessie- en een CSRF-cookie; die zijn functioneel, dus een cookiemelding is niet nodig. |
| Testdata verwijderd | ✅ Testdata stond alleen in de aparte testinstallatie, die daarna is verwijderd |
| W3C-validator | ⏳ Kan pas als de app online staat |

## 6. Bevindingen

| Nr | Bevinding | Ernst | Test | Status |
| --- | --- | --- | --- | --- |
| B1 | De knop ‘Vorige plek’ is altijd uitgeschakeld. `show.tsx` berekent `previousLocation(locations, clock.getTime())` tijdens het renderen. De React Compiler onthoudt die uitkomst van de eerste render (tijd ≈ 0, dus geen vorige plek), omdat `locations` en `clock` niet veranderen. Om dezelfde reden blijft ‘Volgende plek’ bij de laatste locatie actief, al doet hij dan niets. | Hoog | T06, T12 | Opgelost: `VideoControls` rekent nu met de lopende filmtijd uit `useClockTime`. T06 opnieuw getest en geslaagd. |
| B2 | In de weergave ‘Hele route’ op 1920 × 1080 overlappen de kaartpunten 1, 1a en 1b, en ook 2a en 3 (punten van 52 px op 23 px afstand). Een tik op de Kalisbrug kwam bij de Vismarkt terecht. De boot (60 px) ligt bovendien over het actieve punt. | Middel | T05 | Open |
| B3 | Na het sluiten van een pop-up (colofon, beeldviewer) gaat de toetsenbordfocus naar het begin van de pagina, niet terug naar de knop die de pop-up opende (WCAG 2.4.3). | Laag | T12 | Opgelost: de pop-ups onthouden welke knop ze opende en zetten de focus daar terug bij het sluiten (`use-return-focus.ts`, in `kiosk-dialog.tsx` en `image-viewer.tsx`). Nog opnieuw testen met het toetsenbord. |
| B4 | Na 5 foute inlogpogingen ziet de medewerker een Engelse foutpagina ‘429 Too Many Requests’ in plaats van een Nederlandse melding bij het formulier. | Laag | T15 | Opgelost: de blokkade stuurt terug naar het formulier met een Nederlandse melding en het aantal seconden (`FortifyServiceProvider`). Twee feature-tests; T15 opnieuw getest. |
| B5 | De README zei dat de pijltjestoetsen naar de vorige of volgende plek gaan. In werkelijkheid spoelen ze 10 seconden. | Laag | T12 | Opgelost: README aangepast |
| B6 | De service worker registreert niet in de gebruikte testbrowser, terwijl `/sw.js` wel laadt. Waarschijnlijk ligt dit aan die browser, maar dat moet in Chrome of Edge worden bevestigd. | Onbekend | T23 | Nog controleren |
| B7 | Sommige knoppen in de webapp verliezen hun lettergrootte of tekstkleur. `cn()` gebruikt tailwind-merge, en dat zag de eigen lettergroottes `text-k-*` aan voor een tekstkleur. Daardoor kreeg ‘Geluid aan’ grotere letters dan de knoppen ernaast, en waren de pictogrammen op de rode knoppen (afspelen, pauzeren) donker in plaats van wit. Gevonden bij het opnemen van de demovideo. | Middel | T06, T14 | Opgelost: tailwind-merge kent nu de lettergroottes `text-k-*`. Twee unittests toegevoegd. Gecontroleerd in de demovideo. |
| B8 | Na ‘Verwijderen’ en ‘Naar prullenbak’ blijft in het CMS de naam van de verwijderde locatie in het kruimelpad van het overzicht staan. Inertia bewaart bij een POST, PUT of DELETE de layout-props van de vorige pagina (`preserveState`). Gevonden bij het opnemen van de demovideo. | Laag | T21 | Opgelost: het locatieformulier ruimt zijn kruimelpad op als je de pagina verlaat. Gecontroleerd in de demovideo. |

## 7. Nog uit te voeren

| Test | Wat nog moet | Nodig |
| --- | --- | --- |
| T05, T07, T11 | Tikken, slepen en inzoomen met twee vingers op een echt touchscreen | Digibord of groot touchscreen, iPad |
| T08 | Geluid per locatie: een geluid uploaden, koppelen aan een locatie en luisteren of het in- en uitfaadt | Speakers, een MP3- of OGG-bestand |
| T13 | axe DevTools en Lighthouse draaien; schermlezer NVDA proberen | Chrome met axe, NVDA |
| Browsers | Webapp in Safari (iPad en Mac), Firefox en Edge; CMS in Chrome, Edge, Firefox en Safari | De genoemde browsers |
| T23 | Netwerk uit en controleren of de app blijft draaien | Chrome of Edge |
| T24 | De app 8 uur laten draaien en het geheugengebruik volgen | Een computer die 8 uur aan kan staan |
| T25 en usability webapp | 3 tot 5 bezoekers van verschillende leeftijden laten varen; iemand zonder technische kennis een locatie laten toevoegen | Testers, het gebruikerstest-format van school |
| T26 | Installatie op een schone Linux-computer | Linux-computer met Docker |

## 8. Conclusie

De kern van de opdracht werkt: de film met de meelopende kaart, de informatie op de juiste plek, de wachtstand, de intro en het colofon, terug naar het begin, en een CMS waarmee een medewerker locaties, beelden en gebruikers beheert. Beveiliging en validatie doen wat het technisch ontwerp beschrijft, en de app is met één Docker-commando te installeren.

De belangrijkste fout, B1 (‘Vorige plek’), is opgelost en opnieuw getest. Die raakte een eis uit de debriefing (S2, eigen knoppen om de film te bedienen). Bij het opnemen van de demovideo zijn nog twee fouten gevonden en opgelost (B7 en B8). B3 en B4 (toegankelijkheid en de inlogblokkade) zijn in versie 1.3 ook opgelost. B2 is een kleinere verbetering voor de bediening en staat nog open. Daarna moeten de tests uit hoofdstuk 7 nog worden gedaan, vooral op een echt touchscreen, met axe en Lighthouse, en met echte testers.
