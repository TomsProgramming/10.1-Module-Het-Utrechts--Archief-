import { useMemo, useRef, useState } from 'react';
import type { Clock } from '@/hooks/use-video-clock';
import { useClockFrame } from '@/hooks/use-video-clock';
import { activeLocationAt } from '@/lib/locations';
import type { TourLocation } from '@/lib/types';

/**
 * De actieve locatie. Elke frame wordt gecontroleerd, maar de React-state verandert
 * alleen als er echt een andere locatie actief wordt (technisch ontwerp 7.4).
 */
export function useActiveLocation(
    clock: Clock,
    locations: TourLocation[],
): TourLocation | null {
    const [activeId, setActiveId] = useState<number | null>(null);
    const lastId = useRef<number | null>(null);

    useClockFrame(clock, (time) => {
        const nextId = activeLocationAt(locations, time)?.id ?? null;

        if (nextId !== lastId.current) {
            lastId.current = nextId;
            setActiveId(nextId);
        }
    });

    // Afgeleid van de inhoud: na een update uit het CMS meteen de nieuwe tekst.
    return useMemo(
        () => locations.find((location) => location.id === activeId) ?? null,
        [locations, activeId],
    );
}
