import { paragraphs } from '@/lib/locations';
import { HuaLogo } from './hua-logo';
import { KioskDialog } from './kiosk-dialog';

type Props = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    text: string;
    logo: string | null;
};

/**
 * Colofon: informatie over Het Utrechts Archief, de applicatie en de maker (T09).
 */
export function ColofonDialog({ open, onOpenChange, text, logo }: Props) {
    return (
        <KioskDialog
            open={open}
            onOpenChange={onOpenChange}
            title="Over deze applicatie"
        >
            <div className="mb-[1.2em] h-[clamp(3rem,4vw,8rem)] text-k-lg">
                <HuaLogo src={logo} />
            </div>
            <div className="space-y-[0.8em] text-k-base leading-[1.55] text-pretty">
                {paragraphs(text).map((paragraph, index) => (
                    <p key={index} className="whitespace-pre-line">
                        {paragraph}
                    </p>
                ))}
            </div>
        </KioskDialog>
    );
}
