import { cn } from '@/lib/utils';

type Props = {
    /** Het officiële logo, geüpload in het CMS (Instellingen). */
    src: string | null;
    className?: string;
};

/**
 * Logo van Het Utrechts Archief linksboven (debriefing, technisch ontwerp 7.1).
 * Zolang het officiële logo nog niet is geüpload, staat er een tekstmerk.
 */
export function HuaLogo({ src, className }: Props) {
    if (src) {
        return (
            <img
                src={src}
                alt="Het Utrechts Archief"
                className={cn('h-full w-auto object-contain', className)}
                draggable={false}
            />
        );
    }

    return (
        <span
            className={cn(
                'inline-flex items-center gap-[0.55em] leading-none',
                className,
            )}
            aria-label="Het Utrechts Archief"
            role="img"
            translate="no"
        >
            <span
                aria-hidden="true"
                className="block h-[2.1em] w-[0.42em] rounded-[0.12em] bg-hua-rood"
            />
            <span
                aria-hidden="true"
                className="flex flex-col font-bold tracking-[-0.01em]"
            >
                <span>Het Utrechts</span>
                <span>Archief</span>
            </span>
        </span>
    );
}
