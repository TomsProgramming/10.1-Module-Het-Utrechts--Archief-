// Neemt de demonstratievideo van 'Ontmoet de Oudegracht' op (zie docs/demovideo.md).
// Microsoft Edge speelt het draaiboek af op een testinstallatie; elk beeld van de
// screencast wordt met een tijdstempel opgeslagen. monteren.mjs maakt er een MP4 van.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Playwright staat niet in package.json van de app. Geef het pad op met PLAYWRIGHT,
// of installeer het naast dit script (npm install playwright).
const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright');

const DIR = path.dirname(fileURLToPath(import.meta.url));
const B = process.env.BASE ?? 'http://localhost:8090';
const OUT = process.env.OUT ?? path.join(os.tmpdir(), 'oudegracht-demo');
const SCENES = (process.env.SCENES ?? 'intro,webapp,idle,ipad,cms,outro').split(',');
const EMAIL = process.env.DEMO_EMAIL;
const PASSWORD = process.env.DEMO_PASSWORD;
const STILL = path.join(DIR, 'filmbeeld-1929.jpg');

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });

const browser = await chromium.launch({
    channel: 'msedge',
    // Een gewoon Edge-venster buiten beeld (niet headless): de beeldbank van HUA levert
    // geen afbeeldingen aan headless browsers.
    headless: false,
    args: [
        '--window-position=-2600,0',
        '--disable-features=CalculateNativeWinOcclusion',
        '--disable-backgrounding-occluded-windows',
        '--disable-renderer-backgrounding',
        '--autoplay-policy=no-user-gesture-required',
        '--hide-scrollbars',
    ],
});
const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
    bypassCSP: true,
    serviceWorkers: 'block',
    locale: 'nl-NL',
    timezoneId: 'Europe/Amsterdam',
});

// De app weigert iframes (X-Frame-Options: DENY). Alleen voor de opname halen we die header
// weg, zodat de app in het podium (podium.html) met ondertitels kan draaien.
await context.route(
    (url) => url.origin === B && !url.pathname.startsWith('/__demo'),
    async (route) => {
        if (route.request().resourceType() !== 'document') {
            return route.fallback();
        }
        const response = await route.fetch({ maxRedirects: 0 });
        const headers = { ...response.headers() };
        delete headers['x-frame-options'];
        if (headers['content-security-policy']) {
            headers['content-security-policy'] = headers['content-security-policy'].replace(/frame-ancestors[^;]*;?/i, '');
        }
        await route.fulfill({ response, headers });
    },
);
const stageHtml = fs.readFileSync(path.join(DIR, 'podium.html'), 'utf8');
await context.route(`${B}/__demo/**`, (route) =>
    route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: stageHtml }),
);

const page = await context.newPage();
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.goto(`${B}/__demo/stage`);

// ---------- opname ----------
const frames = [];
const markers = [];
let frameNo = 0;
const cdp = await context.newCDPSession(page);
cdp.on('Page.screencastFrame', ({ data, sessionId }) => {
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    const n = frameNo++;
    frames.push([n, Date.now()]);
    fs.writeFile(path.join(OUT, 'frames', `${String(n).padStart(6, '0')}.jpg`), Buffer.from(data, 'base64'), () => {});
});
const mark = (type, value) => markers.push({ t: Date.now(), type, value });

// ---------- hulpjes ----------
const wait = (ms) => page.waitForTimeout(ms);
const stage = (fn, ...args) => page.evaluate(([fn, args]) => window.demo[fn](...args), [fn, args]);
const frameOf = async (id) => (await page.$(`#${id}`)).contentFrame();
let chapterName = '';

function chapter(name) {
    chapterName = name;
}

async function say(text, hold = 0) {
    mark('caption', { chapter: chapterName, text });
    await stage('caption', chapterName, text);
    await wait(350 + hold);
}

async function card(html, hold) {
    mark('card', html ? html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : null);
    await stage('card', html);
    if (hold) await wait(hold);
}

async function hide() {
    await stage('fingerOff');
    await stage('fade', true);
    await wait(500);
    mark('cut', true);
}

async function reveal() {
    mark('cut', false);
    await stage('fade', false);
    await wait(550);
}

async function point(loc) {
    await loc.waitFor({ state: 'visible', timeout: 20000 });
    await loc.evaluate((el) => el.scrollIntoView({ block: 'nearest', inline: 'nearest' })).catch(() => {});
    const box = await loc.boundingBox();
    if (!box) throw new Error(`Geen positie voor ${loc}`);
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

async function tap(loc, after = 700) {
    const { x, y } = await point(loc);
    await stage('finger', x, y, false);
    await wait(560);
    await stage('ripple', x, y);
    await page.mouse.click(x, y);
    await wait(after);
}

async function type(loc, text, delay = 30) {
    await tap(loc, 200);
    await loc.fill('');
    await loc.pressSequentially(text, { delay });
    await wait(300);
}

async function scrollTo(loc, block = 'center') {
    await stage('fingerOff');
    await loc.evaluate((el, block) => el.scrollIntoView({ behavior: 'smooth', block }), block);
    await wait(1000);
}

async function drag(loc, fromFrac, toFrac) {
    const box = await loc.boundingBox();
    const y = box.y + box.height / 2;
    const x1 = box.x + box.width * fromFrac;
    const x2 = box.x + box.width * toFrac;
    await stage('finger', x1, y, false);
    await wait(560);
    await page.mouse.move(x1, y);
    await stage('ripple', x1, y);
    await page.mouse.down();
    const steps = 36;
    for (let i = 1; i <= steps; i++) {
        const x = x1 + ((x2 - x1) * i) / steps;
        await stage('finger', x, y, true);
        await page.mouse.move(x, y);
        await wait(35);
    }
    await page.mouse.up();
}

// Een genummerd punt op de kaart dat echt in beeld is (niet het actieve punt).
async function visibleMarker(app, prefer) {
    const map = await app.locator('.leaflet-container').first().boundingBox();
    const markers = app.locator('.leaflet-marker-icon.kaartpunt-icon');
    const found = [];
    for (let i = 0; i < (await markers.count()); i++) {
        const m = markers.nth(i);
        const title = (await m.getAttribute('title')) ?? '';
        const b = await m.boundingBox();
        if (!b) continue;
        const x = b.x + b.width / 2;
        const y = b.y + b.height / 2;
        if (x > map.x + 70 && x < map.x + map.width - 140 && y > map.y + 50 && y < map.y + map.height - 50) {
            found.push({ m, title });
        }
    }
    console.log('punten in beeld:', found.map((f) => f.title).join(', '));
    for (const p of prefer) {
        const hit = found.find((f) => f.title.startsWith(p + ' '));
        if (hit) return hit.m;
    }
    if (!found.length) throw new Error('Geen kaartpunt in beeld');
    return found[0].m;
}

async function startTour(app, visible = true) {
    const begin = app.getByRole('button', { name: /Tik om te beginnen/ });
    const start = app.getByRole('button', { name: 'Start de vaartocht', exact: true });
    if (visible) {
        await tap(begin, 900);
        await tap(start, 900);
    } else {
        await begin.click();
        await start.click();
        await wait(800);
    }
}

// ---------- kaarten ----------
const LOGO = '<div class="logo anim"><i></i><span>Het Utrechts<br>Archief</span></div>';
const INTRO = `${LOGO}
<div class="kicker anim d1">Demonstratie van de webapp en het CMS</div>
<h1 class="anim d2">Ontmoet de Oudegracht</h1>
<div class="lead anim d3">Interactieve webapplicatie bij de tentoonstelling van Het Utrechts Archief: vaar mee door de Oudegracht van 1929.</div>
<div class="rule anim d3"></div>
<div class="meta anim d4">Team Oeteldonk · Tom Tiedemann (3WDV1)<br>Grafisch Lyceum Utrecht · december 2026</div>`;
const PART = (n, title, lead) => `${LOGO}
<div class="kicker anim">Deel ${n}</div>
<h2 class="anim d1">${title}</h2>
<div class="lead anim d2">${lead}</div>`;
const OUTRO = `${LOGO}
<div class="kicker anim">Ontmoet de Oudegracht</div>
<h2 class="anim d1">Samengevat</h2>
<ul class="list anim d2">
<li>De film en de kaart lopen gelijk, met informatie en archiefbeelden per plek</li>
<li>Toegankelijk: ondertitels, tekstversie, toetsenbord en grote knoppen</li>
<li>Medewerkers beheren alle inhoud zelf in het CMS, met twee rollen en een prullenbak</li>
<li>Installatie met één Docker-commando, met elke nacht een back-up</li>
</ul>
<div class="meta anim d3">Laravel 13 · React 19 · Inertia · Tailwind 4 · MySQL 8.4 · Docker<br>Team Oeteldonk · Tom Tiedemann (3WDV1)</div>`;

// ---------- scènes ----------
const scenes = {
    async intro() {
        await card(INTRO, 7000);
    },

    async webapp() {
        await card(PART(1, 'De webapp op het digibord', 'Voor bezoekers van de tentoonstelling: een scherm van 1920 × 1080 pixels dat je met aanraking bedient.'), 4500);
        mark('cut', true);
        await stage('layout', 'digibord');
        const app = await frameOf('frame-main');
        await app.goto(`${B}/`);
        await app.getByRole('button', { name: /Tik om te beginnen/ }).waitFor();
        await wait(2500);
        mark('cut', false);
        chapter('Webapp · digibord');
        mark('chapter', 'De webapp op het digibord');
        await card(null);
        await wait(600);

        await say('Zonder bezoekers speelt de film zonder geluid, met een uitnodiging om het scherm aan te raken.', 5200);
        await tap(app.getByRole('button', { name: /Tik om te beginnen/ }), 500);
        await say('Bij de eerste aanraking verschijnt een korte introductie met uitleg.', 4000);
        await tap(app.getByRole('button', { name: 'Start de vaartocht', exact: true }), 300);
        await say('De film uit 1929 loopt gelijk met de kaart: de boot vaart mee over de Oudegracht.', 6500);

        await say('Op de tijdlijn staan alle plekken. Eén tik en de film gaat naar die plek.', 1500);
        await tap(app.getByRole('button', { name: /^2 De Maartensbrug,/ }), 3200);
        await say('Het infopaneel toont de tekst en maximaal drie archiefbeelden uit de beeldbank van het archief.', 5500);

        await say('Een tik op een archiefbeeld opent het groot. Met plus en min zoom je in en uit.', 600);
        await tap(app.getByRole('button', { name: /^Bekijk beeld groot/ }).first(), 1300);
        const viewer = app.getByRole('dialog');
        await tap(viewer.getByRole('button', { name: 'Inzoomen', exact: true }), 700);
        await tap(viewer.getByRole('button', { name: 'Inzoomen', exact: true }), 1500);
        await tap(viewer.getByRole('button', { name: 'Passend maken', exact: true }), 900);
        await tap(viewer.getByRole('button', { name: 'Volgend beeld', exact: true }), 1800);
        await tap(viewer.getByRole('button', { name: 'Beeld sluiten', exact: true }), 900);

        await say('Een tik op een nummer op de kaart zet de film op die plek.', 900);
        await tap(await visibleMarker(app, ['1c', '1b', '2a', '3']), 4200);

        await say('Met de eigen knoppen pauzeer je de film, spoel je 10 seconden of ga je naar de vorige of volgende plek.', 800);
        await tap(app.getByRole('button', { name: 'Pauzeren', exact: true }), 1100);
        await tap(app.getByRole('button', { name: '10 seconden terug', exact: true }), 1100);
        await tap(app.getByRole('button', { name: 'Afspelen', exact: true }), 1100);
        await tap(app.getByRole('button', { name: 'Vorige plek', exact: true }), 2200);
        await tap(app.getByRole('button', { name: 'Volgende plek', exact: true }), 2600);

        await say('Over de tijdlijn kun je ook slepen om door de film te spoelen.', 600);
        await drag(app.getByRole('slider', { name: 'Tijd in de film', exact: true }), 0.72, 0.46);
        await wait(2600);

        await say('‘Hele route’ laat de hele vaartocht zien. Met ‘Volg de boot’ loopt de kaart weer mee.', 600);
        await tap(app.getByRole('button', { name: 'Hele route', exact: true }), 2800);
        await tap(app.getByRole('button', { name: 'Volg de boot', exact: true }), 2400);

        await say('Geluid en ondertitels zet je met één tik aan of uit.', 600);
        await tap(app.getByRole('button', { name: /^Geluid/ }), 1300);
        await tap(app.getByRole('button', { name: 'Ondertitels', exact: true }), 1300);
        await tap(app.getByRole('button', { name: 'Ondertitels', exact: true }), 1200);

        await say('De tekstversie beschrijft per plek wat er in de film te zien is.', 600);
        await tap(app.getByRole('button', { name: /Tekstversie/ }), 2400);
        await stage('fingerOff');
        await app.getByRole('dialog').locator('li').nth(4).evaluate((el) => el.scrollIntoView({ behavior: 'smooth', block: 'center' }));
        await wait(2600);
        await tap(app.getByRole('dialog').getByRole('button', { name: 'Sluiten', exact: true }), 900);

        await say('Onder ‘Info’ staat het colofon, met de bronnen en de makers.', 600);
        await tap(app.getByRole('button', { name: 'Info', exact: true }), 4200);
        await tap(app.getByRole('dialog').getByRole('button', { name: 'Sluiten', exact: true }), 900);

        await stage('fingerOff');
        await say('Alles werkt ook met het toetsenbord, met een duidelijke focusrand.', 600);
        for (let i = 0; i < 6; i++) {
            await page.keyboard.press('Tab');
            await wait(750);
        }
        await wait(1200);
    },

    async idle() {
        const app = await frameOf('frame-main');
        await say('Raakt niemand het scherm 90 seconden aan, dan gaat de app vanzelf terug naar de wachtstand.', 300);
        await stage('badge', 'Versneld afgespeeld');
        mark('speed', 10);
        await app.getByRole('button', { name: /Tik om te beginnen/ }).waitFor({ timeout: 150000 });
        await wait(8000);
        mark('speed', 1);
        await stage('badge', null);
        await say('Terug in de wachtstand: klaar voor de volgende bezoeker.', 3800);
    },

    async ipad() {
        await hide();
        const main = await frameOf('frame-main');
        await main.goto('about:blank');
        await stage('card', PART(2, 'Ook op een iPad', 'Dezelfde webapp past zich aan het scherm aan, liggend en staand.'));
        await stage('fade', false);
        mark('cut', false);
        mark('chapter', 'Ook op een iPad');
        await wait(4200);
        mark('cut', true);
        await stage('layout', 'ipad');
        const l = await frameOf('frame-l');
        const p = await frameOf('frame-p');
        await Promise.all([l.goto(`${B}/`), p.goto(`${B}/`)]);
        await l.getByRole('button', { name: /Tik om te beginnen/ }).waitFor();
        await p.getByRole('button', { name: /Tik om te beginnen/ }).waitFor();
        await wait(1500);
        mark('cut', false);
        chapter('Webapp · iPad');
        await card(null);
        await wait(600);
        await say('Op een iPad werkt alles met tikken. Staand schuift het infopaneel van onderen omhoog.', 300);
        await startTour(l);
        await startTour(p);
        await wait(1500);
        await tap(p.getByRole('button', { name: /^2 De Maartensbrug,/ }), 2500);
        await tap(l.getByRole('button', { name: /^3 De Kalisbrug,/ }), 4500);
        await stage('fingerOff');
    },

    async cms() {
        await hide();
        await (await frameOf('frame-l')).goto('about:blank');
        await (await frameOf('frame-p')).goto('about:blank');
        await stage('card', PART(3, 'Het CMS voor medewerkers', 'Medewerkers van het archief beheren zelf de locaties, teksten, archiefbeelden, de route en de instellingen.'));
        await stage('fade', false);
        mark('cut', false);
        mark('chapter', 'Het CMS voor medewerkers');
        await wait(4800);
        mark('cut', true);
        await stage('layout', 'cms');
        const app = await frameOf('frame-main');
        await app.goto(`${B}/login`);
        await app.getByRole('textbox', { name: 'E-mailadres', exact: true }).waitFor();
        await wait(800);
        mark('cut', false);
        chapter('CMS · beheer');
        await card(null);
        await wait(600);

        await say('Medewerkers loggen in op /beheer. Accounts maakt een beheerder aan; zelf registreren kan niet.', 800);
        await type(app.getByRole('textbox', { name: 'E-mailadres', exact: true }), EMAIL, 45);
        await type(app.getByRole('textbox', { name: 'Wachtwoord', exact: true }), PASSWORD, 45);
        await tap(app.getByRole('button', { name: 'Inloggen', exact: true }), 300);
        await app.getByRole('heading', { name: /Welkom/ }).waitFor();
        await wait(600);
        await say('Het dashboard laat zien wat er nog moet gebeuren, zoals teksten die het archief nog moet controleren.', 5600);

        await tap(app.getByRole('link', { name: /Café De Postillon Tekst nog controleren/ }), 300);
        await app.getByRole('heading', { name: /Café De Postillon/ }).waitFor();
        await say('Per locatie vul je het nummer, de naam, de soort en de informatietekst in.', 4600);

        const check = app.getByRole('switch', { name: 'Tekst moet nog worden gecontroleerd', exact: true });
        await scrollTo(check);
        await say('Is de tekst gecontroleerd, dan zet de medewerker deze schakelaar uit.', 900);
        await tap(check, 1800);

        const period = app.getByRole('region', { name: 'Tijdvak in de film', exact: true });
        await scrollTo(period, 'start');
        await say('Het tijdvak kies je in de film zelf: afspelen, pauzeren en op ‘Start = huidige tijd’ drukken.', 600);
        await tap(period.getByRole('button', { name: 'Bekijk in film', exact: true }).first(), 900);
        await tap(period.getByRole('button', { name: 'Afspelen', exact: true }), 2600);
        await tap(period.getByRole('button', { name: 'Pauzeren', exact: true }), 1500);
        await say('Overlapt het tijdvak met een andere locatie, dan waarschuwt het CMS meteen.', 400);
        await tap(period.getByRole('button', { name: 'Einde: 1 seconde later', exact: true }), 450);
        await tap(period.getByRole('button', { name: 'Einde: 1 seconde later', exact: true }), 3400);
        await tap(period.getByRole('button', { name: 'Einde: 1 seconde eerder', exact: true }), 450);
        await tap(period.getByRole('button', { name: 'Einde: 1 seconde eerder', exact: true }), 1500);

        const map = app.getByRole('region', { name: 'Plek op de kaart', exact: true });
        await scrollTo(map, 'center');
        await say('Op de kaart sleep je het punt naar de goede plek, of je neemt de positie van de boot over.', 800);
        await tap(map.getByRole('button', { name: 'Positie van de boot bij start', exact: true }), 2600);

        const images = app.getByRole('region', { name: 'Archiefbeelden', exact: true });
        await scrollTo(images, 'center');
        await say('Archiefbeelden sleep je in het vak, of je kiest een bestand. Een alt-tekst is verplicht.', 600);
        const [chooser] = await Promise.all([
            page.waitForEvent('filechooser'),
            tap(images.getByRole('button', { name: 'Kies een bestand', exact: true }), 200),
        ]);
        await chooser.setFiles(STILL);
        const dialog = app.getByRole('dialog');
        await dialog.getByRole('textbox', { name: 'Alt-tekst', exact: true }).waitFor();
        await wait(900);
        await type(dialog.getByRole('textbox', { name: 'Alt-tekst', exact: true }), 'Filmbeeld uit 1929: links de huizen aan de Lijnmarkt, in de verte de Maartensbrug.', 18);
        await type(dialog.getByRole('textbox', { name: 'Maker', exact: true }), 'Polygoon', 40);
        await type(dialog.getByRole('textbox', { name: 'Datering', exact: true }), '1929', 60);
        await wait(500);
        await tap(dialog.getByRole('button', { name: 'Toevoegen', exact: true }), 1800);
        await say('Het CMS zet elk beeld om naar WebP en maakt er een kleine versie van voor de webapp.', 4200);

        await stage('fingerOff');
        await app.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
        await wait(1000);
        await tap(app.getByRole('button', { name: 'Opslaan', exact: true }), 600);
        await say('Na ‘Opslaan’ staan de wijzigingen meteen in de webapp.', 3000);

        await hide();
        await stage('layout', 'digibord');
        await app.goto(`${B}/`);
        await startTour(app, false);
        await wait(1200);
        chapter('CMS → webapp');
        await reveal();
        await say('In de webapp staat het nieuwe filmbeeld nu bij Café De Postillon.', 400);
        await tap(app.getByRole('button', { name: /^1b Café De Postillon,/ }), 5200);

        await hide();
        await stage('layout', 'cms');
        await app.goto(`${B}/beheer/locaties`);
        await app.getByRole('heading', { name: 'Locaties', level: 1 }).waitFor();
        await wait(600);
        chapter('CMS · beheer');
        await reveal();
        await say('Het overzicht toont alle tijdvakken in de film en welke locaties nog niet compleet zijn.', 5400);

        await tap(app.getByRole('link', { name: 'Route', exact: true }), 300);
        await app.getByRole('heading', { name: 'Route van de boot', exact: true }).waitFor();
        await say('Onder ‘Route’ staan de punten waarlangs de boot vaart. ‘Afspelen als voorbeeld’ laat de route zien.', 600);
        await tap(app.getByRole('button', { name: 'Afspelen als voorbeeld', exact: true }), 6500);

        await tap(app.getByRole('link', { name: 'Instellingen', exact: true }), 300);
        await app.getByRole('heading', { name: 'Instellingen', level: 1 }).waitFor();
        await say('Een beheerder past hier de teksten, de film, de kaart en de tijd tot de wachtstand aan.', 1800);
        await scrollTo(app.getByRole('region', { name: 'Webapp op het digibord', exact: true }), 'center');
        await wait(2800);

        await tap(app.getByRole('link', { name: 'Gebruikers', exact: true }), 300);
        await app.getByRole('heading', { name: 'Gebruikers', level: 1 }).waitFor();
        await say('Er zijn twee rollen: redacteur en beheerder. Alleen een beheerder beheert de instellingen en gebruikers.', 1200);
        await tap(app.getByRole('link', { name: 'Nieuwe gebruiker', exact: true }), 4800);

        await tap(app.getByRole('link', { name: 'Locaties', exact: true }), 300);
        await tap(app.getByRole('link', { name: 'De Vismarkt bewerken', exact: true }), 300);
        await app.getByRole('heading', { name: /De Vismarkt/ }).waitFor();
        await say('Verwijderen is veilig: een locatie blijft 30 dagen in de prullenbak en is terug te zetten.', 600);
        await tap(app.getByRole('button', { name: 'Verwijderen', exact: true }), 900);
        await tap(app.getByRole('alertdialog').getByRole('button', { name: 'Naar prullenbak', exact: true }), 1500);
        await tap(app.getByRole('link', { name: /^Prullenbak/ }), 1800);
        await tap(app.getByRole('button', { name: 'Herstellen', exact: true }), 2600);
        await stage('fingerOff');
    },

    async outro() {
        await stage('caption', '', '');
        mark('chapter', 'Samengevat');
        await card(OUTRO, 9000);
    },
};

await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 86, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 2 });
mark('start', null);
try {
    for (const name of SCENES) {
        console.log('scène', name);
        await scenes[name]();
    }
} catch (error) {
    console.log('FOUT', error.message);
    await page.screenshot({ path: path.join(OUT, 'fout.png') });
    process.exitCode = 1;
} finally {
    mark('end', null);
    await wait(300);
    await cdp.send('Page.stopScreencast').catch(() => {});
    await wait(500);
    fs.writeFileSync(path.join(OUT, 'timeline.json'), JSON.stringify({ frames, markers }));
    console.log('beelden', frames.length);
    await browser.close();
}
