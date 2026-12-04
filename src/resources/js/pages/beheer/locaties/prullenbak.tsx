import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, RotateCcw, Trash2 } from 'lucide-react';
import { CodeBadge } from '@/components/beheer/code-badge';
import { ConfirmDialog } from '@/components/beheer/confirm-dialog';
import { PageBody, PageHeader } from '@/components/beheer/page-header';
import { Button } from '@/components/ui/button';
import { formatDate, formatDateTime } from '@/lib/beheer-types';
import {
    definitief,
    herstellen,
    index,
    prullenbak,
} from '@/routes/beheer/locaties';
import type { Auth } from '@/types';

type Props = {
    locations: {
        id: number;
        code: string;
        name: string;
        deletedAt: string | null;
        purgeAt: string | null;
    }[];
    trashDays: number;
};

export default function Trash({ locations, trashDays }: Props) {
    const { auth } = usePage<{ auth: Auth }>().props;

    return (
        <>
            <Head title="Prullenbak" />
            <PageBody>
                <PageHeader
                    title={
                        <span className="flex items-center gap-3">
                            <Link
                                href={index()}
                                className="-ml-1 grid size-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                aria-label="Terug naar alle locaties"
                            >
                                <ArrowLeft className="size-5" />
                            </Link>
                            Prullenbak
                        </span>
                    }
                    description={`Verwijderde locaties blijven hier ${trashDays} dagen staan. Daarna worden ze automatisch definitief verwijderd, met hun afbeeldingen.`}
                />

                {locations.length === 0 ? (
                    <div className="grid place-items-center gap-2 rounded-xl border border-dashed px-6 py-16 text-center">
                        <Trash2
                            className="size-8 text-muted-foreground"
                            aria-hidden="true"
                        />
                        <p className="font-medium">De prullenbak is leeg</p>
                        <p className="text-sm text-muted-foreground">
                            Verwijderde locaties komen hier terecht.
                        </p>
                    </div>
                ) : (
                    <ul className="divide-y rounded-xl border bg-card">
                        {locations.map((location) => (
                            <li
                                key={location.id}
                                className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4"
                            >
                                <CodeBadge
                                    code={location.code}
                                    className="bg-muted-foreground"
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="font-medium">
                                        {location.name}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Verwijderd op{' '}
                                        <time
                                            dateTime={
                                                location.deletedAt ?? undefined
                                            }
                                        >
                                            {formatDateTime(location.deletedAt)}
                                        </time>{' '}
                                        · wordt definitief verwijderd op{' '}
                                        <time
                                            dateTime={
                                                location.purgeAt ?? undefined
                                            }
                                        >
                                            {formatDate(location.purgeAt)}
                                        </time>
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() =>
                                            router.post(
                                                herstellen.url(location.id),
                                            )
                                        }
                                    >
                                        <RotateCcw />
                                        Herstellen
                                    </Button>
                                    {auth.user?.isAdmin && (
                                        <ConfirmDialog
                                            trigger={
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                >
                                                    <Trash2 />
                                                    Definitief verwijderen
                                                </Button>
                                            }
                                            title={`‘${location.name}’ definitief verwijderen?`}
                                            description="De locatie en haar afbeeldingen worden voorgoed verwijderd. Dit kun je niet ongedaan maken."
                                            confirmLabel="Definitief verwijderen"
                                            onConfirm={() =>
                                                router.delete(
                                                    definitief.url(location.id),
                                                )
                                            }
                                        />
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </PageBody>
        </>
    );
}

Trash.layout = {
    breadcrumbs: [
        { title: 'Locaties', href: index() },
        { title: 'Prullenbak', href: prullenbak() },
    ],
};
