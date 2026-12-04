<?php

namespace App\Http\Controllers\Beheer;

use App\Http\Controllers\Controller;
use App\Models\Location;
use App\Models\RoutePoint;
use App\Models\Tour;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Route-editor: op tijdstip X in de film is de boot op plek Y (technisch ontwerp 7.5).
 */
class RoutePointController extends Controller
{
    public function index(): Response
    {
        $tour = Tour::current();
        Gate::authorize('editRoute', $tour);

        return Inertia::render('beheer/route', [
            'tour' => [
                'video' => $tour->videoSource(),
                'poster' => $tour->publicUrl($tour->poster_path),
                'duration' => $tour->video_duration,
            ],
            'points' => $tour->routePoints->map(fn (RoutePoint $point) => [
                'time' => $point->time,
                'lat' => $point->lat,
                'lng' => $point->lng,
            ]),
            'locations' => $tour->locations()->get()->map(fn (Location $location) => [
                'id' => $location->id,
                'code' => $location->code,
                'name' => $location->name,
                'start_time' => $location->start_time,
                'end_time' => $location->end_time,
                'lat' => $location->lat,
                'lng' => $location->lng,
            ]),
            'bounds' => config('oudegracht.bounds'),
        ]);
    }

    /**
     * De hele route in één keer opslaan. Zo blijft de volgorde altijd kloppen.
     */
    public function update(Request $request): RedirectResponse
    {
        $tour = Tour::current();
        Gate::authorize('editRoute', $tour);

        $bounds = config('oudegracht.bounds');

        $validated = $request->validate([
            'points' => ['required', 'array', 'min:2', 'max:2000'],
            'points.*.time' => ['required', 'numeric', 'min:0', 'max:'.$tour->video_duration, 'distinct'],
            'points.*.lat' => ['required', 'numeric', 'between:'.$bounds['lat'][0].','.$bounds['lat'][1]],
            'points.*.lng' => ['required', 'numeric', 'between:'.$bounds['lng'][0].','.$bounds['lng'][1]],
        ], [
            'points.required' => 'De route heeft minimaal twee punten nodig.',
            'points.min' => 'De route heeft minimaal twee punten nodig.',
            'points.*.time.max' => 'Een routepunt ligt na het einde van de film (maximaal :max seconden).',
            'points.*.time.distinct' => 'Twee routepunten hebben dezelfde tijd. Verwijder er één.',
            'points.*.lat.between' => 'Een routepunt ligt buiten het centrum van Utrecht.',
            'points.*.lng.between' => 'Een routepunt ligt buiten het centrum van Utrecht.',
        ]);

        /** @var list<array{time: numeric, lat: numeric, lng: numeric}> $input */
        $input = $validated['points'];

        $points = collect($input)
            ->map(fn (array $point) => [
                'time' => round((float) $point['time'], 2),
                'lat' => round((float) $point['lat'], 7),
                'lng' => round((float) $point['lng'], 7),
            ])
            ->sortBy('time')
            ->values();

        // Na afronden op honderdsten mogen twee punten niet samenvallen.
        if ($points->pluck('time')->duplicates()->isNotEmpty()) {
            return back()->withErrors(['points' => 'Twee routepunten liggen minder dan 0,01 seconde uit elkaar. Verwijder er één.']);
        }

        DB::transaction(function () use ($tour, $points): void {
            $tour->routePoints()->delete();
            $tour->routePoints()->createMany($points->all());
            $tour->touch();
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => "Route opgeslagen ({$points->count()} punten)."]);

        return to_route('beheer.route.index');
    }
}
