<?php

use App\Models\Location;
use App\Models\LocationImage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('public');
    $this->location = Location::factory()->for(tour())->create();
    $this->user = redacteur();
});

function upload(array $overrides = []): array
{
    return [
        'file' => UploadedFile::fake()->image('werf.jpg', 1200, 800),
        'alt' => 'Werfkelders met handkarren langs de Oudegracht',
        'caption' => 'De werven rond 1900',
        'source_url' => 'https://hetutrechtsarchief.nl/beeldmateriaal/detail/1',
        'catalog_number' => '12345',
        'maker' => 'Onbekend',
        'dating' => 'ca. 1900',
        'license' => 'Publiek domein',
        ...$overrides,
    ];
}

it('zet een geüpload beeld om naar WebP met een miniatuur', function () {
    $this->actingAs($this->user)
        ->post(route('beheer.afbeeldingen.store', $this->location), upload())
        ->assertSessionHasNoErrors();

    $image = LocationImage::sole();

    expect($image->path)->toEndWith('.webp')
        ->and($image->thumb_path)->toEndWith('-klein.webp')
        ->and($image->width)->toBe(1200)
        ->and($image->alt)->toBe('Werfkelders met handkarren langs de Oudegracht');

    Storage::disk('public')->assertExists([$image->path, $image->thumb_path]);
});

it('vraagt altijd om een alt-tekst', function () {
    $this->actingAs($this->user)
        ->post(route('beheer.afbeeldingen.store', $this->location), upload(['alt' => '']))
        ->assertSessionHasErrors('alt');

    expect(LocationImage::count())->toBe(0);
});

it('weigert bestanden die geen afbeelding zijn', function (UploadedFile $file) {
    $this->actingAs($this->user)
        ->post(route('beheer.afbeeldingen.store', $this->location), upload(['file' => $file]))
        ->assertSessionHasErrors('file');

    expect(LocationImage::count())->toBe(0);
})->with([
    'php-script' => fn () => realUpload('beeld.php', '<?php echo "hallo";'),
    'php vermomd als jpg' => fn () => realUpload('beeld.jpg', '<?php echo "hallo";'),
    'pdf' => fn () => UploadedFile::fake()->create('document.pdf', 100, 'application/pdf'),
    'te klein' => fn () => UploadedFile::fake()->image('klein.jpg', 100, 80),
]);

it('staat maximaal drie beelden per locatie toe', function () {
    foreach (range(1, 3) as $i) {
        $this->actingAs($this->user)->post(route('beheer.afbeeldingen.store', $this->location), upload());
    }

    $this->actingAs($this->user)
        ->post(route('beheer.afbeeldingen.store', $this->location), upload())
        ->assertSessionHasErrors('file');

    expect($this->location->images()->count())->toBe(3);
});

it('wijzigt de gegevens en de volgorde van beelden', function () {
    $this->actingAs($this->user)->post(route('beheer.afbeeldingen.store', $this->location), upload(['alt' => 'Eerste beeld']));
    $this->actingAs($this->user)->post(route('beheer.afbeeldingen.store', $this->location), upload(['alt' => 'Tweede beeld']));

    [$first, $second] = $this->location->images()->get();

    $this->actingAs($this->user)
        ->patch(route('beheer.afbeeldingen.update', $first), ['alt' => 'Eerste beeld, aangepast'])
        ->assertSessionHasNoErrors();

    $this->actingAs($this->user)
        ->post(route('beheer.afbeeldingen.verplaatsen', $second), ['direction' => 'up'])
        ->assertSessionHasNoErrors();

    expect($this->location->images()->pluck('alt')->all())->toBe(['Tweede beeld', 'Eerste beeld, aangepast']);
});

it('verwijdert een beeld met de bestanden', function () {
    $this->actingAs($this->user)->post(route('beheer.afbeeldingen.store', $this->location), upload());
    $image = LocationImage::sole();

    $this->actingAs($this->user)->delete(route('beheer.afbeeldingen.destroy', $image));

    expect(LocationImage::count())->toBe(0);
    Storage::disk('public')->assertMissing([$image->path, $image->thumb_path]);
});
