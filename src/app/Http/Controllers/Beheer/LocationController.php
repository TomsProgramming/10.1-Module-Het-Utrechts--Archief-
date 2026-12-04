<?php

namespace App\Http\Controllers\Beheer;

use App\Enums\LocationKind;
use App\Http\Controllers\Controller;
use App\Http\Requests\Beheer\LocationRequest;
use App\Models\Location;
use App\Models\LocationImage;
use App\Models\RoutePoint;
use App\Models\Sound;
use App\Models\Tour;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class LocationController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', Location::class);

        $tour = Tour::current();

        return Inertia::render('beheer/locaties/index', [
            'locations' => $tour->locations()
                ->with(['images', 'editor'])
                ->get()
                ->map(fn (Location $location) => [
                    ...$this->summary($location),
                    'thumb' => $location->images->first()?->thumbUrl(),
                    'imageCount' => $location->images->count(),
                    'missing' => $location->missing(),
                    'updatedAt' => $location->updated_at?->toIso8601String(),
                    'editor' => $location->editor?->name,
                ]),
            'trashCount' => Location::onlyTrashed()->where('tour_id', $tour->id)->count(),
            'duration' => $tour->video_duration,
        ]);
    }

    public function create(): Response
    {
        Gate::authorize('create', Location::class);

        $tour = Tour::current();
        $last = $tour->locations()->reorder()->orderByDesc('end_time')->first();
        $start = $last ? min($last->end_time, $tour->video_duration) : 0.0;

        return Inertia::render('beheer/locaties/form', [
            ...$this->formProps($tour),
            'location' => null,
            'defaults' => [
                'start_time' => $start,
                'end_time' => min($start + 15, $tour->video_duration),
                'lat' => config('oudegracht.center')[0],
                'lng' => config('oudegracht.center')[1],
            ],
        ]);
    }

    public function store(LocationRequest $request): RedirectResponse
    {
        $tour = Tour::current();

        $location = new Location($request->validated());
        $location->tour()->associate($tour);
        $location->updated_by = $request->user()->id;
        $location->save();

        $this->flashSaved($location, 'Locatie toegevoegd. Voeg nu archiefbeelden toe.');

        return to_route('beheer.locaties.edit', $location);
    }

    public function edit(Location $location): Response
    {
        Gate::authorize('update', $location);

        $location->load('images');

        return Inertia::render('beheer/locaties/form', [
            ...$this->formProps($location->tour, $location),
            'location' => [
                ...$this->summary($location),
                'text' => $location->text,
                'scene_description' => $location->scene_description,
                'needs_review' => $location->needs_review,
                'sound_id' => $location->sound_id,
                'images' => $location->images->map(fn (LocationImage $image) => [
                    'id' => $image->id,
                    'url' => $image->url(),
                    'thumb' => $image->thumbUrl(),
                    'alt' => $image->alt,
                    'caption' => $image->caption,
                    'source_url' => $image->source_url,
                    'catalog_number' => $image->catalog_number,
                    'maker' => $image->maker,
                    'dating' => $image->dating,
                    'license' => $image->license,
                    'isExternal' => $image->path === null,
                ]),
                'missing' => $location->missing(),
            ],
            'defaults' => null,
        ]);
    }

    public function update(LocationRequest $request, Location $location): RedirectResponse
    {
        $location->fill($request->validated());
        $location->updated_by = $request->user()->id;
        $location->save();

        $this->flashSaved($location, 'Wijzigingen opgeslagen.');

        return to_route('beheer.locaties.edit', $location);
    }

    public function destroy(Location $location): RedirectResponse
    {
        Gate::authorize('delete', $location);

        $location->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => "‘{$location->name}’ staat nu in de prullenbak. Je kunt de locatie daar ".Location::TRASH_DAYS.' dagen lang herstellen.',
        ]);

        return to_route('beheer.locaties.index');
    }

    public function trash(): Response
    {
        Gate::authorize('viewAny', Location::class);

        $tour = Tour::current();

        return Inertia::render('beheer/locaties/prullenbak', [
            'locations' => Location::onlyTrashed()
                ->where('tour_id', $tour->id)
                ->latest('deleted_at')
                ->get()
                ->map(fn (Location $location) => [
                    'id' => $location->id,
                    'code' => $location->code,
                    'name' => $location->name,
                    'deletedAt' => $location->deleted_at?->toIso8601String(),
                    'purgeAt' => $location->deleted_at?->addDays(Location::TRASH_DAYS)->toIso8601String(),
                ]),
            'trashDays' => Location::TRASH_DAYS,
        ]);
    }

    public function restore(Request $request, Location $location): RedirectResponse
    {
        Gate::authorize('restore', $location);

        $taken = Location::query()
            ->where('tour_id', $location->tour_id)
            ->where('code', $location->code)
            ->exists();

        if ($taken) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => "Er is al een locatie met code {$location->code}. Wijzig eerst die code en herstel daarna deze locatie.",
            ]);

            return back();
        }

        $location->restore();
        $location->forceFill(['updated_by' => $request->user()->id])->save();

        $this->flashSaved($location, "‘{$location->name}’ is hersteld.");

        return to_route('beheer.locaties.index');
    }

    public function forceDelete(Location $location): RedirectResponse
    {
        Gate::authorize('forceDelete', $location);

        DB::transaction(function () use ($location): void {
            $location->images()->get()->each->delete();
            $location->forceDelete();
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => "‘{$location->name}’ is definitief verwijderd."]);

        return to_route('beheer.locaties.prullenbak');
    }

    /**
     * @return array<string, mixed>
     */
    private function summary(Location $location): array
    {
        return [
            'id' => $location->id,
            'code' => $location->code,
            'name' => $location->name,
            'kind' => $location->kind->value,
            'start_time' => $location->start_time,
            'end_time' => $location->end_time,
            'lat' => $location->lat,
            'lng' => $location->lng,
            'is_published' => $location->is_published,
        ];
    }

    /**
     * Gegevens voor de tijdcode-kiezer en de kaart in het formulier.
     *
     * @return array<string, mixed>
     */
    private function formProps(Tour $tour, ?Location $current = null): array
    {
        return [
            'tour' => [
                'video' => $tour->videoSource(),
                'poster' => $tour->publicUrl($tour->poster_path),
                'duration' => $tour->video_duration,
            ],
            'route' => $tour->routePoints->map(fn (RoutePoint $point) => [$point->time, $point->lat, $point->lng]),
            'otherLocations' => $tour->locations()
                ->when($current, fn ($query) => $query->whereKeyNot($current->id))
                ->get()
                ->map(fn (Location $location) => $this->summary($location)),
            'sounds' => Sound::query()->orderBy('name')->get(['id', 'name']),
            'kinds' => collect(LocationKind::cases())->map(fn (LocationKind $kind) => [
                'value' => $kind->value,
                'label' => $kind->label(),
            ]),
            'bounds' => config('oudegracht.bounds'),
            'maxImages' => config('oudegracht.max_images'),
        ];
    }

    /**
     * Melding na opslaan. Overlapt het tijdvak met een andere locatie, dan volgt een waarschuwing (technisch ontwerp 4.3).
     */
    private function flashSaved(Location $location, string $message): void
    {
        $overlap = Location::query()
            ->where('tour_id', $location->tour_id)
            ->whereKeyNot($location->id)
            ->where('start_time', '<', $location->end_time)
            ->where('end_time', '>', $location->start_time)
            ->orderBy('start_time')
            ->get(['code', 'name']);

        if ($overlap->isNotEmpty()) {
            $names = $overlap->map(fn (Location $other) => "{$other->code} {$other->name}")->implode(', ');

            Inertia::flash('toast', [
                'type' => 'warning',
                'message' => "{$message} Let op: het tijdvak overlapt met {$names}. In de webapp is dan steeds maar één locatie actief.",
            ]);

            return;
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => $message]);
    }
}
