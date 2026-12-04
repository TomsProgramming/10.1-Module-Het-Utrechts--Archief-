<?php

namespace App\Policies;

use App\Models\Tour;
use App\Models\User;

/**
 * De instellingen van de webapp (video, intro, kaart, idle-tijd) zijn voor een admin.
 * De route mag ook een redacteur bijwerken.
 */
class TourPolicy
{
    public function update(User $user, Tour $tour): bool
    {
        return $user->isAdmin();
    }

    public function editRoute(User $user, Tour $tour): bool
    {
        return $user->is_active;
    }
}
