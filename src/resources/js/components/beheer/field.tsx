import type { ReactNode } from 'react';
import { useEffect, useRef } from 'react';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

type Props = {
    id: string;
    label: ReactNode;
    error?: string;
    hint?: ReactNode;
    required?: boolean;
    className?: string;
    children: ReactNode;
};

/**
 * Formulierveld met label, uitleg en foutmelding direct bij het veld (technisch ontwerp 7.5).
 * Het invoerveld krijgt via `fieldProps` de juiste aria-koppelingen.
 */
export function Field({
    id,
    label,
    error,
    hint,
    required,
    className,
    children,
}: Props) {
    return (
        <div className={cn('grid content-start gap-1.5', className)}>
            <Label htmlFor={id} className="font-medium">
                {label}
                {required && (
                    <span className="text-primary" aria-hidden="true">
                        *
                    </span>
                )}
            </Label>
            {children}
            {hint && !error && (
                <p
                    id={`${id}-hint`}
                    className="text-xs text-pretty text-muted-foreground"
                >
                    {hint}
                </p>
            )}
            {error && (
                <p
                    id={`${id}-error`}
                    className="text-sm font-medium text-destructive"
                >
                    {error}
                </p>
            )}
        </div>
    );
}

/**
 * aria-attributen voor een invoerveld in een Field.
 */
export function fieldProps(id: string, error?: string, hint?: boolean) {
    return {
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error
            ? `${id}-error`
            : hint
              ? `${id}-hint`
              : undefined,
    } as const;
}

/**
 * Samenvatting van fouten bovenaan het formulier (technisch ontwerp 7.5).
 */
export function ErrorSummary({
    errors,
}: {
    errors: Record<string, string | undefined>;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const messages = [
        ...new Set(
            Object.values(errors).filter((message): message is string =>
                Boolean(message),
            ),
        ),
    ];
    const signature = messages.join('|');

    // Na opslaan met fouten: de samenvatting krijgt de focus en komt in beeld,
    // zodat ook schermlezer- en toetsenbordgebruikers meteen weten wat er mis is.
    useEffect(() => {
        if (signature === '' || !ref.current) {
            return;
        }

        const reduce = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;
        ref.current.focus({ preventScroll: true });
        ref.current.scrollIntoView({
            block: 'nearest',
            behavior: reduce ? 'auto' : 'smooth',
        });
    }, [signature]);

    if (messages.length === 0) {
        return null;
    }

    return (
        <div
            ref={ref}
            tabIndex={-1}
            role="alert"
            className="scroll-mt-28 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-destructive/30"
        >
            <p className="font-semibold text-destructive">
                {messages.length === 1
                    ? 'Er is 1 punt dat je nog moet aanpassen:'
                    : `Er zijn ${messages.length} punten die je nog moet aanpassen:`}
            </p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5 text-foreground/90">
                {messages.map((message) => (
                    <li key={message}>{message}</li>
                ))}
            </ul>
        </div>
    );
}
