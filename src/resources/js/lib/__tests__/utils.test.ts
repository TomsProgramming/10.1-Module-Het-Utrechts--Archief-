import { describe, expect, it } from 'vite-plus/test';
import { cn } from '@/lib/utils';

describe('cn', () => {
    it('houdt een eigen lettergrootte en een tekstkleur allebei (B7)', () => {
        expect(cn('text-white', 'text-k-xs')).toBe('text-white text-k-xs');
        expect(cn('text-k-sm', 'text-white')).toBe('text-k-sm text-white');
    });

    it('laat bij twee lettergroottes de laatste winnen', () => {
        expect(cn('text-k-sm', 'text-k-lg')).toBe('text-k-lg');
        expect(cn('text-k-base text-inkt', 'text-sm')).toBe(
            'text-inkt text-sm',
        );
    });
});
