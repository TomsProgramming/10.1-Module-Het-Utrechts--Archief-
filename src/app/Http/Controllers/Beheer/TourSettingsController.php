<?php

namespace App\Http\Controllers\Beheer;

use App\Enums\MapType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Beheer\TourSettingsRequest;
use App\Models\Tour;
use App\Services\ImageService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Instellingen van de webapp (alleen admin, technisch ontwerp 7.5).
 */
class TourSettingsController extends Controller
{
    /** Bestanden die een admin los kan verwijderen. */
    private const FILES = [
        'video' => 'video_path',
        'poster' => 'poster_path',
        'subtitles' => 'subtitles_path',
        'logo' => 'logo_path',
        'historic_map' => 'historic_map_path',
    ];

    public function edit(): Response
    {
        $tour = Tour::current();
        Gate::authorize('update', $tour);

        $bounds = $tour->historic_map_bounds;

        return Inertia::render('beheer/instellingen', [
            'settings' => [
                'title' => $tour->title,
                'intro_title' => $tour->intro_title,
                'intro_text' => $tour->intro_text,
                'colofon_text' => $tour->colofon_text,
                'video_url' => $tour->video_url,
                'video_duration' => $tour->video_duration,
                'map_type' => $tour->map_type->value,
                'historic_map_bounds' => [
                    'south' => $bounds[0][0] ?? null,
                    'west' => $bounds[0][1] ?? null,
                    'north' => $bounds[1][0] ?? null,
                    'east' => $bounds[1][1] ?? null,
                ],
                'idle_timeout' => $tour->idle_timeout,
                'sound_default_on' => $tour->sound_default_on,
                'ambient_water' => $tour->ambient_water,
            ],
            'files' => [
                'video' => $tour->publicUrl($tour->video_path),
                'poster' => $tour->publicUrl($tour->poster_path),
                'subtitles' => $tour->publicUrl($tour->subtitles_path),
                'logo' => $tour->publicUrl($tour->logo_path),
                'historic_map' => $tour->publicUrl($tour->historic_map_path),
            ],
            'mapTypes' => collect(MapType::cases())->map(fn (MapType $type) => [
                'value' => $type->value,
                'label' => $type->label(),
            ]),
            'generatedSubtitles' => route('tour.subtitles'),
            'defaultVideo' => Tour::defaultVideoUrl(),
            'limits' => [
                'videoMb' => (int) (config('oudegracht.uploads.video') / 1024),
            ],
        ]);
    }

    public function update(TourSettingsRequest $request, ImageService $images): RedirectResponse
    {
        $tour = Tour::current();
        $data = $request->safe()->except(['video', 'poster', 'subtitles', 'logo', 'historic_map', 'historic_map_bounds']);

        $bounds = $request->validated('historic_map_bounds');
        $data['historic_map_bounds'] = $bounds && isset($bounds['south'], $bounds['west'], $bounds['north'], $bounds['east'])
            ? [[(float) $bounds['south'], (float) $bounds['west']], [(float) $bounds['north'], (float) $bounds['east']]]
            : $tour->historic_map_bounds;

        if ($request->hasFile('video')) {
            $data['video_path'] = $request->file('video')->storeAs('video', Str::uuid().'.mp4', 'public');
        }

        if ($request->hasFile('subtitles')) {
            $data['subtitles_path'] = $request->file('subtitles')->storeAs('ondertitels', Str::uuid().'.vtt', 'public');
        }

        if ($request->hasFile('poster')) {
            $data['poster_path'] = $images->storeSingle($request->file('poster'), 'poster', 1920);
        }

        if ($request->hasFile('logo')) {
            $data['logo_path'] = $images->storeSingle($request->file('logo'), 'logo', 800);
        }

        if ($request->hasFile('historic_map')) {
            $data['historic_map_path'] = $images->storeSingle($request->file('historic_map'), 'kaarten', 6000);
        }

        $old = collect(self::FILES)->mapWithKeys(fn (string $column) => [$column => $tour->{$column}]);

        $tour->update($data);

        // Vervangen bestanden opruimen.
        $old->each(function (?string $path, string $column) use ($tour): void {
            if ($path && $path !== $tour->{$column}) {
                Storage::disk('public')->delete($path);
            }
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Instellingen opgeslagen. Het digibord laat de wijzigingen binnen 5 minuten zien.']);

        return to_route('beheer.instellingen.edit');
    }

    public function destroyFile(string $file): RedirectResponse
    {
        $tour = Tour::current();
        Gate::authorize('update', $tour);

        validator(['file' => $file], ['file' => ['required', Rule::in(array_keys(self::FILES))]])->validate();

        $column = self::FILES[$file];

        if ($column === 'historic_map_path' && $tour->map_type === MapType::Historisch) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Kies eerst de huidige kaart voordat je de historische kaart verwijdert.']);

            return back();
        }

        if ($tour->{$column}) {
            Storage::disk('public')->delete($tour->{$column});
            $tour->update([$column => null]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Bestand verwijderd.']);

        return back();
    }
}
