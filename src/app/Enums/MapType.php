<?php

namespace App\Enums;

enum MapType: string
{
    case Osm = 'osm';
    case Historisch = 'historisch';

    public function label(): string
    {
        return match ($this) {
            self::Osm => 'Huidige kaart (OpenStreetMap)',
            self::Historisch => 'Historische kaart (eigen afbeelding)',
        };
    }
}
