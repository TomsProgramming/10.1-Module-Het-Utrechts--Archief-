import { useEffect, useLayoutEffect, useRef } from 'react';

const EVENTS = [
    'pointerdown',
    'pointermove',
    'keydown',
    'wheel',
    'touchstart',
] as const;

/**
 * Terug naar het begin: na `timeoutSeconds` zonder aanraking of toets roept dit `onIdle` aan
 * (technisch ontwerp 7.1, standaard 90 seconden).
 */
export function useIdleTimer(
    timeoutSeconds: number,
    onIdle: () => void,
    enabled: boolean,
): void {
    const onIdleRef = useRef(onIdle);

    useLayoutEffect(() => {
        onIdleRef.current = onIdle;
    });

    useEffect(() => {
        if (!enabled) {
            return;
        }

        let timer = 0;
        let lastMove = 0;

        const restart = () => {
            window.clearTimeout(timer);
            timer = window.setTimeout(
                () => onIdleRef.current(),
                timeoutSeconds * 1000,
            );
        };

        const handle = (event: Event) => {
            // Een muis die alleen beweegt, telt maar eens per seconde mee.
            if (event.type === 'pointermove') {
                const now = performance.now();

                if (now - lastMove < 1000) {
                    return;
                }

                lastMove = now;
            }

            restart();
        };

        EVENTS.forEach((type) =>
            window.addEventListener(type, handle, {
                passive: true,
                capture: true,
            }),
        );
        restart();

        return () => {
            window.clearTimeout(timer);
            EVENTS.forEach((type) =>
                window.removeEventListener(type, handle, { capture: true }),
            );
        };
    }, [enabled, timeoutSeconds]);
}
