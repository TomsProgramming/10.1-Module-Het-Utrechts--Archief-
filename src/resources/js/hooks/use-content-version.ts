import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { TourContent } from '@/lib/types';

const CHECK_EVERY_MS = 5 * 60 * 1000;

/**
 * Inhoud verversen (technisch ontwerp 7.1, figuur 4):
 * elke 5 minuten vraagt de app /api/tour/versie op. Is de inhoud veranderd,
 * dan haalt hij /api/tour op, maar pas als niemand de app gebruikt.
 */
export function useContentVersion(
    current: TourContent,
    idle: boolean,
    onUpdate: (content: TourContent) => void,
): void {
    const [pending, setPending] = useState(false);
    const onUpdateRef = useRef(onUpdate);
    const versionRef = useRef(current.version);

    useLayoutEffect(() => {
        onUpdateRef.current = onUpdate;
        versionRef.current = current.version;
    });

    // Elke 5 minuten de versie controleren.
    useEffect(() => {
        const check = async () => {
            try {
                const response = await fetch('/api/tour/versie', {
                    headers: { Accept: 'application/json' },
                    cache: 'no-store',
                });

                if (!response.ok) {
                    return;
                }

                const { version } = (await response.json()) as {
                    version: string;
                };

                if (version && version !== versionRef.current) {
                    setPending(true);
                }
            } catch {
                // Geen internet of server: gewoon doorgaan met de huidige inhoud.
            }
        };

        const id = window.setInterval(check, CHECK_EVERY_MS);

        return () => window.clearInterval(id);
    }, []);

    // Nieuwe inhoud ophalen zodra de app weer in de startweergave staat.
    useEffect(() => {
        if (!pending || !idle) {
            return;
        }

        let cancelled = false;

        const load = async () => {
            try {
                const response = await fetch('/api/tour', {
                    headers: { Accept: 'application/json' },
                    cache: 'no-store',
                });

                if (!response.ok || cancelled) {
                    return;
                }

                const content = (await response.json()) as TourContent;

                if (!cancelled) {
                    setPending(false);
                    onUpdateRef.current(content);
                }
            } catch {
                // Volgende keer opnieuw proberen.
            }
        };

        void load();

        return () => {
            cancelled = true;
        };
    }, [pending, idle]);
}
