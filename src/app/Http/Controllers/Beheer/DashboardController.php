<?php

namespace App\Http\Controllers\Beheer;

use App\Http\Controllers\Controller;
use App\Models\Location;
use App\Models\LocationImage;
use App\Models\Tour;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Overzicht: aantal locaties, wat er nog ontbreekt en de laatste wijzigingen (technisch ontwerp 7.5).
 */
class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $tour = Tour::current();

        $locations = $tour->locations()->with(['images', 'editor'])->get();

        $incomplete = $locations
            ->map(fn (Location $location) => [
                'id' => $location->id,
                'code' => $location->code,
                'name' => $location->name,
                'missing' => $location->missing(),
            ])
            ->filter(fn (array $location) => $location['missing'] !== [])
            ->values();

        $recent = $tour->locations()
            ->reorder()
            ->with('editor')
            ->latest('updated_at')
            ->limit(6)
            ->get()
            ->map(fn (Location $location) => [
                'id' => $location->id,
                'code' => $location->code,
                'name' => $location->name,
                'updatedAt' => $location->updated_at?->toIso8601String(),
                'editor' => $location->editor?->name,
            ]);

        return Inertia::render('beheer/dashboard', [
            'stats' => [
                'locations' => $locations->count(),
                'published' => $locations->where('is_published', true)->count(),
                'images' => LocationImage::query()->whereIn('location_id', $locations->modelKeys())->count(),
                'routePoints' => $tour->routePoints()->count(),
            ],
            'incomplete' => $incomplete,
            'recent' => $recent,
        ]);
    }
}
