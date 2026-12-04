import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useReturnFocus } from '@/hooks/use-return-focus';
import { cn } from '@/lib/utils';
import { KioskButton } from './kiosk-button';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: ReactNode;
    description?: ReactNode;
    children: ReactNode;
    footer?: ReactNode;
    className?: string;
    /** Verberg de sluitknop rechtsboven (bijvoorbeeld bij de introductie met een grote startknop). */
    hideClose?: boolean;
};

/**
 * Pop-up voor het digibord: groot, met een duidelijke sluitknop en Esc om te sluiten (WCAG, T12).
 * Radix zorgt voor de focus en de juiste ARIA-rollen.
 */
export function KioskDialog({
    open,
    onOpenChange,
    title,
    description,
    children,
    footer,
    className,
    hideClose,
}: Props) {
    const returnFocus = useReturnFocus();

    return (
        <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
            <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-inkt/45 backdrop-blur-[2px] data-[state=closed]:animate-out data-[state=closed]:duration-150 data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:duration-200 data-[state=open]:fade-in-0" />
                <DialogPrimitive.Content
                    {...returnFocus}
                    className={cn(
                        'kiosk fixed top-1/2 left-1/2 z-50 flex max-h-[min(88dvh,100%)] w-[min(92vw,62em)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[clamp(1rem,1.4vw,2.5rem)] bg-papier text-k-base shadow-[0_30px_80px_-20px_rgb(0_0_0/0.45)] outline-none',
                        'data-[state=open]:animate-in data-[state=open]:duration-250 data-[state=open]:ease-[cubic-bezier(0.23,1,0.32,1)] data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
                        'data-[state=closed]:animate-out data-[state=closed]:duration-150 data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-[0.98]',
                        className,
                    )}
                >
                    <div className="flex items-start justify-between gap-[1em] px-[clamp(1.25rem,2.2vw,4rem)] pt-[clamp(1.25rem,2vw,3.5rem)]">
                        <div className="min-w-0">
                            <DialogPrimitive.Title className="text-k-xl leading-[1.1] font-bold tracking-[-0.015em] text-balance">
                                {title}
                            </DialogPrimitive.Title>
                            {description ? (
                                <DialogPrimitive.Description className="mt-[0.4em] text-k-sm text-inkt/70">
                                    {description}
                                </DialogPrimitive.Description>
                            ) : (
                                <DialogPrimitive.Description className="sr-only">
                                    Pop-up
                                </DialogPrimitive.Description>
                            )}
                        </div>
                        {!hideClose && (
                            <DialogPrimitive.Close asChild>
                                <KioskButton
                                    variant="soft"
                                    size="icon"
                                    aria-label="Sluiten"
                                    className="-mt-[0.15em] -mr-[0.25em]"
                                >
                                    <X aria-hidden="true" />
                                </KioskButton>
                            </DialogPrimitive.Close>
                        )}
                    </div>

                    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-[clamp(1.25rem,2.2vw,4rem)] py-[clamp(1rem,1.6vw,3rem)]">
                        {children}
                    </div>

                    {footer && (
                        <div className="flex flex-wrap items-center justify-end gap-[0.75em] border-t border-inkt/10 px-[clamp(1.25rem,2.2vw,4rem)] py-[clamp(0.875rem,1.2vw,2.25rem)]">
                            {footer}
                        </div>
                    )}
                </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    );
}
