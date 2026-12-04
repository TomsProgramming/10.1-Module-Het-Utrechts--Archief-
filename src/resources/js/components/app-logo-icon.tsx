import type { SVGAttributes } from 'react';

/**
 * Beeldmerk van het CMS: een brugboog boven het water van de Oudegracht.
 */
export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            {...props}
        >
            <path d="M3 13V8h18v5" />
            <path d="M7 13a5 5 0 0 1 10 0" />
            <path d="M3 17c1.5 0 1.5 1 3 1s1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1" />
        </svg>
    );
}
