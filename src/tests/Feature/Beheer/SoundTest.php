<?php

use App\Models\Location;
use App\Models\Sound;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('public');
    $this->tour = tour();
});

/**
 * Een klein, echt MP3-bestand (ID3-kop en MPEG-frames), zodat de MIME-controle het herkent.
 */
function mp3(string $name = 'klokken.mp3'): UploadedFile
{
    $frame = "\xFF\xFB\x90\x64".str_repeat("\x00", 413);

    return realUpload($name, 'ID3'."\x03\x00\x00\x00\x00\x00\x00".str_repeat($frame, 20));
}

it('voegt een geluid toe en koppelt het aan een locatie', function () {
    $this->actingAs(redacteur())
        ->post(route('beheer.geluiden.store'), ['file' => mp3(), 'name' => 'Klokken van de Dom', 'volume' => 40, 'loop' => true])
        ->assertSessionHasNoErrors();

    $sound = Sound::sole();
    Storage::disk('public')->assertExists($sound->path);

    Location::factory()->for($this->tour)->create(['sound_id' => $sound->id]);

    $this->getJson(route('api.tour'))
        ->assertJsonPath('locations.0.sound.volume', 40)
        ->assertJsonPath('locations.0.sound.loop', true);
});

it('weigert bestanden die geen geluid zijn', function () {
    $this->actingAs(redacteur())
        ->post(route('beheer.geluiden.store'), [
            'file' => realUpload('geluid.mp3', '<?php echo 1;'),
            'name' => 'Nep',
            'volume' => 50,
        ])
        ->assertSessionHasErrors('file');
});

it('ontkoppelt een verwijderd geluid van locaties', function () {
    $this->actingAs(redacteur())->post(route('beheer.geluiden.store'), ['file' => mp3(), 'name' => 'Water', 'volume' => 50]);
    $sound = Sound::sole();
    $location = Location::factory()->for($this->tour)->create(['sound_id' => $sound->id]);

    $this->actingAs(redacteur())->delete(route('beheer.geluiden.destroy', $sound));

    expect($location->fresh()->sound_id)->toBeNull();
    Storage::disk('public')->assertMissing($sound->path);
});
