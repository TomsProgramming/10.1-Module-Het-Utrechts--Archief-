<?php

use App\Models\RoutePoint;

beforeEach(function () {
    $this->tour = tour();
    $this->user = redacteur();
});

it('vervangt de route en sorteert de punten op tijd', function () {
    $this->actingAs($this->user)
        ->put(route('beheer.route.update'), ['points' => [
            ['time' => 90, 'lat' => 52.0900, 'lng' => 5.1210],
            ['time' => 0, 'lat' => 52.0935, 'lng' => 5.1195],
            ['time' => 180.25, 'lat' => 52.0860, 'lng' => 5.1230],
        ]])
        ->assertSessionHasNoErrors();

    expect(RoutePoint::orderBy('time')->pluck('time')->all())->toEqual([0, 90, 180.25]);
    $this->getJson(route('api.tour'))->assertJsonCount(3, 'route');
});

it('controleert de routepunten', function (array $points, string $error) {
    $this->actingAs($this->user)
        ->put(route('beheer.route.update'), ['points' => $points])
        ->assertSessionHasErrors($error);

    expect($this->tour->routePoints()->count())->toBe(2);
})->with([
    'te weinig punten' => [[['time' => 0, 'lat' => 52.09, 'lng' => 5.12]], 'points'],
    'buiten Utrecht' => [[['time' => 0, 'lat' => 52.09, 'lng' => 5.12], ['time' => 10, 'lat' => 53.5, 'lng' => 5.12]], 'points.1.lat'],
    'na het einde van de film' => [[['time' => 0, 'lat' => 52.09, 'lng' => 5.12], ['time' => 500, 'lat' => 52.09, 'lng' => 5.12]], 'points.1.time'],
    'dubbele tijd' => [[['time' => 5, 'lat' => 52.09, 'lng' => 5.12], ['time' => 5, 'lat' => 52.091, 'lng' => 5.121]], 'points.1.time'],
]);
