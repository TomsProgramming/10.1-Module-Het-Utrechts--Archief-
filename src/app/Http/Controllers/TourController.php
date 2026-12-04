<?php

namespace App\Http\Controllers;

use App\Http\Resources\TourResource;
use App\Models\Location;
use App\Models\Tour;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

/**
 * De webapp voor het digibord: één schermvullende pagina met alle inhoud als props.
 */
class TourController extends Controller
{
    public function show(): Response
    {
        return Inertia::render('tour/show', [
            'content' => TourResource::payload(Tour::current()),
        ]);
    }

    /**
     * Ondertitels (WebVTT) voor de stille film, gemaakt uit de beschrijvingen
     * per locatie ("Wat zie je in de film?"). Zo voldoet de film aan WCAG 1.2.1,
     * ook als er (nog) geen eigen ondertitelbestand is geüpload.
     */
    public function subtitles(): HttpResponse
    {
        $cues = Tour::current()
            ->locations()
            ->visible()
            ->whereNotNull('scene_description')
            ->get()
            ->filter(fn (Location $location) => filled($location->scene_description) && $location->end_time > $location->start_time)
            ->values()
            ->map(fn (Location $location, int $index) => implode("\n", [
                (string) ($index + 1),
                self::timestamp($location->start_time).' --> '.self::timestamp($location->end_time),
                self::cueText($location->name.': '.$location->scene_description),
            ]));

        return response("WEBVTT\n\n".$cues->implode("\n\n")."\n", 200, [
            'Content-Type' => 'text/vtt; charset=utf-8',
            'Cache-Control' => 'no-cache',
        ]);
    }

    private static function timestamp(float $seconds): string
    {
        $milliseconds = (int) round($seconds * 1000);

        return sprintf(
            '%02d:%02d:%02d.%03d',
            intdiv($milliseconds, 3_600_000),
            intdiv($milliseconds, 60_000) % 60,
            intdiv($milliseconds, 1000) % 60,
            $milliseconds % 1000,
        );
    }

    /**
     * WebVTT kent opmaaktekens (<, >, &) en een lege regel sluit een cue af.
     */
    private static function cueText(string $text): string
    {
        $text = htmlspecialchars($text, ENT_NOQUOTES | ENT_HTML5, 'UTF-8');
        $text = str_replace('-->', '→', $text);

        return trim((string) preg_replace("/\n\s*\n/", "\n", $text));
    }
}
