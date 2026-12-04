<?php

namespace App\Models;

use App\Enums\MapType;
use Database\Factories\TourFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;

/**
 * Eén film met de route en de instellingen van de webapp.
 *
 * @property int $id
 * @property string $title
 * @property string $intro_title
 * @property string $intro_text
 * @property string $colofon_text
 * @property string|null $video_path
 * @property string|null $video_url
 * @property string|null $poster_path
 * @property string|null $subtitles_path
 * @property float $video_duration
 * @property string|null $logo_path
 * @property MapType $map_type
 * @property string|null $historic_map_path
 * @property array<int, array<int, float>>|null $historic_map_bounds
 * @property int $idle_timeout
 * @property bool $sound_default_on
 * @property bool $ambient_water
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'title', 'intro_title', 'intro_text', 'colofon_text',
    'video_path', 'video_url', 'poster_path', 'subtitles_path', 'video_duration', 'logo_path',
    'map_type', 'historic_map_path', 'historic_map_bounds',
    'idle_timeout', 'sound_default_on', 'ambient_water',
])]
class Tour extends Model
{
    /** @use HasFactory<TourFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'video_duration' => 'float',
            'map_type' => MapType::class,
            'historic_map_bounds' => 'array',
            'idle_timeout' => 'integer',
            'sound_default_on' => 'boolean',
            'ambient_water' => 'boolean',
        ];
    }

    /**
     * De (enige) tour die de webapp toont.
     */
    public static function current(): self
    {
        return static::query()->orderBy('id')->firstOrFail();
    }

    /**
     * @return HasMany<Location, $this>
     */
    public function locations(): HasMany
    {
        return $this->hasMany(Location::class)->orderBy('start_time');
    }

    /**
     * @return HasMany<RoutePoint, $this>
     */
    public function routePoints(): HasMany
    {
        return $this->hasMany(RoutePoint::class)->orderBy('time');
    }

    /**
     * De film die de webapp speelt: een geüpload bestand, anders de link,
     * anders de meegeleverde film uit 1929. Er is dus altijd een film.
     */
    public function videoSource(): string
    {
        if ($this->video_path) {
            return Storage::disk('public')->url($this->video_path);
        }

        return $this->video_url ?: self::defaultVideoUrl();
    }

    public static function defaultVideoUrl(): string
    {
        return asset(config('oudegracht.default_video'));
    }

    public function publicUrl(?string $path): ?string
    {
        return $path ? Storage::disk('public')->url($path) : null;
    }
}
