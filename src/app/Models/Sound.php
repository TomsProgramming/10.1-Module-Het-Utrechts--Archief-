<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

/**
 * Geluidsfragment (geen muziek), bijvoorbeeld water of een markt.
 *
 * @property int $id
 * @property string $name
 * @property string $path
 * @property int $volume
 * @property bool $loop
 * @property string|null $credit
 */
#[Fillable(['name', 'path', 'volume', 'loop', 'credit'])]
class Sound extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'volume' => 'integer',
            'loop' => 'boolean',
        ];
    }

    /**
     * @return HasMany<Location, $this>
     */
    public function locations(): HasMany
    {
        return $this->hasMany(Location::class);
    }

    public function url(): string
    {
        return Storage::disk('public')->url($this->path);
    }
}
