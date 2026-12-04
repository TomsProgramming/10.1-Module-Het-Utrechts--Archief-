<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

/**
 * Archiefbeeld bij een locatie: een eigen upload of een beeld uit de beeldbank.
 *
 * @property int $id
 * @property int $location_id
 * @property string|null $path
 * @property string|null $thumb_path
 * @property string|null $external_url
 * @property string|null $external_thumb_url
 * @property string $alt
 * @property string|null $caption
 * @property string|null $source_url
 * @property string|null $catalog_number
 * @property string|null $maker
 * @property string|null $dating
 * @property string|null $license
 * @property int|null $width
 * @property int|null $height
 * @property int $sort_order
 */
#[Fillable([
    'path', 'thumb_path', 'external_url', 'external_thumb_url',
    'alt', 'caption', 'source_url', 'catalog_number', 'maker', 'dating', 'license',
    'width', 'height', 'sort_order',
])]
class LocationImage extends Model
{
    protected static function booted(): void
    {
        // Eigen bestanden opruimen als het beeld wordt verwijderd.
        static::deleted(function (LocationImage $image): void {
            $paths = array_filter([$image->path, $image->thumb_path]);

            if ($paths !== []) {
                Storage::disk('public')->delete($paths);
            }
        });
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'width' => 'integer',
            'height' => 'integer',
            'sort_order' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Location, $this>
     */
    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }

    public function url(): ?string
    {
        if ($this->path) {
            return Storage::disk('public')->url($this->path);
        }

        return $this->external_url;
    }

    public function thumbUrl(): ?string
    {
        if ($this->thumb_path) {
            return Storage::disk('public')->url($this->thumb_path);
        }

        return $this->external_thumb_url ?: $this->url();
    }
}
