import { FileText, Info, Volume2, VolumeX } from 'lucide-react';
import { HuaLogo } from './hua-logo';
import { KioskButton } from './kiosk-button';

type Props = {
    title: string;
    subtitle: string;
    logo: string | null;
    soundOn: boolean;
    onToggleSound: () => void;
    onOpenText: () => void;
    onOpenColofon: () => void;
};

/**
 * Smalle balk bovenaan: logo, titel en de knoppen voor geluid en informatie (technisch ontwerp 8.1).
 * De geluidsknop is altijd zichtbaar (WCAG 1.4.2).
 */
export function TopBar({
    title,
    subtitle,
    logo,
    soundOn,
    onToggleSound,
    onOpenText,
    onOpenColofon,
}: Props) {
    return (
        <header className="flex items-center justify-between gap-kg">
            <div className="flex min-w-0 items-center gap-[clamp(0.75rem,1.2vw,2.5rem)]">
                <div className="h-[clamp(2.5rem,3vw,6.5rem)] shrink-0 text-k-sm">
                    <HuaLogo src={logo} className="h-full" />
                </div>
                <span
                    className="h-[clamp(2rem,2.4vw,5rem)] w-px shrink-0 bg-inkt/15"
                    aria-hidden="true"
                />
                <div className="min-w-0">
                    <h1 className="truncate text-k-lg leading-none font-bold tracking-[-0.015em]">
                        {title}
                    </h1>
                    <p className="mt-[0.2em] truncate text-k-xs font-medium text-inkt/65">
                        {subtitle}
                    </p>
                </div>
            </div>

            <nav
                className="flex shrink-0 items-center gap-[clamp(0.375rem,0.5vw,1rem)]"
                aria-label="Opties"
            >
                <KioskButton variant="soft" size="compact" onClick={onOpenText}>
                    <FileText aria-hidden="true" />
                    <span className="hidden md:inline">Tekstversie</span>
                    <span className="sr-only md:hidden">
                        Tekstversie van de film
                    </span>
                </KioskButton>
                <KioskButton
                    variant="soft"
                    size="compact"
                    pressed={soundOn}
                    onClick={onToggleSound}
                    className="min-w-[clamp(7rem,8vw,16rem)]"
                >
                    {soundOn ? (
                        <Volume2 aria-hidden="true" />
                    ) : (
                        <VolumeX aria-hidden="true" />
                    )}
                    <span>{soundOn ? 'Geluid aan' : 'Geluid uit'}</span>
                </KioskButton>
                <KioskButton
                    variant="soft"
                    size="compact"
                    onClick={onOpenColofon}
                >
                    <Info aria-hidden="true" />
                    Info
                </KioskButton>
            </nav>
        </header>
    );
}
