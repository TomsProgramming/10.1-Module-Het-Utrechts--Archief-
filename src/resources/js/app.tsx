import { createInertiaApp } from '@inertiajs/react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';

const appName = import.meta.env.VITE_APP_NAME || 'Ontmoet de Oudegracht';

void createInertiaApp({
    title: (title) =>
        title && title !== appName ? `${title} – ${appName}` : appName,
    layout: (name) => {
        switch (true) {
            // De webapp voor het digibord is schermvullend, zonder navigatie (TourLayout).
            case name.startsWith('tour/'):
            case name === 'error':
                return null;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];
            // Het CMS heeft een zijbalk met navigatie (BeheerLayout).
            default:
                return AppLayout;
        }
    },
    strictMode: true,
    withApp(app) {
        return (
            <TooltipProvider delayDuration={300}>
                {app}
                <Toaster />
            </TooltipProvider>
        );
    },
    progress: {
        color: '#d72f19',
        delay: 200,
    },
});

// Licht of donker voor het CMS; de webapp is altijd licht.
if (
    !window.location.pathname.startsWith('/beheer') &&
    !window.location.pathname.startsWith('/settings') &&
    !window.location.pathname.startsWith('/login')
) {
    document.documentElement.classList.remove('dark');
} else {
    initializeTheme();
}
