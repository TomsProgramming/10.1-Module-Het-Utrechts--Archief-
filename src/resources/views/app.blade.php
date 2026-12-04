<!DOCTYPE html>
@php($isTour = str_starts_with($page['component'] ?? '', 'tour/'))
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => ! $isTour && ($appearance ?? 'system') == 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
        @if ($isTour)
            <meta name="theme-color" content="#f6f3ec">
        @else
            <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
            <meta name="theme-color" content="#1f1d1a" media="(prefers-color-scheme: dark)">
        @endif
        <meta name="description" content="Vaar mee met een film uit 1929 over de Utrechtse Oudegracht. Een applicatie van Het Utrechts Archief.">

        @unless ($isTour)
            {{-- Donkere modus voor het CMS meteen toepassen, zonder te knipperen. --}}
            <script nonce="{{ Vite::cspNonce() }}">
                (function () {
                    const appearance = '{{ $appearance ?? "system" }}';

                    if (appearance === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
                        document.documentElement.classList.add('dark');
                    }
                })();
            </script>
        @endunless

        <style nonce="{{ Vite::cspNonce() }}">
            html {
                background-color: {{ $isTour ? '#f6f3ec' : 'oklch(0.992 0.003 85)' }};
            }

            html.dark {
                background-color: oklch(0.17 0.004 80);
            }
        </style>

        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">
        @if ($isTour)
            <link rel="manifest" href="/manifest.webmanifest">
        @endif

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ config('app.name', 'Ontmoet de Oudegracht') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>
