<?php

namespace App\Models;

use App\Enums\LocationKind;
use Database\Factories\LocationFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Prunable;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * Een brug of plek uit het bronmateriaal (1, 1a, 2 ...).
 *
 * @property int $id
 * @property int $tour_id
 * @property string $code
 * @property string $name
 * @property LocationKind $kind
 * @property string|null $text
 * @property string|null $scene_description
 * @property bool $needs_review
 * @property float $start_time
 * @property float $end_time
 * @property float $lat
 * @property float $lng
 * @property int|null $sound_id
 * @property bool $is_published
 * @property int|null $updated_by
 * @property Carbon|null $deleted_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'code', 'name', 'kind', 'text', 'scene_description', 'needs_review',
    'start_time', 'end_time', 'lat', 'lng', 'sound_id', 'is_published',
])]
class Location extends Model
{
    /** @use HasFactory<LocationFactory> */
    use HasFactory, Prunable, SoftDeletes;

    /** Verwijderde locaties blijven zo lang in de prullenbak. */
    public const TRASH_DAYS = 30;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'kind' => LocationKind::class,
            'needs_review' => 'boolean',
            'start_time' => 'float',
            'end_time' => 'float',
            'lat' => 'float',
            'lng' => 'float',
            'is_published' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<Tour, $this>
     */
    public function tour(): BelongsTo
    {
        return $this->belongsTo(Tour::class);
    }

    /**
     * @return HasMany<LocationImage, $this>
     */
    public function images(): HasMany
    {
        return $this->hasMany(LocationImage::class)->orderBy('sort_order')->orderBy('id');
    }

    /**
     * @return BelongsTo<Sound, $this>
     */
    public function sound(): BelongsTo
    {
        return $this->belongsTo(Sound::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function editor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    /**
     * Alleen gepubliceerde locaties met een tekst komen in de webapp.
     *
     * @param  Builder<Location>  $query
     */
    public function scopeVisible(Builder $query): void
    {
        $query->where('is_published', true)
            ->whereNotNull('text')
            ->where('text', '!=', '');
    }

    /**
     * Locaties die langer dan 30 dagen in de prullenbak staan, worden opgeruimd.
     *
     * @return Builder<Location>
     */
    public function prunable(): Builder
    {
        return static::onlyTrashed()->where('deleted_at', '<=', now()->subDays(self::TRASH_DAYS));
    }

    protected function pruning(): void
    {
        $this->images()->get()->each->delete();
    }

    /**
     * Wat er nog ontbreekt aan deze locatie (voor het dashboard en de lijst).
     *
     * @return list<string>
     */
    public function missing(): array
    {
        $missing = [];

        if (blank($this->text)) {
            $missing[] = 'tekst';
        }

        $images = $this->relationLoaded('images') ? $this->images : $this->images()->get();

        if ($images->isEmpty()) {
            $missing[] = 'afbeelding';
        } elseif ($images->contains(fn (LocationImage $image) => blank($image->alt))) {
            $missing[] = 'alt-tekst';
        }

        if ($this->end_time <= $this->start_time) {
            $missing[] = 'tijdvak';
        }

        if ($this->needs_review) {
            $missing[] = 'controle tekst door HUA';
        }

        return $missing;
    }
}
