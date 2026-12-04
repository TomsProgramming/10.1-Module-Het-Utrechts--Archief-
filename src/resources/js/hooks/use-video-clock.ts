import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import { clamp } from '@/lib/time';

/**
 * Eén klok voor de hele webapp: de tijd van de video.
 * Laadt de video niet (bijvoorbeeld zonder netwerk), dan loopt een gesimuleerde
 * klok mee, zodat kaart, tijdlijn en infopanelen gewoon blijven werken.
 */
export type Clock = {
    getTime: () => number;
    getDuration: () => number;
    isPaused: () => boolean;
    play: () => void;
    pause: () => void;
    toggle: () => void;
    seek: (time: number) => void;
};

export type ClockMode = 'video' | 'voorbeeld';

type Options = {
    src: string | null;
    duration: number;
    /** Begin op pauze (CMS) in plaats van meteen af te spelen (webapp). */
    startPaused?: boolean;
};

export function useVideoClock({ src, duration, startPaused = false }: Options) {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    // De video die niet wilde laden; bij een andere video proberen we het opnieuw.
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const [paused, setPaused] = useState(startPaused);
    const mode: ClockMode = src && failedSrc !== src ? 'video' : 'voorbeeld';
    const modeRef = useRef<ClockMode>(mode);
    const durationRef = useRef(duration);

    // Gesimuleerde klok: tijd = offset + verstreken tijd sinds startedAt.
    const simulated = useRef({ offset: 0, startedAt: 0, paused: startPaused });

    useLayoutEffect(() => {
        modeRef.current = mode;
        durationRef.current = duration;
    }, [mode, duration]);

    useEffect(() => {
        simulated.current.startedAt = performance.now();
    }, []);

    const getDuration = useCallback((): number => {
        const video = videoRef.current;

        if (
            modeRef.current === 'video' &&
            video &&
            Number.isFinite(video.duration) &&
            video.duration > 0
        ) {
            return video.duration;
        }

        return durationRef.current;
    }, []);

    const getTime = useCallback((): number => {
        const video = videoRef.current;

        if (modeRef.current === 'video' && video) {
            return video.currentTime;
        }

        const state = simulated.current;
        const total = durationRef.current;

        if (state.paused) {
            return state.offset;
        }

        const elapsed =
            state.offset + (performance.now() - state.startedAt) / 1000;

        // In een lus, net als de video.
        return total > 0 ? elapsed % total : elapsed;
    }, []);

    const isPaused = useCallback((): boolean => {
        const video = videoRef.current;

        if (modeRef.current === 'video' && video) {
            return video.paused;
        }

        return simulated.current.paused;
    }, []);

    const play = useCallback(() => {
        const video = videoRef.current;

        if (modeRef.current === 'video' && video) {
            video.play().catch(() => {
                // Autoplay geweigerd: blijft op pauze; de bezoeker kan zelf op afspelen tikken.
                setPaused(true);
            });

            return;
        }

        const state = simulated.current;

        if (state.paused) {
            state.startedAt = performance.now();
            state.paused = false;
        }

        setPaused(false);
    }, []);

    const pause = useCallback(() => {
        const video = videoRef.current;

        if (modeRef.current === 'video' && video) {
            video.pause();

            return;
        }

        const state = simulated.current;

        if (!state.paused) {
            state.offset = getTime();
            state.paused = true;
        }

        setPaused(true);
    }, [getTime]);

    const toggle = useCallback(() => {
        if (isPaused()) {
            play();
        } else {
            pause();
        }
    }, [isPaused, pause, play]);

    const seek = useCallback(
        (time: number) => {
            const target = clamp(time, 0, Math.max(0, getDuration() - 0.05));
            const video = videoRef.current;

            if (modeRef.current === 'video' && video) {
                // fastSeek is sneller maar minder precies; voor een locatie willen we precies.
                video.currentTime = target;

                return;
            }

            const state = simulated.current;
            state.offset = target;
            state.startedAt = performance.now();
        },
        [getDuration],
    );

    // Pauze-status van de video volgen.
    useEffect(() => {
        const video = videoRef.current;

        if (mode !== 'video' || !video) {
            return;
        }

        const sync = () => setPaused(video.paused);
        const fail = () => setFailedSrc(src);

        video.addEventListener('play', sync);
        video.addEventListener('pause', sync);
        video.addEventListener('error', fail);
        sync();

        return () => {
            video.removeEventListener('play', sync);
            video.removeEventListener('pause', sync);
            video.removeEventListener('error', fail);
        };
    }, [mode, src]);

    const clock = useMemo<Clock>(
        () => ({ getTime, getDuration, isPaused, play, pause, toggle, seek }),
        [getTime, getDuration, isPaused, play, pause, toggle, seek],
    );

    return { clock, videoRef, mode, paused };
}

/**
 * Roept `callback` elke frame aan met de tijd van de klok (requestAnimationFrame).
 * De callback werkt direct op de DOM of Leaflet, zodat React niet elke frame hertekent.
 */
export function useClockFrame(
    clock: Clock,
    callback: (time: number) => void,
): void {
    const callbackRef = useRef(callback);

    useLayoutEffect(() => {
        callbackRef.current = callback;
    });

    useEffect(() => {
        let frame = 0;

        const tick = () => {
            callbackRef.current(clock.getTime());
            frame = requestAnimationFrame(tick);
        };

        frame = requestAnimationFrame(tick);

        return () => cancelAnimationFrame(frame);
    }, [clock]);
}

/**
 * De tijd als React-state, maar maar een paar keer per seconde (voor tijdweergaves).
 */
export function useClockTime(clock: Clock, intervalMs = 250): number {
    const [time, setTime] = useState(() => clock.getTime());

    useEffect(() => {
        const id = window.setInterval(() => {
            const next = clock.getTime();
            setTime((previous) =>
                Math.abs(previous - next) >= 0.2 ? next : previous,
            );
        }, intervalMs);

        return () => window.clearInterval(id);
    }, [clock, intervalMs]);

    return time;
}
