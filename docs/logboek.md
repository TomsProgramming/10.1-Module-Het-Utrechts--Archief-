# Logboek – Team Oeteldonk

Module 10.1 Het Utrechts Archief: interactieve webapplicatie en CMS bij ‘Ontmoet de Oudegracht’.

Dit logboek bestaat uit drie delen:

- de **commitgeschiedenis** op GitHub (`git log`), met per commit wat er is veranderd;
- het **Trello-board**, met per kaart de deadline en de status: https://trello.com/b/PBKOK9iQ/101-ontmoet-de-oudegracht-team-oeteldonk;
- dit overzicht per dag, met de belangrijkste stappen uit beide.

## Overzicht per dag

| Datum | Wat | Bron |
| --- | --- | --- |
| Ma 9 november | Kick-off van de module. Samen de film uit 1929 bekeken en gebrainstormd over uitwerkingen. | Trello: ‘Kick-off en film bekijken’ |
| Wo 11 november | Toelichting door Ellen Blom (HUA) op het GLU. De antwoorden op de vragen staan in de debriefing. | Trello: ‘Toelichting door Ellen Blom bijwonen’ |
| Vr 13 november | Teamnaam (Team Oeteldonk) en de Git-repository doorgegeven aan de docent. | Trello: ‘Teamnaam en Git-repository doorgeven’ |
| Vr 20 november | Debriefing en bronmateriaal van HUA in de repository gezet. | Commit `bccf72b` |
| Vr 20 november | Offerte OD-2026-001 gemaakt volgens het format van school. | Commit `d835089` |
| Vr 20 november | Technisch ontwerp toegevoegd: architectuur, datamodel, beveiliging, wireframes en testplan. | Commit `8d090cd` |
| Vr 20 november | Offerte aangepast naar maximaal 40 uur. | Commit `bbd9f43` |
| Vr 20 november | Trello-board opgezet met alle taken, deadlines en uren; planning met link in `docs/planning.md`. | Commit `a06848b`, Trello: ‘Trello-planning opzetten’ |
| 23 november – 3 december | Webapp en CMS gebouwd: Laravel-project, database, CMS, videospeler, meelopende kaart, infopaneel, intro en colofon, startweergave, geluid, responsive, toegankelijkheid en Docker. In deze periode heb ik niet tussentijds gecommit. Het resultaat staat in één commit van 4 december. | Trello-kaarten in ‘Te doen’, commit `c72b0c2` |
| Vr 4 december | Webapp en CMS in de repository gezet, met Dockerfile, tests en README. | Commit `c72b0c2` |
| Vr 4 december | GitHub Actions-workflow naar de hoofdmap verplaatst en op PHP 8.4 en Node 24 gezet. De tests slagen: 85 Pest-tests, Pint, PHPStan, lint en TypeScript. | Commits `41e3086`, `6c99eb0` |
| Vr 4 december | Testgevallen T01–T26 doorlopen op een schone Docker-installatie, testrapport geschreven, plan van aanpak en dit logboek toegevoegd, README aangevuld met teaminformatie en een overzicht van de oplevering. | `docs/testrapport.md`, `docs/plan-van-aanpak.md` |
| Vr 4 december | Fout B1 opgelost: ‘Vorige plek’ bleef altijd uit en ‘Volgende plek’ altijd aan. De knoppen rekenden met de tijd van de eerste render, die de React Compiler onthield. Nu rekent de bediening met de lopende filmtijd. Twee unittests toegevoegd en T06 opnieuw getest. | `video-controls.tsx`, `show.tsx`, testrapport B1 en T06 |
| Vr 4 december | Demonstratievideo gemaakt (4:52): webapp op het digibord en de iPad, en het CMS. Automatisch opgenomen met een Playwright-script in Edge op een schone testinstallatie, met ondertitels, titelkaarten en hoofdstukken (ffmpeg). Bij het opnemen twee fouten gevonden en opgelost: lettergrootte en kleur van knoppen (B7) en het kruimelpad na verwijderen (B8). | `docs/demovideo.md`, `docs/demovideo/`, testrapport B7 en B8 |
| Vr 4 december | Fouten B3 en B4 opgelost: de focus gaat na een pop-up terug naar de knop die hem opende, en na 5 foute inlogpogingen verschijnt een Nederlandse melding bij het formulier. Vitest toegevoegd aan `composer ci:check`, zodat de frontendtests ook in GitHub Actions draaien. Alles opnieuw gedraaid: 86 Pest-tests en 22 Vitest-tests slagen. Trello-bord bijgewerkt: afgeronde kaarten naar ‘Klaar’. | `use-return-focus.ts`, `FortifyServiceProvider.php`, testrapport versie 1.3 |

## Nog te doen

| Wanneer | Wat |
| --- | --- |
| Voor de presentatie | Fout B2 (overlappende kaartpunten) oplossen, B3 opnieuw testen met het toetsenbord en B6 controleren in Chrome of Edge |
| Voor de presentatie | Tests die nog openstaan: echt digibord en iPad, Safari en Firefox, usabilitytest, offline en duurtest |
| Wo 9 december | Eindpresentatie bij Het Utrechts Archief (inloop 09:45, start 10:00) |
| Daarna | Evaluatie en reflectie |

## Wat ik hiervan leer

Tussen 20 november en 4 december staan geen commits, terwijl ik in het plan van aanpak had afgesproken elke werkdag te committen en te pushen. Daardoor is de voortgang in die periode niet te volgen in Git, en had ik geen tussentijdse back-up op GitHub. Een volgende keer commit ik na elke afgeronde Trello-kaart, en verplaats ik de kaart dan meteen naar ‘Klaar’.
