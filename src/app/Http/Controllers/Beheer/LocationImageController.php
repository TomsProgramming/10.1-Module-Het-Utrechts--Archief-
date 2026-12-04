<?php

namespace App\Http\Controllers\Beheer;

use App\Http\Controllers\Controller;
use App\Http\Requests\Beheer\LocationImageRequest;
use App\Models\Location;
use App\Models\LocationImage;
use App\Services\ImageService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class LocationImageController extends Controller
{
    public function store(LocationImageRequest $request, Location $location, ImageService $images): RedirectResponse
    {
        $max = (int) config('oudegracht.max_images');

        if ($location->images()->count() >= $max) {
            throw ValidationException::withMessages([
                'file' => "Er horen maximaal {$max} archiefbeelden bij een locatie. Verwijder eerst een beeld.",
            ]);
        }

        $stored = $images->store($request->file('file'));

        $location->images()->create([
            ...$request->safe()->except('file'),
            ...$stored,
            'sort_order' => (int) $location->images()->max('sort_order') + 1,
        ]);

        $this->touchLocation($location, $request);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Afbeelding toegevoegd.']);

        return back();
    }

    public function update(LocationImageRequest $request, LocationImage $image): RedirectResponse
    {
        $image->update($request->safe()->except('file'));

        $this->touchLocation($image->location, $request);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Gegevens van de afbeelding opgeslagen.']);

        return back();
    }

    /**
     * Volgorde wijzigen met pijlknoppen (ook met het toetsenbord te bedienen).
     */
    public function move(Request $request, LocationImage $image): RedirectResponse
    {
        Gate::authorize('update', $image->location);

        $direction = $request->validate([
            'direction' => ['required', Rule::in(['up', 'down'])],
        ])['direction'];

        DB::transaction(function () use ($image, $direction): void {
            $ordered = $image->location->images()->get()->values();
            $index = $ordered->search(fn (LocationImage $item) => $item->is($image));
            $target = $direction === 'up' ? $index - 1 : $index + 1;

            if ($index === false || ! isset($ordered[$target])) {
                return;
            }

            $items = $ordered->all();
            [$items[$index], $items[$target]] = [$items[$target], $items[$index]];

            foreach (array_values($items) as $position => $item) {
                $item->update(['sort_order' => $position + 1]);
            }
        });

        $this->touchLocation($image->location, $request);

        return back();
    }

    public function destroy(Request $request, LocationImage $image): RedirectResponse
    {
        Gate::authorize('update', $image->location);

        $location = $image->location;
        $image->delete();

        $this->touchLocation($location, $request);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Afbeelding verwijderd.']);

        return back();
    }

    /**
     * Een nieuwe afbeelding telt als wijziging van de locatie (voor "laatste wijzigingen").
     */
    private function touchLocation(Location $location, Request $request): void
    {
        $location->forceFill(['updated_by' => $request->user()->id])->touch();
    }
}
