<?php

namespace App\Enums;

enum Role: string
{
    case Admin = 'admin';
    case Redacteur = 'redacteur';

    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Beheerder',
            self::Redacteur => 'Redacteur',
        };
    }
}
