import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle2,
    ExternalLink,
    Images,
    MapPin,
    Plus,
    Route as RouteIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { CodeBadge } from '@/components/beheer/code-badge';
import { PageBody, PageHeader } from '@/components/beheer/page-header';
import { StatusBadge } from '@/components/beheer/status-badge';
import { Button } from '@/components/ui/button';
import { missingLabel, relativeTime } from '@/lib/beheer-types';
import { home } from '@/routes';
import { dashboard } from '@/routes/beheer';
import { create, edit, index as locaties } from '@/routes/beheer/locaties';
import { index as routeIndex } from '@/routes/beheer/route';
import type { Auth } from '@/types';

type Props = {
    stats: {
        locations: number;
        published: number;
        images: number;
        routePoints: number;
    };
    incomplete: { id: number; code: string; name: string; missing: string[] }[];
    recent: {
        id: number;
        code: string;
        name: string;
        updatedAt: string | null;
        editor: string | null;
    }[];
};

export default function Dashboard({ stats, incomplete, recent }: Props) {
    const { auth } = usePage<{ auth: Auth }>().props;
    const firstName = auth.user?.name.split(' ')[0] ?? '';

    return (
        <>
            <Head title="Dashboard" />
            <PageBody>
                <PageHeader
                    title={`Welkom${firstName ? `, ${firstName}` : ''}`}
                    description="Hier beheer je de inhoud van ‘Ontmoet de Oudegracht’: de locaties met teksten en archiefbeelden, de vaarroute en de geluiden."
                    actions={
                        <>
                            <Button variant="outline" asChild>
                                <a
                                    href={home.url()}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    <ExternalLink />
                                    Bekijk de webapp
                                    <span className="sr-only">
                                        (opent in een nieuw tabblad)
                                    </span>
                                </a>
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

                <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <Stat
                        icon={<MapPin />}
                        label="Locaties"
                        value={stats.locations}
                        detail={`${stats.published} zichtbaar in de webapp`}
                    />
                    <Stat
                        icon={<Images />}
                        label="Archiefbeelden"
                        value={stats.images}
                        detail="Maximaal 3 per locatie"
                    />
                    <Stat
                        icon={<RouteIcon />}
                        label="Routepunten"
                        value={stats.routePoints}
                        detail="Bepalen waar de boot vaart"
                    />
                    <Stat
                        icon={<CheckCircle2 />}
                        label="Compleet"
                        value={`${stats.locations - incomplete.length}/${stats.locations}`}
                        detail={
                            incomplete.length === 0
                                ? 'Alles is ingevuld'
                                : `${incomplete.length} nog niet compleet`
                        }
                    />
                </dl>

                <div className="grid items-start gap-6 lg:grid-cols-2">
                    <section
                        className="rounded-xl border bg-card"
                        aria-labelledby="todo"
                    >
                        <header className="flex items-center justify-between gap-4 border-b px-5 py-4">
                            <h2 id="todo" className="font-semibold">
                                Nog te doen
                            </h2>
                            <Link
                                href={locaties()}
                                className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                            >
                                Alle locaties
                            </Link>
                        </header>
                        {incomplete.length === 0 ? (
                            <p className="flex items-center gap-2 px-5 py-8 text-sm text-muted-foreground">
                                <CheckCircle2
                                    className="size-5 text-success"
                                    aria-hidden="true"
                                />
                                Alle locaties zijn compleet. Mooi werk!
                            </p>
                        ) : (
                            <ul className="divide-y">
                                {incomplete.map((location) => (
                                    <li key={location.id}>
                                        <Link
                                            href={edit(location.id)}
                                            className="group flex items-center gap-3 px-5 py-3 transition-colors duration-150 hover:bg-muted/50 focus-visible:bg-muted/50"
                                        >
                                            <CodeBadge code={location.code} />
                                            <span className="min-w-0 flex-1">
                                                <span className="block truncate text-sm font-medium">
                                                    {location.name}
                                                </span>
                                                <span className="mt-1 flex flex-wrap gap-1">
                                                    {location.missing.map(
                                                        (key) => (
                                                            <StatusBadge
                                                                key={key}
                                                                tone="warning"
                                                            >
                                                                {missingLabel(
                                                                    key,
                                                                )}
                                                            </StatusBadge>
                                                        ),
                                                    )}
                                                </span>
                                            </span>
                                            <ArrowRight
                                                className="size-4 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5"
                                                aria-hidden="true"
                                            />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    <section
                        className="rounded-xl border bg-card"
                        aria-labelledby="recent"
                    >
                        <header className="flex items-center justify-between gap-4 border-b px-5 py-4">
                            <h2 id="recent" className="font-semibold">
                                Laatst gewijzigd
                            </h2>
                            <Link
                                href={routeIndex()}
                                className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                            >
                                Route bewerken
                            </Link>
                        </header>
                        {recent.length === 0 ? (
                            <p className="px-5 py-8 text-sm text-muted-foreground">
                                Er is nog niets gewijzigd.
                            </p>
                        ) : (
                            <ul className="divide-y">
                                {recent.map((location) => (
                                    <li key={location.id}>
                                        <Link
                                            href={edit(location.id)}
                                            className="flex items-center gap-3 px-5 py-3 transition-colors duration-150 hover:bg-muted/50 focus-visible:bg-muted/50"
                                        >
                                            <CodeBadge code={location.code} />
                                            <span className="min-w-0 flex-1 truncate text-sm font-medium">
                                                {location.name}
                                            </span>
                                            <span className="text-right text-xs text-muted-foreground">
                                                {relativeTime(
                                                    location.updatedAt,
                                                )}
                                                {location.editor && (
                                                    <span className="block">
                                                        door {location.editor}
                                                    </span>
                                                )}
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>
            </PageBody>
        </>
    );
}

function Stat({
    icon,
    label,
    value,
    detail,
}: {
    icon: ReactNode;
    label: string;
    value: ReactNode;
    detail: string;
}) {
    return (
        <div className="rounded-xl border bg-card px-5 py-4">
            <dt className="flex items-center gap-2 text-sm text-muted-foreground [&>svg]:size-4">
                {icon}
                {label}
            </dt>
            <dd className="mt-2 text-3xl font-bold tracking-tight tabular-nums">
                {value}
            </dd>
            <dd className="mt-1 text-xs text-muted-foreground">{detail}</dd>
        </div>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: dashboard() }],
};
