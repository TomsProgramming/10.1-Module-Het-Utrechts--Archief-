import { Head } from '@inertiajs/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AttractOverlay } from '@/components/tour/attract-overlay';
import { ColofonDialog } from '@/components/tour/colofon-dialog';
import { ImageViewer } from '@/components/tour/image-viewer';
import { IntroDialog } from '@/components/tour/intro-dialog';
import { LocationPanel } from '@/components/tour/location-panel';
import { RouteMap } from '@/components/tour/route-map';
import { TextVersionDialog } from '@/components/tour/text-version-dialog';
import { Timeline } from '@/components/tour/timeline';
import { TopBar } from '@/components/tour/top-bar';
import { VideoControls } from '@/components/tour/video-controls';
import { VideoPlayer } from '@/components/tour/video-player';
import { useActiveLocation } from '@/hooks/use-active-location';
import { useAmbientSound } from '@/hooks/use-ambient-sound';
import { useContentVersion } from '@/hooks/use-content-version';
import { useIdleTimer } from '@/hooks/use-idle-timer';
import { useMediaQuery } from '@/hooks/use-media-query';
import { useVideoClock } from '@/hooks/use-video-clock';
import { nextLocation, previousLocation, sortByStart } from '@/lib/locations';
import { toRoutePoints } from '@/lib/route';
import type { TourContent, TourImage, TourLocation } from '@/lib/types';
import { cn } from '@/lib/utils';

type Props = {
    content: TourContent;
};

/**
 * De webapp voor het digibord: film, meelopende kaart en informatie per plek.
 */
export default function TourShow({ content: initialContent }: Props) {
    const [content, setContent] = useState(initialContent);
    const { tour } = content;
    const points = useMemo(() => toRoutePoints(content.route), [content.route]);
    const locations = useMemo(
        () => sortByStart(content.locations),
        [content.locations],
    );

    const { clock, videoRef, mode, paused } = useVideoClock({
        src: tour.video.src,
        duration: tour.video.duration,
    });
    const active = useActiveLocation(clock, locations);

    const [attract, setAttract] = useState(true);
    const [introOpen, setIntroOpen] = useState(false);
    const [colofonOpen, setColofonOpen] = useState(false);
    const [textOpen, setTextOpen] = useState(false);
    const [viewer, setViewer] = useState<{
        images: TourImage[];
        index: number;
    } | null>(null);
    const [soundOn, setSoundOn] = useState(false);
    const [captionsOn, setCaptionsOn] = useState(true);
    const [following, setFollowing] = useState(true);
    const [panelExpanded, setPanelExpanded] = useState(false);
    const stacked = useMediaQuery(
        '(orientation: portrait), (max-width: 1023px)',
    );

    const { unlock } = useAmbientSound({
        enabled: soundOn && !attract,
        water: tour.ambientWater,
        sound: active?.sound ?? null,
        paused,
    });

    const upcoming = useMemo(
        () => nextLocation(locations, active ? active.start : clock.getTime()),
        [locations, active, clock],
    );

    // Eerste aanraking: startweergave weg, introductie open. Na een aanraking mag de browser geluid afspelen.
    const start = useCallback(() => {
        unlock();
        setAttract(false);
        setIntroOpen(true);
    }, [unlock]);

    const closeIntro = useCallback(() => {
        setIntroOpen(false);
        setSoundOn(tour.soundDefaultOn);
        setFollowing(true);
        clock.seek(0);
        clock.play();
    }, [clock, tour.soundDefaultOn]);

    // Terug naar het begin na een tijd zonder aanraking (T10).
    const reset = useCallback(() => {
        setIntroOpen(false);
        setColofonOpen(false);
        setTextOpen(false);
        setViewer(null);
        setSoundOn(false);
        setPanelExpanded(false);
        setFollowing(true);
        setCaptionsOn(true);
        setAttract(true);
        clock.seek(0);
        clock.play();
    }, [clock]);

    useIdleTimer(tour.idleTimeout, reset, !attract);
    useContentVersion(content, attract, setContent);

    const goTo = useCallback(
        (location: TourLocation) => {
            clock.seek(location.start + 0.05);
            clock.play();
        },
        [clock],
    );

    const toggleSound = useCallback(() => {
        unlock();
        setSoundOn((on) => !on);
    }, [unlock]);

    const previous = previousLocation(locations, clock.getTime());
    const next = nextLocation(locations, clock.getTime());

    // Toetsenbord: spatie speelt af of pauzeert, pijltjes spoelen 10 seconden (T12).
    useEffect(() => {
        if (attract) {
            return;
        }

        const onKey = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement;
            const typing = target.closest(
                'button, [role="slider"], input, textarea, [role="dialog"], .leaflet-container',
            );

            if (typing || event.altKey || event.ctrlKey || event.metaKey) {
                return;
            }

            if (event.key === ' ') {
                event.preventDefault();
                clock.toggle();
            } else if (event.key === 'ArrowLeft') {
                clock.seek(clock.getTime() - 10);
            } else if (event.key === 'ArrowRight') {
                clock.seek(clock.getTime() + 10);
            }
        };

        window.addEventListener('keydown', onKey);

        return () => window.removeEventListener('keydown', onKey);
    }, [attract, clock]);

    // Offline blijven werken met de bewaarde inhoud (technisch ontwerp 7.1, T23).
    useEffect(() => {
        if (import.meta.env.PROD && 'serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js').catch(() => undefined);
        }
    }, []);

    return (
        <>
            <Head title={tour.title} />

            <div
                className="kiosk fixed inset-0 grid grid-rows-[auto_minmax(0,1fr)_auto] gap-kg overflow-hidden p-kg text-k-base"
                inert={attract || undefined}
            >
                <TopBar
                    title={tour.title}
                    subtitle={tour.introTitle}
                    logo={tour.logo}
                    soundOn={soundOn}
                    onToggleSound={toggleSound}
                    onOpenText={() => setTextOpen(true)}
                    onOpenColofon={() => setColofonOpen(true)}
                />

                <main
                    className={cn(
                        'grid min-h-0 gap-kg',
                        stacked
                            ? 'grid-rows-[auto_minmax(0,1fr)]'
                            : 'grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)]',
                    )}
                >
                    <section
                        aria-label="Film"
                        className="flex min-h-0 flex-col gap-kg"
                    >
                        <div
                            className={cn(
                                'flex min-h-0',
                                stacked
                                    ? 'aspect-video max-h-[42dvh]'
                                    : 'flex-1',
                            )}
                        >
                            <VideoPlayer
                                videoRef={videoRef}
                                mode={mode}
                                src={tour.video.src}
                                poster={tour.video.poster}
                                subtitles={tour.video.subtitles}
                                captionsOn={captionsOn && !attract}
                                paused={paused}
                                attract={attract}
                                onTogglePlay={clock.toggle}
                            />
                        </div>
                        <VideoControls
                            clock={clock}
                            paused={paused}
                            captionsOn={captionsOn}
                            onToggleCaptions={() => setCaptionsOn((on) => !on)}
                            onPrevious={() => {
                                const target = previousLocation(
                                    locations,
                                    clock.getTime(),
                                );

                                if (target) {
                                    goTo(target);
                                }
                            }}
                            onNext={() => {
                                const target = nextLocation(
                                    locations,
                                    clock.getTime(),
                                );

                                if (target) {
                                    goTo(target);
                                }
                            }}
                            hasPrevious={previous !== null}
                            hasNext={next !== null}
                        />
                    </section>

                    {stacked ? (
                        // Staand: de kaart vult de ruimte en het infopaneel schuift van onderen omhoog.
                        <div className="relative grid min-h-0">
                            <RouteMap
                                clock={clock}
                                points={points}
                                locations={locations}
                                active={active}
                                settings={tour.map}
                                following={following}
                                onFollowingChange={setFollowing}
                                onSelect={goTo}
                            />
                            <div
                                className={cn(
                                    'absolute inset-x-[clamp(0.375rem,1vw,1rem)] bottom-[clamp(0.375rem,1vw,1rem)] z-[1001] grid transition-[max-height] duration-400 ease-[cubic-bezier(0.32,0.72,0,1)]',
                                    panelExpanded
                                        ? 'max-h-[85%]'
                                        : 'max-h-[40%]',
                                )}
                            >
                                <LocationPanel
                                    active={active}
                                    next={upcoming}
                                    onOpenImage={(images, index) =>
                                        setViewer({ images, index })
                                    }
                                    expanded={panelExpanded}
                                    onToggleExpanded={() =>
                                        setPanelExpanded((open) => !open)
                                    }
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="grid min-h-0 grid-rows-[minmax(0,0.95fr)_minmax(0,1.05fr)] gap-kg">
                            <RouteMap
                                clock={clock}
                                points={points}
                                locations={locations}
                                active={active}
                                settings={tour.map}
                                following={following}
                                onFollowingChange={setFollowing}
                                onSelect={goTo}
                            />
                            <LocationPanel
                                active={active}
                                next={upcoming}
                                onOpenImage={(images, index) =>
                                    setViewer({ images, index })
                                }
                            />
                        </div>
                    )}
                </main>

                <Timeline
                    clock={clock}
                    locations={locations}
                    active={active}
                    onSelect={goTo}
                />
            </div>

            {attract && (
                <AttractOverlay
                    title={tour.title}
                    subtitle={tour.introTitle}
                    onStart={start}
                />
            )}

            <IntroDialog
                open={introOpen}
                title={tour.introTitle}
                text={tour.introText}
                onStart={closeIntro}
            />
            <ColofonDialog
                open={colofonOpen}
                onOpenChange={setColofonOpen}
                text={tour.colofonText}
                logo={tour.logo}
            />
            <TextVersionDialog
                open={textOpen}
                onOpenChange={setTextOpen}
                locations={locations}
                onSelect={goTo}
            />
            <ImageViewer
                images={viewer?.images ?? []}
                index={viewer?.index ?? 0}
                open={viewer !== null}
                onOpenChange={(open) => !open && setViewer(null)}
                onIndexChange={(index) =>
                    setViewer((current) =>
                        current ? { ...current, index } : current,
                    )
                }
            />
        </>
    );
}
