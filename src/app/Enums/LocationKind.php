<?php

namespace App\Enums;

enum LocationKind: string
{
    case Brug = 'brug';
    case Plek = 'plek';

    public function label(): string
    {
        return match ($this) {
            self::Brug => 'Brug',
            self::Plek => 'Plek langs de gracht',
        };
    }
}
