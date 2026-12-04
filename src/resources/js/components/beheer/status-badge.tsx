import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Tone = 'success' | 'warning' | 'neutral' | 'danger' | 'info';

const tones: Record<Tone, string> = {
    success: 'bg-success/12 text-success ring-success/25',
    warning: 'bg-warning/12 text-warning ring-warning/30',
    neutral: 'bg-muted text-muted-foreground ring-border',
    danger: 'bg-destructive/10 text-destructive ring-destructive/25',
    info: 'bg-hua-blauw/10 text-hua-blauw ring-hua-blauw/25 dark:text-[#9fb0f0]',
};

/**
 * Klein label voor een status, zoals ‘Gepubliceerd’ of ‘Tekst ontbreekt’.
 * Kleur is nooit de enige aanwijzing: de tekst zegt altijd wat er aan de hand is.
 */
export function StatusBadge({
    tone = 'neutral',
    children,
    className,
}: {
    tone?: Tone;
    children: ReactNode;
    className?: string;
}) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset',
                tones[tone],
                className,
            )}
        >
            {children}
        </span>
    );
}
