# Ontmoet de Oudegracht

Interactieve webapp en CMS voor de tentoonstelling *Ontmoet de Oudegracht* van Het Utrechts Archief (GLU module 10.1).

Bezoekers varen op een digibord mee door de Oudegracht van 1929. De film loopt gelijk met een kaart waarop de boot meevaart. Bij elke plek opent een infopaneel met tekst en maximaal drie archiefbeelden. Medewerkers van het archief beheren alle inhoud zelf in het CMS op `/beheer`.

| Map | Inhoud |
| --- | --- |
| `docs/` | Debriefing, offerte, technisch ontwerp, plan van aanpak, planning, testrapport, logboek en de demonstratievideo |
| `docs/bronnen/` | Briefing en bronmateriaal van Het Utrechts Archief, formats van school |
| `src/` | De applicatie (Laravel 13, Inertia v3, React 19, Tailwind 4) |

## Team

**Team Oeteldonk:** Tom Tiedemann (klas 3WDV1). Ik werk zelfstandig en heb daarom alle rollen:

| Rol | Verantwoordelijk voor |
| --- | --- |
| Projectleider en product owner | Contact met de docent en Het Utrechts Archief, planning, prioriteiten (MoSCoW) |
| Ontwerper | Gebruikersinterface in de huisstijl van HUA, toegankelijkheid |
| Developer | Webapp, CMS, database en Docker |
| Tester | Testgevallen, usabilitytest en testrapport |

Het Utrechts Archief (Ellen Blom) levert de film, de teksten en de antwoorden op de open vragen.

## Oplevering

| Onderdeel | Waar |
| --- | --- |
| Teamnaam en teaminformatie | [Team](#team) hierboven |
| Git-repository | Deze repository. README, `docs/` en `src/` staan in de hoofdmap |
| Debriefing | [`docs/debriefing.docx`](docs/debriefing.docx) |
| Technisch ontwerp | [`docs/technisch-ontwerp.docx`](docs/technisch-ontwerp.docx) |
| Plan van aanpak | [`docs/plan-van-aanpak.md`](docs/plan-van-aanpak.md) |
| Planning | [`docs/planning.md`](docs/planning.md) met de link naar het Trello-board |
| Offerte | [`docs/offerte.docx`](docs/offerte.docx) |
| Interactieve webapplicatie | [`src/`](src/), zie [De webapp](#de-webapp) |
| CMS | [`src/`](src/) op `/beheer`, zie [Het CMS](#het-cms) |
| Logboek | [`docs/logboek.md`](docs/logboek.md) en de commitgeschiedenis |
| Testrapport | [`docs/testrapport.md`](docs/testrapport.md) |
| Demonstratievideo | [`docs/demovideo/ontmoet-de-oudegracht-demo.mp4`](docs/demovideo/ontmoet-de-oudegracht-demo.mp4) (4:52), met het draaiboek in [`docs/demovideo.md`](docs/demovideo.md) |

## Snel starten met Docker

Je hebt alleen Docker Desktop (of Docker Engine met Compose) nodig.

```powershell
cd src
docker compose -f compose.prod.yaml up -d --build
```

De eerste build duurt een paar minuten. Daarna:

| Adres | Wat |
| --- | --- |
| http://localhost:8080 | Webapp voor het digibord |
| http://localhost:8080/beheer | CMS voor medewerkers |

De eerste beheerder wordt automatisch aangemaakt. Het e-mailadres en wachtwoord staan bij `ADMIN_EMAIL` en `ADMIN_PASSWORD` in [`src/compose.prod.yaml`](src/compose.prod.yaml). **Wijzig dat wachtwoord direct na de eerste keer inloggen.**

### Eigen instellingen

Alle instellingen hebben een standaardwaarde voor lokaal gebruik. Op een echte server zet je eigen wachtwoorden in een `.env.docker`-bestand:

```powershell
copy .env.docker.example .env.docker
```

Vul daarna de wachtwoorden in en start met:

```powershell
docker compose -f compose.prod.yaml --env-file .env.docker up -d --build
```

`.env.docker` staat in `.gitignore` en komt dus nooit in Git terecht.

### Wat er draait

| Container | Taak |
| --- | --- |
| `app` | FrankenPHP met Caddy. Draait bij het starten de migraties en vult de startinhoud. |
| `scheduler` | Maakt elke nacht om 03:00 een back-up en ruimt om 03:30 de prullenbak op. |
| `db` | MySQL 8.4, alleen bereikbaar binnen het Docker-netwerk. |

Uploads, back-ups en de app-sleutel staan op het volume `storage`. De database staat op het volume `db-data`. Ze blijven bewaard als je de containers opnieuw bouwt.

Stoppen doe je met `docker compose -f compose.prod.yaml down`. Voeg `-v` alleen toe als je ook alle inhoud wilt wissen.

## De webapp

- **Wachtstand:** zonder bezoekers speelt de film zonder geluid met een uitnodiging om te beginnen.
- **Intro en colofon:** een korte uitleg bij de start en een colofon met bronnen en makers.
- **Film en kaart:** de boot op de kaart volgt de film. De tijdlijn toont alle plekken. De film uit 1929 zit in de app (`src/public/media/oudegracht-1929.mp4`) en speelt dus direct na installatie.
- **Infopanelen:** tekst en maximaal drie archiefbeelden, die je kunt vergroten.
- **Toegankelijk (WCAG 2.1 AA):** ondertitels, een tekstversie, toetsenbordbediening, grote raakvlakken en respect voor "minder beweging".
  - Spatie start of pauzeert de film.
  - Pijl links en pijl rechts spoelen 10 seconden terug of vooruit.
- **Terug naar begin:** na een instelbare tijd zonder aanraking gaat de app terug naar de wachtstand.
- **Offline:** een service worker bewaart de app, zodat een haperend netwerk de tentoonstelling niet stillegt.

## Het CMS

Er zijn twee rollen:

- **Redacteur:** beheert locaties, beelden, de route en geluiden.
- **Beheerder:** kan dat ook, en beheert daarnaast de instellingen en gebruikers.

### Locaties

1. Ga naar **Locaties** en kies **Nieuwe locatie**.
2. Vul links nummer, naam, soort en tekst in.
3. Rechts kies je het tijdvak in de film.
   - Speel de film af en klik op **Start = huidige tijd** en **Einde = huidige tijd**.
   - Met de knoppen ±1 s en ±0,1 s stel je de tijd precies in.
   - De balk eronder waarschuwt als het tijdvak overlapt met een andere locatie.
4. Zet de plek op de kaart: sleep de marker, klik op de kaart, of kies **Positie van de boot bij start**.
5. Klik rechtsboven op **Opslaan**. Het CMS waarschuwt als je de pagina verlaat zonder op te slaan.

Alleen locaties met **Gepubliceerd** aan verschijnen in de webapp. Met **Controle nodig** zet je een locatie op de lijst "Nog te doen" op het dashboard.

### Archiefbeelden

- Elke locatie heeft maximaal drie beelden.
- Sleep een JPG, PNG of WebP van maximaal 20 MB in het vak.
- Een alt-tekst is verplicht. Beschrijf daarin wat er op het beeld te zien is.
- Vul waar mogelijk ook maker, datering, inventarisnummer, licentie en de link naar de beeldbank in.
- Het CMS zet elk beeld om naar WebP en maakt een kleine versie voor de webapp.

### Route

Onder **Route** staan de punten waarlangs de boot vaart.

- Zet **Punten toevoegen** aan en klik op de kaart om een punt toe te voegen.
- Een punt krijgt de huidige tijd van de film.
- Je kunt punten verslepen, een tijd overnemen met **Tijd = nu**, en stappen ongedaan maken.
- Tussen twee punten rekent de app de positie van de boot uit.

### Geluiden

Onder **Geluiden** upload je achtergrondgeluid in MP3 of OGG, met een volume, herhalen en een bronvermelding. Bij een locatie kies je welk geluid speelt.

### Instellingen (alleen beheerder)

Hier beheer je:

- de teksten van de wachtstand, intro en colofon;
- de film, poster en ondertitels (WebVTT). Zonder eigen upload of link speelt de meegeleverde film;
- het logo;
- de kaart (een moderne kaart of een historische kaart met grenzen);
- de tijd tot terug naar begin.

### Gebruikers (alleen beheerder)

Maak accounts aan voor redacteuren en beheerders.

- Een wachtwoord heeft minimaal 12 tekens.
- Een beheerder kan zijn eigen rol niet verlagen en zijn eigen account niet uitzetten.
- Je kunt geen account aanmaken via de inlogpagina.

### Prullenbak

Verwijderde locaties blijven 30 dagen in de **Prullenbak** en zijn daar terug te zetten. Daarna verdwijnen ze automatisch. Een beheerder kan een locatie ook meteen definitief verwijderen.

## Back-up en herstel

De scheduler maakt elke nacht een back-up van de database en de uploads. De video zit daar niet in, omdat die groot is en zelden verandert. De laatste 14 back-ups blijven bewaard in `storage/app/backups`.

Zelf een back-up maken, met of zonder video:

```powershell
docker compose -f compose.prod.yaml exec app php artisan oudegracht:backup
```

```powershell
docker compose -f compose.prod.yaml exec app php artisan oudegracht:backup --met-video
```

De nieuwste back-up terugzetten (geef eventueel een bestandsnaam mee):

```powershell
docker compose -f compose.prod.yaml exec app php artisan oudegracht:herstel
```

## Ontwikkelen

Dit heb je nodig: PHP 8.4, Composer, Node 24 en MySQL 8 of SQLite.

```powershell
cd src
composer run setup
```

```powershell
composer run dev
```

### Controles

| Commando | Wat |
| --- | --- |
| `php artisan test` | Pest-tests voor webapp, CMS, rechten en uploads |
| `npm test` | Unittests voor route, tijd en locaties (Vitest via vite-plus) |
| `npm run types:check` | TypeScript |
| `npm run check` | Lint en formattering (vite-plus) |
| `vendor/bin/pint --test` | PHP-stijl |
| `vendor/bin/phpstan analyse` | Statische analyse (level 7) |
| `composer ci:check` | Alle controles hierboven achter elkaar, net als GitHub Actions bij elke push |

## Beveiliging

- Alleen inloggen. Er is geen registratie of wachtwoordherstel, want een beheerder maakt de accounts aan.
- Na 5 foute inlogpogingen per minuut is inloggen tijdelijk geblokkeerd, ook met het goede wachtwoord. De medewerker ziet dan bij het formulier een Nederlandse melding met het aantal seconden.
- Gedeactiveerde accounts worden direct uitgelogd.
- De rollen worden op de server gecontroleerd met policies en gates.
- Uploads worden gecontroleerd op hun echte bestandstype, dus niet alleen op de extensie.
  - Afbeeldingen worden opnieuw opgeslagen als WebP.
  - Teksten worden als platte tekst opgeslagen en getoond, nooit als HTML.
- De app stuurt een Content-Security-Policy met nonce mee, en headers tegen clickjacking en MIME-sniffing.
- De app gebruikt een databasegebruiker met alleen SELECT, INSERT, UPDATE en DELETE. Migraties draaien met een aparte gebruiker.
- De database heeft geen poort naar buiten.
- Zet `SESSION_SECURE_COOKIE=true` zodra de app via HTTPS draait.
