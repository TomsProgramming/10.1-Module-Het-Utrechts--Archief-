import {
    Captions,
    CaptionsOff,
    Pause,
    Play,
    RotateCcw,
    RotateCw,
    SkipBack,
    SkipForward,
} from 'lucide-react';
import type { Clock } from '@/hooks/use-video-clock';
import { useClockTime } from '@/hooks/use-video-clock';
import { nextLocation, previousLocation } from '@/lib/locations';
import { formatTime } from '@/lib/time';
import type { TourLocation } from '@/lib/types';
import { KioskButton } from './kiosk-button';

type Props = {
    clock: Clock;
    locations: TourLocation[];
    paused: boolean;
    captionsOn: boolean;
    onToggleCaptions: () => void;
    onPrevious: () => void;
    onNext: () => void;
};

/**
 * Videobediening: afspelen/pauzeren, 10 seconden terug of vooruit, vorige en volgende plek
 * (technisch ontwerp 7.1). Alle knoppen zijn op het digibord minimaal 64 pixels hoog.
 *
 * Of 'Vorige plek' en 'Volgende plek' aan staan, hangt af van de tijd in de film. Die
 * komt uit useClockTime, zodat de knoppen meeveranderen terwijl de film speelt (B1).
 */
export function VideoControls({
    clock,
    locations,
    paused,
    captionsOn,
    onToggleCaptions,
    onPrevious,
    onNext,
}: Props) {
    const time = useClockTime(clock);
    const duration = clock.getDuration();
    const hasPrevious = previousLocation(locations, time) !== null;
    const hasNext = nextLocation(locations, time) !== null;

    return (
        <div
            className="flex items-center justify-between gap-kg"
            role="group"
            aria-label="Bediening van de film"
        >
            <div className="flex items-center gap-[clamp(0.25rem,0.5vw,1.25rem)]">
                <KioskButton
                    variant="soft"
                    onClick={onPrevious}
                    disabled={!hasPrevious}
                    aria-label="Vorige plek"
                >
                    <SkipBack aria-hidden="true" />
                    <span className="hidden xl:inline">Vorige plek</span>
                </KioskButton>
                <KioskButton
                    variant="soft"
                    size="icon"
                    onClick={() => clock.seek(clock.getTime() - 10)}
                    aria-label="10 seconden terug"
                >
                    <span className="relative inline-grid place-items-center">
                        <RotateCcw
                            aria-hidden="true"
                            className="size-[1.45em]!"
                        />
                        <span
                            aria-hidden="true"
                            className="absolute text-[0.42em] font-bold"
                        >
                            10
                        </span>
                    </span>
                </KioskButton>
                <KioskButton
                    variant="primary"
                    size="icon"
                    onClick={clock.toggle}
                    aria-label={paused ? 'Afspelen' : 'Pauzeren'}
                    className="size-[calc(var(--spacing-kc)*1.15)] text-k-lg"
                >
                    {paused ? (
                        <Play
                            aria-hidden="true"
                            className="ml-[0.1em] fill-current"
                        />
                    ) : (
                        <Pause aria-hidden="true" className="fill-current" />
                    )}
                </KioskButton>
                <KioskButton
                    variant="soft"
                    size="icon"
                    onClick={() => clock.seek(clock.getTime() + 10)}
                    aria-label="10 seconden vooruit"
                >
                    <span className="relative inline-grid place-items-center">
                        <RotateCw
                            aria-hidden="true"
                            className="size-[1.45em]!"
                        />
                        <span
                            aria-hidden="true"
                            className="absolute text-[0.42em] font-bold"
                        >
                            10
                        </span>
                    </span>
                </KioskButton>
                <KioskButton
                    variant="soft"
                    onClick={onNext}
                    disabled={!hasNext}
                    aria-label="Volgende plek"
                >
                    <span className="hidden xl:inline">Volgende plek</span>
                    <SkipForward aria-hidden="true" />
                </KioskButton>
            </div>

            <div className="flex items-center gap-[clamp(0.25rem,0.5vw,1.25rem)]">
                <p
                    className="text-k-sm font-semibold text-inkt/75 tabular-nums"
                    aria-hidden="true"
                >
                    {formatTime(time)} <span className="text-inkt/35">/</span>{' '}
                    {formatTime(duration)}
                </p>
                <KioskButton
                    variant="soft"
                    size="icon"
                    pressed={captionsOn}
                    onClick={onToggleCaptions}
                    aria-pressed={captionsOn}
                    aria-label="Ondertitels"
                >
                    {captionsOn ? (
                        <Captions aria-hidden="true" />
                    ) : (
                        <CaptionsOff aria-hidden="true" />
                    )}
                </KioskButton>
            </div>
        </div>
    );
}
