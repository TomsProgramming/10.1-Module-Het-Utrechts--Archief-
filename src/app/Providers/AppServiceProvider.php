<?php

namespace App\Providers;

use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        $this->configureDefaults();

        // Alleen een beheerder (admin) beheert gebruikers en instellingen.
        Gate::define('admin', fn (User $user): bool => $user->isAdmin());

        // Nederlandse adressen in het CMS: /beheer/locaties/nieuw en /beheer/locaties/2/bewerken.
        Route::resourceVerbs(['create' => 'nieuw', 'edit' => 'bewerken']);

        // Nonce voor de Content-Security-Policy (zie SecurityHeaders).
        Vite::useCspNonce();

        if (str_starts_with((string) config('app.url'), 'https://')) {
            URL::forceScheme('https');
        }
    }

    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(app()->isProduction());

        // Wachtwoorden minimaal 12 tekens (technisch ontwerp 6.1). We controleren
        // niet online of een wachtwoord is gelekt: de app moet ook zonder internet werken.
        Password::defaults(fn (): Password => app()->isProduction()
            ? Password::min(12)->mixedCase()->letters()->numbers()
            : Password::min(12),
        );
    }
}
