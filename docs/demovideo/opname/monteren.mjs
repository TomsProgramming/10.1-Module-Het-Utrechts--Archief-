// Maakt van de opgenomen beelden (frames/ en timeline.json van opnemen.mjs) een MP4.
// - 'cut'-stukken (laden achter een donker scherm) vallen weg;
// - 'speed'-stukken worden versneld afgespeeld;
// - hoofdstukken komen als chapters in de MP4 en in script.json voor het draaiboek.
// Nodig: Docker en het image uit de Dockerfile hiernaast (oudegracht-demo-ffmpeg).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

import os from 'node:os';

const REC = process.env.OUT ?? path.join(os.tmpdir(), 'oudegracht-demo');
const CRF = process.env.CRF ?? '21';
const { frames, markers } = JSON.parse(fs.readFileSync(path.join(REC, 'timeline.json'), 'utf8'));

const sorted = [...markers].sort((a, b) => a.t - b.t);
const t0 = sorted.find((m) => m.type === 'start').t;
const tEnd = sorted.find((m) => m.type === 'end').t;

// Stukjes tijd met een eigen snelheid: 0 = weggeknipt, 1 = normaal, 1/10 = tien keer versneld.
let cut = false;
let speed = 1;
const segments = [[t0, 1]];
for (const m of sorted) {
    if (m.type === 'cut') cut = m.value;
    else if (m.type === 'speed') speed = m.value;
    else continue;
    segments.push([m.t, cut ? 0 : 1 / speed]);
}

function videoTime(t) {
    let total = 0;
    for (let i = 0; i < segments.length; i++) {
        const [start, rate] = segments[i];
        const end = i + 1 < segments.length ? segments[i + 1][0] : Infinity;
        if (t <= start) break;
        total += (Math.min(t, end) - start) * rate;
    }
    return total / 1000;
}

const list = ['ffconcat version 1.0'];
let last = null;
let used = 0;
const sortedFrames = [...frames].sort((a, b) => a[0] - b[0]);
for (let i = 0; i < sortedFrames.length; i++) {
    const [n, t] = sortedFrames[i];
    const next = i + 1 < sortedFrames.length ? sortedFrames[i + 1][1] : tEnd;
    const duration = videoTime(Math.min(next, tEnd)) - videoTime(Math.max(t, t0));
    const file = `frames/${String(n).padStart(6, '0')}.jpg`;
    if (duration <= 0.0005 || !fs.existsSync(path.join(REC, file))) continue;
    list.push(`file '${file}'`, `duration ${duration.toFixed(4)}`);
    last = file;
    used++;
}
list.push(`file '${last}'`);
fs.writeFileSync(path.join(REC, 'list.txt'), list.join('\n') + '\n');

const total = videoTime(tEnd);
const chapters = [{ start: 0, title: 'Introductie' }];
const captions = [];
for (const m of sorted) {
    if (m.type === 'chapter') chapters.push({ start: videoTime(m.t), title: m.value });
    if (m.type === 'caption') captions.push({ start: videoTime(m.t), chapter: m.value.chapter, text: m.value.text });
}
const meta = [';FFMETADATA1', 'title=Ontmoet de Oudegracht - demonstratie van de webapp en het CMS', 'artist=Team Oeteldonk (Tom Tiedemann)'];
chapters.forEach((c, i) => {
    const end = i + 1 < chapters.length ? chapters[i + 1].start : total;
    meta.push('[CHAPTER]', 'TIMEBASE=1/1000', `START=${Math.round(c.start * 1000)}`, `END=${Math.round(end * 1000)}`, `title=${c.title}`);
});
fs.writeFileSync(path.join(REC, 'chapters.txt'), meta.join('\n') + '\n');
fs.writeFileSync(path.join(REC, 'script.json'), JSON.stringify({ total, chapters, captions }, null, 2));
console.log(`beelden gebruikt: ${used} van ${frames.length}, lengte ${total.toFixed(1)} s`);

if (process.env.NO_ENCODE) process.exit(0);
const recWin = REC.replace(/\\/g, '/');
const result = spawnSync('docker', [
    'run', '--rm', '-v', `${recWin}:/rec`, '-w', '/rec', 'oudegracht-demo-ffmpeg',
    'ffmpeg', '-hide_banner', '-loglevel', 'error', '-y',
    '-f', 'concat', '-safe', '0', '-i', 'list.txt',
    '-i', 'chapters.txt', '-map', '0:v', '-map_metadata', '1', '-map_chapters', '1',
    '-vf', 'fps=30,format=yuv420p',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', CRF, '-profile:v', 'high', '-level', '4.1',
    '-movflags', '+faststart', 'demo.mp4',
], { stdio: 'inherit', env: { ...process.env, MSYS_NO_PATHCONV: '1' } });
process.exit(result.status ?? 1);
