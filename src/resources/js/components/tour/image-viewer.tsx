import * as DialogPrimitive from '@radix-ui/react-dialog';
import {
    ChevronLeft,
    ChevronRight,
    Scan,
    X,
    ZoomIn,
    ZoomOut,
} from 'lucide-react';
import type { PointerEvent as ReactPointerEvent, WheelEvent } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useReturnFocus } from '@/hooks/use-return-focus';
import { clamp } from '@/lib/time';
import type { TourImage } from '@/lib/types';
import { KioskButton } from './kiosk-button';

type Props = {
    images: TourImage[];
    index: number;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onIndexChange: (index: number) => void;
};

const MIN_SCALE = 1;
const MAX_SCALE = 5;

/**
 * Schermvullende beeldviewer: inzoomen met twee vingers én met plus- en minknoppen,
 * met bijschrift en bron (technisch ontwerp 7.1, T07).
 */
export function ImageViewer({
    images,
    index,
    open,
    onOpenChange,
    onIndexChange,
}: Props) {
    const image = images[index];
    const returnFocus = useReturnFocus();

    return (
        <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
            <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-film/95 data-[state=closed]:animate-out data-[state=closed]:duration-150 data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:duration-200 data-[state=open]:fade-in-0" />
                <DialogPrimitive.Content
                    {...returnFocus}
                    className="kiosk on-dark fixed inset-0 z-50 flex flex-col bg-transparent text-white outline-none data-[state=open]:animate-in data-[state=open]:duration-250 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[0.98]"
                    style={{ background: 'transparent', color: 'white' }}
                >
                    {image && (
                        <>
                            <DialogPrimitive.Title className="sr-only">
                                {image.alt}
                            </DialogPrimitive.Title>
                            <DialogPrimitive.Description className="sr-only">
                                Beeld {index + 1} van {images.length}. Zoom in
                                met twee vingers of met de plusknop.
                            </DialogPrimitive.Description>
                            <ZoomableImage key={image.id} image={image} />
                            <ViewerChrome
                                image={image}
                                index={index}
                                total={images.length}
                                onIndexChange={onIndexChange}
                            />
                        </>
                    )}
                </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    );
}

type Transform = { scale: number; x: number; y: number };

const zoomEvents = new EventTarget();

function ZoomableImage({ image }: { image: TourImage }) {
    const stage = useRef<HTMLDivElement>(null);
    const [transform, setTransform] = useState<Transform>({
        scale: 1,
        x: 0,
        y: 0,
    });
    const pointers = useRef(new Map<number, { x: number; y: number }>());
    const gesture = useRef<{
        distance: number;
        scale: number;
        midX: number;
        midY: number;
        x: number;
        y: number;
    } | null>(null);
    const lastTap = useRef(0);
    const [interacting, setInteracting] = useState(false);

    const limit = useCallback((next: Transform): Transform => {
        const rect = stage.current?.getBoundingClientRect();
        const scale = clamp(next.scale, MIN_SCALE, MAX_SCALE);

        if (!rect || scale === 1) {
            return { scale, x: 0, y: 0 };
        }

        const maxX = (rect.width * (scale - 1)) / 2;
        const maxY = (rect.height * (scale - 1)) / 2;

        return {
            scale,
            x: clamp(next.x, -maxX, maxX),
            y: clamp(next.y, -maxY, maxY),
        };
    }, []);

    /** Zoomen rond een punt (het midden tussen twee vingers, of het midden van het scherm). */
    const zoomAt = useCallback(
        (factor: number, clientX?: number, clientY?: number) => {
            setTransform((current) => {
                const rect = stage.current?.getBoundingClientRect();

                if (!rect) {
                    return current;
                }

                const px =
                    (clientX ?? rect.left + rect.width / 2) -
                    (rect.left + rect.width / 2);
                const py =
                    (clientY ?? rect.top + rect.height / 2) -
                    (rect.top + rect.height / 2);
                const scale = clamp(
                    current.scale * factor,
                    MIN_SCALE,
                    MAX_SCALE,
                );
                const ratio = scale / current.scale;

                return limit({
                    scale,
                    x: px - (px - current.x) * ratio,
                    y: py - (py - current.y) * ratio,
                });
            });
        },
        [limit],
    );

    // Knoppen in de balk sturen een zoom-opdracht.
    useEffect(() => {
        const onZoom = (event: Event) => {
            const detail = (event as CustomEvent<number>).detail;

            if (detail === 0) {
                setTransform({ scale: 1, x: 0, y: 0 });
            } else {
                zoomAt(detail);
            }
        };

        zoomEvents.addEventListener('zoom', onZoom);

        return () => zoomEvents.removeEventListener('zoom', onZoom);
    }, [zoomAt]);

    const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        pointers.current.set(event.pointerId, {
            x: event.clientX,
            y: event.clientY,
        });
        setInteracting(true);

        if (pointers.current.size === 2) {
            const [a, b] = [...pointers.current.values()];
            gesture.current = {
                distance: Math.hypot(a.x - b.x, a.y - b.y),
                scale: transform.scale,
                midX: (a.x + b.x) / 2,
                midY: (a.y + b.y) / 2,
                x: transform.x,
                y: transform.y,
            };
        } else if (pointers.current.size === 1) {
            // Dubbel tikken: inzoomen of terug naar passend.
            const now = performance.now();

            if (now - lastTap.current < 300) {
                if (transform.scale > 1) {
                    setTransform({ scale: 1, x: 0, y: 0 });
                } else {
                    zoomAt(2.5, event.clientX, event.clientY);
                }
            }

            lastTap.current = now;
        }
    };

    const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
        const previous = pointers.current.get(event.pointerId);

        if (!previous) {
            return;
        }

        pointers.current.set(event.pointerId, {
            x: event.clientX,
            y: event.clientY,
        });

        if (pointers.current.size === 2 && gesture.current) {
            const [a, b] = [...pointers.current.values()];
            const start = gesture.current;
            const distance = Math.hypot(a.x - b.x, a.y - b.y);
            const rect = stage.current?.getBoundingClientRect();

            if (!rect) {
                return;
            }

            const scale = clamp(
                start.scale * (distance / start.distance),
                MIN_SCALE,
                MAX_SCALE,
            );
            const ratio = scale / start.scale;
            const px = start.midX - (rect.left + rect.width / 2);
            const py = start.midY - (rect.top + rect.height / 2);
            const midX = (a.x + b.x) / 2;
            const midY = (a.y + b.y) / 2;

            setTransform(
                limit({
                    scale,
                    x: px - (px - start.x) * ratio + (midX - start.midX),
                    y: py - (py - start.y) * ratio + (midY - start.midY),
                }),
            );

            return;
        }

        if (pointers.current.size === 1 && transform.scale > 1) {
            setTransform((current) =>
                limit({
                    ...current,
                    x: current.x + event.clientX - previous.x,
                    y: current.y + event.clientY - previous.y,
                }),
            );
        }
    };

    const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
        pointers.current.delete(event.pointerId);

        if (pointers.current.size < 2) {
            gesture.current = null;
        }

        if (pointers.current.size === 0) {
            setInteracting(false);
        }
    };

    const onWheel = (event: WheelEvent<HTMLDivElement>) => {
        zoomAt(
            event.deltaY < 0 ? 1.15 : 1 / 1.15,
            event.clientX,
            event.clientY,
        );
    };

    const zoomed = transform.scale > 1.01;

    return (
        <div
            ref={stage}
            className="relative min-h-0 flex-1 touch-none overflow-hidden select-none"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onWheel={onWheel}
            style={{ cursor: zoomed ? 'grab' : 'zoom-in' }}
        >
            <img
                src={image.url}
                alt={image.alt}
                width={image.width ?? undefined}
                height={image.height ?? undefined}
                draggable={false}
                className="absolute inset-0 m-auto max-h-full max-w-full object-contain p-[clamp(0.5rem,2vw,4rem)] will-change-transform"
                style={{
                    transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
                    transition: interacting
                        ? 'none'
                        : 'transform 220ms cubic-bezier(0.23, 1, 0.32, 1)',
                }}
            />
        </div>
    );
}

function ViewerChrome({
    image,
    index,
    total,
    onIndexChange,
}: {
    image: TourImage;
    index: number;
    total: number;
    onIndexChange: (index: number) => void;
}) {
    const zoom = (detail: number) =>
        zoomEvents.dispatchEvent(new CustomEvent('zoom', { detail }));
    const source = [
        image.maker,
        image.dating,
        image.catalogNumber
            ? `Het Utrechts Archief, cat.nr. ${image.catalogNumber}`
            : 'Het Utrechts Archief',
        image.license,
    ]
        .filter(Boolean)
        .join(' · ');

    return (
        <>
            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-kg p-[clamp(0.75rem,1.2vw,2.5rem)]">
                <div className="pointer-events-auto flex gap-[clamp(0.375rem,0.5vw,1rem)]">
                    <KioskButton
                        variant="film"
                        size="icon"
                        onClick={() => zoom(1.5)}
                        aria-label="Inzoomen"
                    >
                        <ZoomIn aria-hidden="true" />
                    </KioskButton>
                    <KioskButton
                        variant="film"
                        size="icon"
                        onClick={() => zoom(1 / 1.5)}
                        aria-label="Uitzoomen"
                    >
                        <ZoomOut aria-hidden="true" />
                    </KioskButton>
                    <KioskButton
                        variant="film"
                        size="icon"
                        onClick={() => zoom(0)}
                        aria-label="Passend maken"
                    >
                        <Scan aria-hidden="true" />
                    </KioskButton>
                </div>
                <DialogPrimitive.Close asChild>
                    <KioskButton
                        variant="primary"
                        className="pointer-events-auto"
                        aria-label="Beeld sluiten"
                    >
                        <X aria-hidden="true" />
                        Sluiten
                    </KioskButton>
                </DialogPrimitive.Close>
            </div>

            {total > 1 && (
                <>
                    <KioskButton
                        variant="film"
                        size="icon"
                        className="absolute top-1/2 left-[clamp(0.75rem,1.2vw,2.5rem)] -translate-y-1/2"
                        onClick={() =>
                            onIndexChange((index - 1 + total) % total)
                        }
                        aria-label="Vorig beeld"
                    >
                        <ChevronLeft aria-hidden="true" />
                    </KioskButton>
                    <KioskButton
                        variant="film"
                        size="icon"
                        className="absolute top-1/2 right-[clamp(0.75rem,1.2vw,2.5rem)] -translate-y-1/2"
                        onClick={() => onIndexChange((index + 1) % total)}
                        aria-label="Volgend beeld"
                    >
                        <ChevronRight aria-hidden="true" />
                    </KioskButton>
                </>
            )}

            <div className="border-t border-white/10 bg-black/40 px-[clamp(1rem,2vw,4rem)] py-[clamp(0.75rem,1.2vw,2.5rem)] text-k-sm">
                <div className="mx-auto flex max-w-[80em] flex-wrap items-baseline justify-between gap-x-[2em] gap-y-[0.3em]">
                    <p className="max-w-[52em] text-k-base leading-snug font-medium text-pretty">
                        {image.caption || image.alt}
                    </p>
                    <p className="text-white/70">
                        {total > 1 && (
                            <span className="mr-[1em] tabular-nums">
                                {index + 1} / {total}
                            </span>
                        )}
                        Bron: {source}
                    </p>
                </div>
            </div>
        </>
    );
}
