import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Props = {
    title: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
    className?: string;
};

/**
 * Kop van een CMS-pagina. De belangrijkste knop (zoals Opslaan) staat altijd rechtsboven
 * en blijft zichtbaar bij scrollen (technisch ontwerp 8.2).
 */
export function PageHeader({ title, description, actions, className }: Props) {
    return (
        <div
            className={cn(
                'sticky top-0 z-20 -mx-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-border/70 bg-background/90 px-4 py-4 backdrop-blur-md supports-[backdrop-filter]:bg-background/75 md:-mx-6 md:px-6',
                className,
            )}
        >
            <div className="min-w-0">
                <h1 className="text-2xl font-bold tracking-tight text-balance">
                    {title}
                </h1>
                {description && (
                    <p className="mt-1 max-w-3xl text-sm text-pretty text-muted-foreground">
                        {description}
                    </p>
                )}
            </div>
            {actions && (
                <div className="flex flex-wrap items-center gap-2">
                    {actions}
                </div>
            )}
        </div>
    );
}

/**
 * Ruimte rond de inhoud van een CMS-pagina.
 */
export function PageBody({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'flex flex-1 flex-col gap-6 px-4 pb-10 md:px-6',
                className,
            )}
        >
            {children}
        </div>
    );
}
