<?php

use App\Models\Location;
use App\Models\Tour;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->tour = tour();
    $this->user = redacteur();
});

function locationData(array $overrides = []): array
{
    return [
        'code' => '7',
        'name' => 'Gaardbrug',
        'kind' => 'brug',
        'text' => "De Gaardbrug is een van de oudste bruggen.\n\nZe ligt bij de Twijnstraat.",
        'scene_description' => 'De boot vaart onder de Gaardbrug door.',
        'start_time' => 40,
        'end_time' => 55.5,
        'lat' => 52.0862,
        'lng' => 5.1228,
        'sound_id' => null,
        'is_published' => true,
        'needs_review' => false,
        ...$overrides,
    ];
}

// T17: locatie aanmaken met tijdvak en plek.
it('maakt een locatie aan en verschijnt in de webapp', function () {
    $response = $this->actingAs($this->user)->post(route('beheer.locaties.store'), locationData());

    $location = Location::where('name', 'Gaardbrug')->firstOrFail();
    $response->assertRedirect(route('beheer.locaties.edit', $location));

    expect($location)
        ->tour_id->toBe($this->tour->id)
        ->start_time->toEqual(40)
        ->end_time->toEqual(55.5)
        ->updated_by->toBe($this->user->id);

    $this->getJson(route('api.tour'))->assertJsonPath('locations.0.name', 'Gaardbrug');
});

it('controleert de invoer van een locatie', function (array $data, string $field) {
    $this->actingAs($this->user)
        ->post(route('beheer.locaties.store'), locationData($data))
        ->assertSessionHasErrors($field);

    expect(Location::count())->toBe(0);
})->with([
    'nummer met letters' => [['code' => 'abc'], 'code'],
    'naam leeg' => [['name' => ''], 'name'],
    'onbekende soort' => [['kind' => 'kerk'], 'kind'],
    'einde voor start' => [['start_time' => 50, 'end_time' => 40], 'end_time'],
    'na het einde van de film' => [['end_time' => 999], 'end_time'],
    'buiten Utrecht' => [['lat' => 51.9], 'lat'],
    'onbekend geluid' => [['sound_id' => 999], 'sound_id'],
    'te lange tekst' => [['text' => str_repeat('a', 3001)], 'text'],
]);

it('staat geen dubbel nummer toe binnen de vaartocht', function () {
    Location::factory()->for($this->tour)->create(['code' => '7']);

    $this->actingAs($this->user)
        ->post(route('beheer.locaties.store'), locationData())
        ->assertSessionHasErrors('code');
});

it('werkt een locatie bij', function () {
    $location = Location::factory()->for($this->tour)->create();

    $this->actingAs($this->user)
        ->put(route('beheer.locaties.update', $location), locationData(['name' => 'Nieuwe naam', 'is_published' => false]))
        ->assertRedirect(route('beheer.locaties.edit', $location))
        ->assertSessionHasNoErrors();

    expect($location->fresh())
        ->name->toBe('Nieuwe naam')
        ->is_published->toBeFalse();
});

it('toont het formulier met de gegevens voor de tijdcode-kiezer', function () {
    $location = Location::factory()->for($this->tour)->create();

    $this->actingAs($this->user)
        ->get(route('beheer.locaties.edit', $location))
        ->assertInertia(fn (Assert $page) => $page
            ->component('beheer/locaties/form')
            ->where('location.id', $location->id)
            ->where('tour.duration', 182.8)
            ->has('route', 2)
            ->where('maxImages', 3),
        );
});

it('zet een verwijderde locatie in de prullenbak en herstelt haar', function () {
    $location = Location::factory()->for($this->tour)->create();

    $this->actingAs($this->user)
        ->delete(route('beheer.locaties.destroy', $location))
        ->assertRedirect(route('beheer.locaties.index'));

    expect($location->fresh()->trashed())->toBeTrue();
    $this->getJson(route('api.tour'))->assertJsonCount(0, 'locations');

    $this->actingAs($this->user)
        ->post(route('beheer.locaties.herstellen', $location))
        ->assertRedirect(route('beheer.locaties.index'));

    expect($location->fresh()->trashed())->toBeFalse();
});

it('herstelt niet als het nummer intussen bezet is', function () {
    $location = Location::factory()->for($this->tour)->create(['code' => '4']);
    $location->delete();
    Location::factory()->for($this->tour)->create(['code' => '4']);

    $this->actingAs($this->user)->post(route('beheer.locaties.herstellen', $location));

    expect($location->fresh()->trashed())->toBeTrue();
});

it('laat alleen een beheerder definitief verwijderen', function () {
    $location = Location::factory()->for($this->tour)->create();
    $location->delete();

    $this->actingAs($this->user)
        ->delete(route('beheer.locaties.definitief', $location))
        ->assertForbidden();

    $this->actingAs(admin())
        ->delete(route('beheer.locaties.definitief', $location))
        ->assertRedirect(route('beheer.locaties.prullenbak'));

    expect(Location::withTrashed()->find($location->id))->toBeNull();
});

it('ruimt de prullenbak na 30 dagen op', function () {
    $old = Location::factory()->for($this->tour)->create();
    $old->delete();
    $old->forceFill(['deleted_at' => now()->subDays(31)])->save();

    $recent = Location::factory()->for($this->tour)->create();
    $recent->delete();

    $this->artisan('model:prune', ['--model' => [Location::class]])->assertSuccessful();

    expect(Location::withTrashed()->find($old->id))->toBeNull()
        ->and(Location::withTrashed()->find($recent->id))->not->toBeNull();
});

it('bewaart HTML in teksten als platte tekst', function () {
    $this->actingAs($this->user)->post(route('beheer.locaties.store'), locationData([
        'name' => '<img src=x onerror=alert(1)>',
    ]));

    // De API geeft de tekst ongewijzigd terug; React toont hem als tekst, niet als HTML.
    $this->getJson(route('api.tour'))->assertJsonPath('locations.0.name', '<img src=x onerror=alert(1)>');
    expect(Tour::count())->toBe(1);
});
