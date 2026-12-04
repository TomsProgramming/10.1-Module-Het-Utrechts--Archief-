<?php

namespace App\Console\Commands;

use App\Enums\Role;
use App\Models\Tour;
use App\Models\User;
use Database\Seeders\OudegrachtSeeder;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

/**
 * Eerste start: startinhoud uit het bronmateriaal en een eerste beheerder.
 * Veilig om vaker uit te voeren: bestaande inhoud en accounts blijven staan.
 */
#[Signature('oudegracht:installeer')]
#[Description('Vult de startinhoud en maakt de eerste beheerder aan (alleen als die er nog niet zijn)')]
class Install extends Command
{
    public function handle(): int
    {
        if (Tour::query()->doesntExist()) {
            $this->call('db:seed', ['--class' => OudegrachtSeeder::class, '--force' => true]);
            $this->components->info('Startinhoud uit het bronmateriaal toegevoegd.');
        } else {
            $this->components->info('Er is al inhoud; die blijft staan.');
        }

        if (User::query()->where('role', Role::Admin)->exists()) {
            $this->components->info('Er is al een beheerder.');

            return self::SUCCESS;
        }

        $admin = config('oudegracht.admin');

        $validator = Validator::make($admin, [
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string', Password::min(12)],
        ]);

        if ($validator->fails()) {
            $this->components->warn('Geen beheerder aangemaakt: vul ADMIN_EMAIL en ADMIN_PASSWORD (minimaal 12 tekens) in het .env-bestand in.');

            return self::SUCCESS;
        }

        $user = User::query()->updateOrCreate(
            ['email' => strtolower($admin['email'])],
            ['name' => $admin['name'], 'password' => $admin['password'], 'role' => Role::Admin, 'is_active' => true],
        );
        $user->forceFill(['email_verified_at' => now()])->save();

        $this->components->info("Beheerder {$user->email} aangemaakt. Wijzig het wachtwoord na de eerste keer inloggen.");

        return self::SUCCESS;
    }
}
