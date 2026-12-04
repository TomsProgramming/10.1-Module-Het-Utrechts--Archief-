<?php

use App\Http\Resources\TourResource;
use App\Models\Location;
use Inertia\Testing\AssertableInertia as Assert;

it('toont de webapp met alleen gepubliceerde locaties', function () {
    $tour = tour();
    Location::factory()->for($tour)->create(['code' => '1', 'name' => 'Bezemer']);
    Location::factory()->for($tour)->unpublished()->create(['code' => '2', 'name' => 'Verborgen brug']);

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('tour/show')
            ->has('content.version')
            ->where('content.tour.title', 'Ontmoet de Oudegracht')
            ->has('content.route', 2)
            ->has('content.locations', 1)
            ->where('content.locations.0.name', 'Bezemer'),
        );
});

it('levert de inhoud als JSON via de API', function () {
    $tour = tour();
    Location::factory()->for($tour)->create(['code' => '3', 'name' => 'Gaardbrug']);

    $this->getJson(route('api.tour'))
        ->assertOk()
        ->assertJsonPath('tour.title', 'Ontmoet de Oudegracht')
        ->assertJsonPath('locations.0.name', 'Gaardbrug')
        ->assertJsonStructure([
            'version',
            'tour' => ['title', 'introTitle', 'introText', 'video' => ['src', 'subtitles', 'duration'], 'map', 'idleTimeout'],
            'route',
            'locations' => [['id', 'code', 'name', 'kind', 'text', 'scene', 'start', 'end', 'lat', 'lng', 'images']],
        ]);
});

it('speelt de meegeleverde film als er geen eigen film is ingesteld', function () {
    tour();

    expect(public_path(config('oudegracht.default_video')))->toBeFile();

    $this->getJson(route('api.tour'))
        ->assertOk()
        ->assertJsonPath('tour.video.src', asset('media/oudegracht-1929.mp4'));
});

it('speelt een eigen filmlink in plaats van de meegeleverde film', function () {
    tour()->update(['video_url' => 'https://example.com/film.mp4']);

    $this->getJson(route('api.tour'))
        ->assertOk()
        ->assertJsonPath('tour.video.src', 'https://example.com/film.mp4');
});

it('geeft een nieuwe versie zodra de inhoud verandert', function () {
    $tour = tour();
    $location = Location::factory()->for($tour)->create();

    $before = $this->getJson(route('api.tour.versie'))->assertOk()->json('version');
    expect($before)->toBe(TourResource::version($tour->fresh()));

    $location->update(['name' => 'Nieuwe naam']);

    expect($this->getJson(route('api.tour.versie'))->json('version'))->not->toBe($before);
});

it('maakt ondertitels uit de scènebeschrijvingen, veilig geëscaped', function () {
    $tour = tour();
    Location::factory()->for($tour)->create([
        'name' => 'Weesbrug',
        'scene_description' => 'Een man <script>alert(1)</script> zwaait.',
        'start_time' => 10,
        'end_time' => 20,
    ]);

    $response = $this->get(route('tour.subtitles'))->assertOk();

    expect($response->headers->get('Content-Type'))->toStartWith('text/vtt');
    expect($response->getContent())
        ->toStartWith('WEBVTT')
        ->toContain('00:00:10.000 --> 00:00:20.000')
        ->toContain('Weesbrug: Een man &lt;script&gt;')
        ->not->toContain('<script>');
});

it('stuurt beveiligingsheaders mee', function () {
    tour();

    $this->get(route('home'))
        ->assertHeader('X-Content-Type-Options', 'nosniff')
        ->assertHeader('X-Frame-Options', 'DENY')
        ->assertHeader('Referrer-Policy');
});

it('toont een nette foutpagina als een pagina niet bestaat', function () {
    config(['app.debug' => false]);

    $this->get('/bestaat-niet')
        ->assertNotFound()
        ->assertInertia(fn (Assert $page) => $page->component('error')->where('status', 404));
});
