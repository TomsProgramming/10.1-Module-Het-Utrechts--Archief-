import { router, useForm, Head } from '@inertiajs/react';
import { Music, Pencil, Trash2, Upload } from 'lucide-react';
import type { FormEvent } from 'react';
import { useRef, useState } from 'react';
import { ConfirmDialog } from '@/components/beheer/confirm-dialog';
import { ErrorSummary, Field, fieldProps } from '@/components/beheer/field';
import { PageBody, PageHeader } from '@/components/beheer/page-header';
import { StatusBadge } from '@/components/beheer/status-badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import { destroy, index, store, update } from '@/routes/beheer/geluiden';

type Sound = {
    id: number;
    name: string;
    url: string;
    volume: number;
    loop: boolean;
    credit: string | null;
    locationsCount: number;
};

type Fields = { name: string; volume: number; loop: boolean; credit: string };

export default function Sounds({ sounds }: { sounds: Sound[] }) {
    const [editing, setEditing] = useState<Sound | null>(null);
    const [editOpen, setEditOpen] = useState(false);

    return (
        <>
            <Head title="Geluiden" />
            <PageBody>
                <PageHeader
                    title="Geluiden"
                    description="Geluiden die zacht meespelen bij een locatie, zoals een klokkenspel of het geroezemoes van een werf. Bezoekers kunnen het geluid in de webapp aan- en uitzetten."
                />

                <div className="grid items-start gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
                    <UploadCard />

                    <section
                        className="rounded-xl border bg-card"
                        aria-labelledby="alle-geluiden"
                    >
                        <header className="border-b px-5 py-4">
                            <h2 id="alle-geluiden" className="font-semibold">
                                Alle geluiden{' '}
                                <span className="font-normal text-muted-foreground tabular-nums">
                                    ({sounds.length})
                                </span>
                            </h2>
                        </header>
                        {sounds.length === 0 ? (
                            <div className="grid place-items-center gap-2 px-6 py-14 text-center">
                                <Music
                                    className="size-8 text-muted-foreground"
                                    aria-hidden="true"
                                />
                                <p className="font-medium">Nog geen geluiden</p>
                                <p className="text-sm text-muted-foreground">
                                    Upload een MP3 of OGG om te beginnen.
                                </p>
                            </div>
                        ) : (
                            <ul className="divide-y">
                                {sounds.map((sound) => (
                                    <li
                                        key={sound.id}
                                        className="grid gap-3 px-5 py-4"
                                    >
                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                            <p className="font-medium">
                                                {sound.name}
                                            </p>
                                            <StatusBadge
                                                tone={
                                                    sound.locationsCount > 0
                                                        ? 'info'
                                                        : 'neutral'
                                                }
                                            >
                                                {sound.locationsCount === 0
                                                    ? 'Niet in gebruik'
                                                    : `Bij ${sound.locationsCount} ${sound.locationsCount === 1 ? 'locatie' : 'locaties'}`}
                                            </StatusBadge>
                                            <span className="text-xs text-muted-foreground tabular-nums">
                                                Volume {sound.volume}% ·{' '}
                                                {sound.loop
                                                    ? 'herhaalt'
                                                    : 'speelt één keer'}
                                            </span>
                                            <div className="ml-auto flex gap-1">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => {
                                                        setEditing(sound);
                                                        setEditOpen(true);
                                                    }}
                                                >
                                                    <Pencil />
                                                    Bewerken
                                                </Button>
                                                <ConfirmDialog
                                                    trigger={
                                                        <Button
                                                            size="icon"
                                                            variant="ghost"
                                                            className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                            aria-label={`${sound.name} verwijderen`}
                                                        >
                                                            <Trash2 />
                                                        </Button>
                                                    }
                                                    title={`‘${sound.name}’ verwijderen?`}
                                                    description={
                                                        sound.locationsCount > 0
                                                            ? `Dit geluid hoort bij ${sound.locationsCount} ${sound.locationsCount === 1 ? 'locatie' : 'locaties'}. Die hebben daarna geen geluid meer. Dit kun je niet ongedaan maken.`
                                                            : 'Het bestand wordt verwijderd. Dit kun je niet ongedaan maken.'
                                                    }
                                                    confirmLabel="Verwijderen"
                                                    onConfirm={() =>
                                                        router.delete(
                                                            destroy.url(
                                                                sound.id,
                                                            ),
                                                            {
                                                                preserveScroll: true,
                                                            },
                                                        )
                                                    }
                                                />
                                            </div>
                                        </div>
                                        <audio
                                            controls
                                            preload="none"
                                            src={sound.url}
                                            className="h-10 w-full max-w-xl"
                                        >
                                            Je browser kan dit geluid niet
                                            afspelen.
                                        </audio>
                                        {sound.credit && (
                                            <p className="text-xs text-muted-foreground">
                                                Bron: {sound.credit}
                                            </p>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>

                <Dialog open={editOpen} onOpenChange={setEditOpen}>
                    <DialogContent className="sm:max-w-lg">
                        {editing && (
                            <EditForm
                                key={editing.id}
                                sound={editing}
                                onDone={() => setEditOpen(false)}
                            />
                        )}
                    </DialogContent>
                </Dialog>
            </PageBody>
        </>
    );
}

function SoundFields({
    data,
    setData,
    errors,
    prefix,
}: {
    data: Fields;
    setData: <K extends keyof Fields>(key: K, value: Fields[K]) => void;
    errors: Partial<Record<keyof Fields, string>>;
    prefix: string;
}) {
    const id = (key: string) => `${prefix}-${key}`;

    return (
        <>
            <Field id={id('name')} label="Naam" required error={errors.name}>
                <Input
                    {...fieldProps(id('name'), errors.name)}
                    value={data.name}
                    onChange={(event) => setData('name', event.target.value)}
                    maxLength={120}
                    required
                />
            </Field>
            <Field
                id={id('volume')}
                label={`Volume: ${data.volume}%`}
                error={errors.volume}
                hint="Ten opzichte van het geluid van het water. Houd het zacht; 40 tot 60% werkt meestal goed."
            >
                <input
                    {...fieldProps(id('volume'), errors.volume, true)}
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={data.volume}
                    onChange={(event) =>
                        setData('volume', Number(event.target.value))
                    }
                    className="h-2 w-full cursor-pointer accent-primary"
                />
            </Field>
            <div className="flex items-center justify-between gap-4 rounded-lg border px-4 py-3">
                <label htmlFor={id('loop')} className="text-sm font-medium">
                    Herhalen zolang de locatie actief is
                </label>
                <Switch
                    id={id('loop')}
                    checked={data.loop}
                    onCheckedChange={(value) => setData('loop', value)}
                />
            </div>
            <Field
                id={id('credit')}
                label="Bron of maker"
                error={errors.credit}
                hint="Bijvoorbeeld ‘Freesound, CC0’."
            >
                <Input
                    {...fieldProps(id('credit'), errors.credit, true)}
                    value={data.credit}
                    onChange={(event) => setData('credit', event.target.value)}
                    maxLength={255}
                />
            </Field>
        </>
    );
}

function UploadCard() {
    const fileRef = useRef<HTMLInputElement>(null);
    const form = useForm<Fields & { file: File | null }>({
        name: '',
        volume: 50,
        loop: true,
        credit: '',
        file: null,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.submit(store(), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                form.reset();

                if (fileRef.current) {
                    fileRef.current.value = '';
                }
            },
        });
    };

    return (
        <form
            onSubmit={submit}
            className="grid gap-4 rounded-xl border bg-card p-5"
            aria-labelledby="geluid-toevoegen"
            noValidate
        >
            <h2 id="geluid-toevoegen" className="font-semibold">
                Geluid toevoegen
            </h2>
            <ErrorSummary errors={form.errors} />
            <Field
                id="nieuw-file"
                label="Bestand"
                required
                error={form.errors.file}
                hint="MP3 of OGG, maximaal 10 MB."
            >
                <Input
                    {...fieldProps('nieuw-file', form.errors.file, true)}
                    ref={fileRef}
                    type="file"
                    accept=".mp3,.ogg,.oga,audio/mpeg,audio/ogg"
                    onChange={(event) => {
                        const file = event.target.files?.[0] ?? null;
                        form.setData((data) => ({
                            ...data,
                            file,
                            // Naam alvast invullen met de bestandsnaam.
                            name:
                                data.name ||
                                (file
                                    ? file.name
                                          .replace(/\.[^.]+$/, '')
                                          .replace(/[-_]+/g, ' ')
                                    : ''),
                        }));
                    }}
                    className="cursor-pointer file:mr-3 file:cursor-pointer"
                    required
                />
            </Field>
            <SoundFields
                data={form.data}
                setData={form.setData}
                errors={form.errors}
                prefix="nieuw"
            />
            {form.progress && (
                <div
                    className="h-1.5 overflow-hidden rounded-full bg-muted"
                    role="progressbar"
                    aria-valuenow={form.progress.percentage ?? 0}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Uploaden"
                >
                    <div
                        className="h-full origin-left bg-primary"
                        style={{
                            transform: `scaleX(${(form.progress.percentage ?? 0) / 100})`,
                        }}
                    />
                </div>
            )}
            <Button type="submit" disabled={form.processing}>
                {form.processing ? <Spinner /> : <Upload />}
                Uploaden
            </Button>
        </form>
    );
}

function EditForm({ sound, onDone }: { sound: Sound; onDone: () => void }) {
    const form = useForm<Fields>({
        name: sound.name,
        volume: sound.volume,
        loop: sound.loop,
        credit: sound.credit ?? '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.submit(update(sound.id), {
            preserveScroll: true,
            onSuccess: onDone,
        });
    };

    return (
        <form onSubmit={submit} className="grid gap-4" noValidate>
            <DialogHeader>
                <DialogTitle>Geluid bewerken</DialogTitle>
                <DialogDescription>
                    Het bestand zelf blijft hetzelfde. Wil je een ander bestand,
                    upload dat dan als nieuw geluid.
                </DialogDescription>
            </DialogHeader>
            <ErrorSummary errors={form.errors} />
            <SoundFields
                data={form.data}
                setData={form.setData}
                errors={form.errors}
                prefix={`geluid-${sound.id}`}
            />
            <DialogFooter>
                <Button type="button" variant="outline" onClick={onDone}>
                    Annuleren
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing && <Spinner />}
                    Opslaan
                </Button>
            </DialogFooter>
        </form>
    );
}

Sounds.layout = {
    breadcrumbs: [{ title: 'Geluiden', href: index() }],
};
