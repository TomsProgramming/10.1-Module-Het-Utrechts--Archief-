<?php

namespace App\Http\Resources;

use App\Models\Location;
use App\Models\LocationImage;
use App\Models\RoutePoint;
use App\Models\Tour;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Bepaalt welke velden de webapp krijgt (technisch ontwerp 3.3).
 * De webapp laadt dit één keer en werkt daarna zonder server.
 *
 * @mixin Tour
 */
class TourResource extends JsonResource
{
    /** Geen "data"-wrapper: de webapp leest de velden direct. */
    public static $wrap = null;

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return self::payload($this->resource);
    }

    /**
     * Inhoud plus een versie (hash). Verandert er iets in het CMS, dan verandert de versie.
     *
     * @return array<string, mixed>
     */
    public static function payload(Tour $tour): array
    {
        $content = self::content($tour);

        return [
            'version' => sha1((string) json_encode($content)),
            ...$content,
        ];
    }

    public static function version(Tour $tour): string
    {
        return self::payload($tour)['version'];
    }

    /**
     * @return array<string, mixed>
     */
    private static function content(Tour $tour): array
    {
        $tour->load([
            'routePoints',
            'locations' => fn ($query) => $query->visible()->with(['images', 'sound']),
        ]);

        return [
            'tour' => [
                'title' => $tour->title,
                'introTitle' => $tour->intro_title,
                'introText' => $tour->intro_text,
                'colofonText' => $tour->colofon_text,
                'logo' => $tour->publicUrl($tour->logo_path),
                'video' => [
                    'src' => $tour->videoSource(),
                    'poster' => $tour->publicUrl($tour->poster_path),
                    'subtitles' => $tour->subtitles_path
                        ? $tour->publicUrl($tour->subtitles_path)
                        : route('tour.subtitles', absolute: false),
                    'duration' => $tour->video_duration,
                ],
                'map' => [
                    'type' => $tour->map_type->value,
                    'historicImage' => $tour->publicUrl($tour->historic_map_path),
                    'historicBounds' => $tour->historic_map_bounds,
                    'center' => config('oudegracht.center'),
                ],
                'idleTimeout' => $tour->idle_timeout,
                'soundDefaultOn' => $tour->sound_default_on,
                'ambientWater' => $tour->ambient_water,
            ],
            'route' => $tour->routePoints
                ->map(fn (RoutePoint $point) => [$point->time, $point->lat, $point->lng])
                ->values()
                ->all(),
            'locations' => $tour->locations
                ->map(fn (Location $location) => self::location($location))
                ->values()
                ->all(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private static function location(Location $location): array
    {
        return [
            'id' => $location->id,
            'code' => $location->code,
            'name' => $location->name,
            'kind' => $location->kind->value,
            'text' => $location->text,
            'scene' => $location->scene_description,
            'start' => $location->start_time,
            'end' => $location->end_time,
            'lat' => $location->lat,
            'lng' => $location->lng,
            'sound' => $location->sound ? [
                'url' => $location->sound->url(),
                'volume' => $location->sound->volume,
                'loop' => $location->sound->loop,
            ] : null,
            'images' => $location->images
                ->map(fn (LocationImage $image) => [
                    'id' => $image->id,
                    'url' => $image->url(),
                    'thumb' => $image->thumbUrl(),
                    'alt' => $image->alt,
                    'caption' => $image->caption,
                    'sourceUrl' => $image->source_url,
                    'catalogNumber' => $image->catalog_number,
                    'maker' => $image->maker,
                    'dating' => $image->dating,
                    'license' => $image->license,
                    'width' => $image->width,
                    'height' => $image->height,
                ])
                ->values()
                ->all(),
        ];
    }
}
