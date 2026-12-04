import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/**
 * Knop voor het digibord: groot, duidelijk en met directe feedback bij aanraken.
 * Geen hover-effecten die nodig zijn om iets te begrijpen (technisch ontwerp 7.2).
 */
export const kioskButton = cva(
    'inline-flex shrink-0 pressable cursor-pointer items-center justify-center gap-[0.5em] rounded-full font-semibold whitespace-nowrap select-none disabled:cursor-not-allowed disabled:opacity-40 [&_svg]:size-[1.25em] [&_svg]:shrink-0',
    {
        variants: {
            variant: {
                primary:
                    'bg-hua-rood text-white shadow-[0_1px_0_rgb(0_0_0/0.08),0_6px_18px_-8px_rgb(215_47_25/0.6)] active:bg-hua-rood-donker',
                ink: 'bg-inkt text-white active:bg-black',
                soft: 'bg-white text-inkt shadow-[0_0_0_1px_rgb(27_26_23/0.1),0_2px_6px_-2px_rgb(27_26_23/0.12)] active:bg-papier-donker',
                ghost: 'text-inkt active:bg-papier-donker',
                film: 'on-dark bg-white/10 text-white backdrop-blur-sm active:bg-white/25',
            },
            size: {
                control:
                    'h-kc min-w-kc px-[clamp(1rem,1.2vw,2.75rem)] text-k-sm',
                icon: 'size-kc text-k-base',
                compact:
                    'h-[clamp(2.75rem,2.6vw,6rem)] px-[clamp(0.875rem,1vw,2.25rem)] text-k-xs',
                hero: 'h-[clamp(4rem,5vw,11rem)] px-[clamp(1.75rem,2.6vw,6rem)] text-k-lg',
            },
            pressed: {
                true: '',
                false: '',
            },
        },
        compoundVariants: [
            {
                variant: 'soft',
                pressed: true,
                className: 'bg-inkt text-white shadow-none active:bg-black',
            },
            { variant: 'ghost', pressed: true, className: 'bg-inkt/8' },
        ],
        defaultVariants: {
            variant: 'soft',
            size: 'control',
            pressed: false,
        },
    },
);

type Props = ComponentProps<'button'> & VariantProps<typeof kioskButton>;

export function KioskButton({
    className,
    variant,
    size,
    pressed,
    type = 'button',
    ...props
}: Props) {
    return (
        <button
            type={type}
            className={cn(kioskButton({ variant, size, pressed }), className)}
            {...props}
        />
    );
}
