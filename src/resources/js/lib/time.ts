/**
 * Tijd in de film als m:ss, bijvoorbeeld 84 → "1:24".
 */
export function formatTime(seconds: number): string {
    const safe = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
    const whole = Math.floor(safe);
    const minutes = Math.floor(whole / 60);
    const rest = whole % 60;

    return `${minutes}:${rest.toString().padStart(2, '0')}`;
}

/**
 * Tijd met tienden van seconden voor het CMS, bijvoorbeeld 84.25 → "1:24,3".
 */
export function formatTimePrecise(seconds: number): string {
    const safe = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
    const minutes = Math.floor(safe / 60);
    const rest = safe - minutes * 60;
    const [whole, tenth] = rest.toFixed(1).split('.');

    return `${minutes}:${whole.padStart(2, '0')},${tenth}`;
}

/**
 * Tijd voluit voor schermlezers, bijvoorbeeld 84 → "1 minuut en 24 seconden".
 */
export function spokenTime(seconds: number): string {
    const whole = Math.max(0, Math.floor(seconds));
    const minutes = Math.floor(whole / 60);
    const rest = whole % 60;
    const parts: string[] = [];

    if (minutes > 0) {
        parts.push(`${minutes} ${minutes === 1 ? 'minuut' : 'minuten'}`);
    }

    if (rest > 0 || minutes === 0) {
        parts.push(`${rest} ${rest === 1 ? 'seconde' : 'seconden'}`);
    }

    return parts.join(' en ');
}

export function clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
}
