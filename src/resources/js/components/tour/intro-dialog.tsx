import { Hand, Image as ImageIcon, MapPin, Volume2 } from 'lucide-react';
import { paragraphs } from '@/lib/locations';
import { KioskButton } from './kiosk-button';
import { KioskDialog } from './kiosk-dialog';

type Props = {
    open: boolean;
    title: string;
    text: string;
    onStart: () => void;
};

const TIPS = [
    { icon: MapPin, text: 'Tik op een nummer op de kaart om erheen te varen.' },
    { icon: Hand, text: 'Sleep over de tijdlijn om door de film te spoelen.' },
    {
        icon: ImageIcon,
        text: 'Tik op een foto om hem groot te bekijken en in te zoomen.',
    },
    { icon: Volume2, text: 'Met de geluidsknop zet je het geluid aan of uit.' },
];

/**
 * Introductie bij de eerste aanraking (technisch ontwerp 7.1, T02). De tekst komt uit het CMS.
 */
export function IntroDialog({ open, title, text, onStart }: Props) {
    return (
        <KioskDialog
            open={open}
            onOpenChange={(next) => !next && onStart()}
            title={title}
            className="w-[min(92vw,58em)]"
            footer={
                <KioskButton
                    variant="primary"
                    size="hero"
                    onClick={onStart}
                    autoFocus
                    className="w-full sm:w-auto"
                >
                    Start de vaartocht
                </KioskButton>
            }
        >
            <div className="space-y-[0.8em] text-k-base leading-[1.55] text-pretty">
                {paragraphs(text).map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                ))}
            </div>

            <ul
                className="mt-[1.4em] grid gap-[0.6em] text-k-sm sm:grid-cols-2"
                aria-label="Zo werkt het"
            >
                {TIPS.map(({ icon: Icon, text: tip }) => (
                    <li
                        key={tip}
                        className="flex items-center gap-[0.75em] rounded-[0.75em] bg-white px-[0.9em] py-[0.7em] shadow-[0_0_0_1px_rgb(27_26_23/0.06)]"
                    >
                        <span className="grid size-[2.2em] shrink-0 place-items-center rounded-full bg-hua-rood/10 text-hua-rood">
                            <Icon
                                className="size-[1.15em]"
                                aria-hidden="true"
                            />
                        </span>
                        {tip}
                    </li>
                ))}
            </ul>
        </KioskDialog>
    );
}
