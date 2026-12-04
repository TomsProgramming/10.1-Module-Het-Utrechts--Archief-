import { Hand } from 'lucide-react';
import { useEffect, useRef } from 'react';

type Props = {
    title: string;
    subtitle: string;
    onStart: () => void;
};

/**
 * Startweergave: de film speelt gedempt, de boot vaart en de panelen wisselen.
 * Een grote melding nodigt bezoekers uit (technisch ontwerp 7.1, T01).
 * Het hele scherm is één knop: tikken waar dan ook begint de vaartocht.
 */
export function AttractOverlay({ title, subtitle, onStart }: Props) {
    const button = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        button.current?.focus({ preventScroll: true });
    }, []);

    return (
        <button
            ref={button}
            type="button"
            onClick={onStart}
            className="group fixed inset-0 z-40 flex animate-in cursor-pointer flex-col items-center justify-end bg-[linear-gradient(to_top,rgb(17_16_14/0.86),rgb(17_16_14/0.55)_45%,rgb(17_16_14/0.2))] pb-[clamp(2rem,6vh,9rem)] text-white duration-500 fade-in-0 outline-none"
            aria-label={`${title}. Tik om te beginnen`}
        >
            <span className="mb-[clamp(1rem,2.4vh,3rem)] text-center">
                <span className="block text-k-sm font-semibold tracking-[0.14em] text-white/80 uppercase">
                    {subtitle}
                </span>
                <span className="mt-[0.15em] block text-k-2xl leading-none font-bold tracking-[-0.02em] [text-shadow:0_2px_24px_rgb(0_0_0/0.35)]">
                    {title}
                </span>
            </span>

            <span className="relative">
                <span
                    className="tik-ring absolute inset-0 rounded-full bg-hua-rood"
                    aria-hidden="true"
                />
                <span className="relative inline-flex h-[clamp(4.25rem,5.6vw,12rem)] pressable items-center gap-[0.6em] rounded-full bg-hua-rood px-[1.4em] text-k-xl font-bold shadow-[0_18px_50px_-12px_rgb(215_47_25/0.75)] group-focus-visible:outline group-focus-visible:outline-4 group-focus-visible:outline-offset-4 group-focus-visible:outline-white group-active:scale-[0.97]">
                    <Hand className="size-[1.1em]" aria-hidden="true" />
                    Tik om te beginnen
                </span>
            </span>
        </button>
    );
}
