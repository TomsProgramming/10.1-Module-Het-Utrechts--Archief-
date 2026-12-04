import { Crosshair, Eye, Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Clock } from '@/hooks/use-video-clock';
import type { LocationSummary } from '@/lib/beheer-types';
import { clamp, formatTimePrecise } from '@/lib/time';
import { cn } from '@/lib/utils';
import { Field, fieldProps } from './field';

type FieldProps = {
    id: string;
    label: string;
    value: number;
    onChange: (value: number) => void;
    clock: Clock;
    duration: number;
    error?: string;
    hint?: string;
    /** Tekst op de knop die de huidige filmtijd overneemt. */
    takeLabel: string;
};

const round = (value: number) => Math.round(value * 10) / 10;

/**
 * Tijdcode kiezen: neem de tijd over van de film ("Start = huidige tijd"),
 * of stel hem bij in stappen van 0,1 of 1 seconde (technisch ontwerp 8.2).
 */
export function TimecodeField({
    id,
    label,
    value,
    onChange,
    clock,
    duration,
    error,
    hint,
    takeLabel,
}: FieldProps) {
    const set = (next: number) => onChange(round(clamp(next, 0, duration)));

    return (
        <Field id={id} label={label} error={error} hint={hint} required>
            <div className="grid gap-2">
                <div className="flex items-stretch gap-1.5">
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => set(value - 1)}
                        aria-label={`${label}: 1 seconde eerder`}
                    >
                        <Minus />
                    </Button>
                    <div className="relative min-w-0 flex-1">
                        <Input
                            {...fieldProps(id, error, Boolean(hint))}
                            type="number"
                            inputMode="decimal"
                            min={0}
                            max={duration}
                            step={0.1}
                            value={Number.isFinite(value) ? value : ''}
                            onChange={(event) =>
                                set(Number(event.target.value))
                            }
                            className="pr-24 font-mono tabular-nums"
                        />
                        <span
                            className="pointer-events-none absolute inset-y-0 right-3 flex items-center font-mono text-xs text-muted-foreground tabular-nums"
                            aria-hidden="true"
                        >
                            sec · {formatTimePrecise(value)}
                        </span>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => set(value + 1)}
                        aria-label={`${label}: 1 seconde later`}
                    >
                        <Plus />
                    </Button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                    <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => set(clock.getTime())}
                    >
                        <Crosshair />
                        {takeLabel}
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                            clock.pause();
                            clock.seek(value);
                        }}
                    >
                        <Eye />
                        Bekijk in film
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="font-mono"
                        onClick={() => set(value - 0.1)}
                        aria-label={`${label}: 0,1 seconde eerder`}
                    >
                        −0,1
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="font-mono"
                        onClick={() => set(value + 0.1)}
                        aria-label={`${label}: 0,1 seconde later`}
                    >
                        +0,1
                    </Button>
                </div>
            </div>
        </Field>
    );
}

type BarProps = {
    start: number;
    end: number;
    duration: number;
    others: LocationSummary[];
    onSeek?: (time: number) => void;
};

/**
 * Laat zien waar het tijdvak in de film valt, met de andere locaties eromheen.
 * Een overlap kleurt oranje, zodat je die meteen ziet (technisch ontwerp 4.3).
 */
export function TimeWindowBar({
    start,
    end,
    duration,
    others,
    onSeek,
}: BarProps) {
    const pct = (time: number) =>
        `${(clamp(time, 0, duration) / Math.max(duration, 0.1)) * 100}%`;
    const width = (from: number, to: number) =>
        `${(Math.max(0, clamp(to, 0, duration) - clamp(from, 0, duration)) / Math.max(duration, 0.1)) * 100}%`;
    const overlapping = others.filter(
        (other) => other.start_time < end && other.end_time > start,
    );

    return (
        <div className="grid gap-2">
            <div
                className="relative h-9 overflow-hidden rounded-md border bg-muted/60"
                aria-hidden="true"
            >
                {others.map((other) => (
                    <button
                        type="button"
                        tabIndex={-1}
                        key={other.id}
                        title={`${other.code} ${other.name} (${formatTimePrecise(other.start_time)}–${formatTimePrecise(other.end_time)})`}
                        onClick={() => onSeek?.(other.start_time)}
                        className={cn(
                            'absolute inset-y-1.5 rounded-sm border text-[10px] leading-none font-semibold',
                            overlapping.includes(other)
                                ? 'border-warning bg-warning/30 text-foreground'
                                : 'border-foreground/15 bg-foreground/10 text-muted-foreground',
                        )}
                        style={{
                            left: pct(other.start_time),
                            width: width(other.start_time, other.end_time),
                        }}
                    >
                        <span className="absolute top-1/2 left-1 -translate-y-1/2">
                            {other.code}
                        </span>
                    </button>
                ))}
                <div
                    className="pointer-events-none absolute inset-y-0 rounded-sm border-2 border-primary bg-primary/20"
                    style={{ left: pct(start), width: width(start, end) }}
                />
            </div>
            <div
                className="flex justify-between font-mono text-[11px] text-muted-foreground tabular-nums"
                aria-hidden="true"
            >
                <span>0:00</span>
                <span>{formatTimePrecise(duration)}</span>
            </div>
            <p
                className={cn(
                    'text-sm',
                    overlapping.length > 0
                        ? 'font-medium text-warning'
                        : 'text-muted-foreground',
                )}
                role="status"
            >
                {end <= start
                    ? 'Het einde moet na de start liggen.'
                    : overlapping.length > 0
                      ? `Let op: dit tijdvak overlapt met ${overlapping.map((other) => `${other.code} ${other.name}`).join(', ')}. In de webapp is steeds maar één locatie tegelijk actief.`
                      : `Deze locatie is ${(end - start).toLocaleString('nl-NL', { maximumFractionDigits: 1 })} seconden in beeld en overlapt met geen andere locatie.`}
            </p>
        </div>
    );
}
