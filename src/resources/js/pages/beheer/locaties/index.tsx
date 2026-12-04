import { Head, Link } from '@inertiajs/react';
import { ImageOff, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CodeBadge } from '@/components/beheer/code-badge';
import { PageBody, PageHeader } from '@/components/beheer/page-header';
import { StatusBadge } from '@/components/beheer/status-badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { LocationListItem } from '@/lib/beheer-types';
import { formatDateTime, missingLabel, relativeTime } from '@/lib/beheer-types';
import { formatTime } from '@/lib/time';
import { cn } from '@/lib/utils';
import { create, edit, index, prullenbak } from '@/routes/beheer/locaties';

type Props = {
    locations: LocationListItem[];
    trashCount: number;
    duration: number;
};

type Filter = 'alle' | 'zichtbaar' | 'verborgen' | 'onvolledig';

const filters: { value: Filter; label: string }[] = [
    { value: 'alle', label: 'Alle' },
    { value: 'zichtbaar', label: 'Zichtbaar' },
    { value: 'verborgen', label: 'Verborgen' },
    { value: 'onvolledig', label: 'Niet compleet' },
];

export default function LocationsIndex({
    locations,
    trashCount,
    duration,
}: Props) {
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState<Filter>('alle');

    const visible = useMemo(() => {
        const needle = query.trim().toLowerCase();

        return locations.filter((location) => {
            const matches =
                needle === '' ||
                location.name.toLowerCase().includes(needle) ||
                location.code.toLowerCase() === needle;

            if (!matches) {
                return false;
            }

            switch (filter) {
                case 'zichtbaar':
                    return location.is_published;
                case 'verborgen':
                    return !location.is_published;
                case 'onvolledig':
                    return location.missing.length > 0;
                default:
                    return true;
            }
        });
    }, [locations, query, filter]);

    const count = (value: Filter) =>
        value === 'alle'
            ? locations.length
            : locations.filter((location) =>
                  value === 'zichtbaar'
                      ? location.is_published
                      : value === 'verborgen'
                        ? !location.is_published
                        : location.missing.length > 0,
              ).length;

    return (
        <>
            <Head title="Locaties" />
            <PageBody>
                <PageHeader
                    title="Locaties"
                    description="De bruggen en plekken langs de Oudegracht die in de film voorbijkomen. Elke locatie heeft een tijdvak in de film en een plek op de kaart."
                    actions={
                        <>
                            <Button variant="ghost" asChild>
                                <Link href={prullenbak()}>
                                    <Trash2 />
                                    Prullenbak
                                    {trashCount > 0 && (
                                        <span className="rounded-full bg-muted px-1.5 text-xs font-semibold tabular-nums">
                                            {trashCount}
                                        </span>
                                    )}
                                </Link>
                            </Button>
                            <Button asChild>
                                <Link href={create()}>
                                    <Plus />
                                    Nieuwe locatie
                                </Link>
                            </Button>
                        </>
                    }
                />

                <FilmOverview locations={locations} duration={duration} />

                <div className="flex flex-wrap items-center gap-3">
                    <div className="relative w-full sm:w-72">
                        <Search
                            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                            aria-hidden="true"
                        />
                        <label htmlFor="zoeken" className="sr-only">
                            Zoek op naam of nummer
                        </label>
                        <Input
                            id="zoeken"
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Zoek op naam of nummer…"
                            className="pl-9"
                        />
                    </div>
                    <div
                        className="flex flex-wrap gap-1 rounded-lg bg-muted p-1"
                        role="group"
                        aria-label="Filter"
                    >
                        {filters.map((option) => (
                            <button
                                key={option.value}
                                type="button"
                                aria-pressed={filter === option.value}
                                onClick={() => setFilter(option.value)}
                                className={cn(
                                    'rounded-md px-3 py-1.5 text-sm font-medium transition-[background-color,color,box-shadow] duration-150 active:scale-[0.97]',
                                    filter === option.value
                                        ? 'bg-background text-foreground shadow-sm'
                                        : 'text-muted-foreground hover:text-foreground',
                                )}
                            >
                                {option.label}{' '}
                                <span className="tabular-nums opacity-70">
                                    {count(option.value)}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="overflow-x-auto rounded-xl border bg-card">
                    <table className="w-full min-w-[52rem] text-sm">
                        <caption className="sr-only">
                            Alle locaties, gesorteerd op tijd in de film
                        </caption>
                        <thead className="border-b bg-muted/40 text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                            <tr>
                                <th scope="col" className="w-14 px-4 py-3">
                                    Nr.
                                </th>
                                <th scope="col" className="px-4 py-3">
                                    Locatie
                                </th>
                                <th scope="col" className="px-4 py-3">
                                    Tijdvak
                                </th>
                                <th scope="col" className="px-4 py-3">
                                    Status
                                </th>
                                <th scope="col" className="px-4 py-3">
                                    Gewijzigd
                                </th>
                                <th scope="col" className="w-28 px-4 py-3">
                                    <span className="sr-only">Acties</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {visible.map((location) => (
                                <tr
                                    key={location.id}
                                    className="transition-colors duration-150 hover:bg-muted/40"
                                >
                                    <td className="px-4 py-3">
                                        <CodeBadge
                                            code={location.code}
                                            className={
                                                location.kind === 'plek'
                                                    ? 'bg-background text-foreground ring-2 ring-foreground ring-inset'
                                                    : ''
                                            }
                                        />
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="grid h-11 w-16 shrink-0 place-items-center overflow-hidden rounded-md bg-muted">
                                                {location.thumb ? (
                                                    <img
                                                        src={location.thumb}
                                                        alt=""
                                                        className="size-full object-cover"
                                                        loading="lazy"
                                                    />
                                                ) : (
                                                    <ImageOff
                                                        className="size-4 text-muted-foreground"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <Link
                                                    href={edit(location.id)}
                                                    className="font-medium underline-offset-4 hover:underline"
                                                >
                                                    {location.name}
                                                </Link>
                                                <p className="text-xs text-muted-foreground">
                                                    {location.kind === 'brug'
                                                        ? 'Brug'
                                                        : 'Plek langs de gracht'}{' '}
                                                    · {location.imageCount}{' '}
                                                    {location.imageCount === 1
                                                        ? 'beeld'
                                                        : 'beelden'}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 font-mono text-xs whitespace-nowrap tabular-nums">
                                        {formatTime(location.start_time)} –{' '}
                                        {formatTime(location.end_time)}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex max-w-xs flex-wrap gap-1">
                                            {location.is_published ? (
                                                <StatusBadge tone="success">
                                                    Zichtbaar
                                                </StatusBadge>
                                            ) : (
                                                <StatusBadge>
                                                    Verborgen
                                                </StatusBadge>
                                            )}
                                            {location.missing.map((key) => (
                                                <StatusBadge
                                                    key={key}
                                                    tone="warning"
                                                >
                                                    {missingLabel(key)}
                                                </StatusBadge>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-xs text-muted-foreground">
                                        <time
                                            dateTime={
                                                location.updatedAt ?? undefined
                                            }
                                            title={formatDateTime(
                                                location.updatedAt,
                                            )}
                                        >
                                            {relativeTime(location.updatedAt)}
                                        </time>
                                        {location.editor && (
                                            <span className="block">
                                                door {location.editor}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            asChild
                                        >
                                            <Link
                                                href={edit(location.id)}
                                                aria-label={`${location.name} bewerken`}
                                            >
                                                <Pencil />
                                                Bewerken
                                            </Link>
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                            {visible.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-4 py-12 text-center text-sm text-muted-foreground"
                                    >
                                        {locations.length === 0
                                            ? 'Er zijn nog geen locaties. Voeg de eerste toe met ‘Nieuwe locatie’.'
                                            : 'Geen locaties gevonden met dit filter.'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </PageBody>
        </>
    );
}

/**
 * Overzicht van alle tijdvakken in de film, zodat gaten en overlap meteen opvallen.
 */
function FilmOverview({
    locations,
    duration,
}: {
    locations: LocationListItem[];
    duration: number;
}) {
    const pct = (time: number) =>
        `${(Math.min(Math.max(time, 0), duration) / Math.max(duration, 0.1)) * 100}%`;
    const ticks = Array.from(
        { length: Math.floor(duration / 30) + 1 },
        (_, index) => index * 30,
    );

    return (
        <section
            className="rounded-xl border bg-card px-5 pt-4 pb-3"
            aria-labelledby="film-overzicht"
        >
            <div className="flex items-baseline justify-between gap-4">
                <h2 id="film-overzicht" className="text-sm font-semibold">
                    Tijdvakken in de film
                </h2>
                <p className="text-xs text-muted-foreground">
                    Klik op een blok om die locatie te bewerken
                </p>
            </div>
            <div className="relative mt-3 h-10 rounded-md bg-muted/60">
                {locations.map((location) => (
                    <Link
                        key={location.id}
                        href={edit(location.id)}
                        title={`${location.code} ${location.name} (${formatTime(location.start_time)}–${formatTime(location.end_time)})`}
                        className={cn(
                            'absolute inset-y-1 grid min-w-6 place-items-center rounded-sm text-[11px] font-bold transition-[filter] duration-150 hover:brightness-110',
                            location.is_published
                                ? 'bg-foreground text-background'
                                : 'border border-dashed border-foreground/40 bg-background text-foreground',
                        )}
                        style={{
                            left: pct(location.start_time),
                            width: `calc(${pct(location.end_time)} - ${pct(location.start_time)})`,
                        }}
                    >
                        <span className="sr-only">Bewerk </span>
                        {location.code}
                    </Link>
                ))}
            </div>
            <div
                className="relative mt-1 h-4 font-mono text-[10px] text-muted-foreground tabular-nums"
                aria-hidden="true"
            >
                {ticks.map((tick) => (
                    <span
                        key={tick}
                        className="absolute -translate-x-1/2 first:translate-x-0"
                        style={{ left: pct(tick) }}
                    >
                        {formatTime(tick)}
                    </span>
                ))}
            </div>
        </section>
    );
}

LocationsIndex.layout = {
    breadcrumbs: [{ title: 'Locaties', href: index() }],
};
