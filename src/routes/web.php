<?php

use App\Http\Controllers\Beheer\DashboardController;
use App\Http\Controllers\Beheer\LocationController;
use App\Http\Controllers\Beheer\LocationImageController;
use App\Http\Controllers\Beheer\RoutePointController;
use App\Http\Controllers\Beheer\SoundController;
use App\Http\Controllers\Beheer\TourSettingsController;
use App\Http\Controllers\Beheer\UserController;
use App\Http\Controllers\TourController;
use Illuminate\Support\Facades\Route;

/*
| Webapp voor het digibord (openbaar en alleen-lezen).
*/
Route::get('/', [TourController::class, 'show'])->name('home');
Route::get('/ondertitels.vtt', [TourController::class, 'subtitles'])->name('tour.subtitles');

/*
| CMS voor medewerkers van Het Utrechts Archief. Alleen na inloggen bereikbaar.
*/
Route::middleware(['auth', 'active'])->prefix('beheer')->name('beheer.')->group(function () {
    Route::get('/', DashboardController::class)->name('dashboard');

    // Locaties, met prullenbak (30 dagen herstelbaar).
    Route::get('locaties/prullenbak', [LocationController::class, 'trash'])->name('locaties.prullenbak');
    Route::post('locaties/{location}/herstellen', [LocationController::class, 'restore'])
        ->withTrashed()
        ->name('locaties.herstellen');
    Route::delete('locaties/{location}/definitief', [LocationController::class, 'forceDelete'])
        ->withTrashed()
        ->name('locaties.definitief');
    Route::resource('locaties', LocationController::class)
        ->except('show')
        ->parameters(['locaties' => 'location']);

    // Archiefbeelden bij een locatie.
    Route::post('locaties/{location}/afbeeldingen', [LocationImageController::class, 'store'])->name('afbeeldingen.store');
    Route::patch('afbeeldingen/{image}', [LocationImageController::class, 'update'])->name('afbeeldingen.update');
    Route::post('afbeeldingen/{image}/verplaatsen', [LocationImageController::class, 'move'])->name('afbeeldingen.verplaatsen');
    Route::delete('afbeeldingen/{image}', [LocationImageController::class, 'destroy'])->name('afbeeldingen.destroy');

    // Vaarroute.
    Route::get('route', [RoutePointController::class, 'index'])->name('route.index');
    Route::put('route', [RoutePointController::class, 'update'])->name('route.update');

    // Geluiden.
    Route::get('geluiden', [SoundController::class, 'index'])->name('geluiden.index');
    Route::post('geluiden', [SoundController::class, 'store'])->name('geluiden.store');
    Route::patch('geluiden/{sound}', [SoundController::class, 'update'])->name('geluiden.update');
    Route::delete('geluiden/{sound}', [SoundController::class, 'destroy'])->name('geluiden.destroy');

    // Alleen voor een admin.
    Route::middleware('can:admin')->group(function () {
        Route::get('instellingen', [TourSettingsController::class, 'edit'])->name('instellingen.edit');
        // POST, omdat het formulier bestanden (video, logo, kaart) kan bevatten.
        Route::post('instellingen', [TourSettingsController::class, 'update'])->name('instellingen.update');
        Route::delete('instellingen/bestanden/{file}', [TourSettingsController::class, 'destroyFile'])->name('instellingen.bestanden.destroy');

        Route::resource('gebruikers', UserController::class)
            ->only(['index', 'create', 'store', 'edit', 'update'])
            ->parameters(['gebruikers' => 'user']);
    });
});

require __DIR__.'/settings.php';
