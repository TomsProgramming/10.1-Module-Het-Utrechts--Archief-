<?php

use App\Models\Tour;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

/*
|--------------------------------------------------------------------------
| Pest
|--------------------------------------------------------------------------
|
| Alle featuretests draaien op een lege SQLite-database in het geheugen.
| De bestaande class-tests (Auth, Settings) regelen dat zelf.
|
*/

pest()->extend(TestCase::class)
    ->use(RefreshDatabase::class)
    ->in('Feature/Beheer', 'Feature/Webapp');

/**
 * Een beheerder (admin) van het CMS.
 */
function admin(): User
{
    return User::factory()->admin()->create();
}

/**
 * Een redacteur: beheert de inhoud, maar niet de instellingen en gebruikers.
 */
function redacteur(): User
{
    return User::factory()->create();
}

/**
 * De vaartocht met twee routepunten, zoals na het installeren.
 */
function tour(array $attributes = []): Tour
{
    $tour = Tour::factory()->create($attributes);
    $tour->routePoints()->createMany([
        ['time' => 0, 'lat' => 52.0935, 'lng' => 5.1195],
        ['time' => 180, 'lat' => 52.0860, 'lng' => 5.1230],
    ]);

    return $tour;
}

/**
 * Een upload met echte inhoud. Laravels nepbestanden melden het MIME-type op basis
 * van de bestandsnaam; hier herkent PHP de inhoud zelf, net als in productie.
 */
function realUpload(string $name, string $content): UploadedFile
{
    $path = tempnam(sys_get_temp_dir(), 'upload');
    file_put_contents($path, $content);

    return new UploadedFile($path, $name, null, null, true);
}
