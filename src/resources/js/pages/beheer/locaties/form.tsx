import {
    Head,
    Link,
    resetLayoutProps,
    router,
    setLayoutProps,
    useForm,
} from '@inertiajs/react';
import { ArrowLeft, Save, Trash2 } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { useEffect } from 'react';
import { CmsPlayer } from '@/components/beheer/cms-player';
import { ConfirmDialog } from '@/components/beheer/confirm-dialog';
import { ErrorSummary, Field, fieldProps } from '@/components/beheer/field';
import { ImageManager } from '@/components/beheer/image-manager';
import { LocationMapPicker } from '@/components/beheer/location-map-picker';
import { PageBody, PageHeader } from '@/components/beheer/page-header';
import { ToggleRow } from '@/components/beheer/toggle-row';
import { StatusBadge } from '@/components/beheer/status-badge';
import {
    TimecodeField,
    TimeWindowBar,
} from '@/components/beheer/timecode-picker';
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
import { useVideoClock } from '@/hooks/use-video-clock';
import type { LocationFormProps, LocationKind } from '@/lib/beheer-types';
import { missingLabel } from '@/lib/beheer-types';
import { destroy, edit, index, store, update } from '@/routes/beheer/locaties';
import type { BreadcrumbItem } from '@/types';

type FormData = {
    code: string;
    name: string;
    kind: LocationKind;
    text: string;
    scene_description: string;
    start_time: number;
    end_time: number;
    lat: number;
    lng: number;
    sound_id: number | null;
    is_published: boolean;
    needs_review: boolean;
};

const NO_SOUND = 'geen';

export default function LocationForm({
    tour,
    route,
    otherLocations,
    sounds,
    kinds,
    bounds,
    maxImages,
    location,
    defaults,
}: LocationFormProps) {
    const isNew = location === null;
    const { clock, videoRef, mode, paused } = useVideoClock({
        src: tour.video,
        duration: tour.duration,
        startPaused: true,
    });

    const form = useForm<FormData>({
        code: location?.code ?? '',
        name: location?.name ?? '',
        kind: location?.kind ?? 'brug',
        text: location?.text ?? '',
        scene_description: location?.scene_description ?? '',
        start_time: location?.start_time ?? defaults?.start_time ?? 0,
        end_time:
            location?.end_time ??
            defaults?.end_time ??
            Math.min(15, tour.duration),
        lat: location?.lat ?? defaults?.lat ?? 52.09,
        lng: location?.lng ?? defaults?.lng ?? 5.1205,
        sound_id: location?.sound_id ?? null,
        is_published: location?.is_published ?? false,
        needs_review: location?.needs_review ?? false,
    });

    useUnsavedChanges(form.isDirty && !form.processing);

    const submit = (event?: FormEvent) => {
        event?.preventDefault();
        form.submit(isNew ? store() : update(location.id), {
            preserveScroll: true,
        });
    };

    const title = isNew
        ? 'Nieuwe locatie'
        : `${location.code} ${location.name}`;
    const { errors } = form;

    useEffect(() => {
        setLayoutProps<{ breadcrumbs: BreadcrumbItem[] }>({
            breadcrumbs: [
                { title: 'Locaties', href: index() },
                isNew
                    ? { title: 'Nieuwe locatie', href: store() }
                    : {
                          title: `${location.code} ${location.name}`,
                          href: edit(location.id),
                      },
            ],
        });

        // Na verwijderen of opslaan bewaart Inertia de layout-props (preserveState). Zonder
        // opruimen blijft de naam van deze locatie dan in het kruimelpad van de volgende pagina staan (B8).
        return () => resetLayoutProps();
    }, [isNew, location?.id, location?.code, location?.name]);

    return (
        <>
            <Head
                title={isNew ? 'Nieuwe locatie' : `Bewerken: ${location.name}`}
            />

            <PageBody>
                <PageHeader
                    title={
                        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <Link
                                href={index()}
                                className="-ml-1 grid size-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                aria-label="Terug naar alle locaties"
                            >
                                <ArrowLeft className="size-5" />
                            </Link>
                            {title}
                        </span>
                    }
                    description={
                        isNew
                            ? 'Vul de gegevens in, kies het tijdvak in de film en de plek op de kaart. Na opslaan voeg je archiefbeelden toe.'
                            : 'Wijzigingen zijn na opslaan meteen zichtbaar in de webapp.'
                    }
                    actions={
                        <>
                            {!isNew && (
                                <ConfirmDialog
                                    trigger={
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                        >
                                            <Trash2 />
                                            Verwijderen
                                        </Button>
                                    }
                                    title={`‘${location.name}’ verwijderen?`}
                                    description="De locatie verdwijnt uit de webapp en gaat naar de prullenbak. Daar kun je haar 30 dagen lang herstellen."
                                    confirmLabel="Naar prullenbak"
                                    onConfirm={() =>
                                        router.delete(destroy.url(location.id))
                                    }
                                />
                            )}
                            <Button
                                type="submit"
                                form="locatie-formulier"
                                size="lg"
                                disabled={form.processing}
                                className="min-w-32"
                            >
                                {form.processing ? <Spinner /> : <Save />}
                                {form.processing ? 'Opslaan…' : 'Opslaan'}
                            </Button>
                        </>
                    }
                />

                <form
                    id="locatie-formulier"
                    onSubmit={submit}
                    noValidate
                    className="flex flex-col gap-6"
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
                    {!isNew &&
                        location.missing.length > 0 &&
                        Object.keys(errors).length === 0 && (
                            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-warning/30 bg-warning/8 px-4 py-3 text-sm">
                                <span className="font-medium">
                                    Nog niet compleet:
                                </span>
                                {location.missing.map((key) => (
                                    <StatusBadge key={key} tone="warning">
                                        {missingLabel(key)}
                                    </StatusBadge>
                                ))}
                            </div>
                        )}

                    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
                        {/* Links: het formulier */}
                        <div className="grid gap-6">
                            <section
                                className="grid gap-4 rounded-xl border bg-card p-5"
                                aria-labelledby="sectie-gegevens"
                            >
                                <h2
                                    id="sectie-gegevens"
                                    className="text-base font-semibold"
                                >
                                    Gegevens
                                </h2>
                                <div className="grid gap-4 sm:grid-cols-[8rem_1fr]">
                                    <Field
                                        id="code"
                                        label="Nummer"
                                        required
                                        error={errors.code}
                                        hint="Zoals op de kaart, bijv. 7 of 7a."
                                    >
                                        <Input
                                            {...fieldProps(
                                                'code',
                                                errors.code,
                                                true,
                                            )}
                                            value={form.data.code}
                                            onChange={(event) =>
                                                form.setData(
                                                    'code',
                                                    event.target.value.toLowerCase(),
                                                )
                                            }
                                            maxLength={4}
                                            autoComplete="off"
                                            className="font-mono"
                                            spellCheck={false}
                                            required
                                        />
                                    </Field>
                                    <Field
                                        id="name"
                                        label="Naam"
                                        required
                                        error={errors.name}
                                    >
                                        <Input
                                            {...fieldProps('name', errors.name)}
                                            value={form.data.name}
                                            onChange={(event) =>
                                                form.setData(
                                                    'name',
                                                    event.target.value,
                                                )
                                            }
                                            maxLength={120}
                                            required
                                        />
                                    </Field>
                                </div>
                                <Field
                                    id="kind"
                                    label="Soort"
                                    required
                                    error={errors.kind}
                                >
                                    <Select
                                        value={form.data.kind}
                                        onValueChange={(value) =>
                                            form.setData(
                                                'kind',
                                                value as LocationKind,
                                            )
                                        }
                                    >
                                        <SelectTrigger
                                            {...fieldProps('kind', errors.kind)}
                                            className="w-full sm:w-72"
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {kinds.map((kind) => (
                                                <SelectItem
                                                    key={kind.value}
                                                    value={kind.value}
                                                >
                                                    {kind.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </Field>
                            </section>

                            <section
                                className="grid gap-4 rounded-xl border bg-card p-5"
                                aria-labelledby="sectie-tekst"
                            >
                                <h2
                                    id="sectie-tekst"
                                    className="text-base font-semibold"
                                >
                                    Tekst
                                </h2>
                                <Field
                                    id="text"
                                    label="Informatietekst"
                                    error={errors.text}
                                    hint={
                                        <CharCount
                                            value={form.data.text}
                                            max={3000}
                                        >
                                            Wat bezoekers in het infopaneel
                                            lezen. Een witregel begint een
                                            nieuwe alinea.
                                        </CharCount>
                                    }
                                >
                                    <Textarea
                                        {...fieldProps(
                                            'text',
                                            errors.text,
                                            true,
                                        )}
                                        value={form.data.text}
                                        onChange={(event) =>
                                            form.setData(
                                                'text',
                                                event.target.value,
                                            )
                                        }
                                        rows={9}
                                        maxLength={3000}
                                        className="leading-relaxed"
                                    />
                                </Field>
                                <Field
                                    id="scene_description"
                                    label="Wat is er in de film te zien?"
                                    error={errors.scene_description}
                                    hint={
                                        <CharCount
                                            value={form.data.scene_description}
                                            max={500}
                                        >
                                            Korte beschrijving voor de
                                            ondertiteling en de tekstversie
                                            (voor wie de film niet kan zien).
                                        </CharCount>
                                    }
                                >
                                    <Textarea
                                        {...fieldProps(
                                            'scene_description',
                                            errors.scene_description,
                                            true,
                                        )}
                                        value={form.data.scene_description}
                                        onChange={(event) =>
                                            form.setData(
                                                'scene_description',
                                                event.target.value,
                                            )
                                        }
                                        rows={3}
                                        maxLength={500}
                                    />
                                </Field>
                            </section>

                            <section
                                className="grid gap-4 rounded-xl border bg-card p-5"
                                aria-labelledby="sectie-publicatie"
                            >
                                <h2
                                    id="sectie-publicatie"
                                    className="text-base font-semibold"
                                >
                                    Publicatie en geluid
                                </h2>
                                <ToggleRow
                                    id="is_published"
                                    label="Zichtbaar in de webapp"
                                    description="Uit: de locatie blijft bewaard, maar bezoekers zien haar niet."
                                    checked={form.data.is_published}
                                    onChange={(value) =>
                                        form.setData('is_published', value)
                                    }
                                />
                                <ToggleRow
                                    id="needs_review"
                                    label="Tekst moet nog worden gecontroleerd"
                                    description="Voor teksten die het archief nog moet nakijken. Staat op het dashboard bij ‘Nog te doen’."
                                    checked={form.data.needs_review}
                                    onChange={(value) =>
                                        form.setData('needs_review', value)
                                    }
                                />
                                <Field
                                    id="sound_id"
                                    label="Geluid bij deze locatie"
                                    error={errors.sound_id}
                                    hint="Speelt zacht mee zolang de locatie actief is, als het geluid aanstaat."
                                >
                                    <Select
                                        value={
                                            form.data.sound_id === null
                                                ? NO_SOUND
                                                : String(form.data.sound_id)
                                        }
                                        onValueChange={(value) =>
                                            form.setData(
                                                'sound_id',
                                                value === NO_SOUND
                                                    ? null
                                                    : Number(value),
                                            )
                                        }
                                    >
                                        <SelectTrigger
                                            {...fieldProps(
                                                'sound_id',
                                                errors.sound_id,
                                                true,
                                            )}
                                            className="w-full sm:w-72"
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value={NO_SOUND}>
                                                Geen geluid
                                            </SelectItem>
                                            {sounds.map((sound) => (
                                                <SelectItem
                                                    key={sound.id}
                                                    value={String(sound.id)}
                                                >
                                                    {sound.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </Field>
                            </section>
                        </div>

                        {/* Rechts: de tijdcode-kiezer met de film en de kaart */}
                        <div className="grid gap-6">
                            <section
                                className="grid gap-4 rounded-xl border bg-card p-5"
                                aria-labelledby="sectie-tijd"
                            >
                                <div>
                                    <h2
                                        id="sectie-tijd"
                                        className="text-base font-semibold"
                                    >
                                        Tijdvak in de film
                                    </h2>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        Speel de film af, pauzeer op het juiste
                                        moment en druk op ‘Start = huidige tijd’
                                        of ‘Einde = huidige tijd’.
                                    </p>
                                </div>
                                <CmsPlayer
                                    clock={clock}
                                    videoRef={videoRef}
                                    mode={mode}
                                    src={tour.video}
                                    poster={tour.poster}
                                    paused={paused}
                                />
                                <div className="grid gap-4 md:grid-cols-2">
                                    <TimecodeField
                                        id="start_time"
                                        label="Start"
                                        takeLabel="Start = huidige tijd"
                                        value={form.data.start_time}
                                        onChange={(value) =>
                                            form.setData('start_time', value)
                                        }
                                        clock={clock}
                                        duration={tour.duration}
                                        error={errors.start_time}
                                    />
                                    <TimecodeField
                                        id="end_time"
                                        label="Einde"
                                        takeLabel="Einde = huidige tijd"
                                        value={form.data.end_time}
                                        onChange={(value) =>
                                            form.setData('end_time', value)
                                        }
                                        clock={clock}
                                        duration={tour.duration}
                                        error={errors.end_time}
                                    />
                                </div>
                                <TimeWindowBar
                                    start={form.data.start_time}
                                    end={form.data.end_time}
                                    duration={tour.duration}
                                    others={otherLocations}
                                    onSeek={(time) => {
                                        clock.pause();
                                        clock.seek(time);
                                    }}
                                />
                            </section>

                            <section
                                className="grid gap-4 rounded-xl border bg-card p-5"
                                aria-labelledby="sectie-kaart"
                            >
                                <div>
                                    <h2
                                        id="sectie-kaart"
                                        className="text-base font-semibold"
                                    >
                                        Plek op de kaart
                                    </h2>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        De blauwe stippellijn is de vaarroute;
                                        de donkere punten zijn de andere
                                        locaties.
                                    </p>
                                </div>
                                <LocationMapPicker
                                    lat={form.data.lat}
                                    lng={form.data.lng}
                                    code={form.data.code}
                                    name={form.data.name}
                                    kind={form.data.kind}
                                    route={route}
                                    others={otherLocations}
                                    bounds={bounds}
                                    startTime={form.data.start_time}
                                    onChange={(lat, lng) =>
                                        form.setData((data) => ({
                                            ...data,
                                            lat,
                                            lng,
                                        }))
                                    }
                                    errors={{
                                        lat: errors.lat,
                                        lng: errors.lng,
                                    }}
                                />
                            </section>
                        </div>
                    </div>
                </form>

                {/* Daaronder: de afbeeldingen met hun alt-teksten. Buiten het formulier: deze worden los en direct opgeslagen. */}
                <section
                    className="grid gap-4 rounded-xl border bg-card p-5"
                    aria-labelledby="sectie-beelden"
                >
                    <div>
                        <h2
                            id="sectie-beelden"
                            className="text-base font-semibold"
                        >
                            Archiefbeelden
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Bezoekers zien deze beelden in het infopaneel. De
                            eerste afbeelding is het grootst. Wijzigingen hier
                            worden direct opgeslagen.
                        </p>
                    </div>
                    {isNew ? (
                        <p className="rounded-lg border border-dashed bg-muted/30 px-4 py-6 text-center text-sm text-muted-foreground">
                            Sla de locatie eerst op. Daarna kun je hier
                            archiefbeelden toevoegen.
                        </p>
                    ) : (
                        <ImageManager
                            locationId={location.id}
                            images={location.images}
                            max={maxImages}
                        />
                    )}
                </section>
            </PageBody>
        </>
    );
}

function CharCount({
    value,
    max,
    children,
}: {
    value: string;
    max: number;
    children: ReactNode;
}) {
    const near = value.length > max * 0.9;

    return (
        <span className="flex justify-between gap-4">
            <span>{children}</span>
            <span
                className={
                    near
                        ? 'font-medium text-warning tabular-nums'
                        : 'tabular-nums'
                }
            >
                {value.length}/{max}
            </span>
        </span>
    );
}

LocationForm.layout = {
    breadcrumbs: [{ title: 'Locaties', href: index() }],
};
