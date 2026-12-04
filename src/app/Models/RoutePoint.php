<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Punt van de vaarroute: op tijdstip `time` (seconden) is de boot op `lat`/`lng`.
 *
 * @property int $id
 * @property int $tour_id
 * @property float $time
 * @property float $lat
 * @property float $lng
 */
#[Fillable(['time', 'lat', 'lng'])]
class RoutePoint extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'time' => 'float',
            'lat' => 'float',
            'lng' => 'float',
        ];
    }

    /**
     * @return BelongsTo<Tour, $this>
     */
    public function tour(): BelongsTo
    {
        return $this->belongsTo(Tour::class);
    }
}
