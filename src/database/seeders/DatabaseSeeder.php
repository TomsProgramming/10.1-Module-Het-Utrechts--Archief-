<?php

namespace Database\Seeders;

use App\Models\Tour;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Vult een lege database met de inhoud uit het bronmateriaal.
     */
    public function run(): void
    {
        if (Tour::query()->doesntExist()) {
            $this->call(OudegrachtSeeder::class);
        }
    }
}
