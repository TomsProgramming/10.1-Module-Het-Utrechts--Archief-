<?php

use App\Http\Controllers\Api\TourController;
use Illuminate\Support\Facades\Route;

/*
| Openbare endpoints die alleen lezen (technisch ontwerp 3.3).
*/
Route::middleware('throttle:120,1')->group(function () {
    Route::get('tour', [TourController::class, 'show'])->name('api.tour');
    Route::get('tour/versie', [TourController::class, 'version'])->name('api.tour.versie');
});
