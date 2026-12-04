import { Head, router, useForm } from '@inertiajs/react';
import { ExternalLink, FileText, Save, Trash2 } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/beheer/confirm-dialog';
import { ErrorSummary, Field, fieldProps } from '@/components/beheer/field';
import { PageBody, PageHeader } from '@/components/beheer/page-header';
import { ToggleRow } from '@/components/beheer/toggle-row';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { useUnsavedChanges } from '@/hooks/use-unsaved-changes';
import type { Option } from '@/lib/beheer-types';
import { formatTimePrecise } from '@/lib/time';
import { edit, update } from '@/routes/beheer/instellingen';
import { destroy as destroyFile } from '@/routes/beheer/instellingen/bestanden';

type MapType = 'osm' | 'historisch';
type FileKey = 'video' | 'poster' | 'subtitles' | 'logo' | 'historic_map';

type Settings = {
    title: string;
    intro_title: string;
    intro_text: string;
    colofon_text: string;
    video_url: string | null;
    video_duration: number;
    map_type: MapType;
    historic_map_bounds: {
        south: number | null;
        west: number | null;
        north: number | null;
        east: number | null;
    };
    idle_timeout: number;
    sound_default_on: boolean;
    ambient_water: boolean;
};

type Props = {
    settings: Settings;
    files: Record<FileKey, string | null>;
    mapTypes: Option<MapType>[];
    generatedSubtitles: string;
    defaultVideo: string;
    limits: { videoMb: number };
};

type FormData = Omit<Settings, 'video_url' | 'historic_map_bounds'> & {
    video_url: string;
    historic_map_bounds: {
        south: string;
        west: string;
        north: string;
        east: string;
    };
} & Record<FileKey, File | null>;

const toText = (value: number | null) => (value === null ? '' : String(value));

export default function TourSettings({
    settings,
    files,
    mapTypes,
    generatedSubtitles,
    defaultVideo,
    limits,
}: Props) {
    const form = useForm<FormData>({
        title: settings.title,
        intro_title: settings.intro_title,
        intro_text: settings.intro_text,
        colofon_text: settings.colofon_text,
        video_url: settings.video_url ?? '',
        video_duration: settings.video_duration,
        map_type: settings.map_type,
        historic_map_bounds: {
            south: toText(settings.historic_map_bounds.south),
            west: toText(settings.historic_map_bounds.west),
            north: toText(settings.historic_map_bounds.north),
            east: toText(settings.historic_map_bounds.east),
        },
        idle_timeout: settings.idle_timeout,
        sound_default_on: settings.sound_default_on,
        ambient_water: settings.ambient_water,
        video: null,
        poster: null,
        subtitles: null,
        logo: null,
        historic_map: null,
    });
    // Nieuwe bestandskeuze: het invoerveld opnieuw opbouwen na opslaan.
    const [fileInputsKey, setFileInputsKey] = useState(0);
    const errors = form.errors as Record<string, string | undefined>;

    useUnsavedChanges(form.isDirty && !form.processing);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.submit(update(), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                form.setData((data) => ({
                    ...data,
                    video: null,
                    poster: null,
                    subtitles: null,
                    logo: null,
                    historic_map: null,
                }));
                form.setDefaults();
                setFileInputsKey((key) => key + 1);
            },
        });
    };

    const chooseVideo = (file: File | null) => {
        form.setData('video', file);

        if (!file) {
            return;
        }

        // De duur van de film uitlezen, zodat die niet met de hand hoeft.
        const url = URL.createObjectURL(file);
        const probe = document.createElement('video');
        probe.preload = 'metadata';
        probe.onloadedmetadata = () => {
            if (Number.isFinite(probe.duration) && probe.duration > 0) {
                form.setData(
                    'video_duration',
                    Math.round(probe.duration * 10) / 10,
                );
            }

            URL.revokeObjectURL(url);
        };
        probe.onerror = () => URL.revokeObjectURL(url);
        probe.src = url;
    };

    return (
        <>
            <Head title="Instellingen" />
            <PageBody>
                <PageHeader
                    title="Instellingen"
                    description="Algemene teksten, de film, de kaart en het gedrag van de webapp op het digibord. Alleen beheerders kunnen dit aanpassen."
                    actions={
                        <Button
                            type="submit"
                            form="instellingen"
                            size="lg"
                            disabled={form.processing}
                            className="min-w-32"
                        >
                            {form.processing ? <Spinner /> : <Save />}
                            {form.processing ? 'Opslaan…' : 'Opslaan'}
                        </Button>
                    }
                />

                <form
                    id="instellingen"
                    onSubmit={submit}
                    noValidate
                    className="grid max-w-4xl gap-6"
                >
                    {form.isDirty && (
                        <p
                            className="-mt-2 text-sm font-medium text-warning"
                            role="status"
                        >
                            Je hebt wijzigingen die nog niet zijn opgeslagen.
                        </p>
                    )}
                    <ErrorSummary errors={errors} />
                    {form.progress && (
                        <div
                            className="grid gap-1 rounded-lg border bg-card px-4 py-3"
                            role="status"
                        >
                            <div className="h-2 overflow-hidden rounded-full bg-muted">
                                <div
                                    className="h-full origin-left bg-primary transition-transform duration-200"
                                    style={{
                                        transform: `scaleX(${(form.progress.percentage ?? 0) / 100})`,
                                    }}
                                />
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Bestanden uploaden…{' '}
                                {form.progress.percentage ?? 0}%. Sluit deze
                                pagina niet.
                            </p>
                        </div>
                    )}

                    <Section
                        title="Teksten"
                        description="Wat bezoekers lezen bij de start en in het colofon."
                    >
                        <Field
                            id="title"
                            label="Titel van de webapp"
                            required
                            error={errors.title}
                        >
                            <Input
                                {...fieldProps('title', errors.title)}
                                value={form.data.title}
                                onChange={(event) =>
                                    form.setData('title', event.target.value)
                                }
                                maxLength={120}
                            />
                        </Field>
                        <Field
                            id="intro_title"
                            label="Titel van de introductie"
                            required
                            error={errors.intro_title}
                        >
                            <Input
                                {...fieldProps(
                                    'intro_title',
                                    errors.intro_title,
                                )}
                                value={form.data.intro_title}
                                onChange={(event) =>
                                    form.setData(
                                        'intro_title',
                                        event.target.value,
                                    )
                                }
                                maxLength={120}
                            />
                        </Field>
                        <Field
                            id="intro_text"
                            label="Introductietekst"
                            required
                            error={errors.intro_text}
                            hint="Verschijnt als pop-up na de eerste aanraking. Houd het kort: twee of drie zinnen."
                        >
                            <Textarea
                                {...fieldProps(
                                    'intro_text',
                                    errors.intro_text,
                                    true,
                                )}
                                value={form.data.intro_text}
                                onChange={(event) =>
                                    form.setData(
                                        'intro_text',
                                        event.target.value,
                                    )
                                }
                                rows={4}
                                maxLength={1500}
                            />
                        </Field>
                        <Field
                            id="colofon_text"
                            label="Colofon"
                            required
                            error={errors.colofon_text}
                            hint="Makers, bronnen en rechten. Een witregel begint een nieuwe alinea."
                        >
                            <Textarea
                                {...fieldProps(
                                    'colofon_text',
                                    errors.colofon_text,
                                    true,
                                )}
                                value={form.data.colofon_text}
                                onChange={(event) =>
                                    form.setData(
                                        'colofon_text',
                                        event.target.value,
                                    )
                                }
                                rows={6}
                                maxLength={3000}
                            />
                        </Field>
                    </Section>

                    <Section
                        title="Film"
                        description="De webapp speelt standaard de meegeleverde film uit 1929. Wil je een andere film tonen? Upload dan een MP4 of geef een https-link."
                    >
                        {!files.video && !settings.video_url && (
                            <div className="grid gap-2 rounded-lg border bg-muted/30 p-3">
                                <p className="text-xs font-medium text-muted-foreground">
                                    Meegeleverde film (speelt nu in de webapp)
                                </p>
                                <video
                                    src={defaultVideo}
                                    controls
                                    muted
                                    preload="metadata"
                                    className="aspect-video w-full max-w-md rounded-lg bg-film"
                                />
                            </div>
                        )}
                        <FileField
                            key={`video-${fileInputsKey}`}
                            id="video"
                            label="Filmbestand"
                            accept="video/mp4,.mp4"
                            hint={`MP4 (H.264), maximaal ${limits.videoMb.toLocaleString('nl-NL')} MB. De duur wordt automatisch uitgelezen.`}
                            current={files.video}
                            currentLabel="Huidige film"
                            preview={
                                files.video ? (
                                    <video
                                        src={files.video}
                                        controls
                                        preload="metadata"
                                        className="aspect-video w-full max-w-md rounded-lg bg-film"
                                    />
                                ) : null
                            }
                            error={errors.video}
                            onChange={chooseVideo}
                            onRemove={() =>
                                router.delete(destroyFile.url('video'), {
                                    preserveScroll: true,
                                })
                            }
                            removeDescription="De geüploade film wordt verwijderd. De webapp speelt dan de film via de link, of anders de meegeleverde film uit 1929."
                        />
                        <Field
                            id="video_url"
                            label="Of: link naar de film"
                            error={errors.video_url}
                            hint="Alleen als er geen filmbestand is geüpload. Moet met https:// beginnen. Laat leeg voor de meegeleverde film."
                        >
                            <Input
                                {...fieldProps(
                                    'video_url',
                                    errors.video_url,
                                    true,
                                )}
                                type="url"
                                spellCheck={false}
                                inputMode="url"
                                value={form.data.video_url}
                                onChange={(event) =>
                                    form.setData(
                                        'video_url',
                                        event.target.value,
                                    )
                                }
                                placeholder="https://…/oudegracht-1929.mp4"
                            />
                        </Field>
                        <Field
                            id="video_duration"
                            label="Duur van de film (seconden)"
                            required
                            error={errors.video_duration}
                            hint={`${formatTimePrecise(form.data.video_duration || 0)} · de tijdlijn en alle tijdcodes gaan hiervan uit.`}
                        >
                            <Input
                                {...fieldProps(
                                    'video_duration',
                                    errors.video_duration,
                                    true,
                                )}
                                type="number"
                                min={10}
                                max={7200}
                                step={0.1}
                                value={form.data.video_duration}
                                onChange={(event) =>
                                    form.setData(
                                        'video_duration',
                                        Number(event.target.value),
                                    )
                                }
                                className="w-40 font-mono tabular-nums"
                            />
                        </Field>
                        <FileField
                            key={`poster-${fileInputsKey}`}
                            id="poster"
                            label="Stilstaand beeld (poster)"
                            accept="image/jpeg,image/png,image/webp"
                            hint="Te zien terwijl de film laadt. JPG, PNG of WebP."
                            current={files.poster}
                            currentLabel="Huidige poster"
                            preview={
                                files.poster ? (
                                    <img
                                        src={files.poster}
                                        alt=""
                                        className="aspect-video w-full max-w-xs rounded-lg border object-cover"
                                    />
                                ) : null
                            }
                            error={errors.poster}
                            onChange={(file) => form.setData('poster', file)}
                            onRemove={() =>
                                router.delete(destroyFile.url('poster'), {
                                    preserveScroll: true,
                                })
                            }
                        />
                        <FileField
                            key={`subtitles-${fileInputsKey}`}
                            id="subtitles"
                            label="Ondertiteling (WebVTT)"
                            accept=".vtt,text/vtt"
                            hint={
                                <>
                                    Optioneel. Zonder eigen bestand maakt de
                                    webapp zelf ondertitels uit de
                                    beschrijvingen bij de locaties{' '}
                                    <a
                                        href={generatedSubtitles}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-0.5 font-medium text-hua-blauw underline-offset-2 hover:underline"
                                    >
                                        (bekijk)
                                        <ExternalLink
                                            className="size-3"
                                            aria-hidden="true"
                                        />
                                        <span className="sr-only">
                                            opent in een nieuw tabblad
                                        </span>
                                    </a>
                                    .
                                </>
                            }
                            current={files.subtitles}
                            currentLabel="Eigen ondertitelbestand"
                            preview={
                                files.subtitles ? (
                                    <a
                                        href={files.subtitles}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1.5 text-sm font-medium underline-offset-2 hover:underline"
                                    >
                                        <FileText
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        Ondertitels bekijken
                                    </a>
                                ) : null
                            }
                            error={errors.subtitles}
                            onChange={(file) => form.setData('subtitles', file)}
                            onRemove={() =>
                                router.delete(destroyFile.url('subtitles'), {
                                    preserveScroll: true,
                                })
                            }
                        />
                    </Section>

                    <Section
                        title="Kaart"
                        description="OpenStreetMap heeft internet nodig. Draait de webapp zonder internet, kies dan een eigen historische kaart."
                    >
                        <Field
                            id="map_type"
                            label="Ondergrond"
                            required
                            error={errors.map_type}
                        >
                            <Select
                                value={form.data.map_type}
                                onValueChange={(value) =>
                                    form.setData('map_type', value as MapType)
                                }
                            >
                                <SelectTrigger
                                    {...fieldProps('map_type', errors.map_type)}
                                    className="w-full sm:w-80"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {mapTypes.map((type) => (
                                        <SelectItem
                                            key={type.value}
                                            value={type.value}
                                        >
                                            {type.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>
                        {form.data.map_type === 'historisch' && (
                            <>
                                <FileField
                                    key={`historic_map-${fileInputsKey}`}
                                    id="historic_map"
                                    label="Historische kaart"
                                    accept="image/jpeg,image/png,image/webp"
                                    hint="Een afbeelding van de kaart, noord boven. JPG, PNG of WebP, maximaal 20 MB."
                                    current={files.historic_map}
                                    currentLabel="Huidige kaart"
                                    preview={
                                        files.historic_map ? (
                                            <img
                                                src={files.historic_map}
                                                alt=""
                                                className="max-h-48 w-auto rounded-lg border"
                                            />
                                        ) : null
                                    }
                                    error={errors.historic_map}
                                    onChange={(file) =>
                                        form.setData('historic_map', file)
                                    }
                                    onRemove={() =>
                                        router.delete(
                                            destroyFile.url('historic_map'),
                                            { preserveScroll: true },
                                        )
                                    }
                                />
                                <fieldset className="grid gap-3">
                                    <legend className="text-sm font-medium">
                                        Hoeken van de kaart (coördinaten)
                                    </legend>
                                    <p className="text-xs text-muted-foreground">
                                        Waar de randen van de afbeelding op de
                                        echte kaart liggen. Zoek ze op in
                                        bijvoorbeeld OpenStreetMap.
                                    </p>
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        {(
                                            [
                                                [
                                                    'north',
                                                    'Noordrand (breedtegraad)',
                                                ],
                                                [
                                                    'south',
                                                    'Zuidrand (breedtegraad)',
                                                ],
                                                [
                                                    'west',
                                                    'Westrand (lengtegraad)',
                                                ],
                                                [
                                                    'east',
                                                    'Oostrand (lengtegraad)',
                                                ],
                                            ] as const
                                        ).map(([key, label]) => (
                                            <Field
                                                key={key}
                                                id={`bounds-${key}`}
                                                label={label}
                                                required
                                                error={
                                                    errors[
                                                        `historic_map_bounds.${key}`
                                                    ]
                                                }
                                            >
                                                <Input
                                                    {...fieldProps(
                                                        `bounds-${key}`,
                                                        errors[
                                                            `historic_map_bounds.${key}`
                                                        ],
                                                    )}
                                                    type="number"
                                                    step={0.00001}
                                                    value={
                                                        form.data
                                                            .historic_map_bounds[
                                                            key
                                                        ]
                                                    }
                                                    onChange={(event) =>
                                                        form.setData(
                                                            'historic_map_bounds',
                                                            {
                                                                ...form.data
                                                                    .historic_map_bounds,
                                                                [key]: event
                                                                    .target
                                                                    .value,
                                                            },
                                                        )
                                                    }
                                                    className="font-mono tabular-nums"
                                                />
                                            </Field>
                                        ))}
                                    </div>
                                </fieldset>
                            </>
                        )}
                    </Section>

                    <Section
                        title="Webapp op het digibord"
                        description="Hoe de webapp zich gedraagt als niemand hem gebruikt, en welk logo er staat."
                    >
                        <Field
                            id="idle_timeout"
                            label="Terug naar het startscherm na (seconden)"
                            required
                            error={errors.idle_timeout}
                            hint="Als niemand het scherm zo lang aanraakt, begint de webapp opnieuw. Tussen 30 en 600 seconden."
                        >
                            <Input
                                {...fieldProps(
                                    'idle_timeout',
                                    errors.idle_timeout,
                                    true,
                                )}
                                type="number"
                                min={30}
                                max={600}
                                step={5}
                                value={form.data.idle_timeout}
                                onChange={(event) =>
                                    form.setData(
                                        'idle_timeout',
                                        Number(event.target.value),
                                    )
                                }
                                className="w-32 tabular-nums"
                            />
                        </Field>
                        <ToggleRow
                            id="sound_default_on"
                            label="Geluid staat aan bij de start"
                            description="Bezoekers kunnen het geluid altijd zelf aan- en uitzetten."
                            checked={form.data.sound_default_on}
                            onChange={(value) =>
                                form.setData('sound_default_on', value)
                            }
                        />
                        <ToggleRow
                            id="ambient_water"
                            label="Zacht watergeluid op de achtergrond"
                            description="Een rustig kabbelend geluid onder de hele vaartocht."
                            checked={form.data.ambient_water}
                            onChange={(value) =>
                                form.setData('ambient_water', value)
                            }
                        />
                        <FileField
                            key={`logo-${fileInputsKey}`}
                            id="logo"
                            label="Logo van Het Utrechts Archief"
                            accept="image/png,image/webp,image/jpeg"
                            hint="Bij voorkeur een PNG met transparante achtergrond. Zonder logo toont de webapp de naam als tekst."
                            current={files.logo}
                            currentLabel="Huidig logo"
                            preview={
                                files.logo ? (
                                    <img
                                        src={files.logo}
                                        alt=""
                                        className="h-12 w-auto rounded border bg-white p-1"
                                    />
                                ) : null
                            }
                            error={errors.logo}
                            onChange={(file) => form.setData('logo', file)}
                            onRemove={() =>
                                router.delete(destroyFile.url('logo'), {
                                    preserveScroll: true,
                                })
                            }
                        />
                    </Section>
                </form>
            </PageBody>
        </>
    );
}

function Section({
    title,
    description,
    children,
}: {
    title: string;
    description: string;
    children: ReactNode;
}) {
    const id = `sectie-${title.toLowerCase().replace(/[^a-z]+/g, '-')}`;

    return (
        <section
            className="grid gap-5 rounded-xl border bg-card p-5 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-8"
            aria-labelledby={id}
        >
            <div>
                <h2 id={id} className="font-semibold">
                    {title}
                </h2>
                <p className="mt-1 text-sm text-pretty text-muted-foreground">
                    {description}
                </p>
            </div>
            <div className="grid gap-4">{children}</div>
        </section>
    );
}

function FileField({
    id,
    label,
    accept,
    hint,
    current,
    currentLabel,
    preview,
    error,
    onChange,
    onRemove,
    removeDescription = 'Het bestand wordt verwijderd. Dit kun je niet ongedaan maken.',
}: {
    id: string;
    label: string;
    accept: string;
    hint: ReactNode;
    current: string | null;
    currentLabel: string;
    preview: ReactNode;
    error?: string;
    onChange: (file: File | null) => void;
    onRemove: () => void;
    removeDescription?: string;
}) {
    return (
        <div className="grid gap-3">
            {current && (
                <div className="grid gap-2 rounded-lg border bg-muted/30 p-3">
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-medium text-muted-foreground">
                            {currentLabel}
                        </p>
                        <ConfirmDialog
                            trigger={
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    className="h-7 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                >
                                    <Trash2 />
                                    Verwijderen
                                </Button>
                            }
                            title={`${currentLabel} verwijderen?`}
                            description={removeDescription}
                            confirmLabel="Verwijderen"
                            onConfirm={onRemove}
                        />
                    </div>
                    {preview}
                </div>
            )}
            <Field
                id={id}
                label={current ? `${label} vervangen` : label}
                error={error}
                hint={hint}
            >
                <Input
                    {...fieldProps(id, error, true)}
                    type="file"
                    accept={accept}
                    onChange={(event) =>
                        onChange(event.target.files?.[0] ?? null)
                    }
                    className="cursor-pointer file:mr-3 file:cursor-pointer"
                />
            </Field>
        </div>
    );
}

TourSettings.layout = {
    breadcrumbs: [{ title: 'Instellingen', href: edit() }],
};
