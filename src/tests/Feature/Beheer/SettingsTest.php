<?php

use App\Models\Tour;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('public');
    $this->tour = tour();
});

function settingsData(array $overrides = []): array
{
    return [
        'title' => 'Ontmoet de Oudegracht',
        'intro_title' => 'Vaar mee',
        'intro_text' => 'Kijk naar de film en volg de boot op de kaart.',
        'colofon_text' => 'Gemaakt voor Het Utrechts Archief.',
        'video_url' => '',
        'video_duration' => 182.8,
        'map_type' => 'osm',
        'idle_timeout' => 120,
        'sound_default_on' => true,
        'ambient_water' => false,
        ...$overrides,
    ];
}

it('slaat de instellingen op', function () {
    $this->actingAs(admin())
        ->post(route('beheer.instellingen.update'), settingsData(['intro_title' => 'Welkom aan boord']))
        ->assertSessionHasNoErrors();

    expect(Tour::current())
        ->intro_title->toBe('Welkom aan boord')
        ->idle_timeout->toBe(120)
        ->sound_default_on->toBeTrue()
        ->ambient_water->toBeFalse();
});

it('zet een logo om naar WebP', function () {
    $this->actingAs(admin())
        ->post(route('beheer.instellingen.update'), settingsData(['logo' => UploadedFile::fake()->image('logo.png', 600, 200)]))
        ->assertSessionHasNoErrors();

    $path = Tour::current()->logo_path;
    expect($path)->toEndWith('.webp');
    Storage::disk('public')->assertExists($path);
});

it('vraagt om een kaart en hoeken bij een historische kaart', function () {
    $this->actingAs(admin())
        ->post(route('beheer.instellingen.update'), settingsData(['map_type' => 'historisch']))
        ->assertSessionHasErrors(['historic_map', 'historic_map_bounds.south']);
});

it('accepteert alleen een geldig WebVTT-bestand', function () {
    $this->actingAs(admin())
        ->post(route('beheer.instellingen.update'), settingsData([
            'subtitles' => UploadedFile::fake()->createWithContent('ondertitels.vtt', "Geen ondertitels\n"),
        ]))
        ->assertSessionHasErrors('subtitles');
});

it('accepteert alleen https-links naar de film', function () {
    $this->actingAs(admin())
        ->post(route('beheer.instellingen.update'), settingsData(['video_url' => 'http://example.com/film.mp4']))
        ->assertSessionHasErrors('video_url');
});

it('weigert een redacteur', function () {
    $this->actingAs(redacteur())
        ->post(route('beheer.instellingen.update'), settingsData())
        ->assertForbidden();
});
