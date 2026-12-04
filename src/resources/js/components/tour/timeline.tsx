import type { KeyboardEvent, PointerEvent } from 'react';
import { useRef, useState } from 'react';
import type { Clock } from '@/hooks/use-video-clock';
import { useClockFrame, useClockTime } from '@/hooks/use-video-clock';
import { clamp, formatTime, spokenTime } from '@/lib/time';
import type { TourLocation } from '@/lib/types';
import { cn } from '@/lib/utils';

type Props = {
    clock: Clock;
    locations: TourLocation[];
    active: TourLocation | null;
    onSelect: (location: TourLocation) => void;
};

/**
 * Tijdlijn onderaan: laat zien waar je bent, met alle locaties als grote aanraakpunten.
 * De balk is met een vinger te verslepen en met de pijltjestoetsen te bedienen.
 */
export function Timeline({ clock, locations, active, onSelect }: Props) {
    const trackRef = useRef<HTMLDivElement>(null);
    const progressRef = useRef<HTMLDivElement>(null);
    const thumbRef = useRef<HTMLDivElement>(null);
    const [scrub, setScrub] = useState<number | null>(null);
    const lastSeek = useRef(0);
    const time = useClockTime(clock, 500);
    const duration = Math.max(1, clock.getDuration());

    // Voortgang elke frame via transform, zonder React opnieuw te laten tekenen.
    useClockFrame(clock, (now) => {
        const f = clamp(
            (scrub ?? now) / Math.max(1, clock.getDuration()),
            0,
            1,
        );

        if (progressRef.current) {
            progressRef.current.style.transform = `scaleX(${f})`;
        }

        if (thumbRef.current) {
            thumbRef.current.style.left = `${f * 100}%`;
        }
    });

    const timeFromPointer = (event: PointerEvent<HTMLDivElement>) => {
        const rect = trackRef.current?.getBoundingClientRect();

        if (!rect) {
            return 0;
        }

        return (
            clamp((event.clientX - rect.left) / rect.width, 0, 1) *
            clock.getDuration()
        );
    };

    const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
        // Alleen de eerste vinger telt; een tweede vinger laat de balk niet springen.
        if (scrub !== null) {
            return;
        }

        event.currentTarget.setPointerCapture(event.pointerId);
        const t = timeFromPointer(event);
        setScrub(t);
        clock.seek(t);
        lastSeek.current = performance.now();
    };

    const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
        if (
            scrub === null ||
            !event.currentTarget.hasPointerCapture(event.pointerId)
        ) {
            return;
        }

        const t = timeFromPointer(event);
        setScrub(t);

        // Niet bij elke beweging spoelen: dat maakt de video traag.
        if (performance.now() - lastSeek.current > 120) {
            clock.seek(t);
            lastSeek.current = performance.now();
        }
    };

    const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
        if (scrub === null) {
            return;
        }

        clock.seek(timeFromPointer(event));
        setScrub(null);
    };

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const steps: Record<string, number> = {
            ArrowLeft: -5,
            ArrowDown: -5,
            ArrowRight: 5,
            ArrowUp: 5,
            PageDown: -30,
            PageUp: 30,
        };

        if (event.key in steps) {
            event.preventDefault();
            clock.seek(clock.getTime() + steps[event.key]);
        } else if (event.key === 'Home') {
            event.preventDefault();
            clock.seek(0);
        } else if (event.key === 'End') {
            event.preventDefault();
            clock.seek(clock.getDuration() - 1);
        }
    };

    const shown = scrub ?? time;

    return (
        <div className="relative px-[calc(var(--spacing-kt)/2)] pt-[calc(var(--spacing-kt)*0.95)] pb-[clamp(0.25rem,0.4vw,1rem)]">
            {/* Locaties als aanraakpunten boven de balk. */}
            <ol
                className="pointer-events-none absolute inset-x-[calc(var(--spacing-kt)/2)] top-0 h-kt"
                aria-label="Plekken in de film"
            >
                {locations.map((location) => {
                    const isActive = active?.id === location.id;

                    return (
                        <li
                            key={location.id}
                            className="absolute top-0 -translate-x-1/2"
                            style={{
                                left: `${(location.start / duration) * 100}%`,
                            }}
                        >
                            <button
                                type="button"
                                onClick={() => onSelect(location)}
                                className={cn(
                                    'pointer-events-auto grid size-kt pressable cursor-pointer place-items-center rounded-full border-[0.18em] text-k-xs font-bold tabular-nums',
                                    isActive
                                        ? 'border-white bg-hua-rood text-white shadow-[0_4px_14px_-4px_rgb(215_47_25/0.7)]'
                                        : 'border-papier bg-inkt text-white',
                                )}
                                aria-label={`${location.code} ${location.name}, ${formatTime(location.start)}`}
                                aria-current={isActive ? 'step' : undefined}
                            >
                                {location.code}
                            </button>
                        </li>
                    );
                })}
            </ol>

            <div
                ref={trackRef}
                role="slider"
                tabIndex={0}
                aria-label="Tijd in de film"
                aria-valuemin={0}
                aria-valuemax={Math.round(duration)}
                aria-valuenow={Math.round(shown)}
                aria-valuetext={`${spokenTime(shown)} van ${spokenTime(duration)}`}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                onKeyDown={onKeyDown}
                className="group relative flex h-[clamp(2.75rem,2.6vw,6rem)] cursor-pointer touch-none items-center rounded-full outline-none"
            >
                <div className="relative h-[clamp(0.5rem,0.5vw,1.25rem)] w-full overflow-hidden rounded-full bg-inkt/12">
                    {/* Tijdvakken van de locaties. */}
                    {locations.map((location) => (
                        <span
                            key={location.id}
                            aria-hidden="true"
                            className={cn(
                                'absolute inset-y-0 border-l-2 border-papier',
                                active?.id === location.id
                                    ? 'bg-hua-rood/25'
                                    : 'bg-inkt/6',
                            )}
                            style={{
                                left: `${(location.start / duration) * 100}%`,
                                width: `${((location.end - location.start) / duration) * 100}%`,
                            }}
                        />
                    ))}
                    <div
                        ref={progressRef}
                        className="tijdlijn-voortgang absolute inset-0 rounded-full bg-hua-rood"
                        style={{ transform: 'scaleX(0)' }}
                    />
                </div>

                <div
                    ref={thumbRef}
                    aria-hidden="true"
                    className={cn(
                        'pointer-events-none absolute top-1/2 size-[clamp(1.5rem,1.5vw,3.5rem)] -translate-x-1/2 -translate-y-1/2 rounded-full border-[0.22em] border-white bg-hua-rood shadow-[0_2px_10px_rgb(0_0_0/0.25)] transition-[scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-focus-visible:outline-[0.2em] group-focus-visible:outline-offset-[0.15em] group-focus-visible:outline-hua-blauw group-focus-visible:outline-solid',
                        scrub !== null && 'scale-[1.35]',
                    )}
                    style={{ left: '0%' }}
                >
                    {scrub !== null && (
                        <span className="absolute bottom-full left-1/2 mb-[0.6em] -translate-x-1/2 rounded-full bg-inkt px-[0.7em] py-[0.25em] text-k-sm font-semibold whitespace-nowrap text-white tabular-nums">
                            {formatTime(scrub)}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
