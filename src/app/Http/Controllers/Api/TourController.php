<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\TourResource;
use App\Models\Tour;
use Illuminate\Http\JsonResponse;

/**
 * Openbare endpoints die alleen lezen (technisch ontwerp 3.3).
 */
class TourController extends Controller
{
    /**
     * GET /api/tour: alle inhoud van de webapp als JSON.
     */
    public function show(): JsonResponse
    {
        return TourResource::make(Tour::current())
            ->response()
            ->header('Cache-Control', 'no-cache');
    }

    /**
     * GET /api/tour/versie: alleen de versie. De webapp vraagt dit elke 5 minuten op.
     */
    public function version(): JsonResponse
    {
        return response()
            ->json(['version' => TourResource::version(Tour::current())])
            ->header('Cache-Control', 'no-store');
    }
}
