import { Play } from 'lucide-react';
import type { RefObject } from 'react';
import { useEffect, useState } from 'react';
import type { ClockMode } from '@/hooks/use-video-clock';

type Props = {
    videoRef: RefObject<HTMLVideoElement | null>;
    mode: ClockMode;
    src: string | null;
    poster: string | null;
    subtitles: string | null;
    captionsOn: boolean;
    paused: boolean;
    attract: boolean;
    onTogglePlay: () => void;
};

/**
 * De film uit 1929 (stil, met ondertitels als WebVTT: WCAG 1.2.1).
 * Laadt de film niet, dan staat er een melding; kaart en tijdlijn lopen door.
 */
export function VideoPlayer({
    videoRef,
    mode,
    src,
    poster,
    subtitles,
    captionsOn,
    paused,
    attract,
    onTogglePlay,
}: Props) {
    const caption = useCaption(videoRef, mode, subtitles);

    return (
        <div className="film-korrel relative isolate min-h-0 flex-1 overflow-hidden rounded-[clamp(0.75rem,1vw,2rem)] bg-film">
            {mode === 'video' && src ? (
                <video
                    ref={videoRef}
                    src={src}
                    poster={poster ?? undefined}
                    className="absolute inset-0 size-full object-contain"
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                    disablePictureInPicture
                    controlsList="nodownload nofullscreen noremoteplayback"
                    aria-label="Film uit 1929: een boottocht over de Oudegracht"
                    onClick={attract ? undefined : onTogglePlay}
                >
                    {subtitles && (
                        <track
                            kind="captions"
                            src={subtitles}
                            srcLang="nl"
                            label="Nederlands"
                            default
                        />
                    )}
                </video>
            ) : (
                <FilmUnavailable poster={poster} />
            )}

            {/* Grote afspeelknop als de film op pauze staat. */}
            {paused && !attract && (
                <button
                    type="button"
                    onClick={onTogglePlay}
                    className="on-dark absolute top-1/2 left-1/2 grid size-[clamp(5rem,7vw,15rem)] -translate-x-1/2 -translate-y-1/2 pressable animate-in cursor-pointer place-items-center rounded-full bg-hua-rood text-white shadow-[0_12px_40px_-8px_rgb(0_0_0/0.6)] duration-200 fade-in-0 zoom-in-95"
                    aria-label="Film afspelen"
                >
                    <Play
                        className="ml-[0.12em] size-[42%] fill-current"
                        aria-hidden="true"
                    />
                </button>
            )}

            {captionsOn && caption && (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center px-[6%] pb-[clamp(0.75rem,1.6vw,3.5rem)]">
                    <p
                        key={caption}
                        className="max-w-[46em] animate-in text-center text-k-base leading-[1.45] font-medium text-balance duration-300 fade-in-0"
                    >
                        <span className="ondertitel rounded-[0.3em] px-[0.5em] py-[0.15em]">
                            {caption}
                        </span>
                    </p>
                </div>
            )}
        </div>
    );
}

/**
 * Alleen als de film niet laadt (bijvoorbeeld zonder netwerk): poster plus melding.
 */
function FilmUnavailable({ poster }: { poster: string | null }) {
    return (
        <div className="absolute inset-0 grid place-items-center">
            {poster && (
                <img
                    src={poster}
                    alt=""
                    className="absolute inset-0 size-full object-cover opacity-40"
                    draggable={false}
                />
            )}
            <p
                role="status"
                className="relative rounded-full bg-black/65 px-[1em] py-[0.4em] text-k-sm font-medium text-white/90"
            >
                De film kan nu niet worden geladen
            </p>
        </div>
    );
}

/**
 * De ondertitel van dit moment, uit het WebVTT-bestand van de film.
 */
function useCaption(
    videoRef: RefObject<HTMLVideoElement | null>,
    mode: ClockMode,
    subtitles: string | null,
): string | null {
    const [cue, setCue] = useState<string | null>(null);

    useEffect(() => {
        const video = videoRef.current;

        if (mode !== 'video' || !video || !subtitles) {
            return;
        }

        let track: TextTrack | null = null;

        const update = () => {
            const cues = track?.activeCues;
            const texts: string[] = [];

            if (cues) {
                for (let i = 0; i < cues.length; i++) {
                    const current = cues[i] as VTTCue;
                    // getCueAsHTML zet &amp; e.d. om naar gewone tekens, zonder HTML uit te voeren.
                    texts.push(
                        current.getCueAsHTML().textContent ?? current.text,
                    );
                }
            }

            setCue(texts.join('\n') || null);
        };

        const attach = () => {
            track?.removeEventListener('cuechange', update);
            track = video.textTracks[0] ?? null;

            if (track) {
                // Zelf tekenen (groot en leesbaar), dus de standaardweergave van de browser uit.
                track.mode = 'hidden';
                track.addEventListener('cuechange', update);
            }
        };

        attach();
        video.textTracks.addEventListener('addtrack', attach);

        return () => {
            video.textTracks.removeEventListener('addtrack', attach);
            track?.removeEventListener('cuechange', update);
        };
    }, [videoRef, mode, subtitles]);

    return mode === 'video' && subtitles ? cue : null;
}
