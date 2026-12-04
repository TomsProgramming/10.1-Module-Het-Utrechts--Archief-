<?php

namespace App\Policies;

use App\Models\Location;
use App\Models\User;

/**
 * Admin en redacteur beheren allebei locaties, afbeeldingen en geluiden.
 * Definitief verwijderen uit de prullenbak mag alleen een admin.
 */
class LocationPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->is_active;
    }

    public function create(User $user): bool
    {
        return $user->is_active;
    }

    public function update(User $user, Location $location): bool
    {
        return $user->is_active;
    }

    public function delete(User $user, Location $location): bool
    {
        return $user->is_active;
    }

    public function restore(User $user, Location $location): bool
    {
        return $user->is_active;
    }

    public function forceDelete(User $user, Location $location): bool
    {
        return $user->isAdmin();
    }
}
