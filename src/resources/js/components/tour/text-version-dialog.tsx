import { Play } from 'lucide-react';
import { formatTime } from '@/lib/time';
import type { TourLocation } from '@/lib/types';
import { KioskButton } from './kiosk-button';
import { KioskDialog } from './kiosk-dialog';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    locations: TourLocation[];
    onSelect: (location: TourLocation) => void;
};

/**
 * Tekstversie van de stille film: wat je ziet, per plek (WCAG 1.2.1).
 */
export function TextVersionDialog({
    open,
    onOpenChange,
    locations,
    onSelect,
}: Props) {
    return (
        <KioskDialog
            open={open}
            onOpenChange={onOpenChange}
            title="Tekstversie van de film"
            description="De film uit 1929 heeft geen geluid. Hier lees je wat er te zien is."
        >
            <ol className="space-y-[0.6em]">
                {locations.map((location) => (
                    <li
                        key={location.id}
                        className="flex items-start gap-[0.9em] rounded-[0.8em] bg-white p-[0.9em] text-k-base shadow-[0_0_0_1px_rgb(27_26_23/0.06)]"
                    >
                        <span className="grid min-w-[2.2em] place-items-center rounded-[0.4em] bg-inkt px-[0.3em] py-[0.2em] text-k-sm font-bold text-white tabular-nums">
                            {location.code}
                        </span>
                        <div className="min-w-0 flex-1">
                            <h3 className="font-bold">
                                {location.name}{' '}
                                <span className="font-normal text-inkt/60 tabular-nums">
                                    ({formatTime(location.start)}–
                                    {formatTime(location.end)})
                                </span>
                            </h3>
                            <p className="mt-[0.2em] leading-[1.5] text-pretty text-inkt/85">
                                {location.scene || 'Geen beschrijving.'}
                            </p>
                        </div>
                        <KioskButton
                            variant="soft"
                            size="compact"
                            onClick={() => {
                                onSelect(location);
                                onOpenChange(false);
                            }}
                            aria-label={`Bekijk ${location.name} in de film`}
                        >
                            <Play aria-hidden="true" className="fill-current" />
                            Bekijk
                        </KioskButton>
                    </li>
                ))}
            </ol>
        </KioskDialog>
    );
}
