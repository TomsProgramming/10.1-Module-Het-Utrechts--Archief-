import { useCallback, useRef } from 'react';

/**
 * Zet de toetsenbordfocus na het sluiten van een pop-up terug op de knop die hem opende
 * (WCAG 2.4.3, testrapport B3).
 *
 * Radix doet dat zelf alleen met een Dialog.Trigger. Onze pop-ups gaan open via state,
 * dus onthouden we hier welk element de focus had toen de pop-up openging.
 * Geef het resultaat mee aan `DialogPrimitive.Content`.
 */
export function useReturnFocus() {
    const origin = useRef<HTMLElement | null>(null);

    // Draait voordat Radix de focus naar de pop-up verplaatst.
    const onOpenAutoFocus = useCallback(() => {
        const active = document.activeElement;
        origin.current =
            active instanceof HTMLElement && active !== document.body
                ? active
                : null;
    }, []);

    const onCloseAutoFocus = useCallback((event: Event) => {
        const target = origin.current;
        origin.current = null;

        // Staat de knop er niet meer, of is de app terug in de wachtstand, dan doen we niets.
        if (!target?.isConnected || target.closest('[inert]')) {
            return;
        }

        event.preventDefault();
        target.focus({ preventScroll: true });
    }, []);

    return { onOpenAutoFocus, onCloseAutoFocus };
}
