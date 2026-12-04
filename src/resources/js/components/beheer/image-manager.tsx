import { router, useForm } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowUp,
    ExternalLink,
    ImagePlus,
    Pencil,
    Trash2,
    Upload,
} from 'lucide-react';
import type { DragEvent, FormEvent } from 'react';
import { useEffect, useId, useRef, useState } from 'react';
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
import { Textarea } from '@/components/ui/textarea';
import type { CmsImage } from '@/lib/beheer-types';
import { cn } from '@/lib/utils';
import {
    destroy,
    store,
    update,
    verplaatsen,
} from '@/routes/beheer/afbeeldingen';
import { ConfirmDialog } from './confirm-dialog';
import { ErrorSummary, Field, fieldProps } from './field';

type Props = {
    locationId: number;
    images: CmsImage[];
    max: number;
};

const ACCEPT = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 20 * 1024 * 1024;

type Meta = {
    alt: string;
    caption: string;
    source_url: string;
    catalog_number: string;
    maker: string;
    dating: string;
    license: string;
};

const emptyMeta: Meta = {
    alt: '',
    caption: '',
    source_url: '',
    catalog_number: '',
    maker: '',
    dating: '',
    license: '',
};

function metaOf(image: CmsImage): Meta {
    return {
        alt: image.alt ?? '',
        caption: image.caption ?? '',
        source_url: image.source_url ?? '',
        catalog_number: image.catalog_number ?? '',
        maker: image.maker ?? '',
        dating: image.dating ?? '',
        license: image.license ?? '',
    };
}

/**
 * Maximaal drie archiefbeelden per locatie (technisch ontwerp 4.3): uploaden met verplichte alt-tekst,
 * gegevens bewerken, volgorde aanpassen met pijltjes en verwijderen na bevestiging.
 */
export function ImageManager({ locationId, images, max }: Props) {
    // De dialogen houden hun inhoud vast tijdens het sluiten, zodat die netjes wegfadet.
    const [editing, setEditing] = useState<CmsImage | null>(null);
    const [editOpen, setEditOpen] = useState(false);
    const [pending, setPending] = useState<{
        file: File;
        preview: string;
    } | null>(null);
    const [uploadOpen, setUploadOpen] = useState(false);
    const [fileError, setFileError] = useState<string | null>(null);
    const full = images.length >= max;

    useEffect(() => {
        return () => {
            if (pending) {
                URL.revokeObjectURL(pending.preview);
            }
        };
    }, [pending]);

    const choose = (file: File | undefined) => {
        if (!file) {
            return;
        }

        if (!ACCEPT.includes(file.type)) {
            setFileError(
                'Dit bestandstype kan niet. Kies een JPG, PNG of WebP.',
            );

            return;
        }

        if (file.size > MAX_BYTES) {
            setFileError(
                'Dit bestand is groter dan 20 MB. Kies een kleinere afbeelding.',
            );

            return;
        }

        setFileError(null);
        setPending({ file, preview: URL.createObjectURL(file) });
        setUploadOpen(true);
    };

    const move = (image: CmsImage, direction: 'up' | 'down') => {
        router.post(
            verplaatsen.url(image.id),
            { direction },
            { preserveScroll: true, preserveState: true },
        );
    };

    return (
        <div className="grid gap-4">
            <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {images.map((image, index) => (
                    <li
                        key={image.id}
                        className="group flex flex-col overflow-hidden rounded-xl border bg-card"
                    >
                        <div className="relative aspect-[4/3] bg-muted">
                            <img
                                src={image.thumb}
                                alt=""
                                className="size-full object-cover"
                                loading="lazy"
                            />
                            <span className="absolute top-2 left-2 grid size-7 place-items-center rounded-full bg-background/95 text-sm font-bold tabular-nums shadow-sm">
                                {index + 1}
                            </span>
                            {image.isExternal && (
                                <span className="absolute top-2 right-2 rounded-md bg-background/95 px-1.5 py-0.5 text-[11px] font-medium shadow-sm">
                                    Uit beeldbank HUA
                                </span>
                            )}
                        </div>
                        <div className="flex flex-1 flex-col gap-2 p-3">
                            <p className="line-clamp-2 text-sm">
                                <span className="font-medium">Alt-tekst: </span>
                                {image.alt ? (
                                    image.alt
                                ) : (
                                    <span className="font-medium text-destructive">
                                        ontbreekt
                                    </span>
                                )}
                            </p>
                            {image.caption && (
                                <p className="line-clamp-2 text-xs text-muted-foreground">
                                    {image.caption}
                                </p>
                            )}
                            <div className="mt-auto flex items-center gap-1 pt-1">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                        setEditing(image);
                                        setEditOpen(true);
                                    }}
                                >
                                    <Pencil />
                                    Bewerken
                                </Button>
                                <Button
                                    type="button"
                                    size="icon"
                                    variant="ghost"
                                    className="size-8"
                                    disabled={index === 0}
                                    onClick={() => move(image, 'up')}
                                    aria-label={`Afbeelding ${index + 1} naar voren`}
                                >
                                    <ArrowUp />
                                </Button>
                                <Button
                                    type="button"
                                    size="icon"
                                    variant="ghost"
                                    className="size-8"
                                    disabled={index === images.length - 1}
                                    onClick={() => move(image, 'down')}
                                    aria-label={`Afbeelding ${index + 1} naar achteren`}
                                >
                                    <ArrowDown />
                                </Button>
                                <ConfirmDialog
                                    trigger={
                                        <Button
                                            type="button"
                                            size="icon"
                                            variant="ghost"
                                            className="ml-auto size-8 text-destructive hover:text-destructive"
                                            aria-label={`Afbeelding ${index + 1} verwijderen`}
                                        >
                                            <Trash2 />
                                        </Button>
                                    }
                                    title="Afbeelding verwijderen?"
                                    description="De afbeelding verdwijnt meteen uit de webapp. Dit kun je niet ongedaan maken."
                                    confirmLabel="Verwijderen"
                                    onConfirm={() =>
                                        router.delete(destroy.url(image.id), {
                                            preserveScroll: true,
                                            preserveState: true,
                                        })
                                    }
                                />
                            </div>
                        </div>
                    </li>
                ))}

                {!full && (
                    <li>
                        <DropZone onFile={choose} />
                    </li>
                )}
            </ol>

            {fileError && (
                <p
                    role="alert"
                    className="text-sm font-medium text-destructive"
                >
                    {fileError}
                </p>
            )}
            <p className="text-sm text-muted-foreground">
                {full
                    ? `Deze locatie heeft het maximum van ${max} afbeeldingen. Verwijder er eerst een om een andere toe te voegen.`
                    : `${images.length} van maximaal ${max} afbeeldingen. JPG, PNG of WebP tot 20 MB; minimaal 300 × 200 pixels.`}
            </p>

            <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
                <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
                    {pending && (
                        <UploadForm
                            key={pending.preview}
                            locationId={locationId}
                            file={pending.file}
                            preview={pending.preview}
                            onDone={() => setUploadOpen(false)}
                        />
                    )}
                </DialogContent>
            </Dialog>
            <Dialog open={editOpen} onOpenChange={setEditOpen}>
                <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
                    {editing && (
                        <EditForm
                            key={editing.id}
                            image={editing}
                            onDone={() => setEditOpen(false)}
                        />
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}

function DropZone({ onFile }: { onFile: (file: File | undefined) => void }) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [over, setOver] = useState(false);
    const id = useId();

    const onDrop = (event: DragEvent) => {
        event.preventDefault();
        setOver(false);
        onFile(event.dataTransfer.files[0]);
    };

    return (
        <div
            onDragOver={(event) => {
                event.preventDefault();
                setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={onDrop}
            className={cn(
                'flex aspect-[4/3] h-full min-h-48 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-4 text-center transition-colors duration-150',
                over
                    ? 'border-primary bg-primary/5'
                    : 'border-border bg-muted/30',
            )}
        >
            <ImagePlus
                className="size-8 text-muted-foreground"
                aria-hidden="true"
            />
            <p className="text-sm font-medium">
                Sleep een archiefbeeld hierheen
            </p>
            <p className="text-xs text-muted-foreground">of</p>
            <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => inputRef.current?.click()}
            >
                <Upload />
                Kies een bestand
            </Button>
            <label htmlFor={id} className="sr-only">
                Archiefbeeld kiezen
            </label>
            <input
                ref={inputRef}
                id={id}
                type="file"
                accept={ACCEPT.join(',')}
                className="sr-only"
                tabIndex={-1}
                onChange={(event) => {
                    onFile(event.target.files?.[0]);
                    event.target.value = '';
                }}
            />
        </div>
    );
}

function MetaFields({
    data,
    setData,
    errors,
    prefix,
}: {
    data: Meta;
    setData: <K extends keyof Meta>(key: K, value: Meta[K]) => void;
    errors: Partial<Record<keyof Meta, string>>;
    prefix: string;
}) {
    const id = (key: string) => `${prefix}-${key}`;

    return (
        <div className="grid gap-4">
            <Field
                id={id('alt')}
                label="Alt-tekst"
                required
                error={errors.alt}
                hint="Beschrijf wat er op de afbeelding te zien is, voor wie het beeld niet kan zien. Bijvoorbeeld: ‘Werfkelders met handkarren langs de Oudegracht, rond 1900’."
            >
                <Textarea
                    {...fieldProps(id('alt'), errors.alt, true)}
                    value={data.alt}
                    onChange={(event) => setData('alt', event.target.value)}
                    rows={2}
                    maxLength={255}
                    required
                />
            </Field>
            <Field
                id={id('caption')}
                label="Bijschrift"
                error={errors.caption}
                hint="Korte tekst die bezoekers onder de grote afbeelding zien."
            >
                <Textarea
                    {...fieldProps(id('caption'), errors.caption, true)}
                    value={data.caption}
                    onChange={(event) => setData('caption', event.target.value)}
                    rows={2}
                    maxLength={500}
                />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
                <Field id={id('maker')} label="Maker" error={errors.maker}>
                    <Input
                        {...fieldProps(id('maker'), errors.maker)}
                        value={data.maker}
                        onChange={(event) =>
                            setData('maker', event.target.value)
                        }
                        maxLength={120}
                    />
                </Field>
                <Field id={id('dating')} label="Datering" error={errors.dating}>
                    <Input
                        {...fieldProps(id('dating'), errors.dating)}
                        value={data.dating}
                        onChange={(event) =>
                            setData('dating', event.target.value)
                        }
                        maxLength={60}
                        placeholder="bijv. ca. 1925"
                    />
                </Field>
                <Field
                    id={id('catalog_number')}
                    label="Catalogusnummer"
                    error={errors.catalog_number}
                >
                    <Input
                        {...fieldProps(
                            id('catalog_number'),
                            errors.catalog_number,
                        )}
                        value={data.catalog_number}
                        spellCheck={false}
                        onChange={(event) =>
                            setData('catalog_number', event.target.value)
                        }
                        maxLength={60}
                        className="font-mono"
                    />
                </Field>
                <Field
                    id={id('license')}
                    label="Licentie"
                    error={errors.license}
                >
                    <Input
                        {...fieldProps(id('license'), errors.license)}
                        value={data.license}
                        onChange={(event) =>
                            setData('license', event.target.value)
                        }
                        maxLength={120}
                        placeholder="bijv. Publiek domein"
                    />
                </Field>
            </div>
            <Field
                id={id('source_url')}
                label="Bron (link naar de beeldbank)"
                error={errors.source_url}
            >
                <Input
                    {...fieldProps(id('source_url'), errors.source_url)}
                    type="url"
                    spellCheck={false}
                    inputMode="url"
                    value={data.source_url}
                    onChange={(event) =>
                        setData('source_url', event.target.value)
                    }
                    placeholder="https://hetutrechtsarchief.nl/beeldmateriaal/detail/…"
                />
            </Field>
        </div>
    );
}

function UploadForm({
    locationId,
    file,
    preview,
    onDone,
}: {
    locationId: number;
    file: File;
    preview: string;
    onDone: () => void;
}) {
    const form = useForm<Meta & { file: File | null }>({ ...emptyMeta, file });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.submit(store(locationId), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: onDone,
        });
    };

    return (
        <form onSubmit={submit} className="grid gap-5">
            <DialogHeader>
                <DialogTitle>Archiefbeeld toevoegen</DialogTitle>
                <DialogDescription>
                    Vul de alt-tekst in; die is verplicht. De afbeelding wordt
                    automatisch verkleind en omgezet naar WebP.
                </DialogDescription>
            </DialogHeader>
            <ErrorSummary errors={form.errors} />
            <div className="grid gap-5 sm:grid-cols-[12rem_1fr]">
                <div className="grid content-start gap-2">
                    <img
                        src={preview}
                        alt=""
                        className="aspect-[4/3] w-full rounded-lg border object-cover"
                    />
                    <p
                        className="truncate text-xs text-muted-foreground"
                        title={file.name}
                    >
                        {file.name} ·{' '}
                        {(file.size / 1024 / 1024).toLocaleString('nl-NL', {
                            maximumFractionDigits: 1,
                        })}{' '}
                        MB
                    </p>
                </div>
                <MetaFields
                    data={form.data}
                    setData={form.setData}
                    errors={form.errors}
                    prefix="nieuw"
                />
            </div>
            {form.progress && (
                <div className="grid gap-1" role="status">
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                            className="h-full origin-left bg-primary"
                            style={{
                                transform: `scaleX(${(form.progress.percentage ?? 0) / 100})`,
                            }}
                        />
                    </div>
                    <p className="text-xs text-muted-foreground">
                        Uploaden… {form.progress.percentage ?? 0}%
                    </p>
                </div>
            )}
            <DialogFooter>
                <Button
                    type="button"
                    variant="outline"
                    onClick={onDone}
                    disabled={form.processing}
                >
                    Annuleren
                </Button>
                <Button type="submit" disabled={form.processing}>
                    {form.processing ? <Spinner /> : <Upload />}
                    Toevoegen
                </Button>
            </DialogFooter>
        </form>
    );
}

function EditForm({ image, onDone }: { image: CmsImage; onDone: () => void }) {
    const form = useForm<Meta>(metaOf(image));

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.submit(update(image.id), {
            preserveScroll: true,
            onSuccess: onDone,
        });
    };

    return (
        <form onSubmit={submit} className="grid gap-5">
            <DialogHeader>
                <DialogTitle>Gegevens van de afbeelding</DialogTitle>
                <DialogDescription>
                    Alt-tekst, bijschrift en bronvermelding zoals bezoekers die
                    zien.
                </DialogDescription>
            </DialogHeader>
            <ErrorSummary errors={form.errors} />
            <div className="grid gap-5 sm:grid-cols-[12rem_1fr]">
                <div className="grid content-start gap-2">
                    <img
                        src={image.thumb}
                        alt=""
                        className="aspect-[4/3] w-full rounded-lg border object-cover"
                    />
                    <a
                        href={image.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-hua-blauw underline-offset-2 hover:underline"
                    >
                        Groot bekijken
                        <ExternalLink className="size-3" aria-hidden="true" />
                        <span className="sr-only">
                            (opent in een nieuw tabblad)
                        </span>
                    </a>
                </div>
                <MetaFields
                    data={form.data}
                    setData={form.setData}
                    errors={form.errors}
                    prefix={`beeld-${image.id}`}
                />
            </div>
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
