import { Pause, Play } from 'lucide-react';
import type { RefObject } from 'react';
import { Button } from '@/components/ui/button';
import type { Clock, ClockMode } from '@/hooks/use-video-clock';
import { useClockTime } from '@/hooks/use-video-clock';
import { formatTimePrecise } from '@/lib/time';

type Props = {
    clock: Clock;
    videoRef: RefObject<HTMLVideoElement | null>;
    mode: ClockMode;
    src: string | null;
    poster: string | null;
    paused: boolean;
};

/**
 * Filmspeler in het CMS, met precieze bediening (tienden van seconden).
 * Laadt de film niet, dan loopt een klok mee, zodat tijden toch te kiezen zijn.
 */
export function CmsPlayer({
    clock,
    videoRef,
    mode,
    src,
    poster,
    paused,
}: Props) {
    const time = useClockTime(clock, 100);
    const duration = clock.getDuration();

    return (
        <div className="overflow-hidden rounded-xl border bg-card">
            <div className="relative aspect-video bg-film">
                {mode === 'video' && src ? (
                    <video
                        ref={videoRef}
                        src={src}
                        poster={poster ?? undefined}
                        className="size-full object-contain"
                        muted
                        playsInline
                        preload="auto"
                        onClick={clock.toggle}
                        aria-label="Film"
                    />
                ) : (
                    <div className="grid size-full place-items-center p-6 text-center text-sm text-white/75">
                        <div>
                            <p className="font-semibold text-white">
                                De film kan nu niet worden geladen
                            </p>
                            <p className="mt-1 text-pretty">
                                Controleer de film bij Instellingen. Je kunt
                                tijden wel kiezen met de schuifbalk hieronder.
                            </p>
                        </div>
                    </div>
                )}
                <span className="absolute top-2 left-2 rounded-md bg-black/65 px-2 py-1 font-mono text-sm font-semibold text-white tabular-nums">
                    {formatTimePrecise(time)}
                </span>
            </div>

            <div className="grid gap-3 p-3">
                <input
                    type="range"
                    min={0}
                    max={Math.max(0.1, duration)}
                    step={0.1}
                    value={Math.min(time, duration)}
                    onChange={(event) => clock.seek(Number(event.target.value))}
                    className="h-2 w-full cursor-pointer accent-primary"
                    aria-label="Tijd in de film"
                    aria-valuetext={formatTimePrecise(time)}
                />
                <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                        type="button"
                        size="sm"
                        onClick={clock.toggle}
                        aria-label={paused ? 'Afspelen' : 'Pauzeren'}
                        className="min-w-24"
                    >
                        {paused ? (
                            <Play className="fill-current" />
                        ) : (
                            <Pause className="fill-current" />
                        )}
                        {paused ? 'Afspelen' : 'Pauze'}
                    </Button>
                    {[
                        [-5, '−5 s'],
                        [-1, '−1 s'],
                        [-0.1, '−0,1 s'],
                        [0.1, '+0,1 s'],
                        [1, '+1 s'],
                        [5, '+5 s'],
                    ].map(([delta, label]) => (
                        <Button
                            key={label}
                            type="button"
                            size="sm"
                            variant="outline"
                            className="font-mono tabular-nums"
                            onClick={() =>
                                clock.seek(clock.getTime() + Number(delta))
                            }
                        >
                            {label}
                        </Button>
                    ))}
                    <span className="ml-auto font-mono text-xs text-muted-foreground tabular-nums">
                        {formatTimePrecise(time)} /{' '}
                        {formatTimePrecise(duration)}
                    </span>
                </div>
            </div>
        </div>
    );
}
