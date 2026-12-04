import { ChevronUp, Maximize2 } from 'lucide-react';
import { useEffect } from 'react';
import { formatTime } from '@/lib/time';
import { paragraphs } from '@/lib/locations';
import type { TourImage, TourLocation } from '@/lib/types';
import { cn } from '@/lib/utils';

type Props = {
    active: TourLocation | null;
    next: TourLocation | null;
    onOpenImage: (images: TourImage[], index: number) => void;
    /** Staand scherm: het paneel schuift van onderen omhoog. */
    expanded?: boolean;
    onToggleExpanded?: () => void;
};

/**
 * Infopaneel van de actieve locatie: code, naam, tekst en maximaal drie archiefbeelden.
 */
export function LocationPanel({
    active,
    next,
    onOpenImage,
    expanded = true,
    onToggleExpanded,
}: Props) {
    usePreloadImages(next);

    return (
        <section
            aria-labelledby="locatie-titel"
            className="relative flex min-h-0 flex-col overflow-hidden rounded-[clamp(0.75rem,1vw,2rem)] bg-white shadow-[0_0_0_1px_rgb(27_26_23/0.07),0_10px_30px_-18px_rgb(27_26_23/0.35)]"
        >
            {/* Aankondiging voor schermlezers als er een nieuwe plek in beeld komt (WCAG 4.1.2). */}
            <p className="sr-only" aria-live="polite" aria-atomic="true">
                {active ? `Nu in beeld: ${active.code}, ${active.name}` : ''}
            </p>

            {active ? (
                <div
                    key={active.id}
                    className="flex min-h-0 flex-1 animate-in flex-col duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] fade-in-0 slide-in-from-bottom-2"
                >
                    <header className="flex items-start gap-[0.75em] px-[clamp(1rem,1.4vw,3rem)] pt-[clamp(0.875rem,1.2vw,2.75rem)] text-k-base">
                        <span
                            className={cn(
                                'grid min-w-[2.4em] shrink-0 place-items-center rounded-[0.45em] px-[0.35em] py-[0.25em] text-k-lg leading-none font-bold tabular-nums',
                                active.kind === 'brug'
                                    ? 'bg-hua-rood text-white'
                                    : 'bg-inkt text-white',
                            )}
                            aria-hidden="true"
                        >
                            {active.code}
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="text-k-xs font-semibold tracking-[0.06em] text-hua-groen uppercase">
                                {active.kind === 'brug'
                                    ? 'Brug'
                                    : 'Plek langs de gracht'}
                            </p>
                            <h2
                                id="locatie-titel"
                                className="text-k-xl leading-[1.08] font-bold tracking-[-0.015em] text-balance"
                            >
                                <span className="sr-only">{active.code} </span>
                                {active.name}
                            </h2>
                        </div>
                        {onToggleExpanded && (
                            <button
                                type="button"
                                onClick={onToggleExpanded}
                                className="grid size-kc shrink-0 pressable cursor-pointer place-items-center rounded-full bg-papier text-inkt"
                                aria-expanded={expanded}
                                aria-label={
                                    expanded ? 'Tekst inklappen' : 'Lees meer'
                                }
                            >
                                <ChevronUp
                                    className={cn(
                                        'size-[1.3em] transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]',
                                        expanded && 'rotate-180',
                                    )}
                                    aria-hidden="true"
                                />
                            </button>
                        )}
                    </header>

                    <div
                        className={cn(
                            'relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-[clamp(1rem,1.4vw,3rem)] pt-[0.75em] pb-[1em] text-k-base leading-[1.55]',
                            '[mask-image:linear-gradient(to_bottom,black_calc(100%-2.5em),transparent)]',
                            !expanded && 'hidden',
                        )}
                    >
                        <div className="max-w-[38em] space-y-[0.8em] text-pretty">
                            {paragraphs(active.text).map((paragraph, index) => (
                                <p key={index}>{paragraph}</p>
                            ))}
                        </div>
                    </div>

                    {active.images.length > 0 && expanded && (
                        <ul
                            className="grid grid-cols-3 gap-[clamp(0.375rem,0.6vw,1.25rem)] px-[clamp(1rem,1.4vw,3rem)] pb-[clamp(0.875rem,1.2vw,2.75rem)]"
                            aria-label="Archiefbeelden"
                        >
                            {active.images.slice(0, 3).map((image, index) => (
                                <li key={image.id}>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            onOpenImage(
                                                active.images.slice(0, 3),
                                                index,
                                            )
                                        }
                                        className="group relative block aspect-[4/3] w-full pressable cursor-pointer overflow-hidden rounded-[clamp(0.5rem,0.7vw,1.5rem)] bg-papier-donker"
                                        aria-label={`Bekijk beeld groot: ${image.alt}`}
                                    >
                                        <img
                                            src={image.thumb}
                                            alt=""
                                            width={image.width ?? undefined}
                                            height={image.height ?? undefined}
                                            loading="lazy"
                                            decoding="async"
                                            className="size-full object-cover"
                                            draggable={false}
                                        />
                                        <span
                                            className="absolute right-[0.4em] bottom-[0.4em] grid size-[2em] place-items-center rounded-full bg-black/55 text-k-xs text-white"
                                            aria-hidden="true"
                                        >
                                            <Maximize2 className="size-[1em]" />
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            ) : (
                <div className="flex flex-1 flex-col justify-center gap-[0.5em] px-[clamp(1rem,1.4vw,3rem)] py-[1em] text-k-base">
                    <h2 id="locatie-titel" className="text-k-lg font-bold">
                        Vaar mee over de Oudegracht
                    </h2>
                    {next ? (
                        <p className="text-inkt/75">
                            Straks in beeld:{' '}
                            <strong className="text-inkt">
                                {next.code} {next.name}
                            </strong>{' '}
                            (bij {formatTime(next.start)}).
                        </p>
                    ) : (
                        <p className="text-inkt/75">
                            Tik op een punt op de kaart of de tijdlijn om naar
                            een plek te varen.
                        </p>
                    )}
                </div>
            )}
        </section>
    );
}

/**
 * De beelden van de volgende locatie alvast laden, zodat ze direct verschijnen (technisch ontwerp 10.1).
 */
function usePreloadImages(next: TourLocation | null) {
    useEffect(() => {
        if (!next) {
            return;
        }

        next.images.slice(0, 3).forEach((image) => {
            const thumb = new Image();
            thumb.src = image.thumb;
        });
    }, [next]);
}
