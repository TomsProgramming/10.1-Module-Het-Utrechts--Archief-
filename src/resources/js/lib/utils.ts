import type { InertiaLinkProps } from '@inertiajs/react';
import { clsx } from 'clsx';
import type { ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// De eigen lettergroottes voor het digibord (text-k-xs tot en met text-k-2xl, zie app.css)
// zijn lettergroottes, geen kleuren. Zonder deze regel ziet tailwind-merge ze als tekstkleur
// en haalt het een van de twee weg naast bijvoorbeeld text-white (B7).
const twMerge = extendTailwindMerge({
    extend: {
        classGroups: {
            'font-size': [
                { text: ['k-xs', 'k-sm', 'k-base', 'k-lg', 'k-xl', 'k-2xl'] },
            ],
        },
    },
});

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function toUrl(url: NonNullable<InertiaLinkProps['href']>): string {
    return typeof url === 'string' ? url : url.url;
}
