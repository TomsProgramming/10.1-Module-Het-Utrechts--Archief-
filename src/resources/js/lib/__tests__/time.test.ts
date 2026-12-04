import { describe, expect, it } from 'vite-plus/test';
import { clamp, formatTime, formatTimePrecise, spokenTime } from '@/lib/time';

describe('formatTime', () => {
    it('toont minuten en seconden', () => {
        expect(formatTime(0)).toBe('0:00');
        expect(formatTime(84.9)).toBe('1:24');
        expect(formatTime(182.8)).toBe('3:02');
    });

    it('gaat veilig om met ongeldige waarden', () => {
        expect(formatTime(-5)).toBe('0:00');
        expect(formatTime(Number.NaN)).toBe('0:00');
    });
});

describe('formatTimePrecise', () => {
    it('toont tienden van seconden met een komma', () => {
        expect(formatTimePrecise(84.25)).toBe('1:24,3');
        expect(formatTimePrecise(5)).toBe('0:05,0');
    });
});

describe('spokenTime', () => {
    it('schrijft de tijd voluit voor schermlezers', () => {
        expect(spokenTime(84)).toBe('1 minuut en 24 seconden');
        expect(spokenTime(120)).toBe('2 minuten');
        expect(spokenTime(1)).toBe('1 seconde');
        expect(spokenTime(0)).toBe('0 seconden');
    });
});

describe('clamp', () => {
    it('houdt een waarde binnen de grenzen', () => {
        expect(clamp(5, 0, 3)).toBe(3);
        expect(clamp(-1, 0, 3)).toBe(0);
        expect(clamp(2, 0, 3)).toBe(2);
    });
});
