import { router } from '@inertiajs/react';
import { useEffect, useLayoutEffect, useRef } from 'react';

const MESSAGE =
    'Je hebt wijzigingen die nog niet zijn opgeslagen. Weet je zeker dat je deze pagina wilt verlaten?';

/**
 * Waarschuwing bij het verlaten van een pagina met niet-opgeslagen wijzigingen (technisch ontwerp 7.5).
 * Werkt bij navigeren binnen het CMS én bij sluiten of herladen van het tabblad.
 */
export function useUnsavedChanges(dirty: boolean): void {
    const dirtyRef = useRef(dirty);

    useLayoutEffect(() => {
        dirtyRef.current = dirty;
    });

    useEffect(() => {
        const onBeforeUnload = (event: BeforeUnloadEvent) => {
            if (dirtyRef.current) {
                event.preventDefault();
            }
        };

        const removeRouterListener = router.on('before', (event) => {
            const visit = event.detail.visit;

            // Opslaan zelf (POST/PUT/PATCH/DELETE) mag altijd; alleen weg-navigeren vraagt bevestiging.
            if (!dirtyRef.current || visit.method !== 'get') {
                return;
            }

            if (!window.confirm(MESSAGE)) {
                event.preventDefault();
            }
        });

        window.addEventListener('beforeunload', onBeforeUnload);

        return () => {
            window.removeEventListener('beforeunload', onBeforeUnload);
            removeRouterListener();
        };
    }, []);
}
