import { cn } from '@/lib/utils';

/**
 * Het nummer van een locatie, zoals op de kaart in de webapp.
 */
export function CodeBadge({
    code,
    className,
}: {
    code: string;
    className?: string;
}) {
    return (
        <span
            className={cn(
                'grid size-8 shrink-0 place-items-center rounded-full bg-foreground text-xs font-bold text-background tabular-nums',
                className,
            )}
            aria-hidden="true"
        >
            {code}
        </span>
    );
}
