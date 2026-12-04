import { useSyncExternalStore } from 'react';

/**
 * Of een media query nu klopt, bijvoorbeeld '(orientation: portrait)'.
 */
export function useMediaQuery(query: string): boolean {
    return useSyncExternalStore(
        (onChange) => {
            const list = window.matchMedia(query);
            list.addEventListener('change', onChange);

            return () => list.removeEventListener('change', onChange);
        },
        () => window.matchMedia(query).matches,
        () => false,
    );
}
