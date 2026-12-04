import { useCallback, useEffect, useRef } from 'react';
import type { TourSound } from '@/lib/types';

const FADE_SECONDS = 1.5;
const WATER_VOLUME = 0.22;

type Options = {
    /** Geluid aan (geluidsknop). */
    enabled: boolean;
    /** Zacht kabbelend water onder de hele vaartocht. */
    water: boolean;
    /** Het geluid van de actieve locatie (uit het CMS). */
    sound: TourSound | null;
    /** Pauzeert de film, dan wordt het geluid zachter. */
    paused: boolean;
};

type LocationVoice = {
    url: string;
    audio: HTMLAudioElement;
    gain: GainNode;
};

/**
 * Achtergrondgeluid met de Web Audio API (technisch ontwerp 5 en 7.1):
 * - water: gesynthetiseerd, zodat er geen geluidsbestand nodig is;
 * - per locatie een geluid uit het CMS dat herhaalt en in- en uitfaadt.
 * Er is geen muziek. De geluidsknop zet alles uit.
 */
export function useAmbientSound({ enabled, water, sound, paused }: Options) {
    const context = useRef<AudioContext | null>(null);
    const master = useRef<GainNode | null>(null);
    const waterGain = useRef<GainNode | null>(null);
    const voice = useRef<LocationVoice | null>(null);

    /**
     * Maakt de audio aan. Moet gebeuren na een aanraking, anders blokkeert de browser het geluid.
     */
    const unlock = useCallback(() => {
        if (context.current) {
            void context.current.resume();

            return;
        }

        const AudioContextClass =
            window.AudioContext ??
            (window as unknown as { webkitAudioContext?: typeof AudioContext })
                .webkitAudioContext;

        if (!AudioContextClass) {
            return;
        }

        const ctx = new AudioContextClass();
        const out = ctx.createGain();
        out.gain.value = 0;
        out.connect(ctx.destination);

        context.current = ctx;
        master.current = out;
        waterGain.current = createWater(ctx, out);
    }, []);

    // Alles aan of uit, met een korte fade.
    useEffect(() => {
        const ctx = context.current;
        const out = master.current;

        if (!ctx || !out) {
            return;
        }

        const now = ctx.currentTime;
        const target = enabled ? (paused ? 0.35 : 1) : 0;

        out.gain.cancelScheduledValues(now);
        out.gain.setValueAtTime(out.gain.value, now);
        out.gain.linearRampToValueAtTime(target, now + (enabled ? 0.8 : 0.4));

        if (enabled) {
            void ctx.resume();
        }
    }, [enabled, paused]);

    // Water aan of uit.
    useEffect(() => {
        const ctx = context.current;
        const gain = waterGain.current;

        if (!ctx || !gain) {
            return;
        }

        const now = ctx.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(gain.gain.value, now);
        gain.gain.linearRampToValueAtTime(
            water && enabled ? WATER_VOLUME : 0,
            now + FADE_SECONDS,
        );
    }, [water, enabled]);

    // Geluid van de locatie: oude uitfaden, nieuwe infaden.
    useEffect(() => {
        const ctx = context.current;
        const out = master.current;

        if (!ctx || !out) {
            return;
        }

        const current = voice.current;

        if (current && current.url === sound?.url && enabled) {
            return;
        }

        if (current) {
            fadeOut(ctx, current);
            voice.current = null;
        }

        if (!sound || !enabled) {
            return;
        }

        const audio = new Audio(sound.url);
        audio.loop = sound.loop;
        audio.preload = 'auto';

        const gain = ctx.createGain();
        gain.gain.value = 0;
        ctx.createMediaElementSource(audio).connect(gain);
        gain.connect(out);

        void audio.play().catch(() => undefined);
        gain.gain.linearRampToValueAtTime(
            Math.min(1, Math.max(0, sound.volume / 100)),
            ctx.currentTime + FADE_SECONDS,
        );

        voice.current = { url: sound.url, audio, gain };
    }, [sound, enabled]);

    // Opruimen als de pagina weggaat.
    useEffect(() => {
        return () => {
            voice.current?.audio.pause();
            void context.current?.close();
            context.current = null;
        };
    }, []);

    return { unlock };
}

function fadeOut(ctx: AudioContext, voice: LocationVoice): void {
    const now = ctx.currentTime;
    voice.gain.gain.cancelScheduledValues(now);
    voice.gain.gain.setValueAtTime(voice.gain.gain.value, now);
    voice.gain.gain.linearRampToValueAtTime(0, now + FADE_SECONDS);

    window.setTimeout(
        () => {
            voice.audio.pause();
            voice.audio.removeAttribute('src');
            voice.audio.load();
            voice.gain.disconnect();
        },
        FADE_SECONDS * 1000 + 100,
    );
}

/**
 * Kabbelend water: bruine ruis door een laagdoorlaatfilter, met trage golven in het volume.
 */
function createWater(ctx: AudioContext, destination: AudioNode): GainNode {
    const seconds = 4;
    const buffer = ctx.createBuffer(
        1,
        ctx.sampleRate * seconds,
        ctx.sampleRate,
    );
    const data = buffer.getChannelData(0);
    let last = 0;

    for (let i = 0; i < data.length; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.5;
    }

    // Zachte overgang aan het eind van de lus, zodat je geen tik hoort.
    const fade = Math.floor(ctx.sampleRate * 0.05);

    for (let i = 0; i < fade; i++) {
        const f = i / fade;
        data[data.length - fade + i] =
            data[data.length - fade + i] * (1 - f) + data[i] * f;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 620;
    lowpass.Q.value = 0.6;

    // Golfjes: het filter en het volume bewegen langzaam op en neer.
    const swell = ctx.createGain();
    swell.gain.value = 0.75;

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.18;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 0.22;
    lfo.connect(lfoDepth).connect(swell.gain);

    const ripple = ctx.createOscillator();
    ripple.frequency.value = 0.47;
    const rippleDepth = ctx.createGain();
    rippleDepth.gain.value = 180;
    ripple.connect(rippleDepth).connect(lowpass.frequency);

    const gain = ctx.createGain();
    gain.gain.value = 0;

    noise.connect(lowpass).connect(swell).connect(gain).connect(destination);
    noise.start();
    lfo.start();
    ripple.start();

    return gain;
}
